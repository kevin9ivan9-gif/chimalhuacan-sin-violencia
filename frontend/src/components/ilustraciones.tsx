// Ilustraciones de línea fina, dibujadas aquí mismo en SVG (sin imágenes ni personas).
// Usan las clases .ilus, .t-* (trazos) y .r-* (rellenos) de estilo-base.tsx.
// No lleva 'use dom': se usa DENTRO de los DOM components. Todas son decorativas (aria-hidden).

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
