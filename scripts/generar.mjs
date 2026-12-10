// Genera el plan de pruebas en PDF y el CSV importable en Azure Test Plans.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { criterios, casos, perfiles, resultados, defectos } from '../data/casos.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const img = (f) => `data:image/jpeg;base64,${fs.readFileSync(path.join(ROOT, 'build/img', f.replace('.png', '.jpg'))).toString('base64')}`;

// ---------- métricas ----------
const todos = Object.values(resultados).flat();
const cuenta = (r) => todos.filter((x) => x === r).length;
const ejecutados = cuenta('P') + cuenta('F') + cuenta('B');
const porPrioridad = (p) => casos.filter((c) => c.prioridad === p).length;
const porSeveridad = (s) => defectos.filter((d) => d.severidad === s).length;
// Casos ya automatizados en github.com/ArisRivas/qa-portfolio-playwright (verificado contra sus specs).
const AUTOMATIZADOS = ['SL-TC-01','SL-TC-02','SL-TC-03','SL-TC-04','SL-TC-05','SL-TC-06','SL-TC-09','SL-TC-10','SL-TC-11','SL-TC-12','SL-TC-13','SL-TC-14','SL-TC-15','SL-TC-16','SL-TC-17','SL-TC-18','SL-TC-19'];
const automatizables = casos.filter((c) => c.auto.startsWith('Sí')).length;
const stdPasa = Object.values(resultados).filter((r) => r[0] === 'P').length;

// ---------- CSV para Azure Test Plans ----------
function csv() {
  const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
  const rows = [['ID', 'Work Item Type', 'Title', 'Test Step', 'Step Action', 'Step Expected', 'Area Path', 'Assigned To', 'State', 'Priority', 'Tags']];
  const prio = { Alta: 1, Media: 2, Baja: 3 };
  for (const c of casos) {
    rows.push(['', 'Test Case', `${c.id} ${c.titulo}`, '', '', '', 'SwagLabs', '', 'Design', prio[c.prioridad], `${c.ca.replace(/, /g, '; ')}; ${c.tipo}`]);
    c.pasos.forEach(([accion, esperado], i) => rows.push(['', '', '', i + 1, accion, esperado, '', '', '', '', '']));
  }
  return '﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n') + '\r\n';
}

