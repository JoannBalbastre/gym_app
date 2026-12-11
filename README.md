# 🏋️ MI PROGRESO — Tu espacio personal de fitness

<p align="center">
  <strong>Entrena · Aliméntate · Evoluciona</strong>
  <br>
  Tu panel personal para organizar tus entrenamientos, controlar tu alimentación y seguir tu progreso físico.
</p>

---

## ✨ ¿Qué es MI PROGRESO?

**MI PROGRESO** es una aplicación web personal diseñada para ayudarte a llevar un seguimiento de tu evolución física desde un único lugar.

Reúne entrenamiento, alimentación, estadísticas personales y un asistente de inteligencia artificial en una interfaz visual con temática oscura y detalles dorados.

La aplicación está pensada para que puedas consultar tu planificación, registrar tus datos y tener una visión más clara de tu progreso.

## 🚀 Funcionalidades

### 👤 Mi perfil
- Configuración de tus datos personales.
- Registro del peso actual y del peso objetivo.
- Información sobre edad y altura.
- Representación visual de tu perfil.
- Seguimiento de tu evolución física.

### 📊 Seguimiento del progreso
- Consulta de tus estadísticas personales.
- Registro de la evolución del peso.
- Visualización de los cambios a lo largo del tiempo.
- Comparación entre tu situación actual y tus objetivos.

### 🥗 Alimentación
- Organización de las comidas del día.
- Consulta de calorías y macronutrientes.
- Seguimiento de proteínas, hidratos de carbono y grasas.
- Registro y personalización de alimentos.
- Control de la alimentación en función de tus objetivos.
- Buscador conectado al catálogo online de Consum: permite buscar productos, consultar sus fotos, marca, categoría, precio y EAN, y añadirlos a tu despensa personal.
- Carga progresiva de resultados para explorar el catálogo sin importar miles de productos innecesariamente.
- Al añadir un producto, intenta recuperar los macros por EAN y después por nombre/marca desde Open Food Facts. Si no encuentra una coincidencia fiable, aplica una estimación local solo para alimentos reconocibles; si no, deja los campos pendientes.
- Puedes subir una foto JPG/PNG/WebP de la tabla nutricional y Gemini extrae kcal, proteínas, hidratos y grasas por 100 g/ml. Los valores quedan editables y se indica su procedencia.

### 💪 Entrenamientos
- Rutinas organizadas por días.
- Ejercicios con sus correspondientes series y repeticiones.
- Imágenes demostrativas para entender cómo se realiza cada ejercicio.
- Enlaces a KARDIO para consultar ejercicios.
- Paneles anatómicos con los músculos principales y secundarios implicados en cada movimiento.

### 🤖 Asistente IA
La aplicación incorpora una pestaña de inteligencia artificial conectada con **Google Gemini**.

El asistente permite consultar dudas y recibir ayuda relacionada con tu entrenamiento, alimentación y objetivos.

Además:
- Puede analizar el contexto de tu planificación.
- Puede proponer ajustes en calorías y peso.
- Los cambios se presentan como propuestas que debes confirmar antes de aplicarlos.
- Utiliza varios modelos ligeros de Gemini como alternativa si uno no está disponible.

---

# 🤖 MI PROGRESO — GEMINI LIGERO (GRATUITO)

Esta versión conserva tu página y su pestaña IA. El servidor intenta, en este orden, modelos ligeros de Gemini:

1. `gemini-3.1-flash-lite`
2. `gemini-2.5-flash-lite`
3. `gemini-3.8-flash`

Si un modelo está saturado, no disponible o alcanza su límite, prueba el siguiente.

**Importante:** el nivel gratuito tiene cuotas y puede estar temporalmente saturado; no se garantiza disponibilidad continua.

## 🖥️ Arrancar en Windows

### 1. Preparar los archivos

Descomprime todos los archivos del proyecto en una misma carpeta.

### 2. Abrir CMD

Abre la carpeta desde el Explorador de Windows.

En la barra de dirección escribe:

```cmd
cmd
```

Pulsa Enter para abrir una terminal directamente en esa carpeta.

### 3. Configurar la clave de Google

Necesitas una clave API de Google Gemini.

Configúrala en CMD con el siguiente comando:

```cmd
set "GEMINI_API_KEY=PEGA_AQUI_TU_CLAVE"
```

Sustituye `PEGA_AQUI_TU_CLAVE` por tu clave personal.

**No compartas esta clave ni la publiques en GitHub.**

### 4. Arrancar el servidor

Ejecuta:

```cmd
node server.js
```

### 5. Abrir la aplicación

Abre Chrome y entra en:

```text
http://localhost:3000
```

¡Ya puedes utilizar MI PROGRESO con el asistente de Gemini!

