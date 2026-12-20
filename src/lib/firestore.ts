import { FieldValue, Firestore, Timestamp } from "@google-cloud/firestore";

const COLECCION_CARTAS = "cartas";
const DEFAULT_PROJECT_ID = "gdp-event-nns652";

export interface CartaFirestoreInput {
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  nivel_espiritu_navideno: number;
}

export interface CartaPublica {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  nivel_espiritu_navideno: number | null;
  createdAt: string | null;
}

declare global {
  var __santaFirestore: Firestore | undefined;
}

function getFirestore(): Firestore {
  if (!globalThis.__santaFirestore) {
    globalThis.__santaFirestore = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT || DEFAULT_PROJECT_ID,
    });
  }
  return globalThis.__santaFirestore;
}

/**
 * Guarda una carta y la respuesta de Santa en la colección `cartas` usando ADC.
 */
export async function guardarCartaFirestore({
  nombre,
  ciudad,
  carta,
  respuesta,
  nivel_espiritu_navideno,
}: CartaFirestoreInput): Promise<string> {
  const db = getFirestore();
  const docRef = await db.collection(COLECCION_CARTAS).add({
    nombre,
    ciudad,
    carta,
    respuesta,
    nivel_espiritu_navideno,
    createdAt: FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Devuelve las cartas más recientes ordenadas por `createdAt` descendente,
 * exponiendo únicamente: id, nombre, ciudad, respuesta y createdAt.
 */
export async function obtenerCartasFirestore(
  limite = 20
): Promise<CartaPublica[]> {
  const db = getFirestore();
  const snapshot = await db
    .collection(COLECCION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    const rawCreatedAt = data.createdAt;
    const createdAt =
      rawCreatedAt instanceof Timestamp
        ? rawCreatedAt.toDate().toISOString()
        : typeof rawCreatedAt === "string"
          ? rawCreatedAt
          : null;

    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      nivel_espiritu_navideno:
        typeof data.nivel_espiritu_navideno === "number"
          ? data.nivel_espiritu_navideno
          : null,
      createdAt,
    };
  });
}
