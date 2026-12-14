'use client'

/**
 * Fondo "Noise Effect 11" de 21st.dev (foco cian + cuadrícula + grano),
 * adaptado para que la malla completa se desplace en vertical y horizontal. Al
 * mover el cursor acelera y cambia de rumbo al azar, y se marca la casilla por
 * la que va pasando (solo esa, sin estela); con el cursor quieto se apaga.
 *
 * El grano se genera una sola vez y se desplaza; el original recalculaba un
 * millón de píxeles cada dos cuadros.
 */
import { useEffect, useRef } from 'react'

const CELDA = 22 // px, igual que el original
const VEL_REPOSO = 6 // px/s sin mover el cursor: la malla nunca se detiene
const VEL_CURSOR = 35 // px/s mientras el cursor se mueve
const RECORRIDO = 320 // px de cursor entre un cambio de rumbo y el siguiente
const PAUSA = 250 // ms quieto para que el próximo movimiento cambie el rumbo
const SUAVIDAD = 1.5 // qué tan rápido toma la nueva velocidad (mayor = brusco)

const LUZ_COLOR = '34,211,238' // el cian del foco
const LUZ_ALFA = 0.16 // opacidad de la casilla bajo el cursor
const LUZ_APAGADO = 0.3 // s: qué tan lento se apaga al detener el cursor

const RUMBOS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const

function MallaEnMovimiento() {
  const ref = useRef<HTMLDivElement>(null)
  const luzRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const malla = ref.current
    const luz = luzRef.current
    const ctx = luz?.getContext('2d')
    if (!malla || !luz || !ctx) return

    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)')
    let rumbo = Math.floor(Math.random() * 4)
    let x = 0
    let y = 0
    let vx = 0
    let vy = 0
    let recorrido = 0
    let ultimoMovimiento = -Infinity
    let cursor: { x: number; y: number } | null = null
    let raf = 0
    let previo = 0

    // Casilla marcada, con índices relativos a la malla para que la luz viaje
    // con ella. `columna` y `fila` cuentan las vueltas que descarta el %.
    let casilla: { i: number; j: number; nivel: number } | null = null
    let columna = 0
    let fila = 0
    let pintado = false

    const ajustar = () => {
      const dpr = window.devicePixelRatio || 1
      luz.width = Math.round(luz.clientWidth * dpr)
      luz.height = Math.round(luz.clientHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const iluminar = (dt: number) => {
      if (pintado) ctx.clearRect(0, 0, luz.clientWidth, luz.clientHeight)
      pintado = casilla !== null
      if (!casilla) return
      ctx.fillStyle = `rgba(${LUZ_COLOR},${casilla.nivel * LUZ_ALFA})`
      // El primer píxel de cada celda es la línea: se rellena solo el interior.
      ctx.fillRect(
        (casilla.i + columna) * CELDA + x + 1,
        (casilla.j + fila) * CELDA + y + 1,
        CELDA - 1,
        CELDA - 1,
      )
      casilla.nivel *= Math.exp(-dt / LUZ_APAGADO)
      if (casilla.nivel < 0.02) casilla = null
    }

    const ciclo = (ahora: number) => {
      raf = requestAnimationFrame(ciclo)
      const dt = Math.min((ahora - previo) / 1000, 1 / 20)
      previo = ahora
      if (reducido.matches) {
        iluminar(dt) // la malla queda quieta, solo responde la luz
        return
      }
      const rapidez = ahora - ultimoMovimiento < PAUSA ? VEL_CURSOR : VEL_REPOSO
      const k = 1 - Math.exp(-SUAVIDAD * dt)
      vx += (RUMBOS[rumbo][0] * rapidez - vx) * k
      vy += (RUMBOS[rumbo][1] * rapidez - vy) * k
      // El patrón se repite cada celda: basta el resto para un avance infinito.
      x += vx * dt
      y += vy * dt
      columna += Math.trunc(x / CELDA)
      fila += Math.trunc(y / CELDA)
      x %= CELDA
      y %= CELDA
      malla.style.transform = `translate3d(${x}px, ${y}px, 0)`
      iluminar(dt)
    }

    const mover = (e: PointerEvent) => {
      // El navegador también emite el evento al hacer scroll con el ratón quieto:
      // sin desplazamiento real no se marca nada.
      const seMovio = !cursor || cursor.x !== e.clientX || cursor.y !== e.clientY
      if (e.pointerType === 'mouse' && seMovio) {
        casilla = {
          i: Math.floor((e.clientX - x) / CELDA) - columna,
          j: Math.floor((e.clientY - y) / CELDA) - fila,
          nivel: 1,
        }
      }
      const ahora = performance.now()
      if (cursor) recorrido += Math.hypot(e.clientX - cursor.x, e.clientY - cursor.y)
      cursor = { x: e.clientX, y: e.clientY }
      if (ahora - ultimoMovimiento > PAUSA || recorrido > RECORRIDO) {
        // Sumar 1–3 sortea entre los otros tres rumbos, sin repetir el actual.
        rumbo = (rumbo + 1 + Math.floor(Math.random() * 3)) % 4
        recorrido = 0
      }
      ultimoMovimiento = ahora
    }

    const iniciar = () => {
      cancelAnimationFrame(raf)
      previo = performance.now()
      raf = requestAnimationFrame(ciclo)
    }

    ajustar()
    iniciar()
    window.addEventListener('resize', ajustar)
    window.addEventListener('pointermove', mover, { passive: true })
    reducido.addEventListener('change', iniciar)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', ajustar)
      window.removeEventListener('pointermove', mover)
      reducido.removeEventListener('change', iniciar)
    }
  }, [])

  // La máscara va en el contenedor fijo para que no viaje con la malla. La
  // original borraba la mitad inferior; aquí solo la atenúa.
  return (
    <>
      <div className="absolute inset-0 overflow-hidden [mask-image:radial-gradient(ellipse_90%_60%_at_50%_20%,#000_70%,rgba(0,0,0,0.45)_100%)]">
        {/* Sobresale una celda por lado: al desplazarse no deja bordes vacíos. */}
        <div
          ref={ref}
          className="absolute bg-[linear-gradient(to_right,#64748b3a_1px,transparent_1px),linear-gradient(to_bottom,#64748b3a_1px,transparent_1px)] will-change-transform"
          style={{ inset: -CELDA, backgroundSize: `${CELDA}px ${CELDA}px` }}
        />
      </div>
      {/* Fuera de la máscara: la luz se ve igual en toda la pantalla. */}
      <canvas ref={luzRef} className="absolute inset-0 h-full w-full" />
    </>
  )
}

