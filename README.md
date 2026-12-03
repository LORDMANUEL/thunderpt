# ThunderPT - ChatGPT para Thunderbird

Complemento para conectar Thunderbird con un GPT personalizado y buscar mensajes por cuenta, carpeta, asunto, remitente, contenido y fecha. El objetivo es que el uso sea sencillo: instal�s el XPI, abr�s tu GPT y le ped�s lo que necesit�s.

> **Estado actual:** prototipo local `0.1.0`. Ya lista carpetas, busca y abre mensajes en Thunderbird, y permite abrir una respuesta en el compositor. La conexi�n REST con NexusMed y el GPT todav�a no est� implementada.

## La experiencia que estamos construyendo

1. Instal�s **ThunderPT** en Thunderbird.
2. Abr�s tu GPT personalizado y escrib�s algo como: "Busca el correo de ayer sobre el DMS".
3. ThunderPT consulta las carpetas locales o sincronizadas de Thunderbird y devuelve los mensajes que coinciden.
4. El GPT te ayuda a redactar; Thunderbird abre el borrador para que lo revis�s.

La extensi�n ya puede recorrer las carpetas y leer los mensajes. El puente REST de NexusMed que conectar� la extensi�n con el GPT es el siguiente componente por implementar. El GPT no se conecta a la ventana local de Thunderbird por s� sola.

## Qu� incluye esta versi�n

- Cuentas y carpetas anidadas de Thunderbird.
- B�squeda por texto, carpeta y rango de fechas.
- Vista del cuerpo como texto, sin ejecutar HTML del correo.
- Apertura de una respuesta en el compositor de Thunderbird.
- Sin llamadas de red; el prototipo procesa los mensajes localmente.
- El c�digo no env�a, borra, mueve ni marca mensajes como le�dos.

## Instalar para probar

Para cargar temporalmente el XPI en Thunderbird:

1. Abr� `about:debugging#/runtime/this-thunderbird`.
2. Seleccion� **Cargar complemento temporal**.
3. Eleg� [`docs/downloads/thunderpt-0.1.0.xpi`](docs/downloads/thunderpt-0.1.0.xpi).
4. Abr� el bot�n de ThunderPT y prob� una b�squeda en tus carpetas.

El complemento temporal se retira al cerrar Thunderbird; cargalo de nuevo para repetir la prueba.

## C�digo y documentaci�n

- Extensi�n: [`extension/`](extension/)
- Sitio y gu�a: [`docs/`](docs/)
- Historial: [`CHANGELOG.md`](CHANGELOG.md)
- Compilaci�n: `python extension/build.py`

## Seguridad y privacidad

El prototipo no env�a mensajes ni conecta con servidores. El puente futuro deber� enviar �nicamente las coincidencias solicitadas, usar HTTPS y autenticaci�n, y mantener el env�o de correos bajo confirmaci�n del usuario.

No subas buzones, mensajes reales, contrase�as ni tokens a este repositorio p�blico.

## Estado del proyecto

| Componente | Estado |
| --- | --- |
| XPI: listar carpetas, buscar y leer | Prototipo local |
| Abrir respuesta en Thunderbird | Prototipo local |
| API REST de NexusMed | Pendiente |
| GPT personalizado con acci�n REST | Pendiente |
| Prueba de extremo a extremo con correo real | Pendiente |
| Sitio de GitHub Pages | C�digo incluido; requiere activar Pages en los ajustes del repositorio |


