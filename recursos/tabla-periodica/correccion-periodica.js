(()=>{
'use strict';
const raw=`H|Hidrógeno;He|Helio;Li|Litio;Be|Berilio;B|Boro;C|Carbono;N|Nitrógeno;O|Oxígeno;F|Flúor;Ne|Neón;Na|Sodio;Mg|Magnesio;Al|Aluminio;Si|Silicio;P|Fósforo;S|Azufre;Cl|Cloro;Ar|Argón;K|Potasio;Ca|Calcio;Sc|Escandio;Ti|Titanio;V|Vanadio;Cr|Cromo;Mn|Manganeso;Fe|Hierro;Co|Cobalto;Ni|Níquel;Cu|Cobre;Zn|Zinc;Ga|Galio;Ge|Germanio;As|Arsénico;Se|Selenio;Br|Bromo;Kr|Kriptón;Rb|Rubidio;Sr|Estroncio;Y|Itrio;Zr|Circonio;Nb|Niobio;Mo|Molibdeno;Tc|Tecnecio;Ru|Rutenio;Rh|Rodio;Pd|Paladio;Ag|Plata;Cd|Cadmio;In|Indio;Sn|Estaño;Sb|Antimonio;Te|Telurio;I|Yodo;Xe|Xenón;Cs|Cesio;Ba|Bario;La|Lantano;Ce|Cerio;Pr|Praseodimio;Nd|Neodimio;Pm|Prometio;Sm|Samario;Eu|Europio;Gd|Gadolinio;Tb|Terbio;Dy|Disprosio;Ho|Holmio;Er|Erbio;Tm|Tulio;Yb|Iterbio;Lu|Lutecio;Hf|Hafnio;Ta|Tántalo;W|Wolframio;Re|Renio;Os|Osmio;Ir|Iridio;Pt|Platino;Au|Oro;Hg|Mercurio;Tl|Talio;Pb|Plomo;Bi|Bismuto;Po|Polonio;At|Astato;Rn|Radón;Fr|Francio;Ra|Radio;Ac|Actinio;Th|Torio;Pa|Protactinio;U|Uranio;Np|Neptunio;Pu|Plutonio;Am|Americio;Cm|Curio;Bk|Berkelio;Cf|Californio;Es|Einstenio;Fm|Fermio;Md|Mendelevio;No|Nobelio;Lr|Lawrencio;Rf|Rutherfordio;Db|Dubnio;Sg|Seaborgio;Bh|Bohrio;Hs|Hassio;Mt|Meitnerio;Ds|Darmstadtio;Rg|Roentgenio;Cn|Copernicio;Nh|Nihonio;Fl|Flerovio;Mc|Moscovio;Lv|Livermorio;Ts|Teneso;Og|Oganesón`;
// Números de oxidación en compuestos (H–Lr): https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/CSV
const oxidation=`1,-1;;1;2;3;4,2,-4;5,4,3,2,1,-1,-2,-3;-2;-1;;1;2;
3;4,2,-4;5,3,-3;6,4,-2;7,5,1,-1;;1;2;3;4,3,2;5,4,3,2;6,3,2;
7,4,3,2;3,2;3,2;3,2;2,1;2;3;4,2;5,3,-3;6,4,-2;5,1,-1;;
1;2;3;4;5,3;6;7,6,4;3;3;3,2;1;2;
3;4,2;5,3,-3;6,4,-2;7,5,1,-1;;1;2;3;4,3;3;3;
3;3,2;3,2;3;3;3;3;3;3;3,2;3;4;
5;6;7,6,4;4,3;4,3;4,2;3,1;2,1;3,1;4,2;5,3;4,2;
7,5,3,1,-1;;1;2;3;4;5,4;6,5,4,3;6,5,4,3;6,5,4,3;6,5,4,3;3;
4,3;3;3;3;3,2;3,2;3`.replace(/\n/g,'').split(';').map(row=>row?row.split(',').map(Number):[]);
const aliases={36:['cripton'],52:['teluro'],54:['xenon'],74:['tungsteno'],117:['tenesino']};
const groups=[
 ['Metales alcalinos','alcalinos'],['Metales alcalinotérreos','alcalinotérreos'],
 ['Familia del escandio'],['Familia del titanio'],['Familia del vanadio'],['Familia del cromo'],
 ['Familia del manganeso'],['Familia del hierro'],['Familia del cobalto'],['Familia del níquel'],
 ['Familia del cobre'],['Familia del zinc'],
 ['Térreos','Metales térreos','Familia del boro','Boroideos','Trieles','Térreos (familia del boro)'],
 ['Carbonoideos','Familia del carbono','Tetrágenos'],
 ['Nitrogenoideos','Familia del nitrógeno','Pnictógenos'],
 ['Calcógenos','Anfígenos','Familia del oxígeno'],
 ['Halógenos'],['Gases nobles','Gases inertes']
];
const groupNames=groups.map(names=>names[0]);
const position=new Map();
const setRow=(period,first,columns)=>columns.forEach((group,i)=>position.set(first+i,{p:period,g:group}));
const columnRange=(first,last)=>Array.from({length:last-first+1},(_,i)=>first+i);
setRow(1,1,[1,18]);
setRow(2,3,[1,2,13,14,15,16,17,18]);
setRow(3,11,[1,2,13,14,15,16,17,18]);
setRow(4,19,columnRange(1,18));
setRow(5,37,columnRange(1,18));
setRow(6,55,[1,2,3]);
setRow(6,72,columnRange(4,18));
setRow(7,87,[1,2,3]);
setRow(7,104,columnRange(4,18));
setRow(8,58,columnRange(4,17));
setRow(9,90,columnRange(4,17));

const elements=raw.split(';').map((entry,index)=>{
 const [symbol,name]=entry.split('|');
 const n=index+1;
 return {n,symbol,name,...position.get(n),oxidation:oxidation[index]||[]};
});
const types={
 simbolos:{label:'Símbolos',question:'Nombre → símbolo',example:'Escribe el símbolo del potasio.'},
 nombres:{label:'Nombres',question:'Símbolo → nombre',example:'Escribe el nombre del elemento K.'},
 ubicacion:{label:'Ubicación en la tabla',question:'Ubicación en la tabla',example:'Señala la casilla del elemento B.'},
 grupos:{label:'Nombres de grupos',question:'Grupos y series',example:'¿Cómo se llama el grupo al que pertenece el boro?'},
 valencias:{label:'Valencias',question:'Números de oxidación',example:'Indica un número de oxidación del potasio en sus compuestos.'}
};
const maxQuestions=30;
const clean=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
const series=e=>e.n>=57&&e.n<=71?'Lantánidos':e.n>=89&&e.n<=103?'Actínidos':'';
function groupAnswers(e){
 if(e.n===1)return ['Grupo 1','1','Grupo IA','IA','1A'];
 const name=series(e);
 return name?[name,'Serie de los '+name]:groups[e.g-1];
}
const isEligible=(e,type)=>type!=='valencias'||e.oxidation.length>0;
function correct({n,type,answer}){
 const element=elements[n-1];
 if(!element)return false;
 if(type==='ubicacion')return answer===n;
 const text=String(answer??'').trim();
 if(type==='simbolos')return text===element.symbol;
 if(type==='nombres')return [element.name,...(aliases[n]||[])].some(value=>clean(value)===clean(text));
 if(type==='grupos')return groupAnswers(element).some(value=>clean(value)===clean(text).replace(/^(?:los|las|la|el) /,''));
 if(type!=='valencias')return false;
 const number=text.replace(/−/g,'-').replace(/\s*([+-])\s*/g,'$1');
 return /^[+-]?[1-9]\d?$/.test(number)&&element.oxidation.includes(Number(number));
}
function questionText({n,type}){
 const e=elements[n-1];
 if(type==='simbolos')return '¿Cuál es el símbolo del '+e.name+'?';
 if(type==='nombres')return '¿Cómo se llama el elemento '+e.symbol+'?';
 if(type==='ubicacion')return '¿Dónde colocarías '+e.symbol+' en la tabla periódica?';
 if(type==='valencias')return 'Indica un número de oxidación del '+e.name.toLocaleLowerCase('es')+' en sus compuestos.';
 if(e.n===1)return '¿En qué grupo de la tabla periódica se sitúa el hidrógeno?';
 if(series(e))return '¿A qué serie pertenece el '+e.name.toLocaleLowerCase('es')+'?';
 return '¿Cómo se llama el grupo al que pertenece el '+e.name.toLocaleLowerCase('es')+'?';
}
function solution({n,type}){
 const e=elements[n-1];
 if(type==='simbolos')return e.symbol;
 if(type==='nombres')return e.name;
 if(type==='valencias')return e.oxidation.map(value=>value>0?'+'+value:String(value)).join(', ');
 if(type==='grupos')return n===1?'Grupo 1 (el hidrógeno es un no metal)':(e.g===13?'Térreos (familia del boro)':groupAnswers(e)[0]);
 return 'Grupo '+e.g+', '+(e.p>7?'serie inferior':'período '+e.p);
}
function poolFor(config){
 return elements.filter(e=>e.n<=config.scope&&(
  e.p===8?config.lanthanides:e.p===9?config.actinides:config.groups.includes(e.g)
 ));
}
function validateConfig(value){
 const {groups:columns,scope,lanthanides,actinides,counts}=value||{};
 if(!Array.isArray(columns)||columns.length>18||new Set(columns).size!==columns.length||
    columns.some(column=>!Number.isInteger(column)||column<1||column>18)||
    ![20,36,118].includes(scope)||typeof lanthanides!=='boolean'||typeof actinides!=='boolean'||
    !counts||Object.keys(counts).length!==Object.keys(types).length||
    Object.keys(types).some(type=>!Number.isInteger(counts[type])||counts[type]<0||counts[type]>maxQuestions)){
  return {error:'Revisa los grupos, el alcance y el número de preguntas de cada tipo.'};
 }
 const config={groups:[...columns].sort((a,b)=>a-b),scope,lanthanides,actinides,
  counts:Object.fromEntries(Object.keys(types).map(type=>[type,counts[type]]))};
 const total=Object.values(config.counts).reduce((sum,count)=>sum+count,0);
 if(total<1||total>maxQuestions)return {error:'El examen debe tener entre 1 y '+maxQuestions+' preguntas.'};
 const pool=poolFor(config);
 if(!pool.length)return {error:'Selecciona al menos un grupo o serie con elementos dentro del alcance elegido.'};
 for(const [type,count] of Object.entries(config.counts)){
  const available=pool.filter(element=>isEligible(element,type)).length;
  if(count>available)return {error:types[type].label+': hay '+available+' elementos disponibles para '+count+' preguntas. Amplía la selección o reduce este número.'};
 }
 return {config,total,pool};
}
globalThis.MAD_PERIODIC_MARKING={elements,types,groupNames,maxQuestions,poolFor,isEligible,validateConfig,correct,questionText,solution};
})();
