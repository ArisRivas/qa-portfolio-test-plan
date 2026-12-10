# Test Plan and Bug Reports: Swag Labs

🇬🇧 English · 🇪🇸 [Español](#versión-en-español)

Complete manual QA documentation for the checkout flow of **[Swag Labs](https://www.saucedemo.com)**: user story analysis, test plan, test case design, execution with 5 user profiles and bug reports with evidence.

📄 **[Download the test plan (PDF, in Spanish)](Plan-de-pruebas-Swag-Labs.pdf)**

## What the document contains

1. **Executive summary:** results, metrics and a go/no-go recommendation.
2. **Test plan:** objective, scope, strategy, environment, entry/exit/suspension criteria, risks and deliverables.
3. **User story analysis:** 8 acceptance criteria, open questions with assumptions, and a traceability matrix.
4. **20 test cases:** each with its design technique (equivalence partitioning, boundary values, decision table, state transition), preconditions, data, steps, expected results and automation status.
5. **Execution results:** test cases × 5 user profiles (62 runs).
6. **10 bug reports:** steps to reproduce, expected vs. actual result, severity, priority and screenshot.
7. **Recommendations and next steps.**

## Results

| Runs | Passed | Failed | Blocked | Bugs | Critical |
|---|---|---|---|---|---|
| 62 | 45 | 14 | 3 | 10 | 3 |

The critical bugs: the purchase cannot be completed with two different user profiles, and the price charged differs from the price shown in the catalog.

## Files

| File | Purpose |
|---|---|
| [`Plan-de-pruebas-Swag-Labs.pdf`](Plan-de-pruebas-Swag-Labs.pdf) | Full document (Spanish) |
| [`casos-prueba-azure.csv`](casos-prueba-azure.csv) | The 20 test cases with steps, ready to import into **Azure Test Plans** |
| [`evidencias/`](evidencias) | Screenshots for each profile and each step of the flow |
| [`data/casos.mjs`](data/casos.mjs) | Single source of criteria, test cases, results and bugs |
| [`scripts/explorar.mjs`](scripts/explorar.mjs) | Exploratory session script: walks the flow with each profile and saves evidence |
| [`scripts/generar.mjs`](scripts/generar.mjs) | Generates the PDF and the CSV from the data |

## Related projects

- [qa-portfolio-playwright](https://github.com/ArisRivas/qa-portfolio-playwright): E2E automation of these test cases with Playwright + TypeScript.
- [qa-portfolio-api](https://github.com/ArisRivas/qa-portfolio-api): API and OpenAPI contract testing.

Made by **Arileidy Gutierrez**, QA Automation Engineer.

---

## Versión en español

Documentación de QA manual completa para el flujo de compra de **[Swag Labs](https://www.saucedemo.com)**: análisis de la historia de usuario, plan de pruebas, diseño de casos, ejecución con 5 perfiles de usuario y reporte de defectos con evidencias.

📄 **[Descargar el plan de pruebas (PDF)](Plan-de-pruebas-Swag-Labs.pdf)**

## Contenido del documento

1. **Resumen ejecutivo:** resultados, métricas y recomendación de salida a producción.
2. **Plan de pruebas:** objetivo, alcance, estrategia, entorno, criterios de entrada, salida y suspensión, riesgos y entregables.
3. **Análisis de la historia:** 8 criterios de aceptación, preguntas abiertas con sus supuestos y matriz de trazabilidad.
4. **20 casos de prueba:** cada uno con la técnica de diseño (partición de equivalencia, valores límite, tabla de decisión, transición de estados), precondiciones, datos, pasos, resultados esperados y si es automatizable.
5. **Resultados de la ejecución:** matriz de casos × 5 perfiles de usuario (62 ejecuciones).
6. **10 defectos reportados:** pasos para reproducir, resultado esperado y obtenido, severidad, prioridad y captura de evidencia.
7. **Recomendaciones y próximos pasos.**

## Resultados

| Ejecuciones | Pasan | Fallan | Bloqueadas | Defectos | Críticos |
|---|---|---|---|---|---|
| 62 | 45 | 14 | 3 | 10 | 3 |

Los defectos críticos son: la compra no se puede completar con dos perfiles distintos, y se cobra un precio diferente al que se muestra en el catálogo.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| [`Plan-de-pruebas-Swag-Labs.pdf`](Plan-de-pruebas-Swag-Labs.pdf) | Documento completo |
| [`casos-prueba-azure.csv`](casos-prueba-azure.csv) | Los 20 casos con sus pasos, listos para importar en **Azure Test Plans** |
| [`evidencias/`](evidencias) | Capturas de cada perfil y de cada paso del flujo |
| [`data/casos.mjs`](data/casos.mjs) | Fuente única de criterios, casos, resultados y defectos |
| [`scripts/explorar.mjs`](scripts/explorar.mjs) | Script de la sesión exploratoria: recorre el flujo con cada perfil y guarda las evidencias |
| [`scripts/generar.mjs`](scripts/generar.mjs) | Genera el PDF y el CSV a partir de los datos |

## Regenerar el documento

```bash
npm install
npx playwright install chromium
npm run explorar   # vuelve a ejecutar la sesión exploratoria y actualiza las evidencias
npm run generar    # genera el PDF y el CSV
```

> `npm run generar` necesita las evidencias en JPEG dentro de `build/img/`. En macOS:
> `mkdir -p build/img && for f in evidencias/*.png; do sips -s format jpeg "$f" --out "build/img/$(basename "${f%.png}").jpg"; done`

## Proyectos relacionados

- [qa-portfolio-playwright](https://github.com/ArisRivas/qa-portfolio-playwright): automatización E2E de estos casos con Playwright + TypeScript.
- [qa-portfolio-api](https://github.com/ArisRivas/qa-portfolio-api): pruebas de API y de contrato OpenAPI.

---

Hecho por **Arileidy Gutierrez**, QA Automation Engineer.
