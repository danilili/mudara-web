# Mudara: landing

Sitio estático (HTML, CSS y JavaScript, sin build). Estado actual: **wireframe para revisión** de alcance y contenidos.

## Editar datos del negocio

Todo lo que cambia está en `assets/js/config.js`:

1. En github.com abre el archivo y pulsa el lápiz (Edit).
2. Cambia el valor entre comillas y pulsa **Commit changes**.
3. El sitio se actualiza en cerca de un minuto.

### Número de mudanzas

Actualiza `mudanzasRealizadas` cada mes o trimestre, redondeando hacia abajo a una cifra redonda (480 → 450). Se muestra como `450+`. Con `null` o `0`, el dato se oculta.

### Reseñas

Solo reseñas reales. Llena `resenas` con `{ texto, nombre, colonia }` y pon `mostrarResenas: true`.

## Fotos y video

Dónde viven:

- `assets/img/fotos/`: las fotos, en `.webp`.
- `assets/video/portada-mudara.mp4`: el video de la portada.
- `assets/img/og.jpg`: la imagen que aparece al compartir el enlace (1200×630).

Formato:

| Dónde se usa | Archivo | Formato |
|---|---|---|
| Galería "Mudanzas recientes" (8 fotos) | `assets/img/fotos/*.webp` | webp, 600×800 (vertical 3:4) |
| Foto de "Preparados para las mudanzas más exigentes" | `equipo-mudara-con-camion.webp` | webp, 720×900 |
| Imagen fija de la portada | `portada-mudara-equipo-descargando.webp` | webp, 640×800 |
| Video de la portada | `portada-mudara.mp4` | mp4 H.264, sin audio, 640×800, cerca de 900 KB |

Cómo cambiar una foto:

- **Lo más fácil:** sube la foto nueva con el mismo nombre y el mismo tamaño. No hay que tocar el HTML.
- **Con otro nombre:** súbela a `assets/img/fotos/` y, en `index.html`, cambia el `src` y el `alt` del `<img>` (el `alt` describe lo que se ve en la foto). En la galería, cada foto es un `<figure class="galeria-item">`; el título y la descripción están en su `<figcaption>`.

Cómo cambiar el video: reemplaza `portada-mudara.mp4` con el mismo nombre (H.264, sin audio, vertical, de preferencia menos de 1 MB) y cambia también la imagen fija, que se ve mientras carga el video y cuando la persona tiene activado "reducir movimiento".

Las rutas son siempre relativas (`assets/...`, nunca `/assets/...`). Las fotos llevan `width`, `height` y `loading="lazy"`.

