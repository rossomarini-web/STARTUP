/* "Mi perfil" del deportista: carga y modifica sus datos personales.
   Se guarda en perfiles/{uid}.perfil y el panel del preparador lo copia solo a la ficha. */
(function(){
const F=[['nombre','Apellido y nombre','text'],['nac','Fecha de nacimiento','date'],['lat','Lateralidad · perfil hábil','lat'],['deporte','Deporte','text','Ej.: Fútbol'],['clubP','Club al que pertenece','text','Ej.: Huracán F.C.'],['posicion','Posición','text','Ej.: Volante central'],
 ['peso','Peso (kg)','num','Ej.: 72'],['altura','Altura (cm)','num','Ej.: 178'],['tel','Teléfono','tel','Ej.: +54 9 341 555 5555'],['mail','Mail','email','tu@mail.com'],
 ['lesiones','Lesiones previas','area','Ej.: Esguince de tobillo derecho (2025), operación de menisco (2023)'],['salud','Salud: alergias, medicación u otra información','area','Ej.: Asma leve, uso inhalador antes de entrenar']];
const M=window.PRF={st:null,f:null,busy:false,ok:'',err:''};
const rr=()=>{try{window.__rr&&window.__rr()}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function ref(){const db=await window.claude.use('db');const u=await window.claude.use('user');const id=await u.id();if(!id)throw new Error('sin usuario');return db.doc('perfiles/'+id)}
function base(){let j={};let PP=null;try{PP=window.__pP?window.__pP():null}catch(e){}try{const L=(PP&&PP.regs||[]).filter(r=>r.snap&&r.snap.jug).sort((a,b)=>String(b.creado||'').localeCompare(String(a.creado||'')));if(L[0])j=L[0].snap.jug}catch(e){}
 const o={};F.forEach(([k])=>{o[k]=j[k]!=null?String(j[k]):''});if(!o.nombre&&PP&&PP.link)o.nombre=PP.link.nombre||'';return o}
M.load=async function(){if(M.cargando)return;M.cargando=true;try{const s=await (await ref()).get();const p=s.exists&&(s.data()||{}).perfil;M.st=p||null}catch(e){M.st=null}
 const b=base();M.f=Object.assign({},b,M.st||{});F.forEach(([k])=>{if(M.f[k]==null)M.f[k]=''});M.cargando=false;M.ready=true;rr()};
window.pPerfHTML=function(){if(!M.ready){M.load();return '<div class="card empty">Cargando tu perfil…</div>'}
 const f=M.f,inp=(k,l,t,ph)=>{const id='pf_'+k;
  if(t==='area')return `<div style="grid-column:1/-1"><label for="${id}">${l}</label><textarea id="${id}" data-prf="${k}" rows="2" placeholder="${esc(ph||'')}">${esc(f[k])}</textarea></div>`;
  if(t==='lat')return `<div><label for="${id}">${l}</label><select id="${id}" data-prf="${k}"><option value=""></option>${['Diestro','Zurdo','Ambidiestro'].map(o=>`<option ${o===f[k]?'selected':''}>${o}</option>`).join('')}</select></div>`;
  const ty=t==='num'?'text" inputmode="decimal':t;return `<div><label for="${id}">${l}</label><input id="${id}" type="${ty}" data-prf="${k}" value="${esc(f[k])}" placeholder="${esc(ph||'')}" autocomplete="off"></div>`};
 const ts=M.st&&M.st.ts?new Date(M.st.ts).toLocaleDateString('es-AR',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
 return `<div class="card" style="max-width:780px;margin:0 auto"><h2 style="margin:0 0 4px">Mi perfil</h2><p class="note" style="margin:0 0 12px">Completá o corregí tus datos. Tu preparador los ve en tu ficha apenas guardás.</p>
 <div class="g2" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${F.map(x=>inp(...x)).join('')}</div>
 <div class="row" style="margin-top:12px;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn p" data-prf-save="1" ${M.busy?'disabled':''}>${M.busy?'Guardando…':'Guardar'}</button>${M.ok?`<span style="color:#1f6b3a;font-weight:600;font-size:14px">✓ ${esc(M.ok)}</span>`:ts?`<span class="note" style="margin:0;font-size:12px">Última actualización: ${ts}</span>`:''}${M.err?`<span style="color:var(--red);font-size:14px">${esc(M.err)}</span>`:''}</div></div>`};
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.prf)return;e.stopPropagation();M.f[t.dataset.prf]=t.value;M.ok='';M.err=''},true);
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.prf)return;e.stopPropagation();M.f[t.dataset.prf]=t.value;M.ok='';M.err=''},true);
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-prf-save]');if(!t)return;e.preventDefault();e.stopPropagation();
 const f=M.f;if(!String(f.nombre||'').trim()){M.err='Completá tu nombre.';rr();return}
 if(f.mail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.mail.trim())){M.err='Revisá el mail.';rr();return}
 for(const k of ['peso','altura']){if(f[k]&&isNaN(Number(String(f[k]).replace(',','.')))){M.err='Revisá '+(k==='peso'?'el peso':'la altura')+': solo números.';rr();return}}
 M.busy=true;M.err='';M.ok='';rr();
 try{const p={};F.forEach(([k])=>{p[k]=String(f[k]==null?'':f[k]).trim()});p.ts=Date.now();await (await ref()).set({perfil:p},{merge:true});M.st=p;M.ok='Guardado'}catch(x){M.err='No se pudo guardar. Probá de nuevo.'}
 M.busy=false;rr()},true);
})();
