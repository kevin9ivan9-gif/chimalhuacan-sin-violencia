// Ficha con los datos de contacto de una institución, su fuente, fecha de consulta y estado.
// No lleva 'use dom': se usa DENTRO de los DOM components (Canalice y Fuentes y avisos).
import type { Institucion } from '@/lib/api';
import { alcance } from './alcance';

const POR_VERIFICAR = 'por verificar';

function Campo({ titulo, valor }: { titulo: string; valor: string }) {
  if (valor === 'No aplica') return null;
  const pendiente = valor === POR_VERIFICAR;
  return (
    <div>
      <dt>{titulo}</dt>
      <dd className={pendiente ? 'pendiente' : undefined}>{valor}</dd>
    </div>
  );
}

export default function FichaInstitucion({ institucion, titulo = true }: { institucion: Institucion; titulo?: boolean }) {
  const oficial = institucion.estado !== POR_VERIFICAR;
  return (
    <div className="ficha">
      <style>{alcance('.ficha', CSS)}</style>
      <div className="ficha-cabeza">
        {titulo && <p className="ficha-nombre">{institucion.nombre}</p>}
        <span className={`ficha-estado ${oficial ? 'oficial' : 'verificar'}`}>
          {oficial ? 'Sitio oficial' : 'Por verificar'}
        </span>
      </div>
      <dl>
        <Campo titulo="Teléfono" valor={institucion.telefono} />
        <Campo titulo="Dirección" valor={institucion.direccion} />
        <Campo titulo="Horario" valor={institucion.horario} />
        <Campo titulo="Correo" valor={institucion.correo} />
      </dl>
      {institucion.nota && <p className="ficha-nota">{institucion.nota}</p>}
      <p className="ficha-fuente">
        Fuente:{' '}
        {oficial ? (
          <a href={institucion.fuente_url} target="_blank" rel="noopener noreferrer">
            {institucion.fuente ?? institucion.fuente_url}
          </a>
        ) : (
          <span>{institucion.fuente ? `${institucion.fuente} (falta la dirección web)` : 'por verificar'}</span>
        )}
        {' · '}Consultada el {institucion.fecha_consulta}
      </p>
    </div>
  );
}

const CSS = `
.ficha{margin:14px 0 0;padding:14px;border:1px solid var(--line);border-radius:var(--radius-sm);background:var(--surface-2)}
.ficha-cabeza{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin:0 0 12px}
.ficha-nombre{margin:0;font-weight:600}
.ficha-estado{font-size:.75rem;font-weight:600;letter-spacing:.04em;text-transform:uppercase;padding:2px 10px;border-radius:999px;border:1px solid}
.ficha-estado.oficial{color:var(--ok);background:var(--okbg);border-color:var(--ok)}
.ficha-estado.verificar{color:var(--help-ink);background:var(--helpbg);border-color:var(--help)}
.ficha dl{display:grid;gap:14px;margin:0;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.ficha dt{font-size:.8rem;color:var(--muted);font-weight:600;letter-spacing:.03em;text-transform:uppercase}
.ficha dd{margin:2px 0 0;font-weight:600;font-size:.95rem;overflow-wrap:anywhere}
.ficha dd.pendiente{color:var(--muted);font-weight:400;font-style:italic}
.ficha-nota{margin:12px 0 0;font-size:.88rem}
.ficha-fuente{margin:8px 0 0;font-size:.8rem;color:var(--muted);overflow-wrap:anywhere}
.ficha a{color:var(--blue)}
`;
