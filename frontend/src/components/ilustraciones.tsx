// Ilustraciones de línea fina, dibujadas aquí mismo en SVG (sin imágenes ni personas).
// Usan las clases .ilus, .t-* (trazos) y .r-* (rellenos) de estilo-base.tsx.
// No lleva 'use dom': se usa DENTRO de los DOM components. Todas son decorativas (aria-hidden).

import type { ReactNode } from 'react';

type Props = { className?: string };

const base = (className?: string) => `ilus${className ? ` ${className}` : ''}`;

// Escudo del logo con corazón; se reutiliza dentro de otras ilustraciones.
function EscudoCorazonTrazo({ x = 0, y = 0, escala = 1 }: { x?: number; y?: number; escala?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <path className="t-principal" d="M30 2 L54 11 V30 C54 47 44 58 30 64 C16 58 6 47 6 30 V11 Z" />
      <path className="r-acento" d="M30 46 C21 39.5 17.5 35 17.5 30 C17.5 26.4 20.2 23.8 23.6 23.8 C26.2 23.8 28.4 25.3 30 27.6 C31.6 25.3 33.8 23.8 36.4 23.8 C39.8 23.8 42.5 26.4 42.5 30 C42.5 35 39 39.5 30 46 Z" />
    </g>
  );
}

// Portada: un camino que sube hacia una casa, con el escudo.
export function Camino({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 360 300" aria-hidden="true" focusable="false">
      <circle className="r-sol" cx="278" cy="62" r="26" />
      <path className="t-tinta" d="M0 214 C60 186 104 176 160 188 C214 200 262 170 360 150" />
      <path className="t-tenue" d="M0 246 C80 228 150 232 214 242 C268 250 316 238 360 226" />
      <path className="t-principal" d="M70 300 C92 268 150 262 168 240 C186 218 150 206 176 190 C196 178 222 182 236 170" />
      <path className="t-punteado" d="M112 300 C132 274 182 268 196 244 C210 222 180 210 198 196 C212 186 232 188 244 176" />
      <g><path className="t-titulo" d="M226 168 L246 150 L266 168" /><path className="t-titulo" d="M230 165 V190 H262 V165" /><path className="t-titulo" d="M242 190 V177 H250 V190" /></g>
      <EscudoCorazonTrazo x={52} y={72} />
      <path className="t-principal" d="M300 214 q3 -10 6 0 M310 210 q3 -12 6 0 M40 236 q3 -10 6 0 M50 233 q3 -12 6 0" />
    </svg>
  );
}

// Acceso (iniciar sesión, registro): puerta de casa abierta con el escudo y un camino que llega.
export function Puerta({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 300 240" aria-hidden="true" focusable="false">
      <path className="t-tenue" d="M0 200 C70 186 140 190 210 198 C250 202 280 198 300 194" />
      <path className="t-titulo" d="M118 96 L170 52 L222 96" />
      <path className="t-titulo" d="M128 90 V196 H212 V90" />
      <path className="t-principal" d="M156 196 V140 H186 V196" />
      <path className="t-principal" d="M186 140 L200 148 V200" />
      <circle className="r-acento" cx="180" cy="170" r="2.5" />
      <path className="t-punteado" d="M20 232 C60 220 110 214 156 200" />
      <EscudoCorazonTrazo x={30} y={60} escala={0.9} />
      <circle className="r-sol" cx="250" cy="44" r="18" />
    </svg>
  );
}

// Detecte: una libreta con renglones y una lupa.
export function Libreta({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 220 200" aria-hidden="true" focusable="false">
      <path className="t-titulo" d="M40 24 H150 V176 H40 Z" />
      <path className="t-tenue" d="M40 24 V176 M52 24 V176" />
      <path className="t-tinta" d="M66 56 H134 M66 80 H134 M66 104 H120 M66 128 H128" />
      <path className="t-acento" d="M66 56 l6 6 l10 -12" />
      <circle className="t-principal" cx="152" cy="132" r="26" />
      <path className="t-principal" d="M171 151 L196 176" />
    </svg>
  );
}

