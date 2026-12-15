// Reglas de cupo en el navegador. Es una copia de ffAsignar_ / ffValidarHueco_ en apps-script/Comun.gs:
// la web la usa para pintar los horarios al instante y el servidor vuelve a comprobar todo al reservar.

export type Reglas = {
  planes: Record<string, { min: number; precio: number }>;
  margen: number;
  paso: number;
  antelacion: number;
  maxPilotos: number;
  maxAcomp: number;
  simuladores: string[];
  simMaster: string;
  planMaster: string;
};
export type Fecha = { fecha: string; abre: number; cierra: number; nota: string };
export type Config = { ok: true; reglas: Reglas; fechas: Fecha[] };
export type Dia = {
  ok: true;
  fecha: string;
  horario: { abre: number; cierra: number } | null;
  ocupado: Record<string, [number, number][]>;
  ahora: { fecha: string; min: number };
};
export type Piloto = { nombre: string; plan: string };
export type EstadoHueco = 'libre' | 'ocupado' | 'sincupo' | 'tarde';

const dur = (r: Reglas, plan: string) => r.planes[plan].min + r.margen;

export function asignar(pilotos: Piloto[], ini: number, ocup: Dia['ocupado'], r: Reglas): string[] | null {
  const usados = new Set<string>();
  const res: string[] = [];
  const orden = pilotos.map((_, i) => i).sort((a, b) => dur(r, pilotos[b].plan) - dur(r, pilotos[a].plan));
  const resto = r.simuladores.filter((s) => s !== r.simMaster);
  const libre = (sim: string, a: number, b: number) =>
    !usados.has(sim) && (ocup[sim] ?? []).every(([s, e]) => b <= s || a >= e);
  const bt = (k: number): boolean => {
    if (k === orden.length) return true;
    const i = orden[k];
    const p = pilotos[i];
    const fin = ini + dur(r, p.plan);
    for (const s of p.plan === r.planMaster ? [r.simMaster, ...resto] : resto) {
      if (!libre(s, ini, fin)) continue;
      usados.add(s); res[i] = s;
      if (bt(k + 1)) return true;
      usados.delete(s);
    }
    return false;
  };
  return bt(0) ? res : null;
}

const diasEntre = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

/** Horas de inicio del día con su estado para el grupo elegido. */
export function huecos(dia: Dia, pilotos: Piloto[], r: Reglas): { min: number; estado: EstadoHueco }[] {
  const h = dia.horario;
  if (!h || !pilotos.length) return [];
  const maxDur = Math.max(...pilotos.map((p) => dur(r, p.plan)));
  const corto = Math.min(...Object.keys(r.planes).map((k) => dur(r, k)));
  const offset = diasEntre(dia.ahora.fecha, dia.fecha) * 1440 - dia.ahora.min;
  const out: { min: number; estado: EstadoHueco }[] = [];
  for (let t = h.abre; t + maxDur <= h.cierra; t += r.paso) {
    let estado: EstadoHueco;
    if (offset + t < r.antelacion) estado = 'tarde';
    else if (asignar(pilotos, t, dia.ocupado, r)) estado = 'libre';
    // "Ocupado" = no cabe ni un vuelo corto en ningún simulador; si no, falta cupo para este grupo.
    else if (!asignar([{ nombre: '', plan: Object.keys(r.planes).find((k) => dur(r, k) === corto)! }], t, dia.ocupado, r)) estado = 'ocupado';
    else estado = 'sincupo';
    out.push({ min: t, estado });
  }
  return out;
}

export const hora12 = (min: number) => {
  const h = Math.floor(min / 60);
  return `${h % 12 || 12}:${String(min % 60).padStart(2, '0')} ${h >= 12 ? 'p. m.' : 'a. m.'}`;
};
export const hhmm = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
