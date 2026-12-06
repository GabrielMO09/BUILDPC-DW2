# Guía técnica y de defensa

## Alcance y decisiones

BuildPC resuelve tres tareas para una tienda informática local hipotética: encontrar piezas, comprobar una configuración y conservar una cotización orientativa. La administración de JSON Server permite demostrar operaciones REST sin datos personales ni pedidos reales.

| Capa | Responsabilidad |
| --- | --- |
| Vistas y componentes Vue | Catálogo, detalle, configuración manual, recomendador, cotizaciones, favoritos, comparador y administración |
| Pinia | Estado reactivo del catálogo, borrador, favoritos, comparador y cotizaciones |
| Servicios Axios | Solicitudes REST, URL configurable y timeout |
| Funciones puras | Compatibilidad, recomendación, validación de formulario y creación de instantáneas |
| JSON Server | Colecciones `categories`, `components` y `quotes`. La colección anterior `productos` se conserva como dato del arranque |

```text
App y Vue Router
├─ Inicio y catálogo → CatalogStatus, HardwareImage, ProductCard
├─ Detalle → HardwareImage, favoritos y comparador
├─ Configurador → ComponentPicker, compatibilidad y guardado de cotizaciones
├─ Smart Builder → recomendación → borrador manual
├─ Cotizaciones → consulta, duplicado, eliminación e impresión
└─ Administración → dashboard y ProductForm
```

El catálogo inicial tiene 45 piezas ficticias y casos compatibles e incompatibles. AM4 y AM5 representan opciones AMD, y LGA1700 representa opciones Intel. Los valores de potencia y precios son estimaciones ilustrativas.

## Configurador manual

Cada categoría admite una pieza. El borrador guarda IDs y presupuesto en `localStorage` versionado. La selección se cruza con el catálogo y los IDs obsoletos se descartan. El total se calcula en centavos enteros y se formatea en bolivianos. La disponibilidad se representa de forma independiente de la compatibilidad.

La función `evaluateCompatibility` comprueba socket, tipo y capacidad de memoria, ranuras, velocidad conocida, formatos físicos, conectores, espacios de la GPU, puertos de almacenamiento, refrigeración y potencia. La gráfica dedicada es necesaria si el procesador carece de gráficos integrados. Para estimar el consumo se suman los picos declarados de CPU y GPU más 75 W. Alcanzar ese consumo es un mínimo; quedar por debajo del 125 % genera una advertencia. La coincidencia de socket mantiene una verificación pendiente de BIOS y soporte del fabricante. Los datos técnicos ausentes se informan como advertencia explícita. El catálogo representa las unidades NVMe mediante M.2 y las SATA con su interfaz y puertos correspondientes.

## Smart Builder

La búsqueda usa JavaScript y el mismo motor de compatibilidad del modo manual. Cada perfil fija mínimos:

| Uso | Núcleos | RAM | Almacenamiento | Memoria gráfica dedicada |
| --- | ---: | ---: | ---: | ---: |
| Estudio y oficina | 4 | 8 GB | 500 GB | Opcional si la CPU tiene gráficos integrados |
| Gaming | 4 | 16 GB | 500 GB | 6 GB |
| Creación de contenido | 6 | 32 GB | 1000 GB | 8 GB |

El algoritmo agrupa candidatos disponibles por categoría y aplica el filtro de plataforma al socket de la CPU. Explora combinaciones con retroceso, descarta ramas sobre presupuesto mediante el costo mínimo pendiente y usa la mejor puntuación posible restante para podar ramas que ya no pueden superar la mejor solución. Puntúa núcleos, memoria, almacenamiento y VRAM con pesos según el perfil y prefiere la alternativa de menor precio al empatar. Los criterios son heurísticos; no representan benchmarks ni rendimiento garantizado.

La recomendación exige un disipador, margen eléctrico suficiente y datos para las comprobaciones críticas. Conserva advertencias informativas de BIOS o velocidad de RAM sin datos. Si no encuentra una solución, la interfaz informa ese resultado. Antes de aplicar, vuelve a consultar el catálogo y confirma que la recomendación siga siendo la misma.

## Administración y cotizaciones

El formulario administrativo valida campos comunes y especificaciones por categoría antes de solicitar cambios. El dashboard calcula métricas desde la API y usa un umbral de tres unidades para stock bajo. La eliminación requiere confirmación.

Al guardar una cotización, el frontend vuelve a consultar el catálogo y valida stock, piezas esenciales y errores. La cotización copia nombres, categorías, cantidades, precios, especificaciones y advertencias. Duplicarla conserva esos datos históricos y crea una nueva fecha. La impresión usa una vista con estilos de impresión y la función de impresión del navegador.

Los favoritos guardan solo IDs locales. El comparador mantiene de dos a tres candidatos de una sola categoría para mostrar la tabla de atributos. La API de demostración no reserva inventario ni proporciona transacciones, autenticación o persistencia garantizada en hospedajes efímeros.

## Plan y evidencia de verificación local

| Caso | Resultado observado |
| --- | --- |
| Compatibilidad, disponibilidad, recomendaciones AMD e Intel, presupuesto insuficiente, validaciones y persistencia local | Suite Vitest de 31 pruebas aprobadas |
| Creación, actualización de stock y eliminación de un componente | Comprobado en Chrome y confirmado mediante GET de la API temporal |
| Cotización, impresión, duplicación y eliminación | Comprobado en Chrome; PDF generado por Chrome y total histórico conservado tras actualizar un precio |
| Recomendación válida y caso sin solución, favoritos, comparador y dashboard | Comprobado en Chrome con JSON Server sobre una copia temporal de los datos |
| Rutas funcionales nuevas a 390 px y recuperación del catálogo al desbloquear la API | Comprobado en Chrome |
| Lint y compilación | Aprobados localmente |

Para la defensa, demuestra una incompatibilidad de socket en modo manual, genera una recomendación dentro de presupuesto y guarda una cotización. Cambia el precio de una pieza en la administración y vuelve a abrir la cotización para mostrar que conserva el precio original.

La dirección estética fue aprobada por el usuario. La aprobación oficial de Figma por el docente, las pruebas con usuarios reales, las métricas Lighthouse sobre el despliegue y la documentación académica final siguen pendientes.
