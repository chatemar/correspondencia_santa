export const MAX_CARTA_LENGTH = 500;
const MAX_CARTAS_EN_MEMORIA = 50;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRegistro extends CartaInput {
  id: string;
  respuesta: string;
  creadaEn: string;
}

type PlantillaRespuesta = (datos: {
  nombre: string;
  ciudad: string;
  extracto: string;
}) => string;

const PLANTILLAS_SANTA: PlantillaRespuesta[] = [
  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},\n\n` +
    `¡Jo, jo, jo! Muchas gracias por enviarme tu carta desde ${ciudad}. ` +
    `La leí junto a la chimenea mientras los elfos terminaban de envolver los últimos regalos en el taller. ` +
    `Rodolfo ya está practicando su vuelo nocturno para iluminar el camino del trineo hasta ${ciudad} esta Nochebuena.\n\n` +
    `Sigue manteniendo esa ilusión y esa alegría en tu corazón. ¡Nos vemos muy pronto bajo las estrellas!\n\n` +
    `Con todo mi cariño,`,

  ({ nombre, ciudad }) =>
    `¡Hola, ${nombre} de ${ciudad}!\n\n` +
    `Qué enorme alegría recibir tu carta en el Polo Norte. Muchas gracias por tomarte el tiempo de escribirme con tanto cariño. ` +
    `Esta mañana se la mostré a los elfos del correo y todos sonrieron muchísimo; incluso Rodolfo asomó su nariz roja por la ventana del establo para escucharla.\n\n` +
    `Ya anoté tu mensaje en mi gran libro dorado y estoy preparando el trineo para que el viaje hacia ${ciudad} sea mágico.\n\n` +
    `Un abrazo gigante y feliz Navidad,`,

  ({ nombre, ciudad }) =>
    `Apreciado/a ${nombre},\n\n` +
    `Desde las montañas nevadas del Polo Norte te envío un saludo muy especial hasta ${ciudad}. ` +
    `Quiero darte las gracias de corazón por tu hermosa carta; mensajes como el tuyo llenan de energía a todo nuestro taller.\n\n` +
    `Los elfos trabajan sin descanso revisando cada detalle, mientras yo pulo las riendas del trineo junto a Rodolfo y el resto de los renos para surcar el cielo rumbo a ${ciudad}.\n\n` +
    `Que la magia de estas fiestas ilumine tu hogar.\n\n` +
    `Con afecto navideño,`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},\n\n` +
    `¡Tu carta llegó volando hasta mi escritorio en el Polo Norte! Muchas gracias por escribirme desde ${ciudad} y compartir tus deseos conmigo. ` +
    `Aquí afuera nieva suavemente, pero adentro los elfos están muy animados cantando villancicos mientras preparan las bolsas del trineo.\n\n` +
    `Rodolfo ya tiene la ruta hacia ${ciudad} marcada en el mapa estelar. Nunca dejes de creer en la magia de la Navidad.\n\n` +
    `Hasta muy pronto,`,

  ({ nombre, ciudad }) =>
    `¡Feliz Navidad anticipada, ${nombre}!\n\n` +
    `Gracias por hacerme llegar tu carta desde ${ciudad}. Cada palabra que me enviaste nos recordó por qué esta época del año es tan especial. ` +
    `Los elfos ya guardaron tu carta en el cofre de los deseos cumplidos, y Rodolfo promete guiar el trineo con su brillo más cálido cuando pasemos sobre ${ciudad}.\n\n` +
    `Te deseo noches llenas de paz, risas y chocolate caliente.\n\n` +
    `Con mucho cariño,`,
];

/**
 * Genera una respuesta cálida y festiva de Santa a partir de los datos de la carta.
 *
 * Nota de arquitectura: esta función está aislada deliberadamente para poder
 * reemplazarse en el futuro por una llamada a un modelo de IA (p. ej. Gemini API)
 * sin modificar el resto de la aplicación.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const extracto = carta.trim().slice(0, 80);

  const indice = Math.floor(Math.random() * PLANTILLAS_SANTA.length);
  const plantilla = PLANTILLAS_SANTA[indice];

  return plantilla({
    nombre: nombreLimpio,
    ciudad: ciudadLimpia,
    extracto,
  });
}

declare global {
  var __santaCartasStore: CartaRegistro[] | undefined;
}

function getStore(): CartaRegistro[] {
  if (!globalThis.__santaCartasStore) {
    globalThis.__santaCartasStore = [];
  }
  return globalThis.__santaCartasStore;
}

export function guardarCarta(
  input: CartaInput,
  respuestaPersonalizada?: string
): CartaRegistro {
  const nombre = input.nombre.trim();
  const ciudad = input.ciudad.trim();
  const carta = input.carta.trim();
  const respuesta =
    respuestaPersonalizada?.trim() ||
    generarRespuesta({ nombre, ciudad, carta });

  const registro: CartaRegistro = {
    id: crypto.randomUUID(),
    nombre,
    ciudad,
    carta,
    respuesta,
    creadaEn: new Date().toISOString(),
  };

  const store = getStore();
  store.unshift(registro);
  if (store.length > MAX_CARTAS_EN_MEMORIA) {
    store.length = MAX_CARTAS_EN_MEMORIA;
  }

  return registro;
}

export function obtenerCartasRecientes(limite = 20): CartaRegistro[] {
  return getStore().slice(0, limite);
}
