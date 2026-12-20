import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { guardarCartaFirestore } from "@/lib/firestore";
import {
  MAX_CARTA_LENGTH,
  guardarCarta,
  obtenerCartasRecientes,
} from "@/lib/santa";

const MODELO_GEMINI = "gemini-3.8-flash";

function calcularEspirituNavideno(carta: string): number {
  const texto = carta.toLowerCase();
  const palabrasFestivas = [
    "navidad",
    "santa",
    "rodolfo",
    "elfos",
    "trineo",
    "regalo",
    "galletas",
    "nieve",
    "familia",
    "paz",
    "amor",
    "gracias",
    "deseo",
    "alegría",
    "alegria",
    "estrella",
  ];
  let puntaje = 6;
  for (const palabra of palabrasFestivas) {
    if (texto.includes(palabra)) puntaje += 1;
  }
  if (texto.includes("!")) puntaje += 1;
  return Math.min(10, Math.max(1, puntaje));
}

const ai = new GoogleGenAI({
  vertexai: true,
  project: "gdp-event-nns652",
  location: "global",
});

export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json({ cartas }, { status: 200 });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser un JSON válido." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Datos de carta inválidos." },
      { status: 400 }
    );
  }

  const { nombre, ciudad, carta } = body as Record<string, unknown>;

  if (
    typeof nombre !== "string" ||
    typeof ciudad !== "string" ||
    typeof carta !== "string"
  ) {
    return NextResponse.json(
      { error: "Los campos nombre, ciudad y carta son obligatorios." },
      { status: 400 }
    );
  }

  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const cartaLimpia = carta.trim();

  if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
    return NextResponse.json(
      {
        error:
          "Por favor completa tu nombre, tu ciudad y tu carta para Santa.",
      },
      { status: 400 }
    );
  }

  if (cartaLimpia.length > MAX_CARTA_LENGTH) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
      },
      { status: 400 }
    );
  }

  try {
    const prompt = [
      "Eres Santa Claus respondiendo una carta desde el Polo Norte en español.",
      "Escribe una respuesta bromista o divertida (2 párrafos breves).",
      `Usa el nombre del remitente ("${nombreLimpio}") y menciona su ciudad ("${ciudadLimpia}").`,
      "Responde de forma personalizada al contenido de su carta, que si se portaron bien, tendrán su regalo, de lo contrario, tendrán caca de reno o de elfo y termina con una despedida afectuosa sin incluir la firma final (porque la postal ya agrega 'Santa Claus, Polo Norte').",
      "",
      `Carta de ${nombreLimpio} (${ciudadLimpia}):`,
      `"${cartaLimpia}"`,
    ].join("\n");

    const aiResponse = await ai.models.generateContent({
      model: MODELO_GEMINI,
      contents: prompt,
    });

    const respuestaGenerada = aiResponse.text?.trim();
    if (!respuestaGenerada) {
      return NextResponse.json(
        {
          error:
            "Santa no pudo redactar su respuesta en este momento. Intenta de nuevo.",
        },
        { status: 502 }
      );
    }

    const registro = guardarCarta(
      {
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
      },
      respuestaGenerada
    );

    const nivelEspirituNavideno = calcularEspirituNavideno(cartaLimpia);

    // Guardar en Firestore sin bloquear la respuesta de Santa si ocurre un error
    try {
      await guardarCartaFirestore({
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
        respuesta: respuestaGenerada,
        nivel_espiritu_navideno: nivelEspirituNavideno,
      });
    } catch (firestoreError) {
      console.error(
        "Error al guardar la carta en Firestore (se devuelve igual la respuesta de Santa):",
        firestoreError
      );
    }

    return NextResponse.json(
      {
        respuesta: registro.respuesta,
        nivel_espiritu_navideno: nivelEspirituNavideno,
        carta: registro,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error al generar respuesta con Vertex AI:", err);
    return NextResponse.json(
      {
        error:
          "Hubo un problema al conectar con el taller de Santa en Vertex AI. Intenta nuevamente.",
      },
      { status: 500 }
    );
  }
}
