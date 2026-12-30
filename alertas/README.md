# Recordatorio de entrenamiento (worker `startup-alertas`)

El deportista lo activa desde **Mis rutinas → Recordatorio de entrenamiento**, elige sus días y su hora.
Se guarda en `perfiles/{uid}.alerta` y este worker manda la notificación
«¡Hoy hay que entrenar, vamos con todo! ¡Sé cada día mejor!» cada día elegido, a la hora elegida (franjas de 15 minutos).

## Puesta en marcha (una sola vez)
1. **Firebase → Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada.**
   Se descarga un archivo `.json`. Es secreto: no lo compartas ni lo subas al repositorio.
2. **Cloudflare → Workers y Pages → Crear → Worker "Hola mundo"**, nombre `startup-alertas`, Implementar.
3. **Editar código**: borrar todo, pegar el contenido de `worker.js` e Implementar.
4. **Configuración → Variables y secretos → Agregar → Secreto**: nombre `FIREBASE_SA`, valor = todo el contenido del `.json`.
   Opcional: otro secreto `CLAVE_PRUEBA` con una palabra cualquiera, para probar.
5. **Configuración → Activadores → Eventos cron → Agregar**: `*/15 * * * *` (cada 15 minutos).

## Probar
Con el recordatorio activado en tu celular, abrí `https://startup-alertas.<tu-subdominio>.workers.dev/?prueba=<CLAVE_PRUEBA>`:
manda la alerta en el momento a todos los que lo tienen activo y muestra cuántas envió.

## Notas
- iPhone: solo llega con la app instalada en la pantalla de inicio (Safari → Compartir → Agregar a inicio) y iOS 16.4 o más nuevo.
- Si un celular deja de existir o se desinstala la app, el worker borra ese registro solo.
