# ThunderPT — ChatGPT para Thunderbird

Complemento para conectar Thunderbird con un GPT personalizado y buscar mensajes por cuenta, carpeta, asunto, remitente, contenido y fecha. El objetivo es que el uso sea sencillo: instalás el XPI, abrís tu GPT y le pedís lo que necesitás.

> **Estado actual:** prototipo local `0.1.0`. Ya lista carpetas, busca y abre mensajes en Thunderbird, y permite abrir una respuesta en el compositor. La conexión REST con NexusMed y el GPT todavía no está implementada.

## La experiencia que estamos construyendo

1. Instalás **ThunderPT** en Thunderbird.
2. Abrís tu GPT personalizado y escribís algo como: “Busca el correo de ayer sobre el DMS”.
3. ThunderPT consulta las carpetas locales o sincronizadas de Thunderbird y devuelve los mensajes que coinciden.
4. El GPT te ayuda a redactar; Thunderbird abre el borrador para que lo revisés.

La extensión ya puede recorrer las carpetas y leer los mensajes. El puente REST de NexusMed que conectará la extensión con el GPT es el siguiente componente por implementar. El GPT no se conecta a la ventana local de Thunderbird por sí sola.

## Qué incluye esta versión

- Cuentas y carpetas anidadas de Thunderbird.
- Búsqueda por texto, carpeta y rango de fechas.
- Vista del cuerpo como texto, sin ejecutar HTML del correo.
- Apertura de una respuesta en el compositor de Thunderbird.
- Sin llamadas de red; el prototipo procesa los mensajes localmente.
- El código no envía, borra, mueve ni marca mensajes como leídos.

## Instalar para probar

Para cargar temporalmente el XPI en Thunderbird:

1. Abrí `about:debugging#/runtime/this-thunderbird`.
2. Seleccioná **Cargar complemento temporal**.
3. Elegí [`docs/downloads/thunderpt-0.1.0.xpi`](docs/downloads/thunderpt-0.1.0.xpi).
4. Abrí el botón de ThunderPT y probá una búsqueda en tus carpetas.

El complemento temporal se retira al cerrar Thunderbird; cargalo de nuevo para repetir la prueba.

## Código y documentación

- Extensión: [`extension/`](extension/)
- Sitio y guía: [`docs/`](docs/)
- Historial: [`CHANGELOG.md`](CHANGELOG.md)
- Compilación: `python extension/build.py`

## Seguridad y privacidad

El prototipo no envía mensajes ni conecta con servidores. El puente futuro deberá enviar únicamente las coincidencias solicitadas, usar HTTPS y autenticación, y mantener el envío de correos bajo confirmación del usuario.

No subas buzones, mensajes reales, contraseñas ni tokens a este repositorio público.

## Estado del proyecto

| Componente | Estado |
| --- | --- |
| XPI: listar carpetas, buscar y leer | Prototipo local |
| Abrir respuesta en Thunderbird | Prototipo local |
| API REST de NexusMed | Pendiente |
| GPT personalizado con acción REST | Pendiente |
| Prueba de extremo a extremo con correo real | Pendiente |
| Sitio de GitHub Pages | Código incluido; requiere activar Pages en los ajustes del repositorio |

