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

const css=`#fbl{position:fixed;inset:0;z-index:9999;background:#141416;display:flex;align-items:flex-start;justify-content:center;padding:44px 26px 28px;overflow:auto;font-family:Inter,Barlow,system-ui,sans-serif;color:#fff}
#fbl .bx{width:100%;max-width:340px;display:flex;flex-direction:column;align-items:center;text-align:center;min-height:100%}
#fbl .lg{width:96px;height:96px;display:block}
#fbl .brand{margin-top:16px;font:600 8.5px/1.3 Inter,Barlow,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.6)}
#fbl h1{font:400 clamp(24px,8.4vw,32px)/1.2 Anton,Impact,'Barlow Condensed',sans-serif;text-transform:uppercase;letter-spacing:.01em;white-space:nowrap;margin:36px 0 0;color:#fff}
#fbl h1 span{color:#e3203f}
#fbl .rl{width:36px;height:3px;background:#e3203f;margin:14px auto 0}
#fbl p{margin:16px 0 0;color:rgba(255,255,255,.6);font-size:13.5px;line-height:1.4}
#fbl form{width:100%;margin-top:34px}
#fbl label{display:block;font-weight:600;font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:rgba(255,255,255,.7);margin:14px 0 0}
#fbl input{width:100%;box-sizing:border-box;min-height:42px;border:0;border-bottom:1.5px solid rgba(255,255,255,.35);border-radius:0;background:transparent;color:#fff;padding:8px 4px;font:16px Inter,Barlow,sans-serif;text-align:center;outline:none}
#fbl input:focus{border-bottom-color:#e3203f}
#fbl input:-webkit-autofill{-webkit-text-fill-color:#fff;-webkit-box-shadow:0 0 0 40px #141416 inset;caret-color:#fff}
#fbl button{width:100%;min-height:48px;margin-top:24px;border:0;border-radius:6px;background:#c8102e;color:#fff;font:700 14px Inter,Barlow,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}
#fbl button:disabled{opacity:.6}
#fbl .lk{display:block;text-align:center;margin:14px auto 0;color:rgba(255,255,255,.75);font:500 13px Inter,Barlow,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer;background:none;border:0;min-height:0;width:auto;padding:0}
#fbl .lk b{color:#ff5a72}
#fbl .er{color:#ff5a72;font-weight:600;font-size:13px;margin-top:12px;min-height:1em}
#fbl .ok{color:#7fd39a}
#fbl .pw{position:relative}#fbl .pw input{padding-left:62px;padding-right:62px}#fbl .pw .eye{position:absolute;right:0;top:50%;transform:translateY(-50%);width:auto;min-height:30px;margin:0;padding:0 8px;background:transparent;color:rgba(255,255,255,.6);border:0;border-radius:6px;font:600 11px Inter,Barlow,sans-serif;letter-spacing:.08em}
#fbl .chk{display:flex;align-items:center;justify-content:center;gap:8px;font-weight:500;font-size:12.5px;letter-spacing:0;text-transform:none;color:rgba(255,255,255,.7);margin:16px 0 0;cursor:pointer}#fbl .chk input{width:16px;min-height:16px;height:16px;margin:0;accent-color:#c8102e}
#fbl .ins{margin-top:18px;text-align:center}#fbl .insh{font-size:13px;color:rgba(255,255,255,.8);background:#232327;border-radius:10px;padding:10px;margin-top:8px;text-align:left;line-height:1.45}
#fbout{position:fixed;left:10px;bottom:10px;z-index:60;background:#fff;border:1px solid #d9d5cf;border-radius:999px;padding:6px 12px;font:600 13px Barlow,sans-serif;color:#5d5d63;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.08)}
@media print{#fbout{display:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);{const lf=document.createElement('link');lf.rel='stylesheet';lf.href='https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700&display=swap';document.head.appendChild(lf)}

let mode='in';let instEv=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;const b=document.getElementById('fbinst');if(b)b.hidden=false});
const standalone=()=>window.matchMedia&&matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function instHTML(){if(standalone())return '';return `<div class="ins"><button type="button" class="lk" id="fbinst">Agregar la app a la pantalla de inicio</button><div class="insh" id="fbinh" hidden></div></div>`}
function bindInst(el){const b=el.querySelector('#fbinst');if(!b)return;b.onclick=async()=>{if(instEv){instEv.prompt();try{await instEv.userChoice}catch(x){}instEv=null;return}const h=el.querySelector('#fbinh');h.hidden=!h.hidden;h.innerHTML=isIOS()?'<b>iPhone / iPad:</b> abrí esta página en <b>Safari</b> → tocá el botón <b>Compartir</b> (cuadrado con flecha) → <b>Agregar a pantalla de inicio</b>.':'<b>Android:</b> abrí esta página en <b>Chrome</b> → menú <b>⋮</b> → <b>Instalar app</b> o <b>Agregar a pantalla de inicio</b>.<br><b>Computadora:</b> en Chrome, el ícono de instalar en la barra de direcciones.'}}
function box(){let el=document.getElementById('fbl');if(!el){el=document.createElement('div');el.id='fbl';document.body.appendChild(el)}return el}
function draw(err,ok){const el=box();
 const t=mode==='up'?'Crear cuenta':mode==='rs'?'Recuperar contraseña':'Ingresar';
 el.innerHTML=`<div class="bx"><svg class="lg" viewBox="0 0 100 100" role="img" aria-label="TM"><rect width="100" height="100" rx="22" fill="#fff"/><path d="M12 24h34v10H34v42H24V34H12z" fill="#c8102e"/><polygon points="51,24 61,24 69.5,47 78,24 88,24 69.5,66" fill="#c8102e"/><rect x="78" y="24" width="10" height="52" fill="#c8102e"/><rect x="51" y="24" width="10" height="52" fill="#141416"/></svg><div class="brand">TRABAJOS INDIVIDUALIZADOS - LIC. TOMAS MARINI</div><h1>Sé cada día <span>mejor</span></h1><div class="rl"></div>${mode==='up'?'<p>Creá tu cuenta con tu mail. Después ingresás el código que te pasó tu preparador físico.</p>':mode==='rs'?'<p>Te mandamos un mail para crear una contraseña nueva.</p>':''}
 <form id="fbf" novalidate>${mode==='up'?`<label for="fbn">Nombre y apellido</label><input id="fbn" autocomplete="name" required>`:''}
 <label for="fbe">Email</label><input id="fbe" name="email" type="email" autocomplete="username" inputmode="email" required>
 ${mode!=='rs'?`<label for="fbp">Contraseña</label><div class="pw"><input id="fbp" name="password" type="password" autocomplete="${mode==='up'?'new-password':'current-password'}" minlength="6" required><button type="button" class="eye" id="fbeye" aria-label="Mostrar contraseña" aria-pressed="false">Ver</button></div><label class="chk"><input type="checkbox" id="fbkeep" checked> Mantener la sesión iniciada</label>`:''}
 <button type="submit">${t}</button><div class="er ${ok?'ok':''}" role="status">${err||ok||''}</div></form>
 ${mode==='in'?`<button class="lk" data-m="up">¿No tenés cuenta? <b>Registrate</b></button><button class="lk" data-m="rs">Olvidé mi contraseña</button>`:`<button class="lk" data-m="in">¿Ya tenés cuenta? <b>Ingresá</b></button>`}${instHTML()}</div>`;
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
