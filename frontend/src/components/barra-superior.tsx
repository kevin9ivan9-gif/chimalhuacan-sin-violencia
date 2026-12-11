// Barra superior de TODA la app: la franja de emergencia (911 y 089) y la barra con el logo.
// Queda fija arriba al desplazarse. Cada pantalla pone sus propios enlaces en `children`.
// No lleva 'use dom': se usa DENTRO de los DOM components.
import type { ReactNode } from 'react';

import { alcance } from './alcance';
import Logo from './logo';

type Props = {
  llamar: (numero: string) => Promise<void>;
  children?: ReactNode;
};

export default function BarraSuperior({ llamar, children }: Props) {
  return (
    <header className="barra-superior">
      <style>{alcance('.barra-superior', CSS)}</style>
      <div className="urgente" role="region" aria-label="Emergencias">
        <div className="barra-contenedor urgente-fila">
          <p>
            <strong className="largo">¿Estás en peligro ahora?</strong>
            <strong className="corto">¿En peligro?</strong>
            <span className="largo"> No esperes.</span>
          </p>
          <div className="urgente-botones">
            <button type="button" className="tel tel-fuerte" onClick={() => llamar('911')} aria-label="Llamar al 911">
              <span className="largo">Llamar al </span>911
            </button>
            <button type="button" className="tel" onClick={() => llamar('089')} aria-label="Denuncia anónima al 089">
              <span className="largo">Denuncia anónima </span>089
            </button>
          </div>
        </div>
      </div>
      <div className="nav">
        <div className="barra-contenedor nav-fila">
          <Logo />
          <div className="nav-derecha">{children}</div>
        </div>
      </div>
    </header>
  );
}

const CSS = `
.barra-superior{position:sticky;top:0;z-index:40;background:rgba(29,25,21,.9);border-bottom:1px solid var(--linea);
  -webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2)}
.barra-contenedor{width:100%;max-width:var(--ancho-pagina);margin:0 auto;padding:0 16px}
@media (min-width:760px){.barra-contenedor{padding:0 40px}}

/* Franja de emergencia: lo más visible de cada pantalla */
.urgente{background:var(--acento-suave);border-bottom:1px solid var(--linea)}
.urgente-fila{display:flex;align-items:center;justify-content:space-between;gap:8px 20px;min-height:52px;padding-top:6px;padding-bottom:6px}
.urgente p{margin:0;font-size:.98rem;color:var(--titulo);max-width:none}
.urgente-botones{display:flex;gap:8px;flex:none}
.tel{min-height:40px;padding:6px 14px;border-radius:var(--radio-chico);border:1.5px solid var(--acento);background:transparent;color:var(--acento);
  font:700 .98rem/1.1 var(--letra-texto);cursor:pointer;white-space:nowrap;transition:background-color .2s ease,transform .2s var(--curva),box-shadow .2s ease}
.tel:hover{transform:translateY(-1px);box-shadow:0 10px 22px -14px var(--acento)}
.tel:not(.tel-fuerte):hover{background:var(--superficie)}
.tel-fuerte{background:var(--acento);color:var(--sobre-acento)}
.tel-fuerte:hover{background:var(--acento-hover)}
.corto{display:none}
@media (max-width:599px){.largo{display:none}.corto{display:inline}.tel{min-width:64px;min-height:42px;padding:6px 12px;font-size:1.05rem}}

/* Barra con el logo */
.nav-fila{display:flex;align-items:center;gap:12px;min-height:60px;position:relative}
@media (min-width:720px){.nav-fila{min-height:68px}}
.logo{color:var(--titulo);flex:none}
.logo-lema{font-family:var(--letra-titulo);font-weight:600;font-size:1.2rem;letter-spacing:0}
.logo-lugar{color:var(--tinta-suave);opacity:1}
.nav-derecha{display:flex;align-items:center;gap:8px;margin-left:auto;min-width:0}
`;
