"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Snowfall } from "@/components/Snowfall";

const MAX_CARTA_LENGTH = 500;

interface CartaPublica {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  nivel_espiritu_navideno?: number | null;
  createdAt: string | null;
}

interface CartaPostResponse {
  id?: string;
  nombre?: string;
  ciudad?: string;
  respuesta?: string;
  creadaEn?: string;
}

const SUGERENCIAS_RAPIDAS = [
  {
    etiqueta: "🎁 Un deseo especial",
    texto:
      "Este año me esforcé mucho y mi mayor deseo para esta Navidad es ",
  },
  {
    etiqueta: "🦌 Saludo a Rodolfo",
    texto:
      "¿Cómo están Rodolfo y los demás renos preparándose para el viaje en trineo? ",
  },
  {
    etiqueta: "🍪 Galletas y leche",
    texto:
      "En casa ya estamos preparando galletas recién horneadas y leche tibia para ti. ",
  },
  {
    etiqueta: "✨ Paz y alegría",
    texto:
      "Quiero pedir mucha salud, unión y momentos felices para toda mi familia. ",
  },
];

function formatearFecha(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("es-MX", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [tabActiva, setTabActiva] = useState<"postal" | "recientes">("postal");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<CartaPublica | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaPublica[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  const cargarRecientes = useCallback(async () => {
    try {
      setCargandoRecientes(true);
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaPublica[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso en carga inicial de recientes
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    void cargarRecientes();
  }, [cargarRecientes]);

  const aplicarSugerencia = (textoSugerencia: string) => {
    setError(null);
    setCarta((prev) => {
      const base = prev.trimEnd();
      const combinada = base ? `${base} ${textoSugerencia}` : textoSugerencia;
      return combinada.slice(0, MAX_CARTA_LENGTH);
    });
  };

  const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError(
        "Por favor completa tu nombre, tu ciudad y tu carta para Santa."
      );
      return;
    }

    if (cartaLimpia.length > MAX_CARTA_LENGTH) {
      setError(
        `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`
      );
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: CartaPostResponse;
        error?: string;
      };

      const respuestaTexto = data.respuesta ?? data.carta?.respuesta;

      if (!res.ok || !respuestaTexto) {
        setError(
          data.error ?? "No pudimos entregar tu carta. Intenta nuevamente."
        );
        return;
      }

      const postal: CartaPublica = {
        id: data.carta?.id ?? crypto.randomUUID(),
        nombre: data.carta?.nombre ?? nombreLimpio,
        ciudad: data.carta?.ciudad ?? ciudadLimpia,
        respuesta: respuestaTexto,
        createdAt: data.carta?.creadaEn ?? new Date().toISOString(),
      };

      setPostalActual(postal);
      setCarta("");
      await cargarRecientes();
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Intenta de nuevo."
      );
    } finally {
      setEnviando(false);
    }
  };

  const restantes = MAX_CARTA_LENGTH - carta.length;

  return (
    <div className="relative min-h-screen flex flex-col">
      <Snowfall />

      {/* Encabezado festivo */}
      <header className="relative z-10 border-b border-[#cfdceb] bg-[#f7f2e8]/90 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#163a5f] text-2xl text-white shadow-sm ring-2 ring-[#c78d28]/55"
            >
              ✉️
            </div>
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#0f2944]">
                La Correspondencia de Santa
              </h1>
              <p className="text-sm text-[#56493d]">
                Oficina Postal del Polo Norte • Servicio Exprés en Trineo
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-[#6b3f16]/25 bg-[#6b3f16]/10 px-3.5 py-1.5 text-xs font-semibold text-[#6b3f16]">
            <span className="h-2 w-2 rounded-full bg-[#6b3f16] animate-pulse" />
            Taller de elfos abierto
          </div>
        </div>
      </header>

      {/* Contenido principal en dos paneles */}
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Panel izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="lg:col-span-5 rounded-3xl border border-[#cfdceb] bg-[#fbf7ef]/95 p-6 sm:p-7 shadow-[0_12px_35px_-15px_rgba(15,41,68,0.16)]"
          >
            <div className="mb-5">
              <span className="inline-block rounded-full bg-[#163a5f]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#163a5f]">
                Correo aéreo navideño
              </span>
              <h2
                id="titulo-formulario"
                className="mt-2 font-serif text-2xl font-bold text-[#241914]"
              >
                Escribe tu carta
              </h2>
              <p className="mt-1 text-sm text-[#5b463b]">
                Cuéntale a Santa desde dónde escribes y qué deseas para esta
                Navidad.
              </p>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="nombre"
                  className="block text-sm font-semibold text-[#2e2019] mb-1.5"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Ej. Sofía Ramírez"
                  maxLength={80}
                  disabled={enviando}
                  className="w-full rounded-xl border border-[#d8c3a5] bg-white px-4 py-2.5 text-base text-[#1e1b18] placeholder:text-[#8b7a6b] focus:border-[#163a5f] focus:outline-none focus:ring-2 focus:ring-[#163a5f]/20 disabled:opacity-60"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="block text-sm font-semibold text-[#2e2019] mb-1.5"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  value={ciudad}
                  onChange={(e) => {
                    setCiudad(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Ej. Monterrey, Nuevo León"
                  maxLength={80}
                  disabled={enviando}
                  className="w-full rounded-xl border border-[#d8c3a5] bg-white px-4 py-2.5 text-base text-[#1e1b18] placeholder:text-[#8b7a6b] focus:border-[#163a5f] focus:outline-none focus:ring-2 focus:ring-[#163a5f]/20 disabled:opacity-60"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#2e2019]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-medium ${
                      restantes <= 40 ? "text-[#163a5f] font-semibold" : "text-[#6d574b]"
                    }`}
                  >
                    {carta.length}/{MAX_CARTA_LENGTH}
                  </span>
                </div>

                <textarea
                  id="carta"
                  name="carta"
                  rows={5}
                  value={carta}
                  onChange={(e) => {
                    setCarta(e.target.value.slice(0, MAX_CARTA_LENGTH));
                    if (error) setError(null);
                  }}
                  placeholder="Querido Santa, este año me gustaría contarte..."
                  maxLength={MAX_CARTA_LENGTH}
                  disabled={enviando}
                  className="w-full resize-y rounded-xl border border-[#d8c3a5] bg-white px-4 py-3 text-base leading-relaxed text-[#1e1b18] placeholder:text-[#8b7a6b] focus:border-[#163a5f] focus:outline-none focus:ring-2 focus:ring-[#163a5f]/20 disabled:opacity-60"
                  required
                />

                {/* Chips de sugerencias rápidas */}
                <div className="mt-2.5">
                  <p className="text-xs font-medium text-[#6d574b] mb-2">
                    Sugerencias rápidas:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                      <button
                        key={sugerencia.etiqueta}
                        type="button"
                        disabled={enviando}
                        onClick={() => aplicarSugerencia(sugerencia.texto)}
                        className="rounded-full border border-[#d8c3a5] bg-[#faf3e7] px-3 py-1 text-xs font-medium text-[#3b2a22] transition hover:border-[#163a5f]/50 hover:bg-[#eef3f8] focus:outline-none focus:ring-2 focus:ring-[#163a5f]/20 disabled:opacity-50"
                      >
                        {sugerencia.etiqueta}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#163a5f]/30 bg-[#163a5f]/10 px-4 py-3 text-sm font-medium text-[#0f2944]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="w-full rounded-xl bg-[#163a5f] px-5 py-3.5 text-base font-semibold text-white shadow-md transition hover:bg-[#102d4a] focus:outline-none focus:ring-4 focus:ring-[#c78d28]/35 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {enviando
                  ? "Enviando al Polo Norte..."
                  : "Enviar carta al Polo Norte"}
              </button>
            </form>
          </section>

          {/* Panel derecho: Buzón postal navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="lg:col-span-7 rounded-3xl border border-[#cfdceb] bg-[#fbf7ef]/95 p-5 sm:p-7 shadow-[0_12px_35px_-15px_rgba(15,41,68,0.16)]"
          >
            {/* Pestañas */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dce4ee] pb-4 mb-6">
              <div
                role="tablist"
                aria-label="Vistas del buzón"
                className="inline-flex rounded-xl bg-[#e7eff8] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    tabActiva === "postal"
                      ? "bg-[#6b3f16] text-white shadow-sm"
                      : "text-[#4c3a30] hover:text-[#1e1b18]"
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    tabActiva === "recientes"
                      ? "bg-[#6b3f16] text-white shadow-sm"
                      : "text-[#4c3a30] hover:text-[#1e1b18]"
                  }`}
                >
                  Cartas recientes
                  {cartasRecientes.length > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        tabActiva === "recientes"
                          ? "bg-white/20 text-white"
                          : "bg-[#6b3f16]/15 text-[#6b3f16]"
                      }`}
                    >
                      {cartasRecientes.length}
                    </span>
                  )}
                </button>
              </div>

              {tabActiva === "recientes" && (
                <button
                  type="button"
                  onClick={() => void cargarRecientes()}
                  className="text-xs font-semibold text-[#6b3f16] hover:underline"
                >
                  Actualizar buzón
                </button>
              )}
            </div>

            {/* Contenido de pestaña Postal de Santa */}
            {tabActiva === "postal" && (
              <div>
                {enviando ? (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#bfd2e6] bg-[#eef4fb] p-8 text-center">
                    <div
                      aria-hidden="true"
                      className="mb-4 text-5xl animate-bounce"
                    >
                      🛷
                    </div>
                    <p className="font-serif text-xl font-bold text-[#0f2944]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-md text-sm text-[#5b463b]">
                      Tu sobre está cruzando el cielo nevado rumbo al taller del
                      Polo Norte.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="postcard-stamp-shell rounded-xl">
                    <div className="overflow-hidden rounded-lg border border-[#d6c8b4] bg-[#fcf7ee]">
                      {/* Borde superior tipo correo aéreo navideño */}
                      <div className="airmail-border h-2.5 w-full" />

                      <div className="p-5 sm:p-8">
                        {/* Cabecera de la postal */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-dashed border-[#dcc5a5] pb-5">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6b3f16]">
                              Tarjeta Postal • Correo Aéreo del Polo Norte
                            </p>
                            <h3 className="mt-1.5 font-serif text-2xl font-bold text-[#241914]">
                              Para: {postalActual.nombre}
                            </h3>
                            <p className="text-sm font-medium text-[#6d574b]">
                              Destino: {postalActual.ciudad}
                            </p>
                          </div>

                          {/* Matasellos y sello postal perforado */}
                          <div className="flex items-center gap-3 self-start">
                            <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#163a5f]/70 text-center text-[10px] font-bold uppercase leading-tight text-[#163a5f] -rotate-12">
                              <span>Polo</span>
                              <span>Norte</span>
                              <span>★ 25 Dic</span>
                            </div>
                            <div className="postage-stamp-perforated bg-[#6b3f16] px-3.5 py-2.5 text-center text-white shadow-sm">
                              <span className="block text-xl leading-none">
                                ⭐
                              </span>
                              <span className="mt-1 block text-[10px] font-bold tracking-wider uppercase">
                                Exprés
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Cuerpo de la respuesta de Santa con tipografía legible */}
                        <div className="mt-6 whitespace-pre-line font-letter text-base sm:text-[17px] leading-[1.75] text-[#16202a]">
                          {postalActual.respuesta}
                        </div>

                        {/* Firma manuscrita */}
                        <p className="mt-4 font-handwriting text-2xl sm:text-3xl font-bold text-[#0f2944]">
                          Santa Claus, Polo Norte
                        </p>

                        {/* Pie de la postal */}
                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#dcc5a5] pt-4 text-xs text-[#6d574b]">
                          <span>
                            Enviada el {formatearFecha(postalActual.createdAt)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0f2944]">
                            <span>❄️</span> Sello del Trineo de Rodolfo
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#bfd2e6] bg-[#eef4fb] p-8 text-center">
                    <div aria-hidden="true" className="mb-3 text-5xl">
                      📬
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#241914]">
                      Tu buzón está esperando una carta
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5b463b]">
                      Completa el formulario de la izquierda y presiona{" "}
                      <strong className="text-[#0f2944]">
                        &ldquo;Enviar carta al Polo Norte&rdquo;
                      </strong>{" "}
                      para recibir aquí la postal navideña de Santa.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Contenido de pestaña Cartas recientes */}
            {tabActiva === "recientes" && (
              <div>
                {cargandoRecientes ? (
                  <div className="py-16 text-center text-sm text-[#5b463b]">
                    Revisando el buzón del Polo Norte...
                  </div>
                ) : cartasRecientes.length === 0 ? (
                  <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#bfd2e6] bg-[#eef4fb] p-8 text-center">
                    <div aria-hidden="true" className="mb-3 text-4xl">
                      ❄️
                    </div>
                    <h3 className="font-serif text-lg font-bold text-[#241914]">
                      Aún no hay cartas recientes
                    </h3>
                    <p className="mt-1.5 max-w-sm text-sm text-[#5b463b]">
                      Sé el primero en enviar una carta al Polo Norte para verla
                      registrada en el buzón.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
                    {cartasRecientes.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-2xl border border-[#d6c8b4] bg-[#f7f1e6] p-4 sm:p-5 transition hover:border-[#163a5f]/50"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="font-semibold text-[#241914]">
                              {item.nombre}{" "}
                              <span className="font-normal text-[#6d574b]">
                                • {item.ciudad}
                              </span>
                            </h4>
                          </div>
                          <span className="text-xs text-[#786155]">
                            {formatearFecha(item.createdAt)}
                          </span>
                        </div>

                        <p className="mt-2.5 text-sm leading-relaxed text-[#3a2c25] line-clamp-3">
                          {item.respuesta}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          {typeof item.nivel_espiritu_navideno === "number" ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#c78d28]/40 bg-[#c78d28]/15 px-2.5 py-0.5 text-xs font-semibold text-[#6b3f16]">
                              ✨ Espíritu navideño:{" "}
                              {item.nivel_espiritu_navideno}/10
                            </span>
                          ) : (
                            <span />
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setPostalActual(item);
                              setTabActiva("postal");
                            }}
                            className="text-xs font-semibold text-[#163a5f] hover:underline"
                          >
                            Ver postal de Santa →
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
