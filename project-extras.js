/* Room program and concept handoff: no architectural rules are inferred. */
(()=>{
const p=URBNReport.linkedParams(),key=p.get('parcel')?(p.get('county')||'')+'|'+p.get('parcel'):'';
const storage='urbn-express-draft-v8-'+(key||'independent');
function read(){try{return JSON.parse(localStorage.getItem(storage))||{}}catch{return {}}}
let draft=read();const areaFields=[['Bedroom',3,140],['Bathroom',2,55],['Living room',1,250],['Kitchen',1,180],['Dining room',1,150],['Study / office',1,110],['Game / recreation',0,180],['Laundry / service',1,80],['Other',0,100]];
const program=document.getElementById('roomProgram'),table=program.querySelector('tbody');const rows=[];
for(const [label,count,area] of areaFields){const tr=document.createElement('tr'),th=document.createElement('th');th.scope='row';th.textContent=label;tr.append(th);const vals=draft.program?.[label]||[count,area];const inputs=vals.slice(0,2).map((value,i)=>{const td=document.createElement('td'),input=document.createElement('input');input.type='number';input.min='0';input.max=i===0?'30':'10000';input.step='1';input.value=value;input.setAttribute('aria-label',label+(i===0?' count':' target area per room (SF)'));td.append(input);tr.append(td);return input});const td=document.createElement('td');tr.append(td);table.append(tr);rows.push({label,inputs,td});}
const orientation=program.querySelector('#programOrientation');orientation.value=draft.orientation||'unknown';const notes=program.querySelector('#programNotes');notes.value=draft.notes||'';
if(key&&draft.controls){for(const [k,v] of Object.entries(draft.controls)){const el=document.getElementById('ctl-'+k);if(el&&Number.isFinite(v)&&v>=+el.min&&v<=+el.max)el.value=v}renderStudio()}
function recalc(){
 const v=values(),m=calculate(v);let total=0,invalid=false;const schedule={};for(const r of rows){const [n,a]=r.inputs.map(i=>Number(i.value));const valid=r.inputs.every(i=>i.value!==''&&i.validity.valid)&&Number.isInteger(n)&&Number.isFinite(a);if(!valid){invalid=true;r.td.textContent='Check';continue}total+=n*a;r.td.textContent=fmt(n*a)+' SF';schedule[r.label]=[n,a]}
 document.getElementById('programTotal').textContent=invalid?'Check room inputs':fmt(total)+' SF';
 document.getElementById('programCapacity').textContent=invalid?'Correct invalid room inputs.':m.net<=0?'No concept area under current assumptions.':total<=m.net?'Target rooms fit within the numerical net concept area; actual layout and circulation still need review.':'Target room area exceeds the net concept area by '+fmt(total-m.net)+' SF.';
 draft={controls:v,program:schedule,orientation:orientation.value,notes:notes.value};try{localStorage.setItem(storage,JSON.stringify(draft))}catch{}
 const ctx=new URLSearchParams(location.hash.slice(1));ctx.set('v','1');ctx.set('gross',String(Math.round(m.gross)));ctx.set('net',String(Math.round(m.net)));ctx.set('footprint',String(Math.round(m.footprint)));
 document.getElementById('proformaLink').href='pro-forma.html#'+ctx.toString();document.getElementById('siteReadyLink').href='site-work.html#'+ctx.toString();
 if(key&&parent!==window)parent.postMessage({type:'urbn-massing',key,value:{gross:m.gross,net:m.net,footprint:m.footprint,v,m}},location.origin);
}
program.addEventListener('input',recalc);document.getElementById('studioFields').addEventListener('input',recalc);document.getElementById('resetStudio').addEventListener('click',recalc);
recalc();
})();
