// Convertido de módulo ES para script clássico (funciona também aberto como arquivo). Fórmulas e regras inalteradas.
(function(root){
// Motor de cálculo puro, sem armazenamento, transmissão ou dependências.
const DEFAULTS = Object.freeze({
  sex: '', age: '', height: '', weight: '', activity: '1.55', deficit: '15',
  targetBMI: '25', adjustedFactor: '0.25', tmbRef: 'actual', proteinRef: 'adjusted',
  waterRef: 'actual', protein: '1.6', lipid: '25', water: '35', tmbMeasured: '', surplus: '0'
});
const REFS = {actual:'peso atual', ideal:'peso de referência (ideal)', adjusted:'peso ajustado'};
const ACTIVITY = {
  '1.2':'Sedentário', '1.375':'Levemente ativo', '1.55':'Moderadamente ativo',
  '1.725':'Muito ativo', '1.9':'Extremamente ativo'
};
const EXAMPLES = [
  {label:'Caso fictício A · 35 anos, feminino', sex:'female', age:'35', height:'1.65', weight:'85', activity:'1.55', deficit:'15'},
  {label:'Caso fictício B · 40 anos, masculino', sex:'male', age:'40', height:'1.80', weight:'100', activity:'1.55', deficit:'20'},
  {label:'Caso fictício C · manutenção', sex:'female', age:'30', height:'1.70', weight:'68', activity:'1.55', deficit:'0', proteinRef:'actual'}
];
const LIMITS = {age:[18,100],height:[1.2,2.3],weight:[30,350],activity:[1,2.4],deficit:[0,35],surplus:[0,20],targetBMI:[18.5,30],adjustedFactor:[0,1],protein:[1.4,2.2],lipid:[20,25],water:[20,40]};
// TMB informada (bioimpedância): opcional; em branco, usa Mifflin–St Jeor.
const TMB_MEASURED_LIMITS = [600,4000];
const ENERGY_LIMITS = {female:1200,male:1500,maxDeficit:750};
function numberOf(value) {
  const str = String(value ?? '').trim().replace(',','.');
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(str)) return NaN;
  return Number(str);
}
function bmiClass(bmi) {
  return bmi < 18.5 ? 'Baixo peso' : bmi < 25 ? 'Eutrofia' : bmi < 30 ? 'Sobrepeso' : bmi < 35 ? 'Obesidade grau I' : bmi < 40 ? 'Obesidade grau II' : 'Obesidade grau III';
}
function mifflin(weight,heightCm,age,sex) {
  return 10*weight + 6.25*heightCm - 5*age + (sex === 'male' ? 5 : -161);
}
function calculate(input) {
  const data = {...DEFAULTS,...input};
  const values = {};
  const errors = {};
  for (const [key,[min,max]] of Object.entries(LIMITS)) {
    values[key] = numberOf(data[key]);
    if (!Number.isFinite(values[key]) || values[key] < min || values[key] > max || (key==='age' && !Number.isInteger(values[key]))) {
      errors[key] = String(data[key]??'').trim() === '' ? 'Preencha este campo.' : `Valor permitido: ${min.toLocaleString('pt-BR')} a ${max.toLocaleString('pt-BR')}.`;
    }
  }
  if (!['female','male'].includes(data.sex)) errors.sex = 'Selecione o coeficiente de sexo.';
  for (const key of ['tmbRef','proteinRef','waterRef']) if (!(data[key] in REFS)) errors[key] = 'Selecione um peso de referência.';
  if (!errors.deficit && !errors.surplus && values.deficit>0 && values.surplus>0) errors.surplus='Use déficit ou superávit, não os dois. Zere um dos campos.';
  const measuredRaw=String(data.tmbMeasured??'').trim();
  let measured=null;
  if (measuredRaw!=='') {
    measured=numberOf(measuredRaw);
    if (!Number.isFinite(measured)||measured<TMB_MEASURED_LIMITS[0]||measured>TMB_MEASURED_LIMITS[1]) errors.tmbMeasured='Valor permitido: 600 a 4.000 kcal/dia, ou deixe em branco.';
  }
  if (Object.keys(errors).length) return {ok:false,errors};
  const useMeasured=measured!==null;
  const v=values, bmi=v.weight/(v.height*v.height), ideal=v.targetBMI*v.height*v.height, adjusted=ideal+v.adjustedFactor*(v.weight-ideal);
  const weights={actual:v.weight,ideal,adjusted};
  const tmbWeight=weights[data.tmbRef], proteinWeight=weights[data.proteinRef], waterWeight=weights[data.waterRef];
  const tmbMifflin=mifflin(tmbWeight,v.height*100,v.age,data.sex);
  const tmb=useMeasured?measured:tmbMifflin, get=tmb*v.activity;
  const actualGet=useMeasured?get:mifflin(v.weight,v.height*100,v.age,data.sex)*v.activity;
  const vet=get*(1-v.deficit/100+v.surplus/100), energyDeficit=get-vet, energySurplus=vet-get;
  const protein=proteinWeight*v.protein, proteinKcal=protein*4;
  const hydration=waterWeight*v.water;
  const result={ok:true,data,v,bmi,bmiClass:bmiClass(bmi),ideal,adjusted,weights,tmbWeight,proteinWeight,waterWeight,tmb,tmbMifflin,tmbMeasured:useMeasured,get,hydration,proteinRange:[proteinWeight*1.4,proteinWeight*1.8],warnings:[]};
  if (useMeasured) result.warnings.push('TMB informada a partir da bioimpedância (estimativa do aparelho, não calorimetria). A equação de Mifflin–St Jeor não foi utilizada no cálculo do GET.');
  if (!useMeasured && data.tmbRef!=='actual') result.warnings.push('A TMB usa uma referência de peso alternativa. Esta simulação não corresponde à aplicação original da equação de Mifflin–St Jeor.');
  if (v.weight<ideal && (useMeasured?[data.proteinRef,data.waterRef]:[data.tmbRef,data.proteinRef,data.waterRef]).includes('adjusted')) result.warnings.push('O peso atual está abaixo do peso de referência. Reavalie a pertinência do peso ajustado; a fórmula pode elevar a estimativa.');
  if (v.surplus>0 && bmi>=25) result.warnings.push('Superávit energético com IMC ≥ 25 kg/m²: confirme o objetivo de hipertrofia pela composição corporal.');
  if (v.protein>1.8) result.warnings.push('Proteína acima da faixa habitual de 1,4–1,8 g/kg: confirme a indicação (hipertrofia) e considere a função renal.');
  if (bmi<18.5) result.warnings.push('IMC abaixo de 18,5: requer avaliação nutricional e clínica; não utilizar a ferramenta para restrição energética.');
  if (!useMeasured && (v.age<19||v.age>78)) result.warnings.push('Idade fora do intervalo de 19 a 78 anos do estudo original de Mifflin–St Jeor.');
  const blocks=[];
  if (bmi<18.5 && (v.deficit>0||actualGet>vet+0.01)) blocks.push('Não é adequado gerar uma meta de restrição energética em caso de baixo peso.');
  if (vet<ENERGY_LIMITS[data.sex]) blocks.push('Meta energética abaixo do limite de segurança desta ferramenta. Reavalie os parâmetros e as necessidades clínicas.');
  if (energyDeficit>ENERGY_LIMITS.maxDeficit+0.000001 || actualGet-vet>ENERGY_LIMITS.maxDeficit+0.000001) blocks.push('A combinação de parâmetros gera restrição acima do limite de 750 kcal/dia desta ferramenta. Reduza o déficit ou reavalie o peso de referência para TMB.');
  const lipidKcal=vet*v.lipid/100, lipid=lipidKcal/9, carbKcal=vet-proteinKcal-lipidKcal, carb=carbKcal/4;
  if (carbKcal<=0) blocks.push('A divisão proposta não deixa energia disponível para carboidratos. Reavalie a distribuição de macronutrientes.');
  if (blocks.length) return {...result,energyOk:false,blocks};
  return {...result,energyOk:true,vet,energyDeficit,energySurplus,protein,proteinKcal,lipid,lipidKcal,carb,carbKcal,
    lipidRange:[vet*0.2/9,vet*0.25/9]};
}
const fmt = (value,digits=0) => Number(value).toLocaleString('pt-BR',{minimumFractionDigits:digits,maximumFractionDigits:digits});
function summary(r) {
  if (!r.ok||!r.energyOk) return '';
  const {v,data}=r;
  return [
    '# AVALIAÇÃO NUTROLÓGICA – ESTIMATIVAS #',
    `IDADE: ${fmt(v.age)} ANOS | COEFICIENTE MIFFLIN: ${data.sex==='male'?'MASCULINO':'FEMININO'} | ALTURA: ${fmt(v.height,2)} M | PESO ATUAL: ${fmt(v.weight,1)} KG`,
    `IMC: ${fmt(r.bmi,1)} KG/M² (${r.bmiClass.toUpperCase()}) | PESO DE REFERÊNCIA (IMC ${fmt(v.targetBMI,1)}): ${fmt(r.ideal,1)} KG | PESO AJUSTADO (FATOR ${fmt(v.adjustedFactor,2)}): ${fmt(r.adjusted,1)} KG`,
    r.tmbMeasured
      ? `TMB (BIOIMPEDÂNCIA – VALOR INFORMADO): ${fmt(r.tmb)} KCAL/DIA | ESTIMATIVA MIFFLIN–ST JEOR: ${fmt(r.tmbMifflin)} KCAL/DIA`
      : `TMB (MIFFLIN–ST JEOR): ${fmt(r.tmb)} KCAL/DIA | PESO UTILIZADO: ${REFS[data.tmbRef].toUpperCase()} (${fmt(r.tmbWeight,1)} KG)`,
    `GET: ${fmt(r.get)} KCAL/DIA | FATOR DE ATIVIDADE: ${fmt(v.activity,3).replace(/0+$/,'').replace(/,$/,'')} | ${v.surplus>0?`SUPERÁVIT: ${fmt(v.surplus,1)}% (+${fmt(r.energySurplus)} KCAL/DIA)`:`DÉFICIT: ${fmt(v.deficit,1)}% (${fmt(r.energyDeficit)} KCAL/DIA)`} | VET: ${fmt(r.vet)} KCAL/DIA`,
    `PROTEÍNA: ${fmt(r.protein,1)} G/DIA (${fmt(v.protein,1)} G/KG DE ${REFS[data.proteinRef].toUpperCase()} – ${fmt(r.proteinWeight,1)} KG; ${fmt(r.proteinKcal)} KCAL)`,
    `LIPÍDIOS: ${fmt(r.lipid,1)} G/DIA (${fmt(v.lipid,1)}% DO VET; ${fmt(r.lipidKcal)} KCAL) | CARBOIDRATOS: ${fmt(r.carb,1)} G/DIA (POR DIFERENÇA; ${fmt(r.carbKcal)} KCAL)`,
    `HIDRATAÇÃO: REFERÊNCIA DE ${fmt(r.hydration)} ML/DIA (${fmt(v.water,1)} ML/KG DE ${REFS[data.waterRef].toUpperCase()} – ${fmt(r.waterWeight,1)} KG)`,
    ...r.warnings.map(w=>'OBS.: '+w.toUpperCase()),
    'ESTIMATIVAS A SEREM INDIVIDUALIZADAS CONFORME AVALIAÇÃO CLÍNICA, COMPOSIÇÃO CORPORAL, COMORBIDADES, TOLERÂNCIA E EVOLUÇÃO.'
  ].join('\n');
}
const api={DEFAULTS,REFS,ACTIVITY,EXAMPLES,LIMITS,ENERGY_LIMITS,TMB_MEASURED_LIMITS,numberOf,bmiClass,mifflin,calculate,fmt,summary};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NutroCalc=api;
})(typeof self!=='undefined'?self:this);