Si cambias `og.jpg`, Facebook y WhatsApp siguen mostrando la anterior hasta que se actualiza en el [Sharing Debugger](https://developers.facebook.com/tools/debug/) con **Scrape Again**.

## Cambiar la marca

Colores, fuentes, radios y espaciado están en `assets/css/tokens.css`. Si Dalid define fuentes, cárgalas desde Google Fonts con `display=swap`.

## Formulario y WhatsApp

Son dos salidas independientes:

- **Formulario → correo.** GitHub Pages no puede enviar correos, así que el formulario hace un `POST` a la dirección de `formularioEndpoint`, y ese servicio manda el correo.
  - Envía `application/x-www-form-urlencoded`, con las etiquetas de `data-mensaje` como nombres de campo, más `_subject`.
  - Una respuesta 2xx cuenta como éxito. El servicio debe permitir CORS desde el dominio del sitio.
  - Si falla o está vacío, se ofrece WhatsApp con los datos ya escritos, o el correo si no hay número.
- **Botones de WhatsApp.** En celular (menos de 768 px) hay una barra fija abajo con "WhatsApp" y "Cotizar mudanza"; el botón flotante solo aparece en escritorio (768 px o más). El de la barra, el flotante y el de la portada (los que llevan `data-whatsapp`) abren `wa.me` con `mensajeWhatsAppGeneral`, o con `mensajeWhatsAppAnuncio` si la visita llegó por un anuncio. El que aparece después de enviar el formulario usa `mensajeWhatsApp`. Sin número, llevan a `#cotizar`.

### Precio "Desde" de la portada

La cifra se calcula sola desde `tarifas` de `config.js`: (`precioCamioneta` + `gasolinaPorCamioneta`) × `factorLunesAJueves`, redondeada a pesos. Con las tarifas actuales da $3,995. Si cambian las tarifas, cambia también la portada; revisa entonces que los anuncios que citan el precio sigan coincidiendo. En `index.html` queda $3,995 como respaldo por si falla el JavaScript: actualízalo a mano si cambian las tarifas.

Para agregar o quitar un campo, edítalo en el HTML. Si lleva `data-mensaje`, se envía solo.

El servicio conectado es el workflow de n8n **Mudara - Formulario de cotización a correo**. Valida `Nombre`, `WhatsApp` (10 dígitos) y `Solicitud`, y manda el correo con Gmail a `alejandro.m@mudara.com.mx` (con copia a `emi@reservalia.mx`). El correo destino se cambia en el nodo "Enviar correo" del workflow, no en el sitio. Solo acepta envíos desde `https://mudara.com.mx`.

## Medición (Google Analytics 4)

Se activa al poner el ID de medición (`G-...`) en `ga4Id` de `config.js`. Vacío, no se carga nada. Solo mide en el sitio publicado (https), no en local.

Además de visitas, páginas y origen del tráfico, el sitio manda estos eventos:

| Evento | Cuándo |
|---|---|
| `vista_cotizador` | El cotizador apareció en pantalla |
| `inicio_cotizador` | La persona toca el cotizador por primera vez |
| `campo_cotizador` | Llenó un campo (`campo`: su nombre; una vez por campo, nunca el valor) |
| `error_validacion` | Intentó enviar pero faltaba algo (`campo`: el primero con problema) |
| `intento_envio` | Pasó la validación y se está enviando |
| `generate_lead` | La cotización se envió bien (`tipo`: tipo de vivienda) |
| `error_envio` | Falló el envío (`motivo`) |
| `clic_whatsapp` | Clic a WhatsApp (`ubicacion`: `boton_flotante` (escritorio), `barra_movil` (celular), `portada`, `formulario`, `pie` o `texto`) |
| `whatsapp_directo` | Clic a WhatsApp fuera del formulario (`ubicacion`: `boton_flotante`, `barra_movil`, `portada`, `pie` o `texto`). Se manda además de `clic_whatsapp` |

En GA4, marca `generate_lead` y `whatsapp_directo` como **eventos clave** (Administrar → Eventos) para verlos como conversiones, y registra `campo` y `ubicacion` como dimensiones personalizadas (Administrar → Definiciones personalizadas) para poder verlos en los informes. En el flujo de datos, desactiva "Interacciones con formularios" de la medición mejorada para no duplicar eventos. GA4 usa cookies: el aviso de privacidad debe mencionarlo.

No marques `clic_whatsapp` como evento clave: también cuenta el botón que aparece después de enviar el formulario, y la misma persona contaría dos veces.

Ningún evento lleva nombre, teléfono, colonia ni otro dato que escriba la persona.

### Origen de la visita

Al entrar, el sitio lee de la dirección `gclid`, `gbraid`, `wbraid`, `utm_source`, `utm_medium`, `utm_campaign` y `utm_term`, y los guarda en la pestaña (sessionStorage) junto con `pagina_entrada` (la ruta de llegada, sin parámetros). El formulario los manda al servicio con esos mismos nombres; los que no tienen valor no se mandan.

- Se conserva la primera entrada de la sesión. Se reemplaza todo si llega un `gclid`, `gbraid` o `wbraid` distinto, o si la primera entrada no traía parámetros y la nueva sí.
- Si el navegador bloquea sessionStorage, el origen solo dura mientras la página esté abierta.
- Si la visita llegó por un anuncio (`gclid`, `gbraid` o `wbraid`), el botón flotante, el de WhatsApp de la barra de celular y el botón "Cotizar por WhatsApp" de la portada usan `mensajeWhatsAppAnuncio` de `config.js` en lugar de `mensajeWhatsAppGeneral`. Hoy ese mensaje deja huecos para que la persona escriba tipo de vivienda, colonias y fecha.

## Publicación

Cada commit en `main` se publica automáticamente en GitHub Pages.

### Google Search Console

El sitio está verificado en Google Search Console como `https://mudara.com.mx/` con el archivo `google0ac771478f76cbe2.html`. No lo borres: sin él se pierde la verificación. El sitemap (`sitemap.xml`) ya está enviado; si agregas una página, súmala ahí.

## Lista para lanzar

- [x] Quitar `<meta name="robots" content="noindex, nofollow">` de `index.html`, `aviso-de-privacidad.html` y `terminos.html`
- [x] Poner `modoRevision: false` y llenar `config.js`, incluido `urlSitio` (faltan horario, tiempo de respuesta y ciudades: mientras estén vacíos no se muestran)
- [x] Conectar `formularioEndpoint` y probar que llegue el correo
- [x] Reemplazar todo lo que tenga `class="pendiente"` en los HTML (en términos se quitaron los temas sin definir: cancelación, seguro, plazo de daños, razón social)
- [ ] Publicar el texto del aviso de privacidad, mencionando el servicio que procesa el formulario
- [x] Crear el archivo `CNAME` con el dominio y configurar el DNS (hecho: el sitio vive en https://mudara.com.mx)
- [x] Llenar `sitemap.xml` y agregar `Sitemap:` en `robots.txt`
- [x] Cambiar las URL de `og:image` y `twitter:image` en `index.html` al dominio final
- [ ] Reemplazar `assets/img/og.jpg`, logo, fotos y mapa de Jalisco
- [ ] Correr Lighthouse móvil sin `noindex` (objetivo: 90 o más en las cuatro categorías)
