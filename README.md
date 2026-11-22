# Neckington CRM — frontend

Aplicación de aprendizaje para administrar contactos con React, TypeScript y Vite. Consume la API de ASP.NET Core de Neckington.

## Ejecutar

Requisitos: Node.js compatible con la versión de Vite instalada y la API local en ejecución.

```bash
npm install
npm run dev
```

Por defecto la aplicación consulta `https://localhost:7062`. Para usar otra dirección, define `VITE_API_BASE_URL` en un archivo `.env.local`. La API debe permitir el origen del frontend mediante CORS.

## Comprobaciones

```bash
npm run typecheck
npm run format:check
npm run build
```

## Organización

- `src/pages`: rutas y coordinación de pantallas.
- `src/features/contacts`: componentes, tipos y estado de contactos.
- `src/services`: configuración, sesión y peticiones HTTP.
- `src/styles`: estilos de la interfaz React.

Los archivos anteriores en `resources/` permanecen como referencia durante la migración. El servidor anterior se inicia con `npm run dev:legacy`.

## Estado y límites

El frontend contiene registro, inicio de sesión y operaciones de contactos. La protección del frontend no sustituye la autorización en el servidor. Se requiere verificar los recorridos con la API y una cuenta de prueba antes de considerar el producto terminado.
