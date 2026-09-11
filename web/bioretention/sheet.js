/* Ficha técnica — arma las tablas con los mismos datos de producto que la página principal. */

import { geometry, orificeFlow } from './technical.js?v=1';
const money = new Intl.NumberFormat('es-ES');
const number = (n, digits = 2) => new Intl.NumberFormat('es-ES', {minimumFractionDigits: digits, maximumFractionDigits: digits}).format(n);

const FALLBACK = {
  master_variant: 'M',
  variants: {
    S: { length: 0.8, width: 0.8, height: 0.6, reference_storage_liters: 40 },
    M: { length: 1.2, width: 0.8, height: 0.6, reference_storage_liters: 75 },
    L: { length: 1.6, width: 1.0, height: 0.6, reference_storage_liters: 150 },
  },
  layers: {
    freeboard: 0.05,
    substrate: 0.28,
    transition: 0.01,
    gravel: 0.08,
    storage_chamber: 0.14,
    structural_base: 0.04,
  },
};

const LAYER_NAMES = [
  ['freeboard', 'Francobordo'],
  ['substrate', 'Sustrato'],
  ['transition', 'Transición'],
  ['gravel', 'Grava de drenaje'],
  ['storage_chamber', 'Cámara de almacenamiento'],
  ['structural_base', 'Base estructural'],
];

const STATUS = [
  ['Dimensiones exteriores', 'Definidas'],
  ['Espesor de capas', 'Definidas'],
  ['Volumen de cámara', 'Calculado por geometría'],
  ['Dimensiones del dren', 'Medidas del modelo digital'],
  ['Caudal por orificio', 'Estimación teórica por escenario'],
];

const cm = (m) => money.format(Math.round(m * 100));
const mm = (m) => `${money.format(Math.round(m * 1000))} mm`;

function cell(text, tag = 'td') {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

export async function renderSheet() {
  let product = FALLBACK;
  try {
    const res = await fetch('data/product.json');
    if (res.ok) product = await res.json();
  } catch (err) {
    console.warn('RainLab sheet: using fallback data', err);
  }

  const sizes = document.getElementById('sheet-sizes');
  if (sizes) {
    sizes.replaceChildren(
      ...['S', 'M', 'L'].map((key) => {
        const v = product.variants[key];
        const tr = document.createElement('tr');
        const name = cell(key === product.master_variant ? `${key} · referencia` : key, 'th');
        name.scope = 'row';
        tr.append(
          name,
          cell(`${cm(v.length)} cm`),
          cell(`${cm(v.width)} cm`),
          cell(`${cm(v.height)} cm`),
          cell(`≈ ${money.format(v.reference_storage_liters)} L`)
        );
        return tr;
      })
    );
  }

  const layers = document.getElementById('sheet-layers');
  if (layers) {
    layers.replaceChildren(
      ...LAYER_NAMES.map(([key, label]) => {
        const tr = document.createElement('tr');
        const name = cell(label, 'th');
        name.scope = 'row';
        tr.append(name, cell(mm(product.layers[key])));
        return tr;
      })
    );
  }

  const status = document.getElementById('sheet-status');
  if (status) {
    status.replaceChildren(
      ...STATUS.map(([label, value]) => {
        const tr = document.createElement('tr');
        const name = cell(label, 'th');
        name.scope = 'row';
        tr.append(name, cell(value));
        return tr;
      })
    );
  }

  try {
    const res = await fetch('data/technical.json?v=1');
    if (!res.ok) throw new Error('No se pudieron cargar los datos de cálculo.');
    const g = await res.json();
    const variants = ['S', 'M', 'L'];
    const values = variants.map(key => geometry(product.variants[key], product.layers, g));
    const row = (label, texts) => {const tr = document.createElement('tr'); const th = cell(label, 'th'); th.scope = 'row'; tr.append(th, ...texts.map(t => cell(t))); return tr;};
    const rows = [
      ['Superficie de apoyo', v => `${number(v.footprint)} m²`],
      ['Largo interior', v => `${number(v.innerLength * 1000, 0)} mm`],
      ['Ancho interior', v => `${number(v.innerWidth * 1000, 0)} mm`],
      ['Cámara inferior · volumen bruto', v => `${number(v.grossChamberLiters, 1)} L`],
      ['Agua dibujada · lámina de 90 mm', v => `${number(v.illustratedWaterLiters, 1)} L`],
      ['Dren · recorrido horizontal', v => `${number(v.drainRun * 1000, 0)} mm`],
      ['Dren · pendiente geométrica', v => `${number(v.drainSlopePercent)} %`],
    ];
    document.querySelector('#sheet-calculations').replaceChildren(...rows.map(([label, fn]) => row(label, values.map(fn))));
    document.querySelector('#sheet-drain').textContent = `Dren representado: Ø exterior ${number(g.pipe_od * 1000, 0)} mm, pared ${number(g.pipe_wall * 1000, 0)} mm y Ø interior calculado ${number(values[0].pipeID * 1000, 0)} mm. Desnivel de ${number(g.underdrain_drop * 1000, 0)} mm hacia la cámara; ${g.perforation_count} perforaciones de Ø ${number(g.perforation_diameter * 1000, 0)} mm. Son dimensiones de la geometría, no una selección comercial de tubería.`;
    const head = values[0].head;
    document.querySelector('#sheet-flow').replaceChildren(...g.scenario_diameters_mm.map(d => {
      const q = orificeFlow(d / 1000, head, g.discharge_coefficient);
      return row(`${number(d, 0)} mm`, [`${number(q * 1000, 4)} L/s`, `${number(q * 60000, 2)} L/min`]);
    }));
    document.querySelector('#sheet-head').textContent = `H = base + lámina de agua − cota del eje de salida = 40 + 90 − 75 = ${number(head * 1000, 0)} mm. Esta carga es la misma en S, M y L; a igual orificio y carga, el caudal es el mismo, aunque el volumen de cada módulo cambie.`;
  } catch (error) {
    document.querySelector('#sheet-calculation-error').textContent = error.message;
  }
}
