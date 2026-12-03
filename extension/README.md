# Extensión ThunderPT

Esta extensión Manifest V3 se ejecuta en Thunderbird 128 o posterior.

## Funciones

- Lista cuentas y carpetas.
- Busca mensajes por texto, carpeta y fechas.
- Lee el mensaje seleccionado en texto plano.
- Envía el contenido seleccionado y la instrucción escrita por el usuario al puente local, solo al presionar **Preguntarle a ChatGPT**.
- Abre el resultado como respuesta en Thunderbird para que el usuario lo revise.

## Permisos

- `accountsRead`: cuentas y carpetas.
- `messagesRead`: búsqueda y lectura de mensajes.
- `compose`: crear una ventana de respuesta; el complemento no envía el mensaje.
- `nativeMessaging`: hablar con el ejecutable local `com.lordmanuel.thunderpt_chatgpt`.

El puente no expone un puerto de red. El XPI no incluye ni almacena tokens de ChatGPT; los tokens se protegen localmente con DPAPI de Windows.

## Compilar

Desde la raíz del repositorio:

```bash
python extension/build.py
```
