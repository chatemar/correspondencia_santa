import { NextResponse } from "next/server";
import { obtenerCartasFirestore } from "@/lib/firestore";

export async function GET() {
  try {
    const cartas = await obtenerCartasFirestore(20);
    return NextResponse.json({ cartas }, { status: 200 });
  } catch (error) {
    console.error("Error al obtener cartas desde Firestore:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar las cartas recientes." },
      { status: 500 }
    );
  }
}
