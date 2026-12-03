# Cambios

## 0.3.0 - marca ThunderPT y empaquetado unificado

- Aplica identidad visual azul noche, turquesa y dorado en el complemento.
- Añade logotipo vectorial de ThunderPT.
- Prepara el instalador Windows que incluye XPI y puente local en un solo paquete.
- El instalador registra el puente y deja el XPI listo para cargar en Thunderbird.

## 0.2.0 - prueba de ChatGPT local

- Añade botón para iniciar sesión con ChatGPT desde ThunderPT.
- Usa Sign in with ChatGPT para aplicaciones locales de código abierto, sujeto a consentimiento y límites del plan.
- Añade puente nativo de Windows con almacenamiento local protegido por DPAPI.
- Envía a ChatGPT solo el correo seleccionado y la instrucción escrita por el usuario.
- Permite revisar la respuesta y abrirla como borrador; nunca envía correos automáticamente.
- La autenticación y las solicitudes de IA corren localmente; no se usa NexusMed como intermediario.

## 0.1.0 — prototipo local

- Primera extensión Manifest V3 para Thunderbird 128 o posterior.
- Lista cuentas y carpetas anidadas.
- Busca correos por texto y fechas.
- Muestra el cuerpo del mensaje en texto seguro.
- Abre una respuesta en Thunderbird para revisión.
- No incluye todavía la API REST de NexusMed ni la acción del GPT.
