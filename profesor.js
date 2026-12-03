(()=>{
'use strict';
const $=id=>document.getElementById(id);
const api=window.MAD_CONTROL;
const marking=window.MAD_PERIODIC_MARKING;
if(!api||!marking){
 $('teacherError').textContent='No se ha podido cargar el acceso docente. Recarga la página.';
 return;
}
const fields={teacherGames:'gamesEnabled',teacherLabs:'labsEnabled',teacherExams:'examsUnlocked',teacherCommentsAuto:'commentsAutoPublish'};
const examNames={tic:'Programación TIC II',periodica:'Tabla Periódica',vistas:'Vistas',both:'TIC II y Tabla Periódica'};
const ticChecklist=$('teacherTicChecklist');
ticChecklist.innerHTML=courseBlocks.map(({id,t})=>`
 <li data-tic-block="${id}">
  <label><input type="checkbox" aria-describedby="teacherTicAccess${id}"><strong>${id} · ${t}</strong></label>
  <span class="teacher-tic-access" id="teacherTicAccess${id}"></span>
  <div class="teacher-actions">
   <button type="button" data-action="sequence" aria-label="Según avance · Bloque ${id}">Según avance</button>
   <button type="button" class="danger" data-action="reset" aria-label="Reiniciar y cerrar · Bloque ${id}">Reiniciar y cerrar</button>
  </div>
 </li>`).join('');
const easyFigureCount=24;
const figureNumbers=Array.from({length:48},(_,i)=>i+1);
const figureFields=Array.from({length:5},(_,i)=>{
 const label=document.createElement('label'),select=document.createElement('select');
 label.textContent='Figura de la lámina '+(i+1);
 select.id=i?'teacherScheduleFigure'+(i+1):'teacherScheduleFigure';
 for(const number of figureNumbers)select.add(new Option('Figura '+number,number));
 label.append(select);
 $('teacherScheduleFigures').append(label);
 return select;
});
const viewDrawFields=figureNumbers.map(number=>{
 const label=document.createElement('label'),input=document.createElement('input');
 input.type='checkbox';
 input.value=number;
 input.disabled=true;
 label.append(input,'Figura '+number);
 $(number<=easyFigureCount?'teacherDrawEasyPool':'teacherDrawIntermediatePool').append(label);
 return input;
});
const viewDrawCounts=[$('teacherDrawEasy'),$('teacherDrawIntermediate')];
const periodicDefault={
 groups:[1,2,13,14,15,16,17,18],scope:20,lanthanides:false,actinides:false,
 counts:{simbolos:3,nombres:3,ubicacion:3,grupos:3,valencias:3}
};
const groupFields=marking.groupNames.map((name,index)=>{
 const group=index+1;
 const label=document.createElement('label'),input=document.createElement('input');
 input.type='checkbox';
 input.value=group;
 label.append(input,'Grupo '+group+' · '+(group===1?'Alcalinos e hidrógeno':name));
 $('teacherPeriodicGroups').append(label);
 return input;
});
const countFields=Object.fromEntries(Object.entries(marking.types).map(([key,type])=>{
 const label=document.createElement('label'),input=document.createElement('input'),help=document.createElement('small');
 input.type='number';
 input.min='0';
 input.max=marking.maxQuestions;
 input.step='1';
 input.required=true;
 input.setAttribute('aria-label',type.label);
 help.textContent=type.example;
 label.append(type.label,input,help);
 $('teacherPeriodicCounts').append(label);
 return [key,input];
}));
let session=null;
let busy=false;
const madridFields=new Intl.DateTimeFormat('en-CA',{
 timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',
 hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});
let timetableDirty=false,timetableKey='';
let labFormDirty=false,labFormKey='';
let periodicDirty=false,periodicKey='';
let commentPage=null,commentLoad=0;
let gradePage=null,gradeRevision=null,gradeBusy=false;
let accountBusy=false,editingAccount='';
let worksheetUpload=false;
const commentDate=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',dateStyle:'short',timeStyle:'short'});
function dateField(at){
 const parts=Object.fromEntries(madridFields.formatToParts(at).map(({type,value})=>[type,value]));
 return parts.year+'-'+parts.month+'-'+parts.day+'T'+parts.hour+':'+parts.minute;
}
function readDateField(field){
 const value=field.value;
 const apparent=Date.parse(value+'Z');
 if(!Number.isFinite(apparent))throw Error('Introduce la fecha y la hora.');
 const day=86400000;
 const offsets=new Set([apparent-day,apparent+day].map(probe=>Date.parse(dateField(probe)+'Z')-probe));
 const matches=[...offsets].map(offset=>apparent-offset).filter(time=>dateField(time)===value);
 if(matches.length!==1)throw Error('Esa hora es ambigua o no existe por el cambio de hora. Elige otra.');
 return matches[0];
}
function readViewDraw(){
 const pool=viewDrawFields.filter(field=>field.checked).map(field=>Number(field.value));
 const [easy,intermediate]=viewDrawCounts.map(field=>field.valueAsNumber);
 return {pool,easy,intermediate};
}
function viewDrawFeedback(){
 const {pool,easy,intermediate}=readViewDraw();
 const availableEasy=pool.filter(number=>number<=easyFigureCount).length;
 const availableIntermediate=pool.length-availableEasy;
 let error='';
 if(!viewDrawCounts.every(field=>field.validity.valid))error='Introduce un número entero de 0 a 24 en cada nivel.';
 else if(easy>availableEasy)error='Marca al menos '+easy+' figuras fáciles para el sorteo.';
 else if(intermediate>availableIntermediate)error='Marca al menos '+intermediate+' figuras intermedias para el sorteo.';
 else if(easy+intermediate===0)error='Indica al menos una lámina para el examen.';
 const info=$('teacherScheduleDrawInfo');
 const message=pool.length+' figuras elegidas ('+availableEasy+' fáciles y '+availableIntermediate+' intermedias). '+
  (error||'Cada alumno recibirá '+(easy+intermediate)+' láminas sin repetir.');
 info.toggleAttribute('data-error',!!error);
 if(info.textContent!==message)info.textContent=message;
 return error;
}
function renderTimetable(state,unavailable){
 const target=$('teacherScheduleTarget').value;
 const cafe=target==='cafeteria';
 const vistas=target==='vistas';
 const schedule=state.schedules[target];
 const key=JSON.stringify([target,schedule]);
 $('teacherScheduleFields').disabled=busy||unavailable||!api.remote;
 $('teacherScheduleModeLabel').hidden=!cafe;
 $('teacherScheduleMode').disabled=!cafe;
 $('teacherScheduleMinutesLabel').hidden=cafe;
 $('teacherScheduleMinutes').disabled=cafe;
 $('teacherScheduleMinutes').required=!cafe;
 $('teacherScheduleSelectionLabel').hidden=!vistas;
 $('teacherScheduleSelection').disabled=!vistas;
 $('teacherCancelSchedule').disabled=!schedule;
 if(!timetableDirty&&key!==timetableKey){
  const start=Math.ceil(api.now()/300000)*300000;
  $('teacherScheduleStart').value=dateField(schedule?.startsAt??start);
  $('teacherScheduleEnd').value=dateField(schedule?.endsAt??start+3600000);
  $('teacherScheduleMode').value=schedule?.mode??'open';
  $('teacherScheduleMinutes').value=schedule?.minutes??60;
  $('teacherScheduleSelection').value=schedule?.draw?'draw':'fixed';
  const {pool=[],easy=0,intermediate=0}=schedule?.draw??{};
  viewDrawFields.forEach(field=>{field.checked=pool.includes(Number(field.value));});
  viewDrawCounts[0].value=easy;
  viewDrawCounts[1].value=intermediate;
  const figures=schedule?.figures??[schedule?.figure??1];
  $('teacherScheduleCount').value=figures.length;
  const defaults=figures.concat(figureNumbers.filter(number=>!figures.includes(number)));
  figureFields.forEach((field,i)=>{field.value=defaults[i]});
  timetableKey=key;
 }
 const byLevel=vistas&&$('teacherScheduleSelection').value==='draw',fixed=vistas&&!byLevel;
 $('teacherScheduleDraw').hidden=!byLevel;
 for(const field of [...viewDrawCounts,...viewDrawFields])field.disabled=!byLevel;
 if(byLevel)viewDrawFeedback();
 $('teacherScheduleCountLabel').hidden=!fixed;
 $('teacherScheduleCount').disabled=!fixed;
 $('teacherScheduleFigures').hidden=!fixed;
 const count=Number($('teacherScheduleCount').value);
 figureFields.forEach((field,i)=>{field.disabled=!fixed||i>=count;field.parentElement.hidden=field.disabled;});
 const closing=cafe&&$('teacherScheduleMode').value==='closed';
 $('teacherScheduleStartLabel').textContent=closing?'Inicio del cierre':'Apertura';
 $('teacherScheduleEndLabel').textContent=closing?'Reapertura':'Cierre';
 $('teacherSchedulePolicy').textContent=cafe?
  'Si programas la apertura, la Cafetería solo abre durante ese tramo y con el interruptor activado. Si programas un cierre, fuera de ese tramo manda el interruptor.':
  'El alumno puede empezar durante el horario. El intento termina al agotar su duración o al llegar el cierre, lo que ocurra primero.';
 const phase=schedule?api.phase(schedule):null;
 const label=phase==='before'?'Programado':phase==='open'?'En curso':'Finalizado';
 const text=schedule?label+'. '+api.dateLabel(schedule.startsAt)+' → '+api.dateLabel(schedule.endsAt)+
  (cafe?(schedule.mode==='open'?' · Apertura':' · Cierre'):' · '+schedule.minutes+' min por intento.')+
  (vistas?(schedule.draw?' · Sorteo de '+(schedule.draw.easy+schedule.draw.intermediate)+' láminas ('+schedule.draw.easy+' fáciles y '+schedule.draw.intermediate+' intermedias).':
   ' · Figuras '+(schedule.figures??[schedule.figure]).join(', ')):''):
  vistas&&state.viewExamDefaultMinutes?
   'Sin horario programado. Examen aleatorio de 5 láminas · '+state.viewExamDefaultMinutes+' min.':
   'Sin horario programado.';
 if($('teacherScheduleInfo').textContent!==text)$('teacherScheduleInfo').textContent=text;
}

function renderLabDeadline(state,unavailable){
 const lab=$('teacherLabTarget').value;
 const deadline=state.labDeadlines[lab];
 const key=JSON.stringify([lab,deadline]);
 $('teacherLabFields').disabled=busy||unavailable||!api.remote;
 $('teacherLabRemove').disabled=!deadline;
 if(!labFormDirty&&labFormKey!==key){
  $('teacherLabDeadline').value=deadline?dateField(deadline):'';
  labFormKey=key;
 }
 const info=!state.labsEnabled?(deadline?'Acceso desactivado. Fecha límite: '+api.dateLabel(deadline)+'.':'Acceso desactivado. Sin fecha límite.'):
  !deadline?'Abierto sin fecha límite.':api.now()>=deadline?
  'Cerrado desde el '+api.dateLabel(deadline)+'.':'Abierto hasta el '+api.dateLabel(deadline)+'.';
 if($('teacherLabInfo').textContent!==info)$('teacherLabInfo').textContent=info;
}

function readPeriodicConfig(){
 return {
  groups:groupFields.filter(input=>input.checked).map(input=>Number(input.value)),
  scope:Number($('teacherPeriodicScope').value),
  lanthanides:$('teacherPeriodicLanthanides').checked,
  actinides:$('teacherPeriodicActinides').checked,
  counts:Object.fromEntries(Object.entries(countFields).map(([key,input])=>[key,input.valueAsNumber]))
 };
}
function periodicTotal(config){
 return Object.values(config.counts).reduce((sum,count)=>sum+(Number.isFinite(count)?count:0),0);
}
function expiredPeriodicSchedule(state){
 const schedule=state.schedules.periodica;
 return !!schedule&&api.phase(schedule)==='after';
}
function renderPeriodicAssessment(state,unavailable){
 const saved=state.periodicExam;
 const key=JSON.stringify(saved);
 $('teacherPeriodicFields').disabled=busy||unavailable||!api.remote;
 const active=!!saved&&state.periodicExamActive;
 const toggle=$('teacherPeriodicToggle');
 toggle.disabled=!saved||(!active&&periodicDirty);
 toggle.textContent=active?'Desactivar examen':'Activar examen';
 toggle.dataset.active=String(active);
 const expired=active&&expiredPeriodicSchedule(state);
 $('teacherPeriodicReopen').hidden=!expired;
 $('teacherPeriodicReopen').disabled=periodicDirty;
 if(!periodicDirty&&periodicKey!==key){
  const draft=saved||periodicDefault;
  groupFields.forEach(input=>{input.checked=draft.groups.includes(Number(input.value));});
  $('teacherPeriodicScope').value=draft.scope;
  $('teacherPeriodicLanthanides').checked=draft.lanthanides;
  $('teacherPeriodicActinides').checked=draft.actinides;
  for(const [type,input] of Object.entries(countFields))input.value=draft.counts[type];
  periodicKey=key;
 }
 const total=periodicTotal(readPeriodicConfig());
 $('teacherPeriodicTotal').textContent=total+' '+(total===1?'pregunta':'preguntas')+' en total · máximo '+marking.maxQuestions;
 const access=active?api.examWindow('periodica'):null;
 $('teacherPeriodicActive').textContent=active?
  access.allowed?'Examen disponible para el alumnado · '+periodicTotal(saved)+' preguntas. '+access.message:
   access.message+(expired?(periodicDirty?' Guarda los cambios antes de volver a abrir.':' Pulsa «Volver a abrir» para quitar ese horario y admitir nuevos intentos.'):''):
  saved&&!periodicDirty?'Examen desactivado. Pulsa «Activar examen» para abrirlo al alumnado.':
   'Examen desactivado. Guarda la configuración antes de activarlo.';
}
function periodicFeedback(text='',error=false){
 const feedback=$('teacherPeriodicFeedback');
 feedback.textContent=text;
 feedback.dataset.error=String(error);
}
function message(text,error=false){
 const node=$('teacherStatus');
 node.textContent=text;
 node.style.color=error?'#ffb5bb':'#acddff';
}
function ticFeedback(text='',error=false){
 const feedback=$('teacherTicFeedback');
 feedback.textContent=text;
 feedback.dataset.error=String(error);
}
function renderTicProject(state,unavailable){
 $('teacherTicControls').disabled=busy||unavailable||!api.remote||state.projectTic===null;
 if(!busy)$('teacherTicEnabled').checked=state.projectTicEnabled;
 $('teacherTicAccessStatus').textContent=unavailable||state.projectTic===null?'Estado pendiente de comprobar.':
  state.projectTicEnabled?'Abierta. El alumnado puede trabajar en los bloques habilitados.':
   'Cerrada. El alumnado podrá retomar sus respuestas cuando vuelvas a abrirla.';
 $('teacherTicInfo').textContent=unavailable||state.projectTic===null?'No se han podido consultar los accesos del proyecto.':'';
 for(const row of ticChecklist.children){
  const control=state.projectTic?.[row.dataset.ticBlock];
  const automatic=!control?.closed&&!control?.open;
  const checkbox=row.querySelector('input');
  checkbox.checked=!control?.closed;
  checkbox.indeterminate=automatic;
  row.dataset.access=control?.closed?'closed':control?.open?'open':'sequence';
  row.querySelector('.teacher-tic-access').textContent=control?.closed?'Cerrado':control?.open?'Abierto a todos':'Según avance';
  row.querySelector('[data-action="sequence"]').disabled=automatic;
 }
}
function render(){
 $('teacherLogin').hidden=!!session;
 $('teacherApp').hidden=!session;
 $('teacherSignIn').disabled=busy||!api.remote;
 if(!session)return;
 const admin=session.role==='admin';
 const state=api.status;
 const unavailable=!api.ready||!!api.error;
 $('teacherIdentity').textContent=session.username+(admin?' · Administración':' · Profesorado');
 for(const id of ['teacherAdminSettings','teacherPeriodicSection','teacherGradesSection',
  'teacherBoardsSection','teacherAccountsSection','teacherResourcesSection','teacherTicSection'])$(id).hidden=!admin;
 $('teacherComments').hidden=!admin;
 $('teacherPeriodicGrades').hidden=!admin;
 $('teacherAccounts').hidden=!admin;
 $('teacherWorksheets').hidden=!admin;
 if(admin){
  for(const [id,key] of Object.entries(fields)){
   if(!busy)$(id).checked=state[key];
   $(id).disabled=busy||unavailable;
  }
  renderTimetable(state,unavailable);
  renderLabDeadline(state,unavailable);
  renderPeriodicAssessment(state,unavailable);
  renderTicProject(state,unavailable);
 }
 $('teacherReset').disabled=busy||unavailable;
 $('teacherLogout').disabled=busy||accountBusy||worksheetUpload;
 $('teacherMode').textContent=unavailable?'Sin conexión con el servidor':'Sincronización entre ordenadores';
 $('teacherSecurityNote').textContent='Los cambios llegan al abrir las páginas y se comprueban cada 20 segundos mientras están abiertas.';
}
async function logIn(event){
 event.preventDefault();
 if(busy||!api.remote)return;
 const password=$('teacherPassword');
 $('teacherError').textContent='';
 busy=true;
 render();
 try{
  const response=await request('/login','POST',{username:$('teacherUsername').value,password:password.value});
  const data=await response.json();
  if(!response.ok)throw Error(data.error||'El servidor no permite acceder.');
  if(!data.token||!['admin','teacher'].includes(data.role))throw Error('El acceso docente aún no está disponible.');
  session=data;
  await api.refresh(true);
  message(api.error?'No se han podido consultar los ajustes.':'Ajustes cargados.',!!api.error);
 }catch(error){
  $('teacherError').textContent=error instanceof TypeError?'No se pudo conectar con el servidor. Vuelve a intentarlo.':error.message;
 }finally{
  password.value='';
  password.type='password';
  setPasswordToggle(false);
  busy=false;
  render();
  if(session?.role==='admin'){
   loadComments();
   loadPeriodicGrades();
   loadAccounts();
  }
  if(session)$('teacherIdentity').focus();
 }
}
function request(path,method,body){
 const form=body instanceof FormData;
 const headers=form?{}:{'Content-Type':'application/json'};
 if(session)headers.Authorization='Bearer '+session.token;
 return fetch(api.url+path,{method,headers,body:form?body:JSON.stringify(body),signal:AbortSignal.timeout(form?30000:10000)});
}
async function save(path,method,body,success){
 if(busy||!session)return;
 busy=true;
 const notify=path==='/periodic-exam'?periodicFeedback:path==='/project-tic'?ticFeedback:message;
 render();
 notify('Guardando cambios…');
 try{
  const response=await request(path,method,body);
  if(!checkTeacherSession(response))return;
  if(!response.ok){
   const problem=await response.json().catch(()=>null);
   throw Error(problem?.error||'No se pudo guardar en el servidor.');
  }
  if(path==='/schedules'){timetableDirty=false;timetableKey=''}
  if(path==='/lab-deadlines'){labFormDirty=false;labFormKey=''}
  if(path==='/periodic-exam'&&Object.hasOwn(body,'config')){periodicDirty=false;periodicKey=''}
  await api.refresh(true);
  notify(api.error?'El servidor guardó el cambio. La consulta posterior ha fallado.':success,!!api.error);
 }catch(error){
  notify(error.message,true);
  await api.refresh(true);
 }finally{
  busy=false;
  render();
 }
}
function closeSession(){
 session=null;
 accountBusy=false;
 worksheetUpload=false;
 $('teacherAccounts').disabled=false;
 $('teacherWorksheets').disabled=false;
 $('teacherWorksheetForm').reset();
 $('teacherWorksheetStatus').textContent='';
 commentLoad++;
 gradePage=null;
 gradeRevision=null;
 gradeBusy=false;
 $('teacherPeriodicGrades').disabled=false;
 $('teacherGradesMore').hidden=true;
 $('teacherGradesDownload').disabled=true;
 $('teacherGradesClear').disabled=true;
 timetableDirty=false;
 timetableKey='';
 labFormDirty=false;
 labFormKey='';
 periodicDirty=false;
 periodicKey='';
 periodicFeedback();
 ticFeedback();
 $('teacherCommentList').replaceChildren();
 $('teacherGradeRows').replaceChildren();
 $('teacherGradesStatus').textContent='';
 $('teacherAccountList').replaceChildren();
 $('teacherAccountStatus').textContent='';
 editAccount('');
 $('teacherError').textContent='';
 render();
 $('teacherUsername').focus();
}
function setPasswordToggle(visible){
 $('teacherShow').textContent=visible?'Ocultar contraseña':'Mostrar contraseña';
 $('teacherShow').setAttribute('aria-pressed',String(visible));
}
$('teacherLoginForm').addEventListener('submit',logIn);
$('teacherShow').addEventListener('click',()=>{
 const input=$('teacherPassword');
 const show=input.type==='password';
 input.type=show?'text':'password';
 setPasswordToggle(show);
});
function settingsPayload(key,value){
 const next={...api.status,[key]:value};
 return {
  gamesEnabled:next.gamesEnabled===true,
  labsEnabled:next.labsEnabled!==false,
  examsUnlocked:next.examsUnlocked===true,
  commentsAutoPublish:next.commentsAutoPublish===true
 };
}
for(const [id,key] of Object.entries(fields)){
 $(id).addEventListener('change',()=>{
  const value=$(id).checked;
  save('/settings','PUT',settingsPayload(key,value),'Cambios guardados.');
 });
}
$('teacherTicEnabled').addEventListener('change',event=>{
 if(session?.role!=='admin'||$('teacherTicControls').disabled)return;
 const enabled=event.target.checked;
 save('/project-tic','PUT',{enabled},enabled?'Actividad abierta.':'Actividad cerrada. Las respuestas guardadas se conservan.');
});
ticChecklist.addEventListener('change',event=>{
 if(session?.role!=='admin'||$('teacherTicControls').disabled||!event.target.matches('input[type="checkbox"]'))return;
 const block=Number(event.target.closest('li').dataset.ticBlock);
 const open=event.target.checked;
 save('/project-tic','PUT',{block,action:open?'open':'close'},
  'Bloque '+block+(open?' abierto para toda la clase.':' cerrado para toda la clase.'));
});
ticChecklist.addEventListener('click',event=>{
 const button=event.target.closest('button[data-action]');
 if(!button||session?.role!=='admin'||$('teacherTicControls').disabled)return;
 const block=Number(button.closest('li').dataset.ticBlock);
 const action=button.dataset.action;
 if(action==='sequence'){
  save('/project-tic','PUT',{block,action},'El bloque '+block+' vuelve a abrirse según el avance de cada alumno.');
  return;
 }
 if(!confirm('¿Reiniciar y cerrar el bloque '+block+' para toda la clase? El intento actual se archivará al sincronizar y el acceso permanecerá cerrado hasta que cambies su estado.'))return;
 const expected=api.status.projectTic?.[block]?.reset??0;
 save('/project-tic','PUT',{block,action,expected},'Bloque '+block+' reiniciado y cerrado para toda la clase.');
});
$('teacherResetForm').addEventListener('submit',event=>{
 event.preventDefault();
 if(!session||api.error||busy)return;
 const chosen=$('teacherExamChoice').value;
 const exams=chosen==='both'?['tic','periodica']:[chosen];
 if(!confirm('¿Autorizar un nuevo intento de '+examNames[chosen]+' en todos los ordenadores? Cada alumno decidirá cuándo repetir.'))return;
 const expected=Object.fromEntries(exams.map(exam=>[exam,api.examVersion(exam)]));
 save('/exam-resets','POST',{exams,expected},'Nuevo intento autorizado para '+examNames[chosen]+'.');
});
$('teacherScheduleTarget').addEventListener('change',()=>{
 timetableDirty=false;
 render();
});
$('teacherScheduleForm').addEventListener('input',event=>{
 if(event.target.id==='teacherScheduleTarget')return;
 timetableDirty=true;
 renderTimetable(api.status,!api.ready||!!api.error);
});
$('teacherScheduleForm').addEventListener('submit',event=>{
 event.preventDefault();
 if(!api.remote||api.error||busy)return;
 const target=$('teacherScheduleTarget').value;
 try{
  const startsAt=readDateField($('teacherScheduleStart'));
  const endsAt=readDateField($('teacherScheduleEnd'));
  if(endsAt<=startsAt||endsAt<=api.now())throw Error('El cierre debe ser posterior a la apertura y estar en el futuro.');
  let schedule={startsAt,endsAt};
  if(target==='cafeteria')schedule.mode=$('teacherScheduleMode').value;
  else{
   const minutes=$('teacherScheduleMinutes').valueAsNumber;
   if(!Number.isSafeInteger(minutes)||minutes<1||minutes*60000>endsAt-startsAt){
    throw Error('La duración por intento debe caber en el horario.');
   }
   schedule.minutes=minutes;
  }
  if(target==='vistas'){
   if($('teacherScheduleSelection').value==='draw'){
    const error=viewDrawFeedback();
    if(error)throw Error(error);
    schedule.draw=readViewDraw();
   }else{
    schedule.figures=figureFields.slice(0,Number($('teacherScheduleCount').value)).map(field=>Number(field.value));
    if(new Set(schedule.figures).size!==schedule.figures.length)throw Error('Elige una figura distinta para cada lámina.');
   }
  }
  save('/schedules','PUT',{target,schedule},'Horario guardado.');
 }catch(error){message(error.message,true)}
});
$('teacherCancelSchedule').addEventListener('click',()=>{
 if(!api.remote||api.error||busy)return;
 const target=$('teacherScheduleTarget').value;
 const prompt=target==='vistas'?'¿Quitar el horario y volver al examen aleatorio de Vistas?':'¿Quitar el horario programado?';
 if(confirm(prompt))save('/schedules','PUT',{target,schedule:null},'Horario eliminado.');
});
$('teacherLabTarget').addEventListener('change',()=>{
 labFormDirty=false;
 render();
});
$('teacherLabDeadline').addEventListener('input',()=>{labFormDirty=true});
$('teacherLabForm').addEventListener('submit',event=>{
 event.preventDefault();
 if(!api.remote||api.error||busy)return;
 try{
  const closesAt=readDateField($('teacherLabDeadline'));
  const lab=$('teacherLabTarget').value;
  save('/lab-deadlines','PUT',{lab,closesAt},'Fecha límite guardada.');
 }catch(error){message(error.message,true)}
});
$('teacherLabRemove').addEventListener('click',()=>{
 if(!api.remote||api.error||busy)return;
 const lab=$('teacherLabTarget').value;
 save('/lab-deadlines','PUT',{lab,closesAt:null},'Laboratorio abierto sin fecha límite.');
});
$('teacherPeriodicForm').addEventListener('input',()=>{
 periodicDirty=true;
 periodicFeedback();
 renderPeriodicAssessment(api.status,!api.ready||!!api.error);
});
$('teacherPeriodicForm').addEventListener('submit',event=>{
 event.preventDefault();
 if(session?.role!=='admin'||api.error||busy)return;
 const result=marking.validateConfig(readPeriodicConfig());
 if(result.error){periodicFeedback(result.error,true);return;}
 save('/periodic-exam','PUT',{config:result.config},'Configuración guardada para los próximos intentos.');
});
$('teacherPeriodicToggle').addEventListener('click',()=>{
 if(session?.role!=='admin'||api.error||busy||!api.status.periodicExam)return;
 const active=!api.status.periodicExamActive;
 if(active&&periodicDirty)return;
 save('/periodic-exam','PUT',{active},active?'Examen activado.':'Examen desactivado para nuevos intentos.');
});
$('teacherPeriodicReopen').addEventListener('click',()=>{
 const state=api.status;
 if(session?.role!=='admin'||api.error||busy||periodicDirty||!state.periodicExamActive||!expiredPeriodicSchedule(state))return;
 save('/periodic-exam','PUT',{active:true},'Examen abierto de nuevo para el alumnado.');
});
function gradeRow(grade){
 const row=document.createElement('tr');
 for(const value of [grade.alumno,grade.nota.toFixed(2).replace('.',','),grade.aciertos+' / '+grade.preguntas,api.dateLabel(Date.parse(grade.fin))]){
  row.insertCell().textContent=value;
 }
 const remove=document.createElement('button');
 remove.type='button';
 remove.className='danger';
 remove.textContent='Eliminar';
 remove.setAttribute('aria-label','Eliminar nota de '+grade.alumno);
 remove.addEventListener('click',()=>{
  if(confirm('¿Eliminar la nota de '+grade.alumno+'? Esta acción es definitiva.'))removeGrades(grade.record);
 });
 row.insertCell().append(remove);
 return row;
}

async function withGrades(action){
 if(session?.role!=='admin'||gradeBusy)return;
 const activeSession=session;
 const panel=$('teacherPeriodicGrades');
 const notice=$('teacherGradesStatus');
 gradeBusy=true;
 panel.disabled=true;
 try{
  return await action(async (method='GET',body,before)=>{
   const path='/periodic-grades'+(before?'?before='+encodeURIComponent(before):'');
   const response=await request(path,method,body);
   if(session!==activeSession||!checkTeacherSession(response))return null;
   const data=await response.json();
   if(session!==activeSession)return null;
   if(!response.ok)throw Error(data.error||'No se pudo consultar el registro de notas.');
   return data;
  },notice);
 }catch(error){
  if(session===activeSession)notice.textContent=error.message;
 }finally{
  if(session===activeSession){
   gradeBusy=false;
   panel.disabled=false;
  }
 }
}

function showGradePage(data,append){
 const rows=$('teacherGradeRows');
 if(!append)rows.replaceChildren();
 rows.append(...data.grades.map(gradeRow));
 gradePage=data.nextBefore;
 gradeRevision=data.revision;
 $('teacherGradesMore').hidden=!gradePage;
 $('teacherGradesDownload').disabled=!rows.childElementCount;
 $('teacherGradesClear').disabled=!rows.childElementCount;
 return rows.childElementCount?'':'Todavía no hay notas registradas.';
}

async function loadPeriodicGrades(append=false){
 await withGrades(async (get,notice)=>{
  notice.textContent='Cargando notas…';
  let data=await get('GET',undefined,append?gradePage:null);
  if(!data)return;
  if(append&&data.revision!==gradeRevision){
   data=await get();
   if(data)notice.textContent=showGradePage(data,false)||'El registro ha cambiado. Se muestran las notas más recientes.';
  }else{
   notice.textContent=showGradePage(data,append);
  }
 });
}

async function removeGrades(record){
 const removed=await withGrades(async (send,notice)=>{
  notice.textContent=record===null?'Vaciando el registro…':'Eliminando la nota…';
  const result=await send('DELETE',{record,revision:gradeRevision});
  if(!result)return;
  const data=await send();
  if(!data)return;
  showGradePage(data,false);
  notice.textContent=record===null?'Registro vaciado. Notas eliminadas: '+result.removed+'.':
   result.removed?'Nota eliminada.':'La nota ya no figura en el registro.';
  return true;
 });
 if(removed)$('teacherGradesRefresh').focus();
}

function csvCell(value){
 const text=String(value);
 const safe=/^\s*[=+@−－＋＝＠-]/u.test(text)?"'"+text:text;
 return '"'+safe.replaceAll('"','""')+'"';
}

function downloadGrades(){
 return withGrades(async (get,notice)=>{
  notice.textContent='Preparando la descarga de todas las notas…';
  const lines=[['Identificador','Nota / 10','Aciertos','Preguntas','Inicio (hora peninsular)','Finalización (hora peninsular)'].map(csvCell).join(';')];
  let before,revision,count=0;
  do{
   const data=await get('GET',undefined,before);
   if(!data)return;
   if(revision!==undefined&&data.revision!==revision)throw Error('El registro ha cambiado durante la descarga. Vuelve a descargarlo.');
   revision=data.revision;
   count+=data.grades.length;
   for(const grade of data.grades){
    const values=[grade.alumno,grade.nota.toFixed(2).replace('.',','),grade.aciertos,grade.preguntas,
     commentDate.format(Date.parse(grade.inicio)),commentDate.format(Date.parse(grade.fin))];
    lines.push(values.map(csvCell).join(';'));
   }
   before=data.nextBefore;
  }while(before);
  if(!count){
   notice.textContent='Todavía no hay notas registradas.';
   return;
  }
  const file=new Blob(['\uFEFF',lines.join('\r\n'),'\r\n'],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(file);
  const link=document.createElement('a');
  link.href=url;
  link.download='notas-tabla-periodica-'+dateField(Date.now()).slice(0,10)+'.csv';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  notice.textContent='Descarga preparada. Notas incluidas: '+count+'.';
 });
}
$('teacherGradesRefresh').addEventListener('click',()=>loadPeriodicGrades());
$('teacherGradesMore').addEventListener('click',()=>loadPeriodicGrades(true));
$('teacherGradesDownload').addEventListener('click',downloadGrades);
$('teacherGradesClear').addEventListener('click',()=>{
 if(confirm('¿Vaciar todas las notas guardadas de Tabla Periódica? Esta acción es definitiva. Puedes cancelar para descargar el CSV primero.'))removeGrades(null);
});

function commentQuery(){
 return new URLSearchParams({board:$('teacherCommentBoard').value,state:$('teacherCommentState').value});
}
function checkTeacherSession(response){
 if(response.status!==401)return true;
 closeSession();
 $('teacherError').textContent='La sesión ha caducado. Vuelve a acceder.';
 return false;
}
async function loadComments(append=false,notice=''){
 if(session?.role!=='admin')return;
 const version=++commentLoad;
 const query=commentQuery();
 if(append&&commentPage)query.set('before',commentPage);
 const list=$('teacherCommentList'), more=$('teacherCommentsMore'), feedback=$('teacherCommentStatus');
 if(!append){list.replaceChildren();more.hidden=true}
 more.disabled=true;
 feedback.textContent='Cargando comentarios…';
 try{
  const result=await request('/comments/moderation?'+query,'GET');
  if(version!==commentLoad||!checkTeacherSession(result))return;
  if(!result.ok)throw Error('No se pudieron cargar los comentarios.');
  const data=await result.json();
  if(version!==commentLoad)return;
  list.append(...data.comments.map(comment=>commentCard(comment,query)));
  commentPage=data.nextBefore;
  more.hidden=!commentPage;
  feedback.textContent=notice||(list.childElementCount?'':'No hay comentarios en esta sección.');
 }catch(error){
  if(version===commentLoad)feedback.textContent=error.message;
 }finally{
  if(version===commentLoad)more.disabled=false;
 }
}
function commentCard(comment,query){
 const card=document.createElement('article');
 card.className='board-post';
 const author=document.createElement('strong');
 author.textContent=comment.alias;
 const time=document.createElement('time');
 time.dateTime=new Date(comment.createdAt).toISOString();
 time.textContent=commentDate.format(comment.createdAt);
 const body=document.createElement('p');
 body.textContent=comment.texto;
 const actions=document.createElement('div');
 actions.className='teacher-actions';
 const choices=query.get('state')==='pending'?[['Publicar','publish'],['Eliminar','remove']]:[['Eliminar','remove']];
 for(const [label,action] of choices){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.onclick=async()=>{
   if(action==='remove'&&!confirm('¿Eliminar este comentario?'))return;
   for(const child of actions.children)child.disabled=true;
   try{
    const result=await request('/comments/moderation?'+query,'PUT',{id:comment.id,action});
    if(!checkTeacherSession(result))return;
    if(!result.ok)throw Error((await result.json()).error||'No se pudo actualizar el comentario.');
    if(card.isConnected)await loadComments(false,action==='publish'?'Comentario publicado.':'Comentario eliminado.');
   }catch(error){
    $('teacherCommentStatus').textContent=error.message;
   }finally{
    for(const child of actions.children)child.disabled=false;
   }
  };
  actions.append(button);
 }
 card.append(author,time,body,actions);
 return card;
}
for(const id of ['teacherCommentBoard','teacherCommentState']){
 $(id).addEventListener('change',()=>loadComments());
}
$('teacherCommentsRefresh').addEventListener('click',()=>loadComments());
$('teacherCommentsMore').addEventListener('click',()=>loadComments(true));
async function loadAccounts(notice=''){
 if(session?.role!=='admin'||accountBusy)return;
 const activeSession=session;
 accountBusy=true;
 $('teacherAccounts').disabled=true;
 $('teacherAccountStatus').textContent='Cargando profesores…';
 render();
 try{
  const response=await request('/teacher-accounts','GET');
  if(session!==activeSession||!checkTeacherSession(response))return;
  const data=await response.json();
  if(session!==activeSession)return;
  if(!response.ok)throw Error(data.error||'No se pudieron cargar los profesores.');
  $('teacherAccountList').replaceChildren(...data.accounts.map(accountRow));
  $('teacherAccountStatus').textContent=notice||(data.accounts.length?'':'Todavía no hay profesores añadidos.');
 }catch(error){
  if(session===activeSession)$('teacherAccountStatus').textContent=error.message;
 }finally{
  if(session===activeSession)finishAccountRequest();
 }
}
function finishAccountRequest(){
 accountBusy=false;
 $('teacherAccounts').disabled=false;
 render();
}
function editAccount(username){
 editingAccount=username;
 $('teacherNewUsername').value=username;
 $('teacherNewUsername').readOnly=!!username;
 $('teacherNewPassword').value='';
 $('teacherAccountSave').textContent=username?'Guardar contraseña':'Añadir profesor';
 $('teacherAccountCancel').hidden=!username;
}
function accountRow(account){
 const row=document.createElement('li');
 const name=document.createElement('strong');
 name.textContent=account.username+(account.enabled?'':' · Cuenta desactivada');
 const actions=document.createElement('div');
 actions.className='teacher-actions';
 const changePassword=document.createElement('button');
 changePassword.type='button';
 changePassword.textContent='Cambiar contraseña';
 changePassword.addEventListener('click',()=>{
  editAccount(account.username);
  $('teacherNewPassword').focus();
 });
 const changeAccess=document.createElement('button');
 changeAccess.type='button';
 changeAccess.textContent=account.enabled?'Desactivar':'Reactivar';
 changeAccess.addEventListener('click',()=>{
  if(account.enabled&&!confirm('¿Desactivar el acceso de '+account.username+'?'))return;
  saveAccount('PUT',{username:account.username,enabled:!account.enabled},account.enabled?'Cuenta desactivada.':'Cuenta reactivada.');
 });
 const remove=document.createElement('button');
 remove.type='button';
 remove.className='danger';
 remove.textContent='Eliminar perfil';
 remove.setAttribute('aria-label','Eliminar perfil de '+account.username);
 remove.addEventListener('click',()=>{
  if(confirm('¿Eliminar el perfil de '+account.username+'? Se cerrará su acceso y sus sesiones abiertas.'))saveAccount('DELETE',{username:account.username},'Perfil eliminado.');
 });
 actions.append(changePassword,changeAccess,remove);
 row.append(name,actions);
 return row;
}
async function saveAccount(method,body,notice){
 if(session?.role!=='admin'||accountBusy)return;
 const activeSession=session;
 accountBusy=true;
 $('teacherAccounts').disabled=true;
 $('teacherAccountStatus').textContent='Guardando…';
 render();
 try{
  const response=await request('/teacher-accounts',method,body);
  if(session!==activeSession||!checkTeacherSession(response))return;
  const data=await response.json();
  if(session!==activeSession)return;
  if(!response.ok)throw Error(data.error||'No se pudieron guardar los cambios.');
  editAccount('');
 }catch(error){
  if(session===activeSession){
   $('teacherAccountStatus').textContent=error.message;
   finishAccountRequest();
  }
  return;
 }
 finishAccountRequest();
 await loadAccounts(notice);
}
$('teacherAccountForm').addEventListener('submit',event=>{
 event.preventDefault();
 const username=$('teacherNewUsername').value;
 const password=$('teacherNewPassword').value;
 saveAccount(editingAccount?'PUT':'POST',{username,password},editingAccount?'Contraseña actualizada.':'Profesor añadido.');
});
$('teacherAccountCancel').addEventListener('click',()=>{
 editAccount('');
 $('teacherNewUsername').focus();
});
$('teacherWorksheetForm').addEventListener('submit',async event=>{
 event.preventDefault();
 if(session?.role!=='admin'||worksheetUpload)return;
 const activeSession=session;
 const form=event.currentTarget;
 const status=$('teacherWorksheetStatus');
 const title=$('teacherWorksheetTitle').value.trim();
 const pdf=$('teacherWorksheetFile').files[0];
 if(!title||!pdf){
  status.textContent='Escribe un título y selecciona un archivo PDF.';
  return;
 }
 if(pdf.size>8*1024*1024){
  status.textContent='El PDF supera el máximo de 8 MB.';
  return;
 }
 const payload=new FormData();
 payload.set('title',title);
 payload.set('pdf',pdf);
 worksheetUpload=true;
 $('teacherWorksheets').disabled=true;
 render();
 status.textContent='Publicando PDF…';
 try{
  const response=await request('/view-worksheets','POST',payload);
  if(session!==activeSession||!checkTeacherSession(response))return;
  const data=await response.json();
  if(session!==activeSession)return;
  if(!response.ok)throw Error(data.error||'No se pudo publicar el PDF.');
  form.reset();
  status.textContent='Ficha publicada en el apartado 05.';
 }catch(error){
  if(session===activeSession)status.textContent=error.message;
 }finally{
  if(session===activeSession){
   worksheetUpload=false;
   $('teacherWorksheets').disabled=false;
   render();
  }
 }
});
$('teacherLogout').addEventListener('click',()=>{
 if(busy||accountBusy||worksheetUpload||!session)return;
 request('/logout','POST').catch(()=>{});
 closeSession();
});
api.onChange(()=>{if(session&&!busy)render()});
if(!api.remote)$('teacherError').textContent='El servidor de control docente no está configurado.';
render();
})();
