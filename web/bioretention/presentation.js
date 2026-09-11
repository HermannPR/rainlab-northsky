const fmt = new Intl.NumberFormat('es-ES');
const decimal = (n) => n.toFixed(2).replace('.', ',');

async function setupBusiness() {
  const response = await fetch('data/business.json');
  if (!response.ok) throw new Error('No se pudieron cargar las proyecciones.');
  const data = await response.json();
  const items = [
    ['Inversión inicial', fmt.format(data.initial_investment)],
    ['Inversión fija', fmt.format(data.fixed_investment)],
    ['Capital de trabajo', fmt.format(data.working_capital)],
    ['Margen bruto', `${data.gross_margin_percent} %`],
  ];
  const metrics = document.querySelector('#business-metrics');
  for (const [label, value] of items) {
    const item = document.createElement('div');
    const dt = document.createElement('dt'); dt.textContent = label;
    const dd = document.createElement('dd'); dd.textContent = value;
    item.append(dt, dd); metrics.append(item);
  }
  document.querySelector('#business-payback').textContent = `${decimal(data.payback_years)} años`;
  document.querySelector('#business-irr').textContent = `${decimal(data.irr_percent)} %`;
  document.querySelector('#business-npv').textContent = `${decimal(data.npv / 1e6)} M`;
  const table = document.querySelector('#projection-rows');
  const chart = document.querySelector('#projection-chart');
  for (const row of data.projection) {
    const tr = document.createElement('tr');
    for (const value of [row.year, `C$ ${fmt.format(row.sales)}`, `C$ ${fmt.format(row.net_income)}`]) {
      const td = document.createElement('td'); td.textContent = value; tr.append(td);
    }
    table.append(tr);
    const bar = document.createElement('div'); bar.className = 'projection-year';
    const sales = document.createElement('span'); sales.className = 'sales-bar'; sales.style.height = `${row.sales / 2760000 * 100}%`;
    const profit = document.createElement('span'); profit.className = 'profit-bar'; profit.style.height = `${row.net_income / 2760000 * 100}%`;
    const year = document.createElement('small'); year.textContent = row.year;
    bar.append(sales, profit, year); chart.append(bar);
  }
}

async function setupFinder() {
  const response = await fetch('data/product.json');
  if (!response.ok) throw new Error('No se pudieron cargar las dimensiones.');
  const product = await response.json();
  const form = document.querySelector('#project-finder');
  const result = document.querySelector('#finder-result');
  const size = form.elements.namedItem('size');
  const recommendation = { compact: 'S', medium: 'M', large: 'L' };
  let manualSize = false;
  function selection() {
    const values = new FormData(form);
    const variant = values.get('size');
    const v = product.variants[variant];
    const application = form.elements.namedItem('application');
    const project = form.elements.namedItem('project');
    return { variant, v, project: project.selectedOptions[0].textContent, application: application.selectedOptions[0].textContent, values };
  }
  function update(event) {
    if (event?.target === size) manualSize = true;
    if (event?.target.name === 'space') manualSize = false;
    const values = new FormData(form);
    if (!manualSize && values.get('space')) size.value = recommendation[values.get('space')];
    const complete = values.get('project') && values.get('space') && values.get('application');
    result.hidden = !complete;
    if (!complete) return;
    const {variant, v, application, project} = selection();
    document.querySelector('#finder-model').textContent = `RainLab ${variant}`;
    document.querySelector('#finder-dimensions').textContent = `${decimal(v.length)} × ${decimal(v.width)} × ${decimal(v.height)} m · largo × ancho × alto`;
    document.querySelector('#finder-storage').textContent = `≈ ${fmt.format(v.reference_storage_liters)} L de almacenamiento de referencia`;
    document.querySelector('#finder-context').textContent = `${project} · ${application}`;
    document.querySelector('#finder-view').dataset.variant = variant;
  }
  form.addEventListener('change', update);
  document.querySelector('#finder-view').addEventListener('click', (event) => {
    document.querySelector(`[data-model="${event.currentTarget.dataset.variant}"]`)?.click();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const {variant, v, project, application, values} = selection();
    const lines = ['RAINLAB · SELECCIÓN DE PROYECTO', '', `Proyecto: ${project}`, `Aplicación: ${application}`, `Tamaño: ${variant}`, `Dimensiones (largo × ancho × alto): ${decimal(v.length)} × ${decimal(v.width)} × ${decimal(v.height)} m`, `Almacenamiento de referencia: ${v.reference_storage_liters} L`, `Cantidad propuesta por el usuario: ${values.get('quantity') || 'Por definir'}`, `Superficie disponible (m²): ${values.get('area') || 'Por definir'}`, `Nombre: ${values.get('contact') || 'No indicado'}`, `Organización: ${values.get('organization') || 'No indicada'}`, `Correo: ${values.get('email') || 'No indicado'}`, `Notas: ${values.get('notes') || 'Sin notas'}`, '', 'Selección orientativa por escala espacial; no constituye dimensionamiento hidráulico ni cotización. Configuración, vegetación, cargas, instalación y drenaje requieren revisión del proyecto.'];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], {type: 'text/plain;charset=utf-8'}));
    const a = document.createElement('a'); a.href = url; a.download = `RainLab-${variant}-seleccion.txt`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    document.querySelector('#finder-status').textContent = 'Ficha generada para descargar. Los datos no se han enviado.';
  });
}

/* La sección de costos ya no tiene una línea de fuente donde volcar el error. A consola
   y no en silencio: un `business.json` que no cargue deja las cifras en «—», y eso sin
   explicación se lee como que la sección está vacía a propósito. El fallo tampoco se
   pierde — `check-presentation.cjs` ya rompe con cualquier respuesta >= 400. */
setupBusiness().catch(error => { console.error('business.json:', error.message); });
setupFinder().catch(error => { document.querySelector('#finder-status').textContent = error.message; });
