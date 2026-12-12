(function(){
const {DEFAULTS,REFS,ACTIVITY,EXAMPLES,calculate,numberOf,fmt,summary}=self.NutroCalc;
const $=id=>document.getElementById(id);
const form=$('calculator'), fields=Object.keys(DEFAULTS);
const numericFields=['age','height','weight','activity','deficit','targetBMI','adjustedFactor','protein','lipid','water','tmbMeasured','surplus'];
let touched=new Set(), current=null;
const asLocal=value=>String(value).replace('.',',');
const setText=(id,value)=>{$(id).textContent=value;};
function setInputs(input={}){
  const values={...DEFAULTS,...input};
  for(const key of fields) $(key).value=numericFields.includes(key)?asLocal(values[key]):values[key];
  syncPresets();
}
function syncPresets(){
  const raw=numberOf($('activity').value);
  $('activityPreset').value=Object.hasOwn(ACTIVITY,String(raw))?String(raw):'custom';
  for(const button of document.querySelectorAll('[data-surplus]')){
    const active=numberOf($('surplus').value)===Number(button.dataset.surplus)&&numberOf($('deficit').value)===0;
    button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));
  }
  for(const button of document.querySelectorAll('[data-bmi]')){
    const active=numberOf($('targetBMI').value)===Number(button.dataset.bmi);
    button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));
  }
  for(const button of document.querySelectorAll('[data-deficit]')){
    const active=numberOf($('deficit').value)===Number(button.dataset.deficit)&&numberOf($('surplus').value)===0;
    button.classList.toggle('selected',active);button.setAttribute('aria-pressed',String(active));
  }
}
function clearResults(){
  for(const id of ['bmi','ideal','adjusted','vet','tmb','get','deficitKcal','proteinValue','proteinKcal','proteinPct','lipidValue','lipidKcal','lipidPct','carbValue','carbKcal','carbPct','waterLiters'])setText(id,'—');
  setText('bmiClass','Classificação');setText('idealNote','IMC '+$('targetBMI').value);setText('adjustedNote','Fator '+$('adjustedFactor').value);
  setText('vetNote','VET · valor energético total');setText('tmbNote','Mifflin–St Jeor · '+REFS[$('tmbRef').value]);
  setText('proteinNote',$('protein').value+' g/kg · '+REFS[$('proteinRef').value]);setText('lipidNote',$('lipid').value+'% do VET');setText('proteinRange','Proteína: 1,4–1,8 g/kg');setText('lipidRange','Lipídios: 20–25% do VET');
  setText('waterNote',$('water').value+' mL/kg/dia · '+REFS[$('waterRef').value]);setText('waterMl','— mL/dia');
  $('energyMeter').style.width='0%';for(const id of ['proteinBar','lipidBar','carbBar'])$(id).style.width='0%';
  $('macroBar').setAttribute('aria-label','Distribuição energética indisponível');
  $('summary').value='';$('copy').disabled=true;setText('copyLabel','Copiar resumo');setText('copyFeedback','');
}
function showNotice(messages,kind=''){
  const n=$('notice');n.replaceChildren();n.className='notice'+(kind?' '+kind:'');n.hidden=!messages.length;
  for(const msg of messages){const p=document.createElement('p');p.textContent=msg;n.append(p);}
}
function render(){
  const raw=Object.fromEntries(fields.map(key=>[key,$(key).value]));
  current=calculate(raw);clearResults();syncPresets();
  setText('deficitTag',numberOf(raw.surplus)>0?'Hipertrofia · superávit '+raw.surplus+'%':numberOf(raw.deficit)===0?'Manutenção':'Déficit '+(raw.deficit||'—')+'%');
  setText('deficitLabel',numberOf(raw.surplus)>0?'Superávit sobre o GET':'Déficit do GET');
  for(const field of fields){
    const err=current.errors?.[field]??'';
    const show=!!err&&(touched.has(field)||String(raw[field]).trim()!=='');
    const node=$('err-'+field);
    if(node)node.textContent=show?err:'';
    $(field).setAttribute('aria-invalid',String(show));
  }
  if(!current.ok){
    const keys=Object.keys(current.errors);
    setText('resultStatus',keys.some(k=>touched.has(k)||raw[k]!=='')?'Revise os campos':'Aguardando dados');
    $('resultStatus').className='status';
    showNotice([keys.some(k=>touched.has(k)||raw[k]!=='')?'Revise os campos indicados ou complete os dados para calcular.':'Preencha os quatro dados antropométricos para visualizar as estimativas.']);return;
  }
  const r=current,{v,data}=r;
  setText('bmi',fmt(r.bmi,1));setText('bmiClass',r.bmiClass);setText('ideal',fmt(r.ideal,1));setText('idealNote','IMC de referência '+fmt(v.targetBMI,1));setText('adjusted',fmt(r.adjusted,1));setText('adjustedNote','Fator '+fmt(v.adjustedFactor,2));
  setText('tmb',fmt(r.tmb));setText('get',fmt(r.get));setText('tmbNote',r.tmbMeasured?'TMB da bioimpedância (informada) · Mifflin–St Jeor estimaria '+fmt(r.tmbMifflin)+' kcal/dia':'Mifflin–St Jeor · '+REFS[data.tmbRef]+' ('+fmt(r.tmbWeight,1)+' kg)');
  setText('waterLiters',fmt(r.hydration/1000,2));setText('waterMl',fmt(r.hydration)+' mL/dia');setText('waterNote',fmt(v.water)+' mL/kg/dia · '+REFS[data.waterRef]+' ('+fmt(r.waterWeight,1)+' kg)');
  if(!r.energyOk){
    setText('resultStatus','Revisão clínica necessária');$('resultStatus').className='status caution';
    setText('vet','—');setText('vetNote','Meta não gerada · revise os parâmetros');showNotice([...r.blocks,...r.warnings],'warning');return;
  }
  setText('resultStatus','Cálculo atualizado');$('resultStatus').className='status ready';
  showNotice(r.warnings,'warning');
  setText('vet',fmt(r.vet));setText('vetNote','VET · valor energético total');setText('deficitKcal',v.surplus>0?'+'+fmt(r.energySurplus):fmt(r.energyDeficit));$('energyMeter').style.width=(100-v.deficit)+'%';
  setText('proteinValue',fmt(r.protein,1));setText('proteinKcal',fmt(r.proteinKcal));setText('proteinPct',fmt(r.proteinKcal/r.vet*100,1)+'%');setText('proteinNote',fmt(v.protein,1)+' g/kg · '+REFS[data.proteinRef]+' ('+fmt(r.proteinWeight,1)+' kg)');
  setText('lipidValue',fmt(r.lipid,1));setText('lipidKcal',fmt(r.lipidKcal));setText('lipidPct',fmt(v.lipid,1)+'%');setText('lipidNote',fmt(v.lipid,1)+'% do VET');
  setText('carbValue',fmt(r.carb,1));setText('carbKcal',fmt(r.carbKcal));setText('carbPct',fmt(r.carbKcal/r.vet*100,1)+'%');
  const share=[r.proteinKcal,r.lipidKcal,r.carbKcal].map(k=>100*k/r.vet);
  ['proteinBar','lipidBar','carbBar'].forEach((id,i)=>$(id).style.width=share[i]+'%');
  $('macroBar').setAttribute('aria-label','Proteínas '+fmt(share[0],1)+'%, lipídios '+fmt(share[1],1)+'%, carboidratos '+fmt(share[2],1)+'%.');
  setText('proteinRange','Proteína: '+fmt(r.proteinRange[0],1)+'–'+fmt(r.proteinRange[1],1)+' g/dia');setText('lipidRange','Lipídios: '+fmt(r.lipidRange[0],1)+'–'+fmt(r.lipidRange[1],1)+' g/dia');
  $('summary').value=summary(r);$('copy').disabled=false;
}
form.addEventListener('submit',e=>e.preventDefault());
form.addEventListener('input',e=>{if(fields.includes(e.target.id)){touched.add(e.target.id);$('example').value='';render();}});
form.addEventListener('change',e=>{if(e.target.id==='activityPreset'&&e.target.value!=='custom'){$('activity').value=asLocal(e.target.value);touched.add('activity');$('example').value='';render();}else if(e.target.id==='activityPreset'){$('activity').focus();$('activity').select();}});
document.querySelectorAll('[data-surplus]').forEach(btn=>btn.addEventListener('click',()=>{$('surplus').value=btn.dataset.surplus;$('deficit').value='0';touched.add('surplus');$('example').value='';render();}));
document.querySelectorAll('[data-bmi]').forEach(btn=>btn.addEventListener('click',()=>{$('targetBMI').value=btn.dataset.bmi;touched.add('targetBMI');$('example').value='';render();}));
document.querySelectorAll('[data-deficit]').forEach(btn=>btn.addEventListener('click',()=>{$('deficit').value=btn.dataset.deficit;$('surplus').value='0';touched.add('deficit');$('example').value='';render();}));
$('example').addEventListener('change',()=>{const selected=$('example').value;if(selected!==''){touched=new Set();setInputs(EXAMPLES[Number(selected)]);render();}});
$('reset').addEventListener('click',()=>{touched=new Set();$('example').value='';setInputs();$('summary').value='';render();$('age').focus();});
$('copy').addEventListener('click',async()=>{
  if(!current?.energyOk)return;
  const content=$('summary').value;
  try{await navigator.clipboard.writeText(content);setText('copyLabel','Resumo copiado');setText('copyFeedback','Resumo copiado. Cole diretamente no prontuário.');}
  catch{
    $('summary').focus();$('summary').select();
    let copied=false;try{copied=document.execCommand('copy');}catch{}
    setText('copyLabel',copied?'Resumo copiado':'Copiar resumo');setText('copyFeedback',copied?'Resumo copiado. Cole diretamente no prontuário.':'Texto selecionado. Use Ctrl+C ou Cmd+C para copiar.');
  }
});
window.addEventListener('pageshow',e=>{if(e.persisted){touched=new Set();$('example').value='';setInputs();render();}});
setInputs();render();
})();