interface NoiseProps {
  patternSize?: number // lado del mosaico, en px
  patternRefreshInterval?: number // cuadros entre cada cambio
  patternAlpha?: number // 0–255
}

function Noise({ patternSize = 256, patternRefreshInterval = 4, patternAlpha = 18 }: NoiseProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const capa = ref.current
    const mosaico = document.createElement('canvas')
    mosaico.width = mosaico.height = patternSize
    const ctx = mosaico.getContext('2d')
    if (!capa || !ctx) return

    const img = ctx.createImageData(patternSize, patternSize)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = patternAlpha
    }
    ctx.putImageData(img, 0, 0)
    capa.style.backgroundImage = `url(${mosaico.toDataURL()})`

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let cuadro = 0
    let raf = 0
    const ciclo = () => {
      raf = requestAnimationFrame(ciclo)
      if (cuadro++ % patternRefreshInterval !== 0) return
      const x = Math.floor(Math.random() * patternSize)
      const y = Math.floor(Math.random() * patternSize)
      capa.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
    raf = requestAnimationFrame(ciclo)
    return () => cancelAnimationFrame(raf)
  }, [patternSize, patternRefreshInterval, patternAlpha])

  // Sobresale un mosaico por lado: al desplazarse nunca deja un borde vacío.
  return <div ref={ref} className="absolute" style={{ inset: -patternSize }} />
}

export default function NoiseGridBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-neutral-950"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_560px_at_50%_220px,#22d3ee33,transparent_70%)]" />
      <MallaEnMovimiento />
      <Noise />
    </div>
  )
}
