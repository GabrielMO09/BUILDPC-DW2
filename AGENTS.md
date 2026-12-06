# BuildPC — Configurador inteligente de computadoras

## Misión y contexto académico
Desarrollar una SPA para una tienda informática local que permita explorar componentes, configurar una PC compatible y generar cotizaciones en bolivianos (BOB). La organización real está pendiente de confirmación: usar BuildPC como marca provisional y datos ficticios claramente identificados. No afirmar colaboración real ni inventar pruebas con usuarios.

La consigna de Aplicaciones Web Interactivas exige interfaz responsive, API REST y despliegue público. La ruta recomendada es Vue 3 + Vite. Aspirar al nivel estratégico: estado global, CRUD, almacenamiento local, accesibilidad, rendimiento y pruebas. El prototipo Figma debe aprobarse antes de programar: si no existe, preparar primero especificaciones de pantallas y flujos para Figma y solicitar aprobación del usuario antes de implementar. No afirmar que se creó un prototipo Figma si no existe.

## Forma de trabajo de Codex
1. Inspeccionar el repositorio, git status, package.json, lockfiles, configuración Vite y estructura existente. No sobrescribir trabajo previo ni reinstalar innecesariamente. No eliminar archivos ni cambiar stack sin justificarlo y pedir permiso si es destructivo.
2. Presentar diagnóstico y plan por fases, indicando archivos a crear/modificar, dependencias faltantes y riesgos. Confirmar prototipo y alcance antes de implementación.
3. Implementar incrementalmente, ejecutar pruebas, lint y build cuando existan, corregir fallos y explicar cada fase en español. No afirmar que algo funciona sin comprobarlo. No hacer push ni desplegar sin autorización.
4. Mantener código legible, nombres consistentes, funciones pequeñas y separación de responsabilidades. Evitar abstracciones innecesarias y dependencias redundantes. Explicar al estudiante las decisiones para su defensa.

## Stack y arquitectura
- Vue 3, JavaScript ES6+, Composition API con `<script setup>`, Vite.
- Tailwind CSS 4 mediante @tailwindcss/vite, Lucide Vue Next, Vue Router, Pinia, Axios, Vitest.
- JSON Server para API REST simulada; conservar versión instalada y verificar su CLI. No añadir NestJS, SQL, Docker ni TypeScript salvo solicitud explícita.
- Frontend usa VITE_API_URL; local http://localhost:3001. No poner secretos en variables VITE_. Centralizar Axios, configurar timeout, gestionar errores y estados de carga. API y frontend deben ser desplegables; documentar CORS, URL pública y persistencia del hosting. JSON Server no es un backend seguro de producción: administración y cotizaciones son demostrativas, sin datos personales reales. No exponer una API de escritura como sistema comercial real.
- Estructura orientativa, adaptar a lo existente:
```
frontend/src/
  assets/ components/ views/ services/ router/ stores/
  composables/ utils/ tests/
  App.vue main.js
api/db.json
api/package.json
docs/
README.md
```

## Experiencia y diseño
Estética tecnológica premium, fondo grafito/azul oscuro, superficies neutras, acento cian o violeta moderado, tipografía legible, iconografía consistente. Evitar exceso de gradientes y animaciones. Usar imágenes propias, autorizadas o placeholders locales; no depender de URLs frágiles. Mostrar precios Bs con Intl.NumberFormat('es-BO', {style:'currency',currency:'BOB'}). Diseño móvil primero, navegación clara, foco visible, contraste, labels, teclado, textos alternativos y reduced-motion. En escritorio configurador con selector de piezas y resumen lateral; en móvil tarjetas apiladas y resumen accesible. Estados vacío, carga, error, éxito y sin resultados en todas las vistas pertinentes.

