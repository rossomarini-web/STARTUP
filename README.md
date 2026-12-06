# TRABAJOS INDIVIDUALIZADOS

App web de Tomás Marini (Lic. en Alto Rendimiento Deportivo) para armar y seguir los trabajos individualizados de cada deportista.

- **Preparador:** entra con su mail de administrador y tiene el panel completo (deportistas, rutinas, rutinas estándar, protocolos, microciclos, registros e informes).
- **Deportistas:** crean su cuenta con mail y contraseña, ingresan el código de acceso una sola vez y ven solo sus semanas; cargan wellness, pesos y RPE.

## Cómo está armada
- Página estática (`index.html`), publicada en Cloudflare.
- Login y base de datos en Firebase (`firebase-config.js`, `fb.js`).
- Reglas de seguridad de la base: `firestore.rules` (se pegan en Firebase → Firestore → Reglas).
- Instalable en el celular (`manifest.webmanifest`, `sw.js`).
