# ThunderPT — Flujo de la aplicación

**Versión:** prototipo 0.3.0 y flujo MCP futuro  
**Fecha:** 3 de diciembre de 2026  
**Relacionado:** [PRD](PRD.md) · [TRD](TRD.md)

## 1. Instalar y conectar en Windows

~~~mermaid
flowchart TD
  A["Ejecutar Setup"] --> B["Instalar puente y registrar Native Messaging"]
  B --> C["Cargar XPI temporal en Thunderbird"]
  C --> D["Conectar ChatGPT"]
  D --> E["Autorizar en navegador"]
~~~

1. Setup copia el host, crea manifiesto, registra Native Messaging en HKCU y guarda el XPI en %LOCALAPPDATA%\Programs\ThunderPT.
2. El usuario abre about:debugging#/runtime/this-thunderbird y pulsa **Cargar complemento temporal**.
3. ThunderPT verifica el puente. Si falta, muestra instrucciones; no intenta leer ni compartir correo.
4. **Continuar con ChatGPT** abre el navegador para iniciar sesión y conceder permiso.
5. El callback loopback devuelve el resultado. Con autorización válida, la UI muestra la cuenta conectada.
6. Si el usuario deniega, vence el plazo o falla la red, aparece error recuperable y no se comparte mensaje.

**La carga es temporal:** Thunderbird retira el XPI al cerrar. La instalación permanente requiere firma de Mozilla.

## 2. Buscar, leer y pedir ayuda desde Thunderbird

~~~mermaid
flowchart TD
  A["Elegir carpeta, texto y fechas"] --> B["Buscar"]
  B --> C["Elegir mensaje"]
  C --> D["Leer y mostrar texto local"]
  D --> E["Escribir instrucción y pedir ayuda"]
  E --> F["Revisar respuesta o abrir borrador"]
~~~

1. La app enumera cuentas y carpetas del perfil.
2. El usuario define carpeta, texto y fechas. La búsqueda devuelve 25 resultados por página y hasta 100 en la prueba.
3. Al elegir un mensaje, Thunderbird devuelve su contenido. Se prefiere text/plain; HTML se convierte a texto sin ejecutarse.
4. Abrir o leer el mensaje no transmite contenido a ChatGPT.
5. El usuario escribe una tarea y pulsa **Preguntarle a ChatGPT**. El puente recibe asunto, remitente, fecha, instrucción y cuerpo del mensaje elegido (máximo 24.000 caracteres). No incluye adjuntos.
6. La respuesta se muestra y se copia al campo de borrador.
7. **Abrir respuesta en Thunderbird** abre un borrador para el remitente. El usuario revisa destinatario, asunto y texto; el envío queda en el control normal de Thunderbird.

### Errores y estados

- **Sin conexión:** no se puede pedir ayuda; los mensajes locales disponibles siguen consultables.
- **Carpeta no sincronizada:** solo aparecen los mensajes accesibles localmente.
- **Mensaje sin texto legible:** se informa; no se envían adjuntos como alternativa automática.
- **Sin resultados:** el usuario ajusta criterios; el alcance no se amplía automáticamente.
- **Fallo de autenticación/plan:** reconectar o verificar elegibilidad; no hay reintento automático de compartir correo.
- **Thunderbird cerrado:** el modo local no opera; el XPI temporal debe cargarse de nuevo tras cerrar la app.

## 3. Consulta desde ChatGPT mediante MCP (futuro)

~~~mermaid
sequenceDiagram
  actor U as Usuario
  participant G as ChatGPT Web
  participant M as MCP ThunderPT
  participant P as Agente local + Thunderbird
  U->>G: Busca correo de ayer de X
  G->>M: search_emails
  M->>P: Solicitud autenticada por túnel
  P-->>M: Metadatos de coincidencias
  M-->>G: Resultados mínimos
  G->>M: get_email(message_id)
  M->>P: Leer el mensaje elegido
  P-->>M: Cuerpo limitado
  M-->>G: Contenido para resumir
  G-->>U: Resumen y referencia
~~~

1. El usuario instala y empareja el agente MCP con su perfil local.
2. El agente mantiene conexión saliente por túnel seguro; no abre puerto público ni admite llamadas anónimas en localhost.
3. Desde ChatGPT Web, el usuario selecciona ThunderPT y formula la búsqueda.
4. search_emails retorna metadatos mínimos. Para leer el cuerpo, ChatGPT llama get_email con el identificador del resultado elegido.
5. El modelo resume únicamente ese correo. Disponibilidad depende del plan, permisos y túnel.
6. Si se pide respuesta, prepare_reply abre el borrador local. El MVP MCP no tendrá send_email.

### Reglas del flujo MCP

- Para carpetas locales, Thunderbird debe estar abierto con el perfil emparejado; IMAP puede requerir sincronización.
- Sin túnel o agente emparejado, mostrar error claro; no usar datos cacheados como actuales.
- Restringir resultados por perfil, cuenta, carpeta, cantidad y tamaño.
- Confirmar antes de exponer el cuerpo del mensaje según las opciones del cliente MCP.

## 4. Desconectar y desinstalar

1. **Desconectar** revoca permiso cuando sea posible y elimina tokens locales.
2. El usuario retira el XPI temporal desde Thunderbird.
3. El desinstalador elimina registro Native Messaging y binarios.
4. Antes de borrar datos del agente MCP, mostrar el perfil y credenciales que se eliminarán.

## 5. Criterios de validación

- Buscar, leer y abrir no transmiten correos a ChatGPT.
- Una acción IA comparte solo el mensaje elegido, sin adjuntos; cuerpo y tokens no aparecen en logs.
- Se respetan límites y se informa truncamiento.
- El borrador se abre en Thunderbird y no se envía hasta que el usuario use el control nativo.
- En MCP, sin túnel/Thunderbird no hay endpoint público alternativo ni lectura silenciosa.