### 🔄 Reiniciar el servidor

Si ya tienes una ventana CMD abierta con la clave configurada, puedes detener el servidor pulsando:

```text
Ctrl + C
```

Después, vuelve a ejecutar:

```cmd
node server.js
```

Si cierras CMD, tendrás que volver a configurar la variable de entorno de la clave API.

---

## 🛒 Conexión con el catálogo de Consum

En la pestaña **Alimentación → Ingredientes** encontrarás el bloque **Buscar en todo Consum**. Puedes escribir un alimento (por ejemplo, «yogur griego») o dejar el campo vacío para explorar el catálogo. Usa «Cargar más productos» para avanzar por los resultados y «Añadir a mis ingredientes» para guardar un producto en tu catálogo local.

La conexión se realiza desde `server.js` mediante el endpoint REST que utiliza la propia tienda online de Consum (`/api/rest/V1.0/catalog/product`). No es una API pública oficial documentada por Consum y puede cambiar o limitar el acceso. La disponibilidad, el surtido y los precios pueden variar según la zona. La conexión necesita que arranques la aplicación con `node server.js`; abrir el HTML directamente como archivo no activa el buscador.

Consum no siempre entrega los datos nutricionales como campos estructurados. Al importar un producto, el servidor consulta Open Food Facts usando su EAN y, si no hay coincidencia, intenta una búsqueda prudente por nombre/marca. Si no encuentra datos fiables, aplica una estimación orientativa solo cuando reconoce el tipo de alimento; de lo contrario deja los macros pendientes.

En «Añadir un ingrediente nuevo» puedes pulsar «Buscar macros automáticamente» o subir una foto nítida de la tabla nutricional. La lectura de imágenes usa la clave GEMINI_API_KEY configurada para el asistente y envía la foto a Google Gemini para extraer los valores; no se hace sin que pulses el selector de foto. La etiqueta detectada se marca como leída con IA y puedes revisar o corregir los cuatro campos antes de guardar. La foto frontal del envase no suele bastar: debe verse la tabla nutricional. Open Food Facts es una base colaborativa, así que revisa siempre que la coincidencia sea el producto y formato exactos.

---

## 🔐 Seguridad y privacidad

Hay algunos aspectos importantes que debes conocer antes de utilizar la versión con Gemini.

- La clave se queda en el servidor y no está escrita en el HTML.
- El servidor de esta versión escucha en tu ordenador. Todavía **NO está publicado en Internet** y no se puede acceder desde el móvil fuera de tu PC/red local.
- Los datos de contexto y el historial reciente se envían a Google para responder.
- En el nivel gratuito, Google puede usar los datos para mejorar sus productos. No envíes información sensible.
- El nivel gratuito tiene límites variables por modelo y cuenta. Si se agotan, el chat mostrará un aviso y habrá que esperar al restablecimiento de la cuota.
- Los cambios de calorías y peso se presentan como propuestas que debes confirmar.

**Consejo:** mantén tu clave API siempre privada. No la introduzcas directamente en el HTML, en archivos públicos ni en capturas que vayas a compartir.

---

## ⚙️ Cambiar el orden de los modelos

Puedes modificar el orden en el que el servidor intenta utilizar los modelos mediante la variable `GEMINI_MODELS`.

Por ejemplo:

```cmd
set "GEMINI_MODELS=gemini-3.1-flash-lite,gemini-2.5-flash-lite,gemini-3.8-flash"
```

El servidor intentará utilizar los modelos siguiendo el orden indicado.

No escribas nunca la clave API dentro del HTML ni la compartas.

---

## 🧰 Tecnologías

- **HTML5** — estructura de la aplicación.
- **CSS3** — diseño, estilos y adaptación a diferentes pantallas.
- **JavaScript** — interactividad y funcionamiento de la página.
- **Node.js** — servidor local para conectar el asistente.
- **Google Gemini API** — inteligencia artificial.

---

## 📱 Diseño

La interfaz utiliza una estética oscura con detalles dorados, tarjetas visuales y apartados diferenciados para facilitar la navegación.

Está diseñada para utilizarse desde ordenador y dispositivos móviles, con especial atención a la adaptación de la interfaz a pantallas pequeñas.

---

## 🎯 Objetivo del proyecto

MI PROGRESO nace con una idea sencilla:

**Tener todo lo necesario para organizar tu transformación física en un mismo sitio.**

Desde tus datos personales hasta tus entrenamientos, alimentación y consultas con inteligencia artificial.

Una herramienta para mantener la constancia, organizar tus objetivos y visualizar tu evolución.

---

<p align="center">
  <strong>MI PROGRESO</strong>
  <br>
  <em>Tu esfuerzo. Tu constancia. Tu evolución.</em>
</p>
