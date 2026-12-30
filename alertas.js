/* Recordatorio de entrenamiento (opcional para cada deportista).
   El deportista lo activa, elige sus días y su hora. Se guarda en perfiles/{uid}.alerta
   y el worker "startup-alertas" (carpeta alertas/) manda la notificación a esa hora. */
(function(){
const MSG='¡Hoy hay que entrenar, vamos con todo! ¡Sé cada día mejor!';
const DIAS=[['1','Lun'],['2','Mar'],['3','Mié'],['4','Jue'],['5','Vie'],['6','Sáb'],['0','Dom']];
const A=window.ALR={st:null,cargando:false,busy:false,msg:'',err:''};
const rr=()=>{try{window.__rr&&window.__rr()}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tz=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Argentina/Cordoba'}catch(e){return 'America/Argentina/Cordoba'}};
const iOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const instalada=()=>window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
async function ref(){const db=await window.claude.use('db');const u=await window.claude.use('user');const id=await u.id();if(!id)throw new Error('sin usuario');return db.doc('perfiles/'+id)}

A.load=async function(){if(A.cargando)return;A.cargando=true;try{const s=await (await ref()).get();const a=s.exists&&(s.data()||{}).alerta;A.st=Object.assign({on:false,dias:[],hora:'18:00',tokens:[]},a||{})}catch(e){A.st={on:false,dias:[],hora:'18:00',tokens:[]}}A.cargando=false;rr()};

async function guardar(patch){A.st=Object.assign({},A.st,patch,{tz:tz(),ts:Date.now()});const r=await ref();await r.set({alerta:A.st},{merge:true})}

async function pedirToken(){
 if(iOS()&&!instalada())throw new Error('ios');
 if(!('Notification' in window)||!('serviceWorker' in navigator)||!firebase.messaging||!(await firebase.messaging.isSupported()))throw new Error('nosup');
 const p=await Notification.requestPermission();if(p!=='granted')throw new Error('denied');
 const reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
 const opt={serviceWorkerRegistration:reg};if(window.FB_VAPID)opt.vapidKey=window.FB_VAPID;
 const t=await firebase.messaging().getToken(opt);if(!t)throw new Error('notoken');return t}

const ERR={ios:'En iPhone primero instalá la app: en Safari tocá Compartir → "Agregar a inicio", abrila desde ese ícono y activá el recordatorio ahí.',nosup:'Este navegador no permite notificaciones. Probá desde Chrome (Android) o con la app instalada en el iPhone.',denied:'No diste permiso para las notificaciones. Habilitalo en los ajustes del celular para esta app y probá de nuevo.',notoken:'No se pudo registrar este celular. Probá de nuevo en un rato.'};

async function activar(){A.busy=true;A.err='';A.msg='';rr();try{const t=await pedirToken();const tk=Array.from(new Set([...(A.st.tokens||[]),t])).slice(-5);
 const dias=(A.st.dias&&A.st.dias.length)?A.st.dias:['1','3','5'];await guardar({on:true,tokens:tk,dias});A.msg='Listo: te va a llegar el recordatorio los días y a la hora que elegiste.'}
 catch(e){A.err=ERR[e&&e.message]||'No se pudo activar ('+(e&&(e.code||e.message)||'error')+').'}A.busy=false;rr()}
async function desactivar(){A.busy=true;A.err='';A.msg='';rr();try{await guardar({on:false});A.msg='Recordatorio desactivado.'}catch(e){A.err='No se pudo guardar.'}A.busy=false;rr()}

const horas=()=>{const o=[];for(let h=5;h<24;h++)for(const m of ['00','15','30','45'])o.push(String(h).padStart(2,'0')+':'+m);return o};

window.pAlertHTML=function(){const s=A.st;if(!s){A.load();return ''}
 const on=!!s.on;const D=new Set(s.dias||[]);
 return `<div class="card" style="max-width:760px;border-left:5px solid #e3203f"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><div><h2 style="margin:0">Recordatorio de entrenamiento</h2><p class="note" style="margin:4px 0 0">Opcional. Te llega una alerta al celular los días que entrenás: <b>«${esc(MSG)}»</b></p></div><button class="btn ${on?'':'p'}" data-alr="tog" ${A.busy?'disabled':''} style="flex:none">${A.busy?'…':on?'Desactivar':'Activar'}</button></div>
 ${on?`<div style="margin-top:12px"><b style="display:block;margin-bottom:6px">¿Qué días entrenás?</b><div class="row" style="gap:6px;flex-wrap:wrap">${DIAS.map(([k,l])=>`<button class="btn ${D.has(k)?'p':''}" data-alr="dia" data-d="${k}" style="min-width:52px;padding:8px 10px">${l}</button>`).join('')}</div>
 <label for="alrh" style="display:block;margin-top:12px"><b>¿A qué hora te aviso?</b></label><select id="alrh" data-alr="hora" style="max-width:160px">${horas().map(h=>`<option ${h===s.hora?'selected':''}>${h}</option>`).join('')}</select>${!D.size?'<p class="note" style="color:var(--red)">Elegí al menos un día.</p>':''}</div>`:''}
 ${A.msg?`<p class="note" style="color:var(--ink)">${esc(A.msg)}</p>`:''}${A.err?`<p class="note" style="color:var(--red)">${esc(A.err)}</p>`:''}</div>`};

document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-alr]');if(!t||t.tagName==='SELECT')return;e.preventDefault();e.stopPropagation();
 if(t.dataset.alr==='tog'){if(A.st&&A.st.on)desactivar();else activar();return}
 if(t.dataset.alr==='dia'){const D=new Set(A.st.dias||[]);const k=t.dataset.d;D.has(k)?D.delete(k):D.add(k);A.msg='';A.err='';try{await guardar({dias:[...D]})}catch(x){A.err='No se pudo guardar.'}rr()}},true);
document.addEventListener('change',async e=>{const t=e.target;if(!t||t.dataset.alr!=='hora')return;e.stopPropagation();A.msg='';A.err='';try{await guardar({hora:t.value});A.msg='Hora guardada: '+t.value+'.'}catch(x){A.err='No se pudo guardar.'}rr()},true);
})();
