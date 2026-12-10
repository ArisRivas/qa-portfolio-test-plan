# Plan de pruebas y reporte de defectos: Swag Labs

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
