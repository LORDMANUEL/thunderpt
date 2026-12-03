# ThunderPT — Product Requirements Document (PRD)

**Estado:** propuesta basada en el prototipo 0.3.0  
**Fecha:** 3 de diciembre de 2026  
**Relacionado:** [TRD](TRD.md) · [Flujo de la aplicación](APP_FLOW.md)

## 1. Resumen ejecutivo

ThunderPT conecta Thunderbird con asistencia de IA mediante dos modalidades distintas:

1. **Asistente dentro de Thunderbird — prototipo actual:** el usuario busca y abre un correo, escribe una instrucción y pide ayuda. El puente local envía a ChatGPT solo ese mensaje y la instrucción. La respuesta puede abrirse como borrador; el usuario revisa y envía desde Thunderbird.
2. **Conector de ChatGPT por MCP — objetivo futuro:** el usuario pregunta desde ChatGPT por mensajes guardados en Thunderbird. ChatGPT invoca herramientas de búsqueda y lectura; un agente local comunica los resultados mediante un transporte seguro compatible.

La versión 0.3.0 implementa la primera modalidad. **No instala un MCP, no expone una API REST para ChatGPT y no permite que un GPT consulte el buzón por sí solo.**

## 2. Evaluación de la idea

**La idea está bien planteada como forma de consultar correos locales, POP y carpetas de Thunderbird desde un asistente.** Thunderbird ofrece APIs WebExtension para consultar cuentas, buscar y leer mensajes. Esto puede cubrir correo que no aparece en conectores de servicios alojados en la nube.

Hay que corregir la promesa de “el XPI conecta directamente con GPT”: un XPI puede comunicarse con un programa nativo instalado por separado, pero ChatGPT Web no puede alcanzar directamente localhost de la PC. Para consultar Thunderbird desde una conversación se requiere un MCP remoto o un túnel seguro admitido por el producto y la cuenta. No se debe abrir un puerto REST público sin autenticación ni copiar por defecto el buzón a NexusMed.

### Decisión recomendada

- Continuar el XPI como adaptador local de Thunderbird y asistente dentro del correo.
- Mantener búsqueda y lectura sin modificar mensajes; preparar borradores solo tras acción expresa y nunca enviar automáticamente.
- Diseñar el MCP como componente separado: agente local persistente, autenticación por usuario/dispositivo y conexión saliente segura.
- Hacer un **Go/No-Go de plan** antes de prometer acceso MCP. La documentación consultada indica MCP personalizado completo para ChatGPT Business y Enterprise/Edu; Pro puede conectar servidores MCP con acceso de lectura/recuperación. Plus no aparece entre los planes con conexión MCP personalizada en la documentación actual. Revalidar antes del piloto.
- No basar la estrategia en GPT Actions sin confirmar acceso, ciclo de vida y plan; OpenAI documenta la transición de GPT personalizados a apps/plugins.

**Conclusión:** la necesidad es real y el producto puede diferenciarse por acceso a correo local. La arquitectura adecuada es “adaptador Thunderbird + puente local + MCP/túnel cuando el plan lo permita”, no “XPI que se conecta solo a ChatGPT”.

## 3. Problema y oportunidad

Un perfil Thunderbird puede contener carpetas locales, correo POP, mensajes importados y cuentas sincronizadas. Un conector cloud no siempre conoce esos mensajes. Copiar manualmente correos a ChatGPT añade pasos y puede compartir más información de la necesaria.

ThunderPT debe permitir localizar un mensaje local, escoger explícitamente qué analizar y conservar al usuario en control de los borradores y del envío.

## 4. Usuarios y casos de uso

**Usuario principal:** persona que usa Thunderbird y necesita encontrar, entender o responder mensajes locales.

- Encontrar mensajes por texto, remitente/asunto, carpeta y fechas.
- Resumir o analizar el mensaje seleccionado desde Thunderbird.
- Redactar una respuesta y abrirla como borrador.
- En fase futura, preguntar desde ChatGPT por mensajes del buzón local mediante herramientas MCP autorizadas.

## 5. Objetivos y límites

### Objetivos

- Enumerar las cuentas y carpetas disponibles en Thunderbird.
- Enviar a IA solo el mensaje elegido y la instrucción escrita por el usuario.
- Mantener acceso a carpetas y perfiles en la PC local.
- No pedir la contraseña IMAP/POP ni usar cookies del usuario.
- Requerir acción humana antes de compartir contenido y antes de enviar una respuesta.
- Ofrecer una ruta MCP que no dependa de exponer puertos entrantes en la PC.