// Oriente: una brújula sobre un camino.
export function Brujula({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 220 200" aria-hidden="true" focusable="false">
      <path className="t-tenue" d="M0 176 C60 162 120 168 220 156" />
      <path className="t-punteado" d="M40 200 C70 176 120 176 150 150" />
      <circle className="t-titulo" cx="110" cy="80" r="52" />
      <circle className="t-tenue" cx="110" cy="80" r="40" />
      <path className="r-principal" d="M110 44 L122 80 L110 116 L98 80 Z" />
      <path className="r-acento" d="M110 44 L122 80 L98 80 Z" />
      <path className="t-tinta" d="M110 22 V30 M110 130 V138 M52 80 H60 M160 80 H168" />
    </svg>
  );
}

// Canalice: dos casas unidas por un puente y una flecha.
export function Puente({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 240 180" aria-hidden="true" focusable="false">
      <path className="t-titulo" d="M14 92 L42 68 L70 92 M20 88 V140 H64 V88" />
      <path className="t-titulo" d="M170 92 L198 68 L226 92 M176 88 V140 H220 V88" />
      <path className="t-principal" d="M64 120 C100 92 140 92 176 120" />
      <path className="t-tenue" d="M64 140 C100 116 140 116 176 140" />
      <path className="t-tenue" d="M90 108 V128 M120 101 V122 M150 108 V128" />
      <path className="t-acento" d="M104 72 H140 M130 62 L140 72 L130 82" />
      <path className="t-tenue" d="M0 150 H240" />
    </svg>
  );
}

// Dé seguimiento: un sendero con marcas de avance.
export function Sendero({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 240 180" aria-hidden="true" focusable="false">
      <path className="t-punteado" d="M10 160 C60 150 50 110 100 104 C150 98 140 60 190 50 C210 46 224 40 232 30" />
      <circle className="r-principal" cx="22" cy="158" r="7" />
      <circle className="r-principal" cx="100" cy="104" r="7" />
      <circle className="r-sol" cx="190" cy="50" r="9" />
      <path className="t-titulo" d="M214 34 V6 M214 8 H232 L226 15 L232 22 H214" />
      <path className="t-tenue" d="M0 176 H240" />
    </svg>
  );
}

// Indicadores: barras sobre cerros, sin datos reales.
export function Grafica({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 240 180" aria-hidden="true" focusable="false">
      <path className="t-tenue" d="M0 160 C60 146 120 152 240 140" />
      <path className="t-tinta" d="M30 150 V30 M30 150 H220" />
      <path className="r-principal" d="M52 150 V110 H74 V150 Z" />
      <path className="r-principal" d="M92 150 V84 H114 V150 Z" />
      <path className="r-sol" d="M132 150 V64 H154 V150 Z" />
      <path className="r-principal" d="M172 150 V96 H194 V150 Z" />
      <path className="t-acento" d="M58 100 L100 74 L140 52 L184 86" />
    </svg>
  );
}

// Cambiar contraseña: una llave y un candado.
export function Llave({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 220 180" aria-hidden="true" focusable="false">
      <path className="t-titulo" d="M120 84 V62 a30 30 0 0 1 60 0 V84" />
      <path className="t-titulo" d="M110 84 H190 V150 H110 Z" />
      <circle className="r-acento" cx="150" cy="112" r="6" />
      <path className="t-acento" d="M150 118 V132" />
      <circle className="t-principal" cx="46" cy="110" r="18" />
      <path className="t-principal" d="M64 110 H100 M86 110 V122 M96 110 V118" />
    </svg>
  );
}

// Panel de personal: un portapapeles con casillas.
export function Portapapeles({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 220 200" aria-hidden="true" focusable="false">
      <path className="t-titulo" d="M50 30 H170 V184 H50 Z" />
      <path className="t-principal" d="M86 20 H134 V40 H86 Z" />
      <path className="t-tinta" d="M72 70 h14 v14 h-14 Z M72 104 h14 v14 h-14 Z M72 138 h14 v14 h-14 Z" />
      <path className="t-acento" d="M74 76 l4 4 l8 -10 M74 110 l4 4 l8 -10" />
      <path className="t-tenue" d="M98 77 H150 M98 111 H150 M98 145 H140" />
    </svg>
  );
}

