'use client';

/**
 * "Feature 01" de 21st.dev, adaptado: usa las variables `--theme-*` del sitio y
 * las medidas del hero (columnas 60/40, radio de 6px y letra mono). El contenido
 * desplegado va fuera del botón para que pueda llevar enlaces.
 *
 * Efecto: al pasar el cursor (o hacer clic) la fila se resalta y se despliega
 * junto con su imagen, que ocupa exactamente el alto del panel. Todo entra en
 * cascada con desenfoque al llegar scrolleando.
 *
 * Todos los paneles se igualan al más alto. No es solo estética: así, al
 * plegarse uno y abrirse otro, el cursor sigue sobre la fila que eligió y no
 * salta a la siguiente.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { MotionConfig, motion, type Variants } from 'framer-motion';

export interface Feature01Item {
  id: string;
  titulo: string;
  contenido: React.ReactNode;
  /** Si falta (o no carga) se muestra `icono` en su lugar. */
  imagen?: string;
  icono: React.ReactNode;
}

interface Props {
  titulo: string;
  subtitulo: string;
  items: Feature01Item[];
  /** Cierre de la sección; entra al final de la cascada. */
  pie?: React.ReactNode;
}

const SUAVE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const CURVA = 'ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

const CASCADA: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

const FILA: Variants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.55, ease: SUAVE },
  },
};

/** Permanencia mínima del cursor, para no abrir filas al cruzar la lista. */
const ESPERA_CURSOR = 100; // ms

export default function Feature01({ titulo, subtitulo, items, pie }: Props) {
  const baseId = useId();
  const [elegido, setElegido] = useState(0);
  const [alto, setAlto] = useState(0);
  const contenidosRef = useRef<(HTMLDivElement | null)[]>([]);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Alto natural del contenido más largo; se recalcula si cambia el ancho.
  useEffect(() => {
    const nodos = contenidosRef.current.filter((n) => n !== null);
    const medir = () => setAlto(Math.max(...nodos.map((n) => n.offsetHeight)));
    const observador = new ResizeObserver(medir);
    nodos.forEach((n) => observador.observe(n));
    return () => observador.disconnect();
  }, [items]);

  function cancelarEspera() {
    if (espera.current) clearTimeout(espera.current);
  }

  useEffect(() => cancelarEspera, []);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        variants={CASCADA}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        style={{ '--alto-panel': `${alto}px` } as React.CSSProperties}
      >
        <motion.div variants={FILA} className="space-y-1 mb-4">
          <h2 className="font-mono text-[clamp(1.35rem,2.6vw,1.8rem)] leading-tight font-bold text-theme-fg">
            {titulo}
          </h2>
          <span className="block font-mono text-[0.625rem] uppercase tracking-[0.12em] text-theme-fg-muted">
            ({subtitulo})
          </span>
        </motion.div>

        <div className="flex flex-col gap-1">
          {items.map((item, indice) => {
            const activo = indice === elegido;
            const panelId = `${baseId}-${item.id}`;
            const despliegue = `grid transition-[grid-template-rows] duration-300 ${CURVA} ${
              activo ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
            }`;
            return (
              <motion.div
                key={item.id}
                variants={FILA}
                className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] lg:gap-x-7"
              >
                {/* Panel de texto */}
                <div
                  onPointerEnter={(e) => {
                    if (e.pointerType !== 'mouse') return;
                    cancelarEspera();
                    espera.current = setTimeout(
                      () => setElegido(indice),
                      ESPERA_CURSOR,
                    );
                  }}
                  onPointerLeave={cancelarEspera}
                  className={`min-w-0 rounded-md border transition-colors duration-300 ${CURVA} ${
                    activo
                      ? 'bg-theme-panel border-theme-border'
                      : 'border-transparent'
                  }`}
                >
                  <h3>
                    <button
                      type="button"
                      onClick={() => setElegido(indice)}
                      aria-expanded={activo}
                      aria-controls={panelId}
                      className={`block w-full rounded-md px-4 py-2.5 text-left font-mono text-base font-semibold transition-colors duration-300 hover:text-theme-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-theme-accent ${
                        activo ? 'text-theme-fg' : 'text-theme-fg-muted'
                      }`}
                    >
                      {item.titulo}
                    </button>
                  </h3>

                  {/* Plegado, sus enlaces no deben recibir el foco. */}
                  <div id={panelId} inert={!activo} className={despliegue}>
                    <div className="overflow-hidden">
                      <div
                        className={`lg:min-h-[var(--alto-panel)] transition-opacity duration-300 ${CURVA} ${
                          activo ? 'opacity-100' : 'opacity-0'
                        }`}
                      >
                        <div
                          ref={(el) => {
                            contenidosRef.current[indice] = el;
                          }}
                          className="px-4 pb-4"
                        >
                          {item.contenido}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ventana del proyecto: en escritorio mide lo mismo que el
                    panel; en móvil se despliega debajo de él. */}
                <div
                  aria-hidden={!activo}
                  className={`min-w-0 lg:relative lg:block ${despliegue}`}
                >
                  <div className="overflow-hidden lg:absolute lg:inset-0">
                    <div
                      className={`mt-2 lg:mt-0 aspect-[16/10] lg:aspect-auto lg:h-full overflow-hidden rounded-md border border-theme-border bg-theme-panel transition-opacity duration-500 ${CURVA} ${
                        activo ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <Vista item={item} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {pie && <motion.div variants={FILA}>{pie}</motion.div>}
      </motion.div>
    </MotionConfig>
  );
}

function Vista({ item }: { item: Feature01Item }) {
  const [error, setError] = useState(false);

  if (!item.imagen || error) {
    return (
      <div className="flex h-full w-full items-center justify-center text-theme-accent [&>svg]:h-10 [&>svg]:w-10">
        {item.icono}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.imagen}
      alt={`Vista previa de ${item.titulo}`}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setError(true)}
      className="block h-full w-full object-contain object-center"
    />
  );
}
