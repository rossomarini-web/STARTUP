/* Capa de acceso: login con mail y contraseña (Firebase Auth) + base de datos (Firestore).
   Expone window.claude.use('db'|'user'|'downloads') con la misma forma que usa la app. */
(function(){
window.FB_APP=true;
firebase.initializeApp(window.FB_CONFIG);
const auth=firebase.auth(),db=firebase.firestore();
const ADM=(window.FB_ADMIN||[]).map(x=>String(x).trim().toLowerCase());
const isAdm=u=>!!(u&&u.email&&ADM.includes(u.email.toLowerCase()));
let resolveReady;const ready=new Promise(r=>resolveReady=r);let started=false;

const USER={
 id:async()=>auth.currentUser?auth.currentUser.uid:null,
 isOwner:async()=>isAdm(auth.currentUser),
 canEdit:async()=>isAdm(auth.currentUser),
 profiles:async(ids)=>{const o={};await Promise.all((ids||[]).map(async id=>{try{const s=await db.doc('perfiles/'+id).get();if(s.exists){const d=s.data();o[id]={name:d.nombre||d.email||''}}}catch(e){}}));return o}
};
const DL={save:async({filename,data})=>{const url=URL.createObjectURL(data);const a=document.createElement('a');a.href=url;a.download=filename||'archivo';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}};
window.claude={use:async k=>{await ready;if(k==='db')return db;if(k==='user')return USER;if(k==='downloads')return DL;throw new Error('no disponible: '+k)}};

const ERR={'auth/invalid-credential':'Mail o contraseña incorrectos.','auth/wrong-password':'Mail o contraseña incorrectos.','auth/user-not-found':'No hay una cuenta con ese mail. Tocá "Crear cuenta".','auth/invalid-email':'El mail no es válido.','auth/email-already-in-use':'Ya existe una cuenta con ese mail. Entrá con tu contraseña.','auth/weak-password':'La contraseña tiene que tener al menos 6 caracteres.','auth/too-many-requests':'Demasiados intentos. Esperá unos minutos y probá de nuevo.','auth/network-request-failed':'Sin conexión. Revisá internet y probá de nuevo.','auth/missing-password':'Escribí la contraseña.'};
const msg=e=>ERR[e&&e.code]||('No se pudo completar ('+(e&&e.code||'error')+').');

const css=`#fbl{position:fixed;inset:0;z-index:9999;background:#f3f1ee;display:flex;align-items:center;justify-content:center;padding:18px;font-family:Barlow,system-ui,sans-serif;color:#1b1b1f}
#fbl .bx{width:100%;max-width:400px;background:#fff;border:1px solid #e3ddd5;border-radius:16px;padding:26px 22px;box-shadow:0 10px 30px rgba(0,0,0,.08)}
#fbl h1{font:700 28px 'Barlow Condensed',Barlow,sans-serif;margin:0 0 2px;color:#c8102e;letter-spacing:.01em}
#fbl p{margin:0 0 16px;color:#5d5d63;font-size:15px}
#fbl label{display:block;font-weight:600;font-size:14px;margin:12px 0 4px}
#fbl input{width:100%;box-sizing:border-box;min-height:46px;border:1px solid #cfcac3;border-radius:10px;padding:10px 12px;font:16px Barlow,sans-serif}
#fbl button{width:100%;min-height:48px;margin-top:16px;border:0;border-radius:10px;background:#c8102e;color:#fff;font:700 17px Barlow,sans-serif;cursor:pointer}
#fbl button:disabled{opacity:.6}
#fbl .lk{display:block;text-align:center;margin-top:14px;color:#1d5fbf;font-size:15px;cursor:pointer;background:none;border:0;text-decoration:underline;min-height:0;width:auto;margin-left:auto;margin-right:auto}
#fbl .er{color:#c8102e;font-weight:600;font-size:14px;margin-top:10px;min-height:1em}
#fbl .ok{color:#1d7a3a}
#fbl .pw{position:relative}#fbl .pw input{padding-right:78px}#fbl .pw .eye{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:auto;min-height:34px;margin:0;padding:0 10px;background:#f3f1ee;color:#1b1b1f;border:1px solid #d9d5cf;border-radius:8px;font:600 14px Barlow,sans-serif}
#fbl .chk{display:flex;align-items:center;gap:8px;font-weight:500;font-size:15px;margin:12px 0 0;cursor:pointer}#fbl .chk input{width:20px;min-height:20px;height:20px;margin:0;accent-color:#c8102e}
#fbl .ins{margin-top:6px;text-align:center}#fbl .insh{font-size:14px;color:#3d3d42;background:#f6f3ef;border-radius:10px;padding:10px;margin-top:6px;text-align:left;line-height:1.45}
#fbout{position:fixed;left:10px;bottom:10px;z-index:60;background:#fff;border:1px solid #d9d5cf;border-radius:999px;padding:6px 12px;font:600 13px Barlow,sans-serif;color:#5d5d63;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.08)}
@media print{#fbout{display:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

let mode='in';let instEv=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;const b=document.getElementById('fbinst');if(b)b.hidden=false});
const standalone=()=>window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function instHTML(){if(standalone())return '';return `<div class="ins"><button type="button" class="lk" id="fbinst">Agregar la app a la pantalla de inicio</button><div class="insh" id="fbinh" hidden></div></div>`}
function bindInst(el){const b=el.querySelector('#fbinst');if(!b)return;b.onclick=async()=>{if(instEv){instEv.prompt();try{await instEv.userChoice}catch(x){}instEv=null;return}const h=el.querySelector('#fbinh');h.hidden=!h.hidden;h.innerHTML=isIOS()?'<b>iPhone / iPad:</b> abrí esta página en <b>Safari</b> → tocá el botón <b>Compartir</b> (cuadrado con flecha) → <b>Agregar a pantalla de inicio</b>.':'<b>Android:</b> abrí esta página en <b>Chrome</b> → menú <b>⋮</b> → <b>Instalar app</b> o <b>Agregar a pantalla de inicio</b>.<br><b>Computadora:</b> en Chrome, el ícono de instalar en la barra de direcciones.'}}
function box(){let el=document.getElementById('fbl');if(!el){el=document.createElement('div');el.id='fbl';document.body.appendChild(el)}return el}
function draw(err,ok){const el=box();
 const t=mode==='up'?'Crear cuenta':mode==='rs'?'Recuperar contraseña':'Entrar';
 el.innerHTML=`<div class="bx"><h1>TRABAJOS INDIVIDUALIZADOS</h1><p>${mode==='up'?'Creá tu cuenta con tu mail. Después ingresás el código que te pasó tu preparador físico.':mode==='rs'?'Te mandamos un mail para crear una contraseña nueva.':'Entrá con tu mail y contraseña.'}</p>
 <form id="fbf" novalidate>${mode==='up'?`<label for="fbn">Nombre y apellido</label><input id="fbn" autocomplete="name" required>`:''}
 <label for="fbe">Mail</label><input id="fbe" name="email" type="email" autocomplete="username" inputmode="email" required>
 ${mode!=='rs'?`<label for="fbp">Contraseña</label><div class="pw"><input id="fbp" name="password" type="password" autocomplete="${mode==='up'?'new-password':'current-password'}" minlength="6" required><button type="button" class="eye" id="fbeye" aria-label="Mostrar contraseña" aria-pressed="false">Ver</button></div><label class="chk"><input type="checkbox" id="fbkeep" checked> Mantener la sesión iniciada en este dispositivo</label>`:''}
 <button type="submit">${t}</button><div class="er ${ok?'ok':''}" role="status">${err||ok||''}</div></form>
 ${mode==='in'?`<button class="lk" data-m="up">No tengo cuenta: crear cuenta</button><button class="lk" data-m="rs">Olvidé mi contraseña</button>`:`<button class="lk" data-m="in">Ya tengo cuenta: entrar</button>`}${instHTML()}</div>`;
 const eye=el.querySelector('#fbeye');if(eye)eye.onclick=()=>{const p=el.querySelector('#fbp');const sh=p.type==='password';p.type=sh?'text':'password';eye.textContent=sh?'Ocultar':'Ver';eye.setAttribute('aria-pressed',String(sh));eye.setAttribute('aria-label',sh?'Ocultar contraseña':'Mostrar contraseña');p.focus()};
 bindInst(el);if(instEv){const ib=el.querySelector('#fbinst');if(ib)ib.hidden=false}
 el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});
 el.querySelector('#fbf').onsubmit=async ev=>{ev.preventDefault();const b=el.querySelector('button[type=submit]');const e=el.querySelector('#fbe').value.trim();const p=el.querySelector('#fbp')?el.querySelector('#fbp').value:'';const n=el.querySelector('#fbn')?el.querySelector('#fbn').value.trim():'';
  if(mode==='up'&&!n){el.querySelector('.er').textContent='Escribí tu nombre.';return}
  b.disabled=true;try{
   if(mode!=='rs'){const keep=el.querySelector('#fbkeep');try{await auth.setPersistence(keep&&!keep.checked?firebase.auth.Auth.Persistence.SESSION:firebase.auth.Auth.Persistence.LOCAL)}catch(x){}}
   const saveCred=()=>{try{if(window.PasswordCredential&&navigator.credentials)navigator.credentials.store(new PasswordCredential({id:e,password:p,name:n||e}))}catch(x){}};
   if(mode==='in'){await auth.signInWithEmailAndPassword(e,p);saveCred()}
   else if(mode==='up'){const c=await auth.createUserWithEmailAndPassword(e,p);saveCred();try{await c.user.updateProfile({displayName:n})}catch(x){}try{await db.doc('perfiles/'+c.user.uid).set({nombre:n,email:e,ts:Date.now()})}catch(x){}}
   else{await auth.sendPasswordResetEmail(e);mode='in';draw('', 'Listo: revisá tu mail (y la carpeta de spam) para crear una contraseña nueva.');return}
  }catch(x){b.disabled=false;el.querySelector('.er').textContent=msg(x)}};
 setTimeout(()=>{const f=el.querySelector('input');if(f)f.focus()},50)}

auth.onAuthStateChanged(u=>{
 if(!u){if(started){location.reload();return}draw();return}
 const el=document.getElementById('fbl');if(el)el.remove();
 if(!document.getElementById('fbout')){const b=document.createElement('button');b.id='fbout';b.type='button';b.title='Cerrar sesión';b.textContent='Salir · '+(u.displayName||u.email);b.onclick=()=>auth.signOut();document.body.appendChild(b)}
 if(!started){started=true;
  db.doc('perfiles/'+u.uid).get().then(s=>{if(!s.exists)return db.doc('perfiles/'+u.uid).set({nombre:u.displayName||'',email:u.email||'',ts:Date.now()})}).catch(()=>{});
  resolveReady()}
});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(!auth.currentUser&&!started)draw()});
})();
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
