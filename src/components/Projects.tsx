'use client';

import { Github, Globe, Package, ArrowUpRight } from 'lucide-react';
import Feature01, { type Feature01Item } from '@/components/ui/feature-01';

interface Enlace {
  etiqueta: string;
  url: string;
}

interface Proyecto {
  titulo: string;
  /** Qué es el proyecto, en una línea. */
  tipo: string;
  descripcion: string;
  etiquetas: string[];
  enlaces: Enlace[];
  icono: React.ReactNode;
  /** Vista previa del sitio (screenshot vía mShots). Si falta, se usa el icono. */
  imagen?: string;
}

/** Screenshot en vivo del sitio mediante el servicio mShots de WordPress. */
function preview(url: string): string {
  return `https://s.wordpress.com/mshots/v1/${encodeURIComponent(url)}?w=1280&h=800`;
}

const PROYECTOS: Proyecto[] = [
  {
    titulo: 'Bodega Ecole',
    tipo: 'API de Gestión de Inventario',
    descripcion:
      'API REST en NestJS/TypeScript sobre MySQL (TypeORM) con autenticación JWT, roles y documentación Swagger. Pipeline CI/CD en GitHub Actions con enfoque DevSecOps (Gitleaks, Trivy, CodeQL y Dependabot en cada push) e imagen Docker endurecida (build multi-stage, usuario no-root). Despliegue en la nube: backend en Render, MySQL gestionada en Aiven (SSL) y frontend React en Vercel.',
    etiquetas: [
      'NestJS',
      'TypeScript',
      'MySQL',
      'Docker',
      'GitHub Actions',
      'React',
    ],
    enlaces: [
      { etiqueta: 'Demo', url: 'https://bodega-eco.vercel.app' },
      { etiqueta: 'API', url: 'https://bodega-eco.onrender.com/docs' },
      { etiqueta: 'GitHub', url: 'https://github.com/bilibriann/bodega-ecole' },
    ],
    icono: <Package size={26} />,
    imagen: preview('https://bodega-eco.vercel.app'),
  },
  {
    titulo: 'Calvary Santiago',
    tipo: 'Sitio Institucional',
    descripcion:
      'Sitio web institucional para iglesia critiana. Next.js, React, TypeScript y Tailwind CSS con arquitectura MVC en el backend, diseño responsivo y despliegue en Hostinger.',
    etiquetas: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'MVC',
      'Hostinger',
    ],
    enlaces: [{ etiqueta: 'Web', url: 'https://calvarysantiago.cl/' }],
    icono: <Globe size={26} />,
    imagen: preview('https://calvarysantiago.cl/'),
  },
  {
    titulo: 'Marea Alta',
    tipo: 'Sitio Web Institucional',
    descripcion:
      'Sitio web institucional para cliente particular. Next.js, React, TypeScript y Tailwind CSS con arquitectura MVC en el backend, diseño responsivo y despliegue en Hostinger.',
    etiquetas: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'MVC',
      'Hostinger',
    ],
    enlaces: [{ etiqueta: 'Web', url: 'https://mareaalta-latam.com/' }],
    icono: <Globe size={26} />,
    imagen: preview('https://mareaalta-latam.com/'),
  },
  {
    titulo: 'Clinitaxi',
    tipo: 'Sitio Web Institucional',
    descripcion:
      'Sitio web institucional para empresa de taxímetros certificados. NestJS, React, TypeScript y Tailwind CSS con arquitectura modular MVC en el backend, diseño responsivo y despliegue en Hostinger.',
    etiquetas: [
      'NestJS',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'MVC',
      'Hostinger',
    ],
    // Sin URL todavía: sin `imagen`, la vista cae al icono como placeholder.
    enlaces: [],
    icono: <Globe size={26} />,
  },
  {
    titulo: 'ZINFRA Solutions',
    tipo: 'Sitio Web Corporativo',
    descripcion:
      'Sitio web corporativo para proveedor de equipos industriales en Chile. Next.js, React, TypeScript y Tailwind CSS con arquitectura MVC, productos organizados por línea (instrumentación, neumática, vapor y válvulas), catálogos PDF descargables, solicitud de cotización, diseño responsivo y despliegue en HostGator.',
    etiquetas: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'MVC',
      'HostGator',
    ],
    enlaces: [{ etiqueta: 'Web', url: 'https://www.zinfrasolutions.com/' }],
    icono: <Globe size={26} />,
    // Captura propia: mShots responde 403 para este dominio.
    imagen: '/zinfra-preview.jpg',
  },
];

const ITEMS: Feature01Item[] = PROYECTOS.map((proyecto, indice) => ({
  id: String(indice),
  titulo: proyecto.titulo,
  imagen: proyecto.imagen,
  icono: proyecto.icono,
  contenido: <Detalle proyecto={proyecto} />,
}));

export default function SeccionProyectos({ bg }: { bg: string }) {
  return (
    <section id="projects" className="py-16 sm:py-24" style={{ background: bg }}>
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6">
        <Feature01
          titulo="Mis proyectos"
          subtitulo="Proyectos"
          items={ITEMS}
          pie={<EnlaceGithub />}
        />
      </div>
    </section>
  );
}

/** Pie de la sección con enlace a GitHub. */
function EnlaceGithub() {
  return (
    <div className="mt-8 flex justify-center">
      <a
        href="https://github.com/bilibriann"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-xs transition-colors text-theme-fg-muted hover:text-theme-accent"
      >
        <Github size={14} />
        Ver más en GitHub
        <ArrowUpRight size={12} />
      </a>
    </div>
  );
}

/** Contenido desplegado: tipo, descripción, etiquetas y enlaces. */
function Detalle({ proyecto }: { proyecto: Proyecto }) {
  return (
    <>
      <p className="font-mono text-[0.8rem] mb-1.5 text-theme-accent">{proyecto.tipo}</p>
      <p className="font-mono text-[clamp(0.78rem,0.92vw,0.84rem)] leading-[1.75] mb-3 text-theme-fg-muted">
        {proyecto.descripcion}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {proyecto.etiquetas.map((etiqueta) => (
          <span
            key={etiqueta}
            className="font-mono text-[0.7rem] px-2 py-0.5 rounded-sm text-theme-fg-muted border border-theme-border bg-theme-bg-alt"
          >
            {etiqueta}
          </span>
        ))}
      </div>

      {/* Enlaces del proyecto (Demo / API / GitHub / Web) */}
      {proyecto.enlaces.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3">
          {proyecto.enlaces.map((enlace) => (
            <a
              key={enlace.url}
              href={enlace.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[0.8rem] font-medium transition-colors text-theme-accent hover:text-theme-fg"
            >
              {enlace.etiqueta}
              <ArrowUpRight size={13} />
            </a>
          ))}
        </div>
      )}
    </>
  );
}