## Vistas y alcance
| Ruta | Vista | Comportamiento |
|---|---|---|
| / | Inicio | Hero, propuesta de valor, CTA configurar PC, categorías y configuraciones destacadas |
| /catalogo | Catálogo | Búsqueda, filtros por categoría, marca, precio y stock, ordenamiento, tarjetas |
| /componentes/:id | Detalle | Especificaciones, precio, disponibilidad, añadir a configuración o favoritos |
| /configurador | Configurador | Selección por categoría, compatibilidad reactiva, total, presupuesto, progreso, reinicio confirmado |
| /comparador | Comparador | Comparar 2-3 componentes de la misma categoría con tabla de atributos |
| /favoritos | Favoritos | Guardar y eliminar componentes mediante localStorage |
| /cotizaciones | Cotizaciones | Guardar, consultar, duplicar, eliminar y mostrar versión imprimible |
| /admin/componentes | Administración demo | CRUD con validaciones, confirmación de borrado, mensajes de error y éxito |
| /admin | Dashboard demo | Totales por categoría, stock bajo, cotizaciones y métricas calculadas de datos reales de la API |
| /:pathMatch(.*)* | 404 | Regreso a navegación principal |

Prioridad MVP: catálogo, configurador, cotizaciones y CRUD. Después comparador, favoritos, dashboard y refinamiento. No implementar pagos, cuentas reales, pedidos comerciales ni IA externa. La validación es determinista, no aprendizaje automático.

## Modelo de datos JSON Server
Colecciones: categories, components, quotes. Opcional builds para configuraciones predefinidas. Usar IDs coherentes como strings si la versión instalada lo admite; normalizar referencias. Seed de al menos 35 componentes ficticios o representativos con especificaciones verificadas o marcadas como ilustrativas, variedad de plataformas y casos incompatibles. No presentar precios como cotizaciones reales de mercado.

Component: id, categoryId, name, brand, price, stock, image, description, specs. Categorías CPU, motherboard, GPU, RAM, storage, PSU, case, cooler (opcional). specs por categoría:
- CPU: socket, supportedMemoryTypes, tdpW, estimatedPeakW (si conocido), integratedGraphics.
- Motherboard: socket, memoryType, maxMemoryGB, memorySlots, formFactor, m2Slots, sataPorts, pcieX16Slots.
- RAM: memoryType, capacityGB (total kit), moduleCount, speedMTs.
- GPU: lengthMm, estimatedPeakW, powerConnectors, slotWidth.
- Storage: interface (NVMe/SATA), formFactor, capacityGB.
- PSU: wattage, formFactor, connectors, efficiencyRating.
- Case: supportedMotherboardFormFactors, supportedPsuFormFactors, maxGpuLengthMm, maxCoolerHeightMm.
- Cooler: supportedSockets, heightMm, ratedCoolingW si disponible.
Quote: id, createdAt, title, items (snapshot de id/nombre/categoría/precio/cantidad/especificaciones relevantes), total, compatibilitySummary. No almacenar datos personales. El precio histórico no debe cambiar al editar catálogo.

## Reglas de compatibilidad (utils/compatibility.js)
Función pura evaluateCompatibility(selection) devuelve issues con severity error/warning/info, code, message, affectedCategories y resumen. Separar piezas faltantes de incompatibilidades. No declarar compatibilidad total cuando faltan datos.
- CPU y motherboard: socket idéntico; advertir que socket no garantiza soporte BIOS/chipset y verificar lista de CPUs si se dispone de ella.
- RAM: tipo compatible con placa y CPU, capacidad y número de módulos dentro de límites. Frecuencia fuera de soporte conocido: advertencia.
- Motherboard y case: formato soportado.
- GPU y case: longitud y espacio de slots si conocidos; placa con ranura apropiada. No exigir GPU dedicada si CPU tiene gráficos integrados y uso lo permite.
- PSU: potencia estimada de CPU + GPU + resto (supuesto documentado, p. ej. 75 W), margen del 25%; advertir si no alcanza objetivo, error si no alcanza consumo estimado; verificar conectores y formato si hay datos. TDP no equivale a consumo máximo: marcar estimaciones.
- Storage: interfaz y cantidad de puertos/slots disponibles. Advertir limitaciones desconocidas.
- Cooler: socket, altura y capacidad térmica si conocida; no asumir refrigeración incluida.
- Stock cero: impedir añadir o guardar como cotización disponible; diferenciar disponibilidad de compatibilidad.
- Datos desconocidos: advertencia explícita, nunca inventar especificaciones. Cotización requiere piezas esenciales y ausencia de errores bloqueantes; mostrar advertencias y carácter orientativo.
- Total = suma precio * cantidad, reactivo, sin redondeos acumulados (usar centavos enteros o redondeo monetario consistente). Presupuesto configurable con indicador de diferencia.