// Iconos de los tres niveles del violentómetro (mismo trazo)
export function IconoCuidado({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path className="t-titulo" d="M4 24 C10 14 17 10 24 10 C31 10 38 14 44 24 C38 34 31 38 24 38 C17 38 10 34 4 24 Z" />
      <circle className="t-principal" cx="24" cy="24" r="7" />
      <circle className="r-acento" cx="24" cy="24" r="2.5" />
    </svg>
  );
}

export function IconoReacciona({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path className="t-titulo" d="M16 26 V12 a3 3 0 0 1 6 0 V22 M22 22 V9 a3 3 0 0 1 6 0 V22 M28 22 V11 a3 3 0 0 1 6 0 V25" />
      <path className="t-titulo" d="M34 25 V18 a3 3 0 0 1 6 0 V30 C40 38 34 44 26 44 C19 44 15 40 12 34 L8 26 a3 3 0 0 1 5 -3 L16 27" />
    </svg>
  );
}

export function IconoAyuda({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path className="t-titulo" d="M6 26 C6 36 14 43 24 43 C34 43 42 36 42 26" />
      <path className="t-titulo" d="M6 26 C9 24 12 25 14 28 M42 26 C39 24 36 25 34 28" />
      <path className="r-acento" d="M24 32 C18.5 28 16 25 16 22 C16 19.6 17.9 17.8 20.2 17.8 C21.9 17.8 23.2 18.7 24 20.1 C24.8 18.7 26.1 17.8 27.8 17.8 C30.1 17.8 32 19.6 32 22 C32 25 29.5 28 24 32 Z" />
    </svg>
  );
}

// Portada (grande): amanecer sobre el cerro, con casas, un camino que avanza y el escudo.
// Todo va dentro de una ventana redonda; el fondo usa un degradado con los colores del tema.
export function Amanecer({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 480 420" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="amanecer-cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--acento-suave)' }} />
          <stop offset=".55" style={{ stopColor: 'var(--papel-2)' }} />
          <stop offset="1" style={{ stopColor: 'var(--principal-suave)' }} />
        </linearGradient>
        <radialGradient id="amanecer-halo">
          <stop offset="0" style={{ stopColor: 'var(--acento)', stopOpacity: 0.35 }} />
          <stop offset="1" style={{ stopColor: 'var(--acento)', stopOpacity: 0 }} />
        </radialGradient>
        <clipPath id="amanecer-ventana"><circle cx="240" cy="210" r="182" /></clipPath>
      </defs>
      <circle cx="240" cy="210" r="182" style={{ fill: 'url(#amanecer-cielo)' }} />
      <g clipPath="url(#amanecer-ventana)">
        <circle cx="318" cy="150" r="78" style={{ fill: 'url(#amanecer-halo)' }} />
        <circle className="r-sol" cx="318" cy="150" r="30" />
        <path className="t-tinta" d="M150 98 l8 6 l8 -6 M180 82 l6 5 l6 -5" />
        {/* Cerro grande y cerro de atrás */}
        <path style={{ fill: 'var(--superficie-2)' }} className="t-tenue" d="M20 300 C90 230 150 196 210 214 C262 230 300 268 350 262 C400 256 430 236 470 250 V420 H20 Z" />
        <path style={{ fill: 'var(--superficie)' }} className="t-tinta" d="M40 330 C110 286 170 274 236 290 C300 306 350 300 420 284 C440 280 456 280 470 282 V420 H40 Z" />
        {/* Casas sobre el cerro */}
        <g>
          <path className="t-titulo" d="M232 286 L250 270 L268 286 M236 283 V304 H264 V283" />
          <rect className="r-acento" x="246" y="290" width="7" height="7" rx="1" />
          <path className="t-titulo" d="M282 292 L296 280 L310 292 M285 290 V306 H307 V290" />
          <path className="t-tinta" d="M198 296 L210 286 L222 296 M201 294 V308 H219 V294" />
        </g>
        {/* Camino que sube hasta las casas */}
        <path className="t-principal" d="M150 420 C170 386 226 380 236 350 C246 322 220 318 246 306" />
        <path className="t-punteado" d="M196 420 C214 392 262 384 270 356 C278 330 256 324 276 312" />
        <path className="t-principal" d="M96 352 q3 -10 6 0 M106 348 q3 -12 6 0 M380 330 q3 -10 6 0 M390 326 q3 -12 6 0" />
      </g>
      <circle className="t-tenue" cx="240" cy="210" r="182" />
      <circle className="t-tenue" cx="240" cy="210" r="198" strokeDasharray="2 10" />
      <EscudoCorazonTrazo x={40} y={58} escala={1.1} />
      <circle className="r-principal" cx="440" cy="84" r="6" />
      <circle className="r-acento" cx="420" cy="380" r="4" />
    </svg>
  );
}

