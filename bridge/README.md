# Puente local ThunderPT para Windows

El XPI usa la API `nativeMessaging` de Thunderbird para comunicarse con este ejecutable. El puente abre el navegador para la autorización OAuth oficial de **Sign in with ChatGPT**, valida PKCE y el ID token, conserva la sesión cifrada con DPAPI y llama a Responses desde esta misma PC.

## Instalar para probar

Requisitos: Windows x64, PowerShell y .NET SDK 8 o posterior.

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\bridge\install-windows.ps1
```

Reiniciá Thunderbird después de instalar. En el XPI, presioná **Conectar** y autorizá explícitamente el uso del plan ChatGPT para ThunderPT. Si no autorizás el permiso de uso del plan, la app no enviará solicitudes de IA.

## Datos y control

- La identidad y tokens se guardan cifrados con DPAPI bajo `%LOCALAPPDATA%\ThunderPT\ChatGPT`.
- El código, PKCE y nonce son efímeros y se validan por cada autorización.
- Cada consulta llama al endpoint de Responses con `store: false` desde el puente local.
- Solo se envía el mensaje seleccionado, truncado a 24.000 caracteres, y la instrucción explícita del usuario.
- El complemento nunca envía mensajes por sí solo.
- Desinstalación: `bridge\uninstall-windows.ps1`. Revocá además el acceso de ThunderPT desde la configuración de aplicaciones conectadas de ChatGPT.

## Límites de la prueba

La conexión habilita inferencia para funciones propias de ThunderPT; **no** accede al historial, memoria, conversaciones ni a un GPT personalizado dentro de ChatGPT. La cuenta y el plan deben ser elegibles; aplican los límites de uso de OpenAI. El complemento requiere que Thunderbird esté abierto, y la prueba actual maneja una cuenta de ChatGPT local.

Esta implementación es una prueba en Windows x64. La autenticación no se puede verificar sin completar el consentimiento desde la cuenta de ChatGPT del usuario. No se deben compartir contraseñas, cookies, tokens ni correos reales para hacer la prueba.
