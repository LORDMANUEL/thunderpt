# Extensión ThunderPT

Este directorio contiene el código fuente de la prueba local de ThunderPT.

## Compilar

Desde la raíz del repositorio:

```bash
python extension/build.py
```

El script genera `docs/downloads/thunderpt-0.1.0.xpi` y comprueba que el manifiesto esté presente en la raíz del archivo.

## Permisos

- `accountsRead`: descubrir las cuentas y carpetas.
- `messagesRead`: buscar y leer mensajes.
- `compose`: abrir la ventana de respuesta de Thunderbird. El código actual no invoca funciones de envío.

El prototipo no solicita acceso de red ni conserva una copia del buzón.
