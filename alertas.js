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

A.load=async function(){if(A.cargando)return;A.cargando=true;try{const s=await (await ref()).get();const a=s.exists&&(s.data()||{}).alerta;A.st=Object.assign({on:false,dias:[],hora:'07:00',tokens:[]},a||{})}catch(e){A.st={on:false,dias:[],hora:'07:00',tokens:[]}}A.cargando=false;rr()};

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
 const dias=(A.st.dias&&A.st.dias.length)?A.st.dias:['1','3','5'];await guardar({on:true,tokens:tk,dias});A.dr=null;A.msg='Listo. Elegí tus días y la hora.'}
 catch(e){A.err=ERR[e&&e.message]||'No se pudo activar ('+(e&&(e.code||e.message)||'error')+').'}A.busy=false;rr()}
async function desactivar(){A.busy=true;A.err='';A.msg='';rr();try{await guardar({on:false});A.dr=null;A.msg='Recordatorio desactivado.'}catch(e){A.err='No se pudo guardar.'}A.busy=false;rr()}

const horas=()=>{const o=[];for(let h=5;h<24;h++)for(const m of ['00','15','30','45'])o.push(String(h).padStart(2,'0')+':'+m);return o};

const NOM={'1':'Lun','2':'Mar','3':'Mié','4':'Jue','5':'Vie','6':'Sáb','0':'Dom'};
const resumen=(d,h)=>{const L=DIAS.map(x=>x[0]).filter(k=>d.includes(k)).map(k=>NOM[k]);return (L.length>1?L.slice(0,-1).join(', ')+' y '+L[L.length-1]:L[0]||'')+' a las '+h};
const dr=()=>{if(!A.dr)A.dr={dias:(A.st.dias||[]).slice(),hora:A.st.hora||'07:00'};return A.dr};
const sucio=()=>{const d=dr();return d.hora!==A.st.hora||[...d.dias].sort().join()!==[...(A.st.dias||[])].sort().join()};
window.pAlertHTML=function(){const s=A.st;if(!s){A.load();return ''}
 const on=!!s.on;const d=on?dr():null;const D=new Set(d?d.dias:[]);const dirty=on&&sucio();
 return `<div class="card" style="max-width:760px;border-left:4px solid #e3203f;padding:10px 12px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><b style="font-size:15px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Recordatorio de entrenamiento</b><button class="btn sm ${on?'':'p'}" data-alr="tog" ${A.busy?'disabled':''} style="flex:none;padding:5px 12px;font-size:13px;min-height:0">${A.busy?'…':on?'Desactivar':'Activar'}</button></div>
 <p class="note" style="margin:4px 0 0;font-size:12px;line-height:1.35">Opcional. Te llega al celular: <b>«${esc(MSG)}»</b></p>
 ${on?`<div style="margin-top:8px;display:flex;flex-wrap:wrap;align-items:center;gap:3px">${DIAS.map(([k,l])=>`<button class="btn sm ${D.has(k)?'p':''}" data-alr="dia" data-d="${k}" style="min-width:0;padding:3px 5px;font-size:11.5px;min-height:0">${l}</button>`).join('')}<select id="alrh" data-alr="hora" aria-label="Hora del aviso" style="width:auto;padding:3px 6px;font-size:11.5px;margin-left:2px;min-height:0">${horas().map(h=>`<option ${h===d.hora?'selected':''}>${h}</option>`).join('')}</select></div>
 <div style="margin-top:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><button class="btn sm p" data-alr="ok" ${A.busy||!D.size?'disabled':''} style="padding:5px 14px;font-size:13px;min-height:0">Confirmar</button>${!D.size?'<span class="note" style="color:var(--red);font-size:12px">Elegí al menos un día.</span>':dirty?'<span class="note" style="color:#b26a00;font-size:12px">Cambios sin confirmar.</span>':`<span style="font-size:12px;color:#1f6b3a;font-weight:600">✓ Activado: ${esc(resumen(s.dias||[],s.hora))}</span>`}</div>`:''}
 ${A.err?`<p class="note" style="color:var(--red);margin:4px 0 0;font-size:12px">${esc(A.err)}</p>`:''}</div>`};

document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-alr]');if(!t||t.tagName==='SELECT')return;e.preventDefault();e.stopPropagation();
 if(t.dataset.alr==='tog'){if(A.st&&A.st.on)desactivar();else activar();return}
 if(t.dataset.alr==='dia'){const d=dr();const k=t.dataset.d;d.dias=d.dias.includes(k)?d.dias.filter(x=>x!==k):[...d.dias,k];A.err='';rr();return}
 if(t.dataset.alr==='ok'){const d=dr();if(!d.dias.length)return;A.busy=true;A.err='';rr();try{let tk=A.st.tokens||[];try{const t2=await pedirToken();tk=Array.from(new Set([...tk,t2])).slice(-5)}catch(x){}await guardar({on:true,dias:d.dias.slice(),hora:d.hora,tokens:tk});A.dr=null;try{navigator.vibrate&&navigator.vibrate(40)}catch(x){}}catch(x){A.err='No se pudo guardar. Probá de nuevo.'}A.busy=false;rr()}},true);
document.addEventListener('change',e=>{const t=e.target;if(!t||t.dataset.alr!=='hora')return;e.stopPropagation();dr().hora=t.value;A.err='';rr()},true);
})();
