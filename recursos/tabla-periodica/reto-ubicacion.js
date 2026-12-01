/* Mi Aula Digital · V1.4.15 · Reto de ubicación. Usa la selección del laboratorio. */
(()=>{'use strict';
const byId=id=>document.getElementById(id);
const startButton=byId('ubicacion-iniciar'),restartButton=byId('ubicacion-reiniciar'),numberCheck=byId('ubicacion-ver-numeros');
const board=byId('ubicacion-tabla'),game=byId('ubicacion-juego'),symbol=byId('ubicacion-simbolo'),step=byId('ubicacion-progreso'),points=byId('ubicacion-puntos'),message=byId('ubicacion-mensaje'),result=byId('ubicacion-resultado');
const placed=new Set();
let questions=[],current=0,mistakes=0,complete=false,wrongTimeout=0,wrongCell=null;
function shuffle(pool){const a=[...pool];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function makeCell(el){const btn=document.createElement('button');btn.type='button';btn.className='placement-cell';btn.style.gridColumn=String(el.g+1);btn.style.gridRow=String(el.p<=7?el.p+1:el.p+2);btn.dataset.number=String(el.n);btn.title='Casilla vacía: grupo '+el.g+', '+(el.p>7?'serie inferior':'período '+el.p);btn.setAttribute('aria-label',btn.title);btn.addEventListener('click',()=>choose(el.n));return btn}
const cells=new Map();
function createBoard(){board.replaceChildren();const corner=document.createElement('span');corner.className='placement-axis corner';corner.textContent='G / P';corner.style.gridRow='1';corner.style.gridColumn='1';board.append(corner);
for(let g=1;g<=18;g++){const h=document.createElement('span');h.className='placement-axis';h.textContent=g;h.style.gridRow='1';h.style.gridColumn=String(g+1);h.title='Grupo '+g+': '+groupNames[g-1];board.append(h)}
for(let p=1;p<=9;p++){let marker=document.createElement('span');marker.className='placement-axis';marker.textContent=p<=7?p:p===8?'La–Lu':'Ac–Lr';marker.title=p<=7?'Período '+p:p===8?'Lantánidos':'Actínidos';marker.style.gridColumn='1';marker.style.gridRow=String(p<=7?p+1:p+2);board.append(marker)}
for(const e of elements){const cell=makeCell(e);cells.set(e.n,cell);board.append(cell)}
}
function render(){
 for(const e of elements){
  const cell=cells.get(e.n),isPlaced=placed.has(e.n),inGame=questions.some(item=>item.n===e.n);
  cell.classList.toggle('placed',isPlaced);
  cell.classList.toggle('placement-success',isPlaced);
  cell.classList.toggle('eligible',!isPlaced&&inGame);
  cell.classList.toggle('inactive',!isPlaced&&!inGame);
  cell.textContent=isPlaced?e.symbol:(numberCheck.checked?String(e.n):'');
  cell.setAttribute('aria-label',isPlaced?`${e.name} colocado en grupo ${e.g}`:`Casilla vacía: grupo ${e.g}, ${e.p>7?'serie inferior':'período '+e.p}`);
  cell.disabled=complete||isPlaced;
 }
}
function updatePrompt(){if(current>=questions.length){finish();return}const e=questions[current];symbol.textContent=e.symbol;step.textContent=`Elemento ${current+1} de ${questions.length}`;points.textContent=`${current} aciertos · ${mistakes} errores`;message.textContent='Pulsa la posición en la tabla donde colocarías '+e.symbol+'.';message.className='placement-message';render()}
function clearWrongMark(){
 clearTimeout(wrongTimeout);
 wrongTimeout=0;
 wrongCell?.classList.remove('placement-wrong');
 wrongCell=null;
}
function choose(number){
 if(complete||current>=questions.length||placed.has(number))return;
 const target=questions[current];
 clearWrongMark();
 if(number!==target.n){
  mistakes++;
  message.textContent='Esa no es su posición. Inténtalo de nuevo: '+target.symbol+'.';
  message.className='placement-message bad';
  wrongCell=cells.get(number);
  void wrongCell.offsetWidth;
  wrongCell.classList.add('placement-wrong');
  wrongTimeout=setTimeout(clearWrongMark,600);
  points.textContent=`${current} aciertos · ${mistakes} errores`;
  return;
 }
 placed.add(number);
 current++;
 updatePrompt();
}
function finish(){complete=true;render();symbol.textContent='✓';step.textContent='Reto completado';points.textContent=`${current} colocados · ${mistakes} errores`;message.textContent='¡Has completado el reto! Puedes repetirlo con otros símbolos o cambiar los grupos.';message.className='placement-message good';result.textContent=`Resultado: ${current} de ${questions.length} elementos colocados. Intentos incorrectos: ${mistakes}.`;restartButton.disabled=false}
function resetRound(control){
 clearWrongMark();
 placed.clear();
 current=0;
 mistakes=0;
 complete=false;
 game.hidden=false;
 restartButton.disabled=false;
 result.textContent='';
 control.focus({preventScroll:true});
 updatePrompt();
 game.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function start(){
 const pool=shuffle(filteredElements());
 if(!pool.length){
  result.textContent='Selecciona grupos o familias que contengan elementos del nivel elegido.';
  return;
 }
 const qty=Math.min(pool.length,Number(byId('cantidad').value)||10);
 const previousNumbers=new Set(questions.map(e=>e.n));
 const fresh=pool.filter(e=>!previousNumbers.has(e.n));
 const reused=pool.filter(e=>previousNumbers.has(e.n));
 const next=shuffle([...fresh,...reused].slice(0,qty));
 // Cuando toda la selección ya salió, cambia el orden si hay más de un elemento.
 if(next.length>1&&next.length===questions.length&&next.every((e,index)=>e.n===questions[index].n)){
  next.push(next.shift());
 }
 questions=next;
 startButton.textContent='↻ Nuevo reto';
 resetRound(startButton);
 if(!fresh.length&&qty===pool.length){
  result.textContent='Amplía la selección de grupos o familias para que puedan salir otros elementos.';
 }
}
startButton.addEventListener('click',start);
restartButton.addEventListener('click',()=>resetRound(restartButton));
numberCheck.addEventListener('change',render);
createBoard();
})();
