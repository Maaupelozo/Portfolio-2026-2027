# Portfolio de Mauricio Pelozo

Portfolio personal construido con React, TypeScript, Vite y Three.js. Incluye una
portada interactiva con cuatro looks, presentación en formato de chat, el proyecto
Punto Drinks y accesos a GitHub, LinkedIn, WhatsApp y el currículum en PDF.

La escena tiene una alternativa 2D cuando WebGL no está disponible. También podés
abrirla con `?view=2d`. El retrato se representa sobre una superficie con profundidad
suave; los sombreros son modelos 3D. La música se activa desde su botón.

## Ejecutar en tu equipo

Usá Node.js 24 y npm. Desde la raíz del repositorio, ejecutá:

```sh
npm ci
npm run dev
```

Abrí la dirección local que muestra Vite. En PowerShell, si se bloquea `npm.ps1`,
usá `npm.cmd` en lugar de `npm`.

## Verificar y compilar

```sh
npm test
npm run format:check
npm run build
npm run preview
```

Las pruebas comprueban el chat, los enlaces, el sonido, los cambios de look y la
recuperación de la escena mediante un DOM y un renderizador simulados. La revisión
visual de WebGL se realiza en el navegador. `npm run build` verifica TypeScript y
genera el sitio estático en `dist/`.

## Desplegar en Vercel

1. En Vercel, elegí **Add New → Project** e importá
   [Portfolio-2026-2027](https://github.com/Maaupelozo/Portfolio-2026-2027).
2. Usá la raíz del repositorio como **Root Directory**. `vercel.json` configura
   Vite, la instalación con `npm ci`, la compilación con `npm run build` y la salida
   `dist`. `package.json` fija Node.js 24.
3. Elegí `main` como rama de producción y seleccioná **Deploy**.
4. Abrí la URL generada y comprobá los cuatro looks, el chat, los enlaces y el PDF,
   tanto en escritorio como en un teléfono.

El portfolio no necesita variables de entorno ni un servidor propio. Las secciones
usan enlaces con `#`, por lo que no requieren reglas de rutas adicionales.
Los siguientes cambios que subas a `main` se desplegarán mediante la integración
de Git de Vercel.

Referencias: [Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite) y
[versiones de Node.js](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).

## Editar el contenido

Los archivos principales son:

| Archivo                                           | Contenido                                           |
| ------------------------------------------------- | --------------------------------------------------- |
| `src/components/IntroChat.tsx`                    | Mensajes y tiempos del chat.                        |
| `src/data/profile.ts`                             | Biografía, rol, redes, contacto y ruta del PDF.     |
| `src/data/projects.ts`                            | Datos y enlace de Punto Drinks.                     |
| `src/data/technologies.ts`                        | Tecnologías del perfil.                             |
| `src/data/site.ts`                                | Textos de la interfaz.                              |
| `src/data/scene.ts`                               | Looks, recursos y configuración de movimiento.      |
| `src/styles/`                                     | Estilos de la portada, el chat y la alternativa 2D. |
| `public/documents/CV-Mauricio-Pelozo-Lezcano.pdf` | Currículum público.                                 |

Para actualizar el currículum, reemplazá el PDF conservando el nombre o cambiá su
ruta en `src/data/profile.ts`. Para desactivar la prioridad de movimiento elegida
para este portfolio y respetar la preferencia del sistema, cambiá
`motionPreference` a `'system'` en `src/data/scene.ts`.

## Recursos

Los iconos, accesorios, audios y las fuentes Homemade Apple y Recoleta provienen
del ZIP de referencia aportado por Mauricio. El retrato aprobado se preparó a
partir de la imagen que proporcionó; sus vistas 2D y el favicon derivan de ese
retrato. El PDF también fue aportado por Mauricio. Los recursos del ZIP conservan
sus derechos originales; el ZIP no incluía una licencia general.

La licencia de la fuente Anton se conserva en `public/fonts/Anton-OFL.txt`.
Las dependencias mantienen sus licencias en sus respectivos paquetes.

El repositorio contiene el código, los recursos activos, las pruebas y la
configuración. Las dependencias instaladas (`node_modules/`), la compilación
(`dist/`) y los archivos locales de Vercel (`.vercel/`) quedan fuera de Git.
