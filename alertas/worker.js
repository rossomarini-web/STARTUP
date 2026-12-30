/* Worker "startup-alertas": cada 15 minutos busca a los deportistas que activaron el
   recordatorio (perfiles/{uid}.alerta.on == true) y, si es uno de sus días y su hora,
   les manda la notificación «¡Hoy hay que entrenar, vamos con todo! ¡Sé cada día mejor!».
   Necesita el secreto FIREBASE_SA (el JSON de la cuenta de servicio de Firebase)
   y un activador cron cada 15 minutos (ver README). */
const MSG = { title: 'TRABAJOS INDIVIDUALIZADOS', body: '¡Hoy hay que entrenar, vamos con todo! ¡Sé cada día mejor!' };
const APP_URL = 'https://startup.rossomarini.workers.dev/';
const DEF_TZ = 'America/Argentina/Cordoba';

export default {
  async scheduled(event, env, ctx) { ctx.waitUntil(run(env)); },
  async fetch(req, env) {
    const u = new URL(req.url);
    // Prueba manual: https://<worker>/?prueba=<CLAVE_PRUEBA> manda ahora a todos los que tienen el recordatorio activo.
    if (env.CLAVE_PRUEBA && u.searchParams.get('prueba') === env.CLAVE_PRUEBA) {
      return Response.json(await run(env, true));
    }
    return new Response('Recordatorios de TRABAJOS INDIVIDUALIZADOS: activo.');
  }
};

async function run(env, forzar = false) {
  const sa = JSON.parse(env.FIREBASE_SA);
  const pid = sa.project_id;
  const tok = await accessToken(sa);
  const H = { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
  const base = `https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents`;
  const q = await fetch(base + ':runQuery', { method: 'POST', headers: H, body: JSON.stringify({
    structuredQuery: { from: [{ collectionId: 'perfiles' }],
      where: { fieldFilter: { field: { fieldPath: 'alerta.on' }, op: 'EQUAL', value: { booleanValue: true } } } } }) });
  if (!q.ok) throw new Error('Firestore ' + q.status + ' ' + await q.text());
  const rows = (await q.json()).filter(r => r.document);
  const out = { revisados: rows.length, enviados: 0, tokensBorrados: 0 };
  const now = new Date();
  for (const r of rows) {
    const a = dec(r.document.fields.alerta);
    const tz = a.tz || DEF_TZ;
    const L = local(now, tz);
    const dias = (a.dias || []).map(String);
    if (!forzar) {
      if (!dias.includes(String(L.dow))) continue;
      if (a.ultimo === L.fecha) continue;                      // ya se avisó hoy
      const [hh, mm] = String(a.hora || '07:00').split(':').map(Number);
      const dif = L.min - (hh * 60 + mm);
      if (dif < 0 || dif >= 15) continue;                       // no es su franja de 15 minutos
    }
    let tokens = (a.tokens || []).slice(), borrar = [];
    for (const t of tokens) {
      const res = await fetch(`https://fcm.googleapis.com/v1/projects/${pid}/messages:send`, { method: 'POST', headers: H, body: JSON.stringify({
        message: { token: t, webpush: { headers: { Urgency: 'high', TTL: '7200' },
          data: { title: MSG.title, body: MSG.body, url: APP_URL }, fcm_options: { link: APP_URL } } } }) });
      if (res.ok) out.enviados++;
      else if (res.status === 404 || res.status === 400) borrar.push(t);   // celular dado de baja
    }
    tokens = tokens.filter(t => !borrar.includes(t));
    out.tokensBorrados += borrar.length;
    const name = r.document.name;
    const fields = { ultimo: { stringValue: L.fecha }, tokens: { arrayValue: { values: tokens.map(t => ({ stringValue: t })) } } };
    const mask = 'updateMask.fieldPaths=alerta.ultimo&updateMask.fieldPaths=alerta.tokens';
    await fetch(`https://firestore.googleapis.com/v1/${name}?${mask}`, { method: 'PATCH', headers: H,
      body: JSON.stringify({ fields: { alerta: { mapValue: { fields } } } }) });
  }
  return out;
}

function local(d, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
    weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
  const dow = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday];
  return { dow, min: +p.hour * 60 + +p.minute, fecha: `${p.year}-${p.month}-${p.day}` };
}

function dec(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(dec);
  if ('mapValue' in v) { const o = {}; for (const [k, x] of Object.entries(v.mapValue.fields || {})) o[k] = dec(x); return o; }
  return null;
}

async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  const b64 = o => btoa(typeof o === 'string' ? o : JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const head = b64({ alg: 'RS256', typ: 'JWT' });
  const body = b64({ iss: sa.client_email, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600,
    scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging' });
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + body)));
  const jwt = head + '.' + body + '.' + btoa(String.fromCharCode(...sig)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + jwt });
  const j = await r.json();
  if (!j.access_token) throw new Error('Token de Google: ' + JSON.stringify(j));
  return j.access_token;
}
