# ThunderPT — Technical Requirements Document (TRD)

**Estado:** diseño del prototipo 0.3.0 y arquitectura MCP propuesta  
**Fecha:** 3 de diciembre de 2026  
**Relacionado:** [PRD](PRD.md) · [Flujo de la aplicación](APP_FLOW.md)

## 1. Arquitectura actual

~~~mermaid
flowchart LR
  TB["Thunderbird"] --> XPI["ThunderPT XPI"]
  XPI -->|"Native Messaging, stdio"| Host["Puente local Windows"]
  Host -->|"OAuth y Responses API"| OAI["Servicios de OpenAI"]
~~~

- XPI Manifest V3, ID thunderpt@lordmanuel.github.io, mínimo Thunderbird 128.
- El XPI usa APIs WebExtension para listar carpetas, buscar y leer mensajes, y abrir respuesta en el compositor.
- messenger.runtime.sendNativeMessage invoca el host com.lordmanuel.thunderpt_chatgpt.
- El host Windows inicia OAuth/OIDC con PKCE, recibe callback loopback, valida state/nonce y firma del ID token, guarda sesión cifrada con DPAPI y llama a Responses API.
- El XPI solo envía el correo cuando el usuario pulsa **Preguntarle a ChatGPT**; la solicitud usa store:false.
- El XPI abre un borrador con messenger.compose.beginReply; no tiene permiso messages.send y no envía automáticamente.
- El Setup Windows incluye host, scripts, XPI y guía; registra Native Messaging y extrae el XPI. El usuario confirma la carga desde Thunderbird.

## 2. No implementado en 0.3.0

- MCP o API REST consumible desde ChatGPT.
- Agente persistente o Secure MCP Tunnel.
- Acceso al buzón desde ChatGPT con Thunderbird cerrado.
- Integración al historial, memoria o GPT personalizado.

## 3. Plataforma y dependencias

| Componente | Requisito actual |
|---|---|
| Cliente | Thunderbird 128+; puente empaquetado para Windows x64 |
| Extensión | WebExtension MV3; accountsRead, messagesRead, compose, nativeMessaging |
| Host | .NET 8 self-contained win-x64 |
| Registro nativo | HKCU Software\Mozilla\NativeMessagingHosts\com.lordmanuel.thunderpt_chatgpt |
| Identidad | Navegador del usuario; OAuth/OIDC y callback loopback en puerto dinámico |
| API IA | https://api.openai.com/v1/responses |
| Sesión local | DPAPI; %LOCALAPPDATA%\ThunderPT\ChatGPT |

## 4. Interfaces implementadas

### 4.1 Thunderbird WebExtension

- messenger.accounts.list(true) obtiene cuentas y carpetas.
- messenger.messages.query() busca texto, fechas, carpeta y subcarpetas.
- Resultados de 25 por página; máximo de 100 visibles en el prototipo.
- messenger.messages.getFull(id, { decodeContent: true, decodeHeaders: true }) obtiene el mensaje elegido.
- Prefiere text/plain; como respaldo convierte HTML a texto y retira script, style y noscript.
- messenger.compose.beginReply(id, replyToSender, details) prepara un borrador.
- Acciones Native Messaging: status, signin, respond, signout.

### 4.2 Native Messaging

- JSON con prefijo de longitud de 4 bytes little-endian en stdin/stdout.
- Tamaño máximo de mensaje: 1 MiB.
- sendNativeMessage inicia una instancia del host por petición.
- respond recibe prompt (1–4.000 caracteres) y email (asunto, remitente, fecha, cuerpo).
- Asunto hasta 500 caracteres; cuerpo hasta 24.000 caracteres.
- No incluir adjuntos ni mensajes distintos al seleccionado.

### 4.3 Autenticación y sesión

- Authorization Code + PKCE S256, state aleatorio y nonce.
- Callback http://127.0.0.1:<puerto>/auth/callback, espera de hasta cinco minutos.
- Scopes solicitados: openid, profile, email, offline_access, resource.invoke y chatgpt.tokens.use.direct.
- Comprueba issuer, audience, expiración, kid, firma RS256 y nonce.
- Tokens cifrados con DPAPI; refresh token para renovar; revocación al desconectar cuando está disponible.
- No solicita contraseña del correo ni cookies; no accede a conversaciones de ChatGPT.

## 5. Seguridad y privacidad

1. No enviar correo a IA al listar, buscar o abrirlo; solo tras acción expresa.
2. Incluir únicamente el mensaje elegido; no adjuntos en MVP.
3. Tratar cuerpo y futuros adjuntos como entrada no confiable: no ejecutar código ni abrir enlaces automáticamente.
4. No enviar ni alterar mensajes. El borrador se muestra en Thunderbird y el usuario decide.
5. No registrar tokens, asuntos, remitentes ni cuerpo del mensaje.
6. Desconectar debe revocar cuando sea posible y borrar DPAPI local; desinstalar elimina registro y binarios.
7. Setup/XPI actuales son prototipo; firmar ambos antes de distribución permanente.
8. No copiar buzones de Yude a NexusMed por defecto. Requiere autorización, propósito, control de acceso, retención y auditoría aprobados.