// ---------- HTML ----------
const badge = (r) => ({ P: '<span class="r p">P</span>', F: '<span class="r f">F</span>', B: '<span class="r b">B</span>' })[r] ?? '<span class="r n">—</span>';
const sevClass = { Crítica: 'crit', Alta: 'alta', Media: 'media', Baja: 'baja' };

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Plan de pruebas · Swag Labs</title>
<style>
@page { size: A4; margin: 18mm 16mm 18mm 16mm; }
* { box-sizing: border-box; }
body { font: 9.6pt/1.45 -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; color: #1f2933; margin: 0; }
h1, h2, h3 { color: #102a43; line-height: 1.25; }
h2 { font-size: 16pt; border-bottom: 2px solid #2f80ed; padding-bottom: 4px; margin: 0 0 12px; break-after: avoid; }
h3 { font-size: 11.5pt; margin: 16px 0 6px; break-after: avoid; }
p { margin: 0 0 8px; }
section { break-before: page; }
table { width: 100%; border-collapse: collapse; margin: 6px 0 12px; font-size: 9pt; }
th, td { border: 1px solid #d9e2ec; padding: 4px 7px; text-align: left; vertical-align: top; }
th { background: #f0f4f8; color: #243b53; font-weight: 600; }
tr { break-inside: avoid; }
ul, ol { margin: 0 0 8px; padding-left: 18px; }
.cover { height: 255mm; display: flex; flex-direction: column; justify-content: center; }
.cover .kicker { color: #2f80ed; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; font-size: 10pt; }
.cover h1 { font-size: 30pt; margin: 8px 0 6px; }
.cover .sub { font-size: 13pt; color: #486581; margin-bottom: 36px; }
.meta td { border: none; padding: 3px 12px 3px 0; font-size: 10pt; }
.meta td:first-child { color: #627d98; width: 120px; }
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 10px 0 14px; }
.kpi { border: 1px solid #d9e2ec; border-radius: 6px; padding: 8px 10px; }
.kpi b { display: block; font-size: 18pt; color: #102a43; }
.kpi span { font-size: 8.5pt; color: #627d98; }
.note { background: #f0f4f8; border-left: 3px solid #2f80ed; padding: 7px 10px; font-size: 9pt; margin: 8px 0 12px; }
.r { display: inline-block; min-width: 20px; text-align: center; border-radius: 3px; font-weight: 700; font-size: 8.5pt; padding: 0 4px; }
.r.p { background: #e3f9e5; color: #207227; } .r.f { background: #ffe3e3; color: #a61b1b; }
.r.b { background: #fff3c4; color: #8d5b00; } .r.n { color: #9fb3c8; }
.tc { border: 1px solid #d9e2ec; border-radius: 6px; padding: 8px 10px; margin-bottom: 10px; break-inside: avoid; }
.tc h4 { margin: 0 0 4px; font-size: 10pt; color: #102a43; }
.tc .row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2px 10px; font-size: 8.5pt; color: #486581; margin-bottom: 4px; }
.tc table { margin: 4px 0 2px; font-size: 8.5pt; }
.tc .lbl { color: #627d98; }
.sev { font-weight: 700; font-size: 8.5pt; padding: 1px 6px; border-radius: 3px; }
.sev.crit { background: #a61b1b; color: #fff; } .sev.alta { background: #ffe3e3; color: #a61b1b; }
.sev.media { background: #fff3c4; color: #8d5b00; } .sev.baja { background: #e3f9e5; color: #207227; }
.bug { border: 1px solid #d9e2ec; border-radius: 6px; padding: 10px 12px; margin-bottom: 12px; break-inside: avoid; }
.bug h3 { margin: 0 0 6px; }
.bug img { width: 100%; max-height: 105mm; object-fit: contain; object-position: left top; border: 1px solid #d9e2ec; margin-top: 6px; }
.muted { color: #627d98; }
td:first-child b { white-space: nowrap; }
.tight h3 { margin-top: 10px; }
.small { font-size: 8.5pt; }
</style></head><body>

<div class="cover">
  <div class="kicker">Plan y reporte de pruebas</div>
  <h1>Swag Labs<br>Flujo de compra en línea</h1>
  <div class="sub">Análisis de requisitos, diseño de casos, ejecución y reporte de defectos</div>
  <table class="meta">
    <tr><td>Aplicación</td><td>Swag Labs, tienda de demostración (https://www.saucedemo.com)</td></tr>
    <tr><td>Versión del doc.</td><td>1.0</td></tr>
    <tr><td>Fecha</td><td>10 de diciembre de 2026</td></tr>
    <tr><td>Autora</td><td>Arileidy Gutierrez · QA Automation Engineer</td></tr>
    <tr><td>Proyectos relacionados</td><td>github.com/ArisRivas/qa-portfolio-playwright (automatización E2E de estos casos)</td></tr>
  </table>
</div>

<section>
<h2>1. Resumen ejecutivo</h2>
<p>Se probó el flujo de compra de Swag Labs (inicio de sesión, catálogo, carrito y checkout) a partir de una historia de usuario con 8 criterios de aceptación. Se diseñaron <b>${casos.length} casos de prueba</b> y se ejecutaron con los <b>${perfiles.length} perfiles de usuario</b> que ofrece la aplicación. Cada perfil simula un comportamiento distinto: normal, con fallas de interfaz, con errores, lento y con fallas visuales.</p>
<div class="kpis">
  <div class="kpi"><b>${casos.length}</b><span>casos de prueba diseñados</span></div>
  <div class="kpi"><b>${ejecutados}</b><span>ejecuciones (caso × perfil)</span></div>
  <div class="kpi"><b>${cuenta('F')}</b><span>ejecuciones fallidas · ${cuenta('B')} bloqueadas</span></div>
  <div class="kpi"><b>${defectos.length}</b><span>defectos reportados · ${porSeveridad('Crítica')} críticos</span></div>
</div>
<h3>Conclusión</h3>
<ul>
  <li><b>Con el perfil estándar el flujo de compra funciona:</b> ${stdPasa} de ${casos.length} casos pasan.</li>
  <li><b>Con los perfiles problem_user, error_user y visual_user no se puede salir a producción.</b> Hay ${porSeveridad('Crítica')} defectos críticos: no se puede completar la compra (SL-BUG-01, SL-BUG-02) y se cobra un precio distinto al que se muestra (SL-BUG-03).</li>
  <li><b>Recomendación:</b> corregir los defectos críticos y altos y volver a ejecutar la regresión completa. ${AUTOMATIZADOS.length} de los ${automatizables} casos automatizables ya están cubiertos por la suite de Playwright del proyecto relacionado; los demás (${casos.filter((c) => c.auto.startsWith('Sí') && !AUTOMATIZADOS.includes(c.id)).map((c) => c.id).join(', ')}) quedan propuestos para automatizar.</li>
</ul>
<h3>Defectos por severidad</h3>
<table><tr><th>Crítica</th><th>Alta</th><th>Media</th><th>Baja</th><th>Total</th></tr>
<tr><td>${porSeveridad('Crítica')}</td><td>${porSeveridad('Alta')}</td><td>${porSeveridad('Media')}</td><td>${porSeveridad('Baja')}</td><td><b>${defectos.length}</b></td></tr></table>
</section>

<section class="tight">
<h2>2. Plan de pruebas</h2>
<h3>2.1 Objetivo</h3>
<p>Verificar que un cliente puede iniciar sesión, elegir productos, gestionar su carrito y completar una compra con importes correctos. Además, detectar los defectos que impidan o pongan en riesgo esa compra.</p>
<h3>2.2 Alcance</h3>
<table><tr><th style="width:50%">Dentro del alcance</th><th>Fuera del alcance</th></tr>
<tr><td><ul><li>Inicio y cierre de sesión, y acceso sin sesión</li><li>Catálogo: contenido, imágenes, precios y ordenamiento</li><li>Carrito: agregar, quitar y contador</li><li>Checkout: datos del cliente, resumen, cálculo de importes y confirmación</li><li>Tiempo de carga del catálogo tras iniciar sesión</li></ul></td>
<td><ul><li>Pasarela de pago real (la aplicación usa un pago simulado)</li><li>Página de detalle de producto y menú lateral (excepto el cierre de sesión)</li><li>Pruebas de carga y estrés</li><li>Compatibilidad móvil y otros navegadores (se proponen para un ciclo posterior)</li><li>Accesibilidad (WCAG)</li></ul></td></tr></table>
<h3>2.3 Estrategia</h3>
<table>
<tr><th>Tipo de prueba</th><th>Enfoque</th></tr>
<tr><td>Funcional</td><td>Casos diseñados a partir de los criterios de aceptación con partición de equivalencia, valores límite, tabla de decisión y transición de estados.</td></tr>
<tr><td>Exploratoria</td><td>Sesiones por perfil de usuario para encontrar comportamientos no cubiertos por los criterios, con captura de evidencias.</td></tr>
<tr><td>Regresión automatizada</td><td>Suite E2E con Playwright + TypeScript que cubre los casos marcados como automatizables y se ejecuta en CI.</td></tr>
<tr><td>No funcional</td><td>Medición del tiempo hasta que se ve el catálogo tras iniciar sesión.</td></tr>
</table>
<h3>2.4 Entorno y datos de prueba</h3>
<table>
<tr><th style="width:30%">Elemento</th><th>Detalle</th></tr>
<tr><td>URL</td><td>https://www.saucedemo.com (entorno público de demostración)</td></tr>
<tr><td>Navegador</td><td>Chromium (Playwright) · ventana de 1280×800 · macOS</td></tr>
<tr><td>Usuarios</td><td>${perfiles.join(', ')} y locked_out_user. La contraseña de todos es la pública de demostración (secret_sauce).</td></tr>
<tr><td>Datos del cliente</td><td>Nombre «Ana», apellido «Pérez», código postal «41000» (ficticios)</td></tr>
</table>
<h3>2.5 Criterios de entrada, salida y suspensión</h3>
<table>
<tr><th style="width:22%">Criterio</th><th>Condición</th></tr>
<tr><td>Entrada</td><td>Historia analizada y preguntas abiertas registradas; entorno disponible; casos revisados.</td></tr>
<tr><td>Salida</td><td>100 % de los casos de prioridad alta ejecutados; 0 defectos críticos o altos abiertos; los defectos medios y bajos aceptados por el responsable del producto.</td></tr>
<tr><td>Suspensión</td><td>El entorno no está disponible o un defecto bloquea el inicio de sesión o el checkout para todos los perfiles.</td></tr>
</table>
<h3>2.6 Riesgos</h3>
<table>
<tr><th>Riesgo</th><th>Impacto</th><th>Mitigación</th></tr>
<tr><td>Cobro de importes distintos a los mostrados</td><td>Alto</td><td>Caso SL-TC-08, que verifica los precios del catálogo contra los del resumen, en todos los perfiles.</td></tr>
<tr><td>Requisitos sin valores definidos (tasa de impuesto, umbral de rendimiento)</td><td>Medio</td><td>Se registran como preguntas abiertas (P-01, P-02) y se usa el valor observado o supuesto, indicado en cada caso.</td></tr>
<tr><td>Entorno público y compartido</td><td>Bajo</td><td>Datos ficticios y pruebas que no dependen de datos previos.</td></tr>
</table>
<h3>2.7 Entregables</h3>
<p>Este documento (plan, análisis, casos, ejecución y defectos), el CSV de casos importable en Azure Test Plans, las evidencias en PNG y la suite automatizada en GitHub.</p>
</section>

<section class="tight">
<h2>3. Análisis de la historia de usuario</h2>
<div class="note"><b>HU-01 · Comprar productos en línea.</b> Como cliente registrado, quiero iniciar sesión, elegir productos y pagarlos, para recibir mi pedido sin errores en el importe.<br><span class="muted small">Historia de referencia redactada para este ejercicio a partir del comportamiento esperado de la aplicación.</span></div>
<h3>Criterios de aceptación</h3>
<table><tr><th style="width:12%">ID</th><th>Criterio</th></tr>
${criterios.map((c) => `<tr><td><b>${c.id}</b></td><td>${esc(c.texto)}</td></tr>`).join('')}
</table>
<h3>Preguntas abiertas y supuestos</h3>
<table><tr><th style="width:10%">ID</th><th>Pregunta</th><th style="width:38%">Supuesto mientras no haya respuesta</th></tr>
<tr><td>P-01</td><td>¿Qué tasa de impuesto se aplica? ¿Depende del código postal?</td><td>Se usa la tasa observada (8 %) como oráculo en SL-TC-18.</td></tr>
<tr><td>P-02</td><td>¿Cuál es el tiempo máximo aceptable para mostrar el catálogo?</td><td>Umbral de 2 s, habitual en comercio electrónico (SL-TC-20).</td></tr>
<tr><td>P-03</td><td>¿Hay límites de longitud o de formato para el nombre, el apellido y el código postal?</td><td>Solo se valida que sean obligatorios. Los límites quedan pendientes de definir.</td></tr>
<tr><td>P-04</td><td>¿Debe conservarse el carrito al cerrar sesión?</td><td>Fuera del alcance de este ciclo.</td></tr>
</table>
<h3>Matriz de trazabilidad</h3>
<table><tr><th style="width:12%">Criterio</th><th>Casos que lo cubren</th><th style="width:14%">Cobertura</th></tr>
${criterios.map((c) => { const ids = casos.filter((t) => t.ca.split(', ').includes(c.id)).map((t) => t.id); return `<tr><td><b>${c.id}</b></td><td>${ids.join(', ')}</td><td>${ids.length ? `${ids.length} caso(s)` : '<b style="color:#a61b1b">Sin cubrir</b>'}</td></tr>`; }).join('')}
</table>
<p class="small muted">Todos los criterios tienen al menos un caso. Prioridades: ${porPrioridad('Alta')} altas, ${porPrioridad('Media')} medias, ${porPrioridad('Baja')} bajas.</p>
</section>

<section>
<h2>4. Casos de prueba</h2>
${casos.map((c) => `<div class="tc">
<h4>${c.id} · ${esc(c.titulo)}</h4>
<div class="row"><div><span class="lbl">Criterio:</span> ${c.ca}</div><div><span class="lbl">Tipo:</span> ${c.tipo}</div><div><span class="lbl">Prioridad:</span> ${c.prioridad}</div>
<div style="grid-column:span 3"><span class="lbl">Técnica:</span> ${esc(c.tecnica)}</div>
<div style="grid-column:span 3"><span class="lbl">Precondiciones:</span> ${esc(c.pre)}</div>
<div style="grid-column:span 3"><span class="lbl">Datos:</span> ${esc(c.datos)}</div></div>
<table><tr><th style="width:5%">#</th><th style="width:47%">Paso</th><th>Resultado esperado</th></tr>
${c.pasos.map(([a, e], i) => `<tr><td>${i + 1}</td><td>${esc(a)}</td><td>${esc(e)}</td></tr>`).join('')}</table>
<div class="small"><span class="lbl">Automatizable:</span> ${esc(c.auto.replace(' (automatizado en qa-portfolio-playwright)', ''))}${AUTOMATIZADOS.includes(c.id) ? ' · <b>ya automatizado</b> en qa-portfolio-playwright' : ''}</div>
</div>`).join('')}
</section>

<section>
<h2>5. Resultados de la ejecución</h2>
<p>Ejecución del 10 de diciembre de 2026. Con <b>standard_user</b> se ejecutó el ciclo completo: la suite automatizada más la verificación exploratoria. Con los demás perfiles se hizo un ciclo exploratorio sobre los casos que aplican a cada uno.</p>
<table><tr><th>Caso</th>${perfiles.map((p) => `<th style="text-align:center">${p.replace('_user', '')}</th>`).join('')}</tr>
${casos.map((c) => `<tr><td><b>${c.id}</b> <span class="small muted">${esc(c.titulo)}</span></td>${resultados[c.id].map((r) => `<td style="text-align:center">${badge(r)}</td>`).join('')}</tr>`).join('')}
</table>
<p class="small">${badge('P')} pasa · ${badge('F')} falla · ${badge('B')} bloqueado por otro defecto · ${badge('—')} no aplica al perfil</p>
<h3>Métricas</h3>
<table><tr><th>Ejecuciones</th><th>Pasan</th><th>Fallan</th><th>Bloqueadas</th><th>Tasa de éxito</th></tr>
<tr><td>${ejecutados}</td><td>${cuenta('P')}</td><td>${cuenta('F')}</td><td>${cuenta('B')}</td><td>${Math.round((cuenta('P') / ejecutados) * 100)} %</td></tr></table>
</section>

<section>
<h2>6. Reporte de defectos</h2>
<table><tr><th>ID</th><th>Título</th><th>Perfil</th><th>Severidad</th><th>Prioridad</th></tr>
${defectos.map((d) => `<tr><td><b>${d.id}</b></td><td>${esc(d.titulo)}</td><td class="small">${d.perfil}</td><td><span class="sev ${sevClass[d.severidad]}">${d.severidad}</span></td><td>${d.prioridad}</td></tr>`).join('')}
</table>
${defectos.map((d) => `<div class="bug">
<h3>${d.id} · ${esc(d.titulo)}</h3>
<table>
<tr><th style="width:22%">Severidad / prioridad</th><td><span class="sev ${sevClass[d.severidad]}">${d.severidad}</span> · ${d.prioridad}</td></tr>
<tr><th>Perfil · caso</th><td>${d.perfil} · ${d.caso}</td></tr>
<tr><th>Entorno</th><td>https://www.saucedemo.com · Chromium · 1280×800</td></tr>
<tr><th>Pasos</th><td><ol>${d.pasos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol></td></tr>
<tr><th>Resultado esperado</th><td>${esc(d.esperado)}</td></tr>
<tr><th>Resultado obtenido</th><td>${esc(d.obtenido)}</td></tr>
</table>
${d.evidencia ? `<div class="small muted">Evidencia: ${d.evidencia}</div><img src="${img(d.evidencia)}">` : '<div class="small muted">Evidencia: medición de tiempos del script exploratorio (scripts/explorar.mjs).</div>'}
</div>`).join('')}
</section>

<section>
<h2>7. Recomendaciones y próximos pasos</h2>
<ol>
<li><b>Corregir primero los defectos críticos</b> (SL-BUG-01, 02 y 03), porque impiden comprar o cobran un importe incorrecto.</li>
<li><b>Agregar validación de formularios en el servidor</b>: SL-BUG-04 muestra que hoy la validación depende solo de la interfaz.</li>
<li><b>Ejecutar la regresión automatizada con todos los perfiles</b> en CI, no solo con standard_user, para detectar a tiempo las regresiones de este tipo.</li>
<li><b>Responder las preguntas abiertas</b> P-01 a P-04 y convertirlas en criterios de aceptación verificables.</li>
<li>Ampliar el alcance en el siguiente ciclo: navegadores Firefox y WebKit, vista móvil y accesibilidad.</li>
</ol>
<div class="note">Los casos de este documento también están disponibles como CSV importable en Azure Test Plans (<i>casos-prueba-azure.csv</i>). ${AUTOMATIZADOS.length} de ellos están automatizados en <b>github.com/ArisRivas/qa-portfolio-playwright</b>.</div>
</section>
</body></html>`;

fs.mkdirSync(path.join(ROOT, 'build'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'build/plan-de-pruebas.html'), html);
fs.writeFileSync(path.join(ROOT, 'casos-prueba-azure.csv'), csv());

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.pdf({
  path: path.join(ROOT, 'Plan-de-pruebas-Swag-Labs.pdf'),
  format: 'A4',
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate: '<div style="font-size:7.5pt;color:#829ab1;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>Plan de pruebas · Swag Labs · Arileidy Gutierrez</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
  margin: { top: '16mm', bottom: '18mm', left: '16mm', right: '16mm' },
});
await browser.close();
console.log('OK', { casos: casos.length, ejecutados, pasan: cuenta('P'), fallan: cuenta('F'), bloqueadas: cuenta('B'), defectos: defectos.length });
