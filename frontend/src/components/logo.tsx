// Logotipo de "Chimalhuacán sin violencia": un escudo (protección) con un corazón (cuidado).
// Es SVG dibujado aquí mismo, sin imágenes externas. Usa currentColor para verse bien
// sobre fondo claro u oscuro. No lleva 'use dom': se usa dentro de los DOM components.

type Props = { tamano?: 'normal' | 'grande' };

export default function Logo({ tamano = 'normal' }: Props) {
  return (
    <span className={`logo logo-${tamano}`}>
      <style>{CSS}</style>
      <svg className="logo-marca" viewBox="0 0 40 44" aria-hidden="true" focusable="false">
        <path
          d="M20 2 L36 8 V20 C36 31 29 38.5 20 42 C11 38.5 4 31 4 20 V8 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M20 31 C14 26.5 11.5 23.3 11.5 20 C11.5 17.4 13.4 15.5 15.8 15.5 C17.6 15.5 19 16.5 20 18 C21 16.5 22.4 15.5 24.2 15.5 C26.6 15.5 28.5 17.4 28.5 20 C28.5 23.3 26 26.5 20 31 Z"
          fill="currentColor"
        />
      </svg>
      <span className="logo-texto">
        <span className="logo-lugar">Chimalhuacán</span>
        <span className="logo-lema">sin violencia</span>
      </span>
    </span>
  );
}

const CSS = `
.logo{display:inline-flex;align-items:center;gap:10px;color:inherit;line-height:1}
.logo-marca{width:30px;height:33px;flex:none}
.logo-texto{display:flex;flex-direction:column;gap:3px}
.logo-lugar{color:var(--tinta-suave);font:700 .68rem/1 var(--sans);letter-spacing:.12em;text-transform:uppercase;opacity:.85}
.logo-lema{font:600 1.2rem/1 var(--letra-titulo);color:var(--titulo)}
.logo-grande .logo-marca{width:40px;height:44px}
.logo-grande .logo-lugar{font-size:.78rem}
.logo-grande .logo-lema{font-size:1.45rem}
`;