### Fuera del prototipo 0.3.0

- Lectura o respuesta automática en segundo plano.
- Acceso al historial, memoria o conversaciones de ChatGPT.
- Invocación del complemento desde el cuadro de ChatGPT.
- API REST local consumida directamente por ChatGPT Web.
- MCP, túnel, relay de NexusMed o consulta con Thunderbird cerrado.
- Lectura de adjuntos, envío/movimiento/eliminación de mensajes.
- Instalación permanente del XPI sin firma de Mozilla.
- Administración multiusuario y auditoría corporativa central.

## 6. Requisitos del producto

| ID | Requisito | Prioridad | Criterio de aceptación |
|---|---|---:|---|
| PR-01 | Enumerar cuentas y carpetas | Alta | El usuario puede elegir una carpeta o todas las cuentas. |
| PR-02 | Buscar por texto y fechas | Alta | Resultados paginados y acceso al mensaje elegido. |
| PR-03 | Mostrar mensaje como texto | Alta | El HTML se convierte a texto; no se ejecutan scripts del correo. |
| PR-04 | Solicitar asistencia explícitamente | Alta | Buscar o leer no envía el correo a ChatGPT; se requiere instrucción y botón. |
| PR-05 | Minimizar datos compartidos | Alta | Se envían asunto, remitente, fecha, cuerpo hasta 24.000 caracteres e instrucción; no adjuntos. |
| PR-06 | Crear borrador revisable | Alta | Abre el compositor de Thunderbird; ThunderPT no llama al envío. |
| PR-07 | Instalar puente en Windows | Alta | El setup registra el host nativo bajo el usuario y deja el XPI disponible. |
| PR-08 | Informar instalación del XPI | Alta | Se explica que el XPI beta se carga temporalmente y se retira al cerrar Thunderbird. |
| PR-09 | Desconectar sesión | Alta | Se puede revocar y borrar credenciales locales. |
| PR-10 | Buscar/leer desde ChatGPT | Futura | MCP habilitado en el plan; el cuerpo se obtiene solo bajo demanda. |
| PR-11 | Preparar borrador desde ChatGPT | Futura | Confirmación humana; abre borrador local; nunca envía. |

## 7. Métricas del piloto

- Completar instalación del puente y carga del complemento en menos de 10 minutos.
- Encontrar mensajes de prueba en carpetas locales, POP e IMAP sincronizadas.
- 100 % de solicitudes IA iniciadas por acción expresa.
- Ningún correo enviado automáticamente.
- Ningún adjunto o mensaje no seleccionado en solicitudes IA.
- Confirmar acceso MCP con la cuenta/plan real antes de anunciar compatibilidad.

## 8. Riesgos

| Riesgo | Mitigación |
|---|---|
| Plan sin MCP personalizado | Confirmar elegibilidad; mantener el asistente dentro de Thunderbird. |
| Instrucciones maliciosas en el correo | Tratar el cuerpo como dato no confiable y limitar herramientas/acciones. |
| Exposición del API local | No escuchar en interfaces públicas; usar autenticación y túnel saliente aprobado. |
| Borrador incorrecto | Revisar destinatario, asunto y contenido en Thunderbird. |
| Datos corporativos en VPS personal | No copiar buzones a NexusMed sin autorización y controles aprobados. |
| XPI beta sin firma | Firma Mozilla para instalación permanente; firmar el instalador antes de uso público. |

## 9. Fases

1. **P0 — Piloto local:** instalar setup, cargar XPI temporal, validar conexión, búsqueda, lectura y borrador con correos de prueba.
2. **P1 — Endurecimiento:** matriz Thunderbird, instalación limpia/desinstalación, revocación, privacidad y firma.
3. **P2 — MCP de lectura:** agente persistente, transporte seguro/túnel y herramientas search_emails/get_email; confirmar plan.
4. **P3 — Borradores:** prepare_reply con confirmación e idempotencia; sin send_email.
5. **P4 — Distribución:** XPI y Setup firmados, privacidad, actualización y soporte.

## 10. Fuentes consultadas (3 dic 2026)

- [Thunderbird messages API](https://webextension-api.thunderbird.net/en/mv3/messages.html)
- [Mozilla Native Messaging](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Native_messaging)
- [MCP personalizado en ChatGPT y disponibilidad por plan](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)
- [Servidor MCP personalizado para ChatGPT](https://developers.openai.com/api/docs/guides/custom-mcp-server)
- [Acciones de GPT: OpenAPI y ciclo de vida](https://help.openai.com/es-419/articles/9442513-configuring-actions-in-gpts)
