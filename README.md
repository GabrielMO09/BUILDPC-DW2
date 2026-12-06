# BuildPC

BuildPC es una SPA académica para explorar componentes, configurar una PC y generar cotizaciones orientativas en bolivianos. La organización participante está pendiente de confirmación. La marca, los modelos, las imágenes de hardware, los precios y las existencias son ilustrativos.

## Ejecución local

Usa una versión de Node compatible con `frontend/package.json` y ejecuta desde la raíz:

```powershell
npm.cmd --prefix api ci
npm.cmd --prefix frontend ci
```

En dos terminales distintas:

```powershell
npm.cmd --prefix api run dev
npm.cmd --prefix frontend run dev
```

La API escucha en `http://localhost:3001`. Vite imprime la URL del frontend. Copia `frontend/.env.example` a `frontend/.env` si necesitas configurar `VITE_API_URL`. Las variables `VITE_` son públicas.

## Funcionalidad

- Inicio, catálogo con filtros, detalle de componentes y configurador manual.
- Smart Builder con recomendaciones por presupuesto, uso y plataforma, mediante búsqueda determinista en JavaScript.
- Cotizaciones históricas con consulta directa, duplicación, eliminación e impresión.
- Favoritos locales, comparador de hasta tres piezas y administración de demostración con CRUD y dashboard.

Vue 3 y Vue Router controlan vistas y rutas. Pinia mantiene el catálogo, el borrador, los favoritos, la comparación y las cotizaciones. Tailwind CSS 4 y CSS del proyecto comparten la identidad visual. Axios centraliza las solicitudes a JSON Server. El catálogo inicial contiene 45 piezas.

| Método | Ruta | Uso |
| --- | --- | --- |
| GET | /categories | Categorías |
| GET / POST | /components | Listar o crear componentes |
| GET / PATCH / DELETE | /components/:id | Consultar, editar o eliminar una pieza |
| GET / POST | /quotes | Listar o guardar instantáneas, incluidas copias |
| GET / DELETE | /quotes/:id | Consultar o eliminar una cotización |

## Verificación

```powershell
npm.cmd --prefix frontend run test:unit -- --run
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run build
```

Consulta [arquitectura, pruebas y guía de defensa](docs/defensa.md).

## Preparación del despliegue

1. Publicar el resultado de `npm.cmd --prefix frontend run build`, que queda en `frontend/dist`.
2. Configurar el alojamiento estático para servir `index.html` al abrir directamente rutas de la SPA.
3. Ejecutar JSON Server en un alojamiento separado. Al desplegar, usar el puerto asignado por el proveedor y ajustar `--host 0.0.0.0` si el contenedor debe aceptar tráfico externo.
4. Definir `VITE_API_URL` con la URL HTTPS de la API antes de compilar. Verificar desde el origen final que CORS permite GET y, en una instancia de demostración autorizada, POST, PATCH y DELETE. Probar navegación directa y recarga en ambas aplicaciones.

JSON Server escribe en el archivo de datos. En un sistema de archivos efímero, los cambios pueden perderse al reiniciar o desplegar. La API de escritura y la administración son demostrativas, sin autenticación; cualquier publicación debe evitar datos personales y proteger o limitar el acceso a la escritura.

Quedan pendientes la aprobación docente de Figma, la publicación autorizada, las pruebas con usuarios reales, Lighthouse sobre la versión desplegada y los entregables académicos finales.