// Iconos de los seis pasos de la portada (mismo trazo fino).
const TRAZOS_DE_PASO: Record<number, ReactNode> = {
  1: (<><path className="t-titulo" d="M10 8 H30 V40 H10 Z" /><path className="t-tinta" d="M15 16 H25 M15 22 H25 M15 28 H21" /><circle className="t-principal" cx="31" cy="29" r="7" /><path className="t-principal" d="M36 34 L42 40" /></>),
  2: (<><path className="t-titulo" d="M6 32 A18 18 0 0 1 42 32" /><path className="t-tenue" d="M12 32 A12 12 0 0 1 36 32" /><path className="t-acento" d="M24 32 L33 20" /><circle className="r-acento" cx="24" cy="32" r="3" /></>),
  3: (<><circle className="t-titulo" cx="24" cy="24" r="17" /><path className="r-principal" d="M24 11 L28 24 L24 37 L20 24 Z" /><path className="r-acento" d="M24 11 L28 24 L20 24 Z" /></>),
  4: (<><path className="t-titulo" d="M4 26 L12 19 L20 26 M6 24 V38 H18 V24" /><path className="t-titulo" d="M28 26 L36 19 L44 26 M30 24 V38 H42 V24" /><path className="t-principal" d="M18 32 C22 26 26 26 30 32" /><path className="t-acento" d="M19 12 H29 M26 9 L29 12 L26 15" /></>),
  5: (<><path className="t-punteado" d="M6 40 C16 38 14 28 24 26 C34 24 32 14 40 12" /><circle className="r-principal" cx="8" cy="40" r="3.5" /><circle className="r-sol" cx="24" cy="26" r="4" /><path className="t-titulo" d="M38 14 V4 M38 5 H46 L43 8 L46 11 H38" /></>),
  6: (<><path className="t-tinta" d="M8 40 H42 M8 40 V8" /><path className="r-principal" d="M13 40 V30 H19 V40 Z M23 40 V22 H29 V40 Z" /><path className="r-sol" d="M33 40 V14 H39 V40 Z" /><path className="t-acento" d="M14 26 L26 18 L36 10" /></>),
};

export function IconoPaso({ numero, className }: Props & { numero: number }) {
  return (
    <svg className={base(className)} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {TRAZOS_DE_PASO[numero]}
    </svg>
  );
}

// Estado vacío («Aún no tienes casos»): un brote que nace junto a un camino punteado.
export function Brote({ className }: Props) {
  return (
    <svg className={base(className)} viewBox="0 0 240 170" aria-hidden="true" focusable="false">
      <ellipse cx="120" cy="150" rx="86" ry="10" style={{ fill: 'var(--superficie-2)' }} />
      <path className="t-tenue" d="M20 150 H220" />
      <path className="t-punteado" d="M30 160 C70 150 90 156 118 150" />
      <path className="t-principal" d="M120 150 V92" />
      <path className="r-principal" d="M120 112 C100 112 86 98 84 78 C104 78 118 92 120 112 Z" />
      <path className="r-principal" d="M120 100 C122 80 138 66 160 66 C158 88 142 100 120 100 Z" />
      <circle className="r-sol" cx="186" cy="40" r="14" />
      <path className="t-tinta" d="M60 54 l6 5 l6 -5 M82 40 l5 4 l5 -4" />
    </svg>
  );
}
