# Problemas encontrado en la prueba 

## Errores actuales no solucionados

### 1. Fallo de conexión con MongoDB
- El backend no puede conectarse a la base de datos.
- Posibles causas:
- Mensaje típico: conexión rechazada o `ECONNREFUSED`.

### 2. Error de Tailwind CSS en el frontend
- El frontend arroja este error:
  - `[plugin:vite:css] [postcss] tailwindcss: .../frontend/src/style.css:1:1: Cannot apply unknown utility class `btn``
- Está relacionado con la configuración de Tailwind y los estilos personalizados.

## Supuestos y limitaciones

- Asumo que el proyecto se está ejecutando localmente en Windows.
- Asumo que la base de datos MongoDB debe estar disponible en `mongodb://localhost:27017`.
- Asumo que el backend usa `backend/.env` para la conexión a Mongo.
- Asumo que el frontend usa Vite y Tailwind CSS con `@tailwindcss/postcss`.
- Limitación actual: la configuración de Tailwind no está del todo ajustada, por lo que algunas clases personalizadas no se reconocen.
- Limitación actual: el backend no funcionará hasta que MongoDB esté corriendo y la URL sea correcta.


## Resumen

- El backend tiene una falla de conexión con MongoDB.
- El frontend tiene un error de configuración de Tailwind CSS al aplicar clases personalizadas.
- Ambos problemas son de configuración y no del diseño general de la aplicación.