## 6. Arquitectura MCP propuesta

~~~mermaid
flowchart TD
  TB["Thunderbird abierto"] --> XPI["XPI: lectura/borrador"]
  XPI --> Agent["Agente local persistente"]
  Agent --> Tunnel["Túnel saliente seguro"]
  Tunnel --> MCP["MCP ThunderPT"]
  MCP --> GPT["ChatGPT Web"]
~~~

### Reglas

- El host 0.3.0 es efímero; MCP requiere un agente de usuario persistente y detección de disponibilidad/sincronización de Thunderbird.
- El agente se comunica con XPI por Native Messaging o API loopback protegida con token local. No permitir CORS abierto ni secreto fijo en el XPI.
- ChatGPT Web no alcanza localhost. No abrir puertos entrantes ni hacer port-forwarding. Usar túnel MCP saliente compatible con el plan/superficie o un servidor remoto con OAuth y política de datos aprobada.
- Si NexusMed es relay, transportar solo solicitudes bajo demanda. El correo permanece en la PC; exigir TLS, autenticación, expiración y rate limiting; no guardar cuerpo ni tokens.
- Herramientas iniciales: search_emails y get_email. La búsqueda devuelve metadatos mínimos; get_email recupera el cuerpo bajo demanda.
- No exponer send_email. Fase posterior: prepare_reply abre un borrador local y requiere aprobación por llamada e idempotencia.
- Si Thunderbird está cerrado, perfil no sincronizado o sin emparejar, devolver error claro; no presentar caché como dato actual.

### Herramientas MCP propuestas

| Tool | Permiso | Parámetros esenciales | Resultado |
|---|---|---|---|
| search_emails | Lectura | query, from, to, folder, limit, cursor | ID opaco, asunto, remitente, fecha y carpeta; extracto opcional |
| get_email | Lectura sensible | message_id, include_body | Encabezados mínimos, cuerpo limitado y flag truncated |
| prepare_reply | Escritura local futura | message_id, body, idempotency_key | Abre borrador; nunca envía |

Validar que cada message_id pertenece al perfil conectado (evitar IDOR), la cuenta/carpeta permitida, caducidad del ID y límite máximo de 50 resultados. No devolver el buzón completo.

## 7. Rendimiento y resiliencia

- Paginación; no cargar miles de cuerpos en el popup.
- Cancelar paginación al cambiar criterios.
- Distinguir: no conectado, no autorizado, Thunderbird no disponible, carpeta no sincronizada, sin resultados y error de red.
- No repetir acciones de escritura sin clave idempotente.
- Métricas agregadas; no incluir PII de correo en logs.

## 8. Empaquetado y pruebas requeridas

### Instalación actual

- Setup copia host a %LOCALAPPDATA%\Programs\ThunderPT, registra manifiesto en HKCU y extrae ThunderPT-0.3.0.xpi.
- El usuario carga XPI desde about:debugging#/runtime/this-thunderbird; al cerrar Thunderbird se retira por ser temporal.
- Instalación permanente requiere firma Mozilla y flujo de actualización.

### Antes del piloto

- Instalar/desinstalar en Windows limpio sin .NET SDK; validar registro, rutas, permisos y limpieza.
- Native Messaging: status, OAuth exitoso/denegado, callback inválido, timeout, refresh y signout.
- Correo local, POP, IMAP sincronizado/no sincronizado, subcarpetas, UTF-8, HTML malicioso, correo largo, mensaje sin texto y paginación.
- Confirmar que lectura no modifica flags y que el borrador no envía.
- Confirmar plan/scopes ChatGPT del usuario real.
- Verificar firma, SmartScreen y matriz de versiones.

## 9. Decisiones pendientes

- ¿MCP personal en Pro (lectura/recuperación) o espacio Business/Enterprise/Edu?
- ¿Secure MCP Tunnel está habilitado en la cuenta y superficie concreta?
- ¿Está autorizado el acceso a correo de Yude y bajo qué reglas de retención?
- ¿El agente corre solo con Thunderbird abierto o como proceso persistente de usuario?
- ¿Quién gestiona certificado de firma y actualizaciones?

## 10. Referencias

- [Thunderbird messages API](https://webextension-api.thunderbird.net/en/mv3/messages.html)
- [Thunderbird folders API](https://webextension-api.thunderbird.net/en/mv3/folders.html)
- [Mozilla Native Messaging](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Native_messaging)
- [Planes y conexión MCP personalizada en ChatGPT](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)
- [MCP remoto y Secure MCP Tunnel](https://developers.openai.com/api/docs/guides/tools-connectors-mcp)
- [Servidor MCP personalizado](https://developers.openai.com/api/docs/guides/custom-mcp-server)