## Estado y componentes
Pinia: catalogStore (datos, filtros, carga/error), buildStore (selección, presupuesto, computed total/compatibilidad/progreso), favoritesStore (IDs), quoteStore (CRUD). Persistir favoritos y borrador de configuración con localStorage versionado; validar JSON corrupto, IDs obsoletos y rehidratar contra catálogo. No persistir información sensible.
Componentes sugeridos: AppHeader, AppFooter, ProductCard, ProductFilters, SearchInput, LoadingSkeleton, EmptyState, ErrorState, ComponentSelector, BuildSummary, CompatibilityPanel, BudgetIndicator, QuoteCard, ConfirmDialog, ProductForm, StatCard. Usar props/emits, ref, computed y watch con finalidad real; evitar mutar props. Mantener lógica de compatibilidad fuera de componentes.

## API y CRUD
Servicios separados: api.js, components.service.js, categories.service.js, quotes.service.js. GET /components, GET /components/:id, POST /components, PATCH /components/:id, DELETE /components/:id; GET /categories; GET/POST/PATCH/DELETE /quotes según recurso. Verificar sintaxis de filtros/paginación de la versión instalada; para dataset pequeño filtrar localmente después de GET es aceptable. Formularios: nombre requerido, categoría válida, precio positivo finito, stock entero no negativo, campos técnicos por categoría. Manejar HTTP fallido con try/catch/finally, reintento manual, evitar doble envío. No ocultar errores. Confirmar eliminaciones y mantener snapshots de cotizaciones.

## Pruebas y criterios de aceptación
Vitest para compatibilidad (socket, DDR, tamaño, PSU, datos faltantes), totales, filtros y persistencia. Probar caso compatible e incompatible, CRUD, API caída, stock agotado, cotización histórica, móvil y escritorio. Ejecutar npm run build, npm run lint y npm run test:unit si existen; adaptar comandos a scripts reales. Verificar navegación directa a rutas SPA en hosting. Lighthouse en versión desplegada: aspirar a >90 rendimiento/accesibilidad, registrar valores reales, no inventar resultados. Sin errores de consola durante flujo normal.

## Entregables y documentación
README en español: problema, organización (pendiente si no confirmada), stack, arquitectura, instalación, comandos exactos, variables, endpoints, capturas reales y URLs cuando existan. Documentar cómo desplegar frontend y API, y limitaciones de persistencia/seguridad de JSON Server. Si el hosting tiene filesystem efímero, aclarar que cambios pueden perderse; no prometer persistencia. docs/ con requerimientos, árbol de componentes, flujo, reglas de compatibilidad, plan de pruebas y guía de defensa. Informe IMRD + APA 7, Zotero obligatorio, Figma navegable con capturas PNG, pruebas con usuarios reales y auditoría Lighthouse, PDF final. No fabricar evidencias, referencias ni resultados. GitHub con commits y ramas; no subir node_modules, dist, .env ni secretos.

## Fases
0. Inspección y planificación; propuesta de pantallas y aprobación Figma.
1. Base técnica y layout responsive; API seed y servicios.
2. Catálogo y CRUD completo.
3. Configurador, reglas puras, estado y pruebas.
4. Cotizaciones, favoritos, comparador y dashboard.
5. Accesibilidad, rendimiento, pruebas integradas, documentación y preparación de despliegue.
Al finalizar cada fase: resumen, archivos modificados, comandos, resultados comprobados, pendientes y explicación breve para defensa. Priorizar un MVP sólido antes de extras.
