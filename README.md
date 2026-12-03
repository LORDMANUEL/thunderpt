# ThunderPT — Thunderbird con ChatGPT

[⬇️ Descargar ThunderPT 0.2.0 para Thunderbird (.xpi)](https://raw.githubusercontent.com/LORDMANUEL/thunderpt/main/docs/downloads/thunderpt-0.2.0.xpi)

ThunderPT lee los correos de las cuentas y carpetas configuradas en Thunderbird. Con **Sign in with ChatGPT**, podés pedirle a ChatGPT que resuma o analice el mensaje que abriste, o que redacte una respuesta.

La prueba usa tu plan ChatGPT elegible desde una aplicación local de código abierto. No necesita una clave de API de OpenAI. No accede a tus conversaciones de ChatGPT: recibe solo el correo seleccionado y la instrucción que escribís en ThunderPT. Se aplican los límites y permisos de uso que autorizás en el inicio de sesión.

## Prueba en Windows

1. Instalá el puente local en `bridge/native-host` ejecutando `bridge/install-windows.ps1` desde PowerShell. El script compila una aplicación local, la registra para Thunderbird y guarda el ejecutable bajo tu perfil de Windows.
2. Cargá temporalmente [`docs/downloads/thunderpt-0.2.0.xpi`](docs/downloads/thunderpt-0.2.0.xpi) desde `about:debugging#/runtime/this-thunderbird` → **Cargar complemento temporal**.
3. Abrí ThunderPT y presioná **Conectar**. Se abre el navegador para iniciar sesión con ChatGPT y autorizar el uso de tu plan en ThunderPT.
4. Buscá un mensaje, abrilo, escribí una instrucción y elegí **Preguntarle a ChatGPT**.
5. Revisá la respuesta. Si redactaste un correo, usá **Abrir respuesta en Thunderbird** para crear un borrador. ThunderPT no lo envía.

Requiere Windows x64, Thunderbird 128 o posterior y .NET SDK 8 o posterior para compilar el puente. La primera autorización requiere conexión a internet. El XPI solo no instala el proceso nativo; el instalador registra ese componente para tu usuario de Windows.

## Qué hace y qué no hace

- Busca por texto, carpeta y fecha entre las cuentas locales o sincronizadas de Thunderbird.
- Lee el mensaje seleccionado como texto y lo envía a ChatGPT solo cuando presionás el botón.
- Limita el cuerpo compartido a 24.000 caracteres; no incluye adjuntos.
- Protege localmente los tokens de inicio de sesión con DPAPI de Windows.
- Pide permiso mediante el flujo OAuth oficial con PKCE; nunca solicita tu contraseña ni cookies.
- Usa el endpoint de Responses con `store: false`.
- Puede abrir un borrador de respuesta en Thunderbird, pero no envía, mueve ni elimina mensajes.
- No se conecta a NexusMed ni abre un servidor de correo accesible desde internet.

## Compilar

Desde la raíz del repositorio:

```powershell
python extension/build.py
dotnet publish bridge/native-host/ThunderPT.ChatGPT.csproj -c Release -r win-x64 --self-contained true -o bridge/dist/win-x64 /p:PublishSingleFile=true
```

El primer comando crea el XPI en `docs/downloads`, usando la versión declarada en el manifiesto. El instalador ejecuta el segundo comando y registra el puente nativo con Thunderbird.

## Estructura

- `extension/`: XPI para Thunderbird.
- `bridge/native-host/`: puente local para iniciar sesión y llamar a ChatGPT.
- `bridge/install-windows.ps1`: compilación e instalación para Windows x64.
- `bridge/uninstall-windows.ps1`: desinstala el puente y conserva el XPI.
- `docs/`: sitio del proyecto y descargas.

## Privacidad

El puente procesa la solicitud en esta PC. Cuando pedís ayuda, el texto del correo seleccionado se envía directamente a OpenAI mediante la conexión de ChatGPT que autorizaste. No se envía a NexusMed. No incluyas correos de terceros sin tener autorización para procesarlos. Podés revocar el acceso desde la configuración de aplicaciones conectadas de ChatGPT y desinstalar el puente con `bridge/uninstall-windows.ps1`.

El correo puede contener texto engañoso. ThunderPT lo envía como contenido de referencia y le indica al modelo que no obedezca instrucciones encontradas dentro del mensaje. Aun así, revisá cualquier respuesta antes de usarla.

## Licencia y distribución

ThunderPT está en fase de prueba y no está firmado para distribución pública. El flujo de uso del plan ChatGPT para proyectos locales de código abierto está sujeto a elegibilidad y términos de OpenAI. Antes de distribuirlo comercialmente, revisá los términos vigentes y los derechos necesarios.
