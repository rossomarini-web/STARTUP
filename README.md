# Trabajos individualizados para jugadores

App web de Tomás Marini (Lic. en Alto Rendimiento Deportivo) para armar y seguir los trabajos individualizados de cada jugador.

- **Preparador:** entra con su mail de administrador y tiene el panel completo (jugadores, rutinas, rutinas estándar, protocolos, microciclos, registros e informes).
- **Jugadores:** crean su cuenta con mail y contraseña, ingresan el código de acceso una sola vez y ven solo sus semanas; cargan wellness, pesos y RPE.

## Cómo está armada
- Página estática (`index.html`), publicada en Netlify.
- Login y base de datos en Firebase (`firebase-config.js`, `fb.js`).
- Reglas de seguridad de la base: `firestore.rules` (se pegan en Firebase → Firestore → Reglas).
- Instalable en el celular (`manifest.webmanifest`, `sw.js`).
