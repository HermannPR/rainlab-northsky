/* Ficha técnica — arma las tablas con los mismos datos de producto que la página principal. */

const money = new Intl.NumberFormat('es-ES');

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
  ['Volumen de almacenamiento', 'Cifra de referencia'],
  ['Diámetro del orificio', 'Pendiente de cálculo'],
  ['Caudal de salida', 'Pendiente de cálculo'],
  ['Balance hidráulico entre módulos', 'No validado'],
  ['Selección vegetal', 'Ilustrativa'],
  ['Prestaciones certificadas', 'No verificadas'],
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
}
