const test=require('node:test');
const assert=require('node:assert/strict');
const {calculate,summary,EXAMPLES,numberOf,DEFAULTS}=require('../ferramentas/calculadora-nutrologica/calculator.js');
const close=(actual,expected,eps=1e-7)=>assert.ok(Math.abs(actual-expected)<eps,`${actual} != ${expected}`);
test('A: 35a, feminino, 1,65m, 85kg; equações e macros',()=>{
  const r=calculate(EXAMPLES[0]);assert.equal(r.ok,true);assert.equal(r.energyOk,true);
  close(r.bmi,85/2.7225);close(r.ideal,68.0625);close(r.adjusted,72.296875);
  close(r.tmb,1545.25);close(r.get,2395.1375);close(r.vet,2035.866875);
  close(r.protein,115.675);close(r.lipid,56.55185763888889);
  close(r.carb,(2035.866875-115.675*4-2035.866875*0.25)/4);
  close(r.hydration,2975);close(r.proteinKcal+r.lipidKcal+r.carbKcal,r.vet);
  assert.match(summary(r),/VET: 2\.036 KCAL\/DIA/);
});
test('B: 40a, masculino, 1,80m, 100kg; déficit 20%',()=>{
  const r=calculate(EXAMPLES[1]);assert.equal(r.energyOk,true);
  close(r.ideal,81);close(r.adjusted,85.75);close(r.tmb,1930);close(r.get,2991.5);
  close(r.vet,2393.2);close(r.energyDeficit,598.3);close(r.protein,137.2);close(r.lipid,2393.2/36);close(r.hydration,3500);
  close(r.proteinKcal+r.lipidKcal+r.carbKcal,r.vet);
});
test('C: manutenção GET=VET e peso atual para proteínas',()=>{
  const r=calculate(EXAMPLES[2]);assert.equal(r.energyOk,true);close(r.vet,r.get);close(r.energyDeficit,0);close(r.protein,68*1.6);
});
test('Referências de peso independentes e parâmetros editáveis',()=>{
  const r=calculate({...EXAMPLES[1],deficit:'5',tmbRef:'ideal',proteinRef:'actual',waterRef:'adjusted',targetBMI:'24',adjustedFactor:'0,3',protein:'1,4',lipid:'20',water:'30'});
  assert.equal(r.energyOk,true);close(r.ideal,77.76);close(r.adjusted,84.432);close(r.tmbWeight,r.ideal);close(r.protein,140);close(r.hydration,2532.96);close(r.lipidKcal,r.vet*0.2);assert.ok(r.warnings.length);
});
test('Validação numérica, decimal com vírgula, vazio, limites',()=>{
  close(numberOf('1,65'),1.65);assert.ok(Number.isNaN(numberOf('1,6.5')));
  assert.equal(calculate(DEFAULTS).ok,false);assert.equal(calculate({...EXAMPLES[0],age:17}).ok,false);
  assert.equal(calculate({...EXAMPLES[0],height:0}).ok,false);assert.equal(calculate({...EXAMPLES[0],weight:'abc'}).ok,false);
  assert.equal(calculate({...EXAMPLES[0],protein:2.3}).ok,false);assert.equal(calculate({...EXAMPLES[0],lipid:26}).ok,false);
});
test('Proteção para meta abaixo do piso feminino',()=>{
  const r=calculate({...EXAMPLES[2],weight:50,height:1.55,activity:1.2,deficit:25});
  assert.equal(r.energyOk,false);assert.equal(r.vet,undefined);assert.equal(summary(r),'');
});
test('Proteção para meta abaixo do piso masculino',()=>{
  const r=calculate({...EXAMPLES[1],age:75,weight:60,height:1.6,activity:1.2,deficit:15});
  assert.equal(r.energyOk,false);assert.equal(r.vet,undefined);
});
test('Proteção para déficit excessivo, inclusive via peso alternativo',()=>{
  const r=calculate({...EXAMPLES[1],deficit:35,weight:130,activity:1.9});assert.equal(r.energyOk,false);assert.equal(r.vet,undefined);
  const alt=calculate({...EXAMPLES[1],weight:180,tmbRef:'ideal',deficit:5});assert.equal(alt.energyOk,false);assert.equal(alt.vet,undefined);
});
test('Restrição em baixo peso bloqueada',()=>{
  const r=calculate({...EXAMPLES[0],weight:49,height:1.75,deficit:10});assert.equal(r.energyOk,false);assert.ok(r.blocks.some(s=>s.includes('baixo peso')));
});
test('Combinações que inviabilizam energia dos carboidratos são bloqueadas',()=>{
  const r=calculate({...EXAMPLES[1],age:100,height:1.2,weight:240,activity:1,tmbRef:'ideal',proteinRef:'actual',protein:1.8,deficit:0});
  assert.equal(r.energyOk,false);assert.ok(r.blocks.some(s=>s.includes('carboidratos')));
});

// --- TMB informada pela bioimpedância (acrescentado em 12/12/2026) ---
test('TMB da bioimpedância substitui Mifflin no GET e no VET',()=>{
  const r=calculate({...EXAMPLES[0],tmbMeasured:'1600'});assert.equal(r.energyOk,true);assert.equal(r.tmbMeasured,true);
  close(r.tmb,1600);close(r.tmbMifflin,1545.25);close(r.get,2480);close(r.vet,2108);close(r.energyDeficit,372);
  close(r.protein,115.675);close(r.proteinKcal+r.lipidKcal+r.carbKcal,r.vet);
  assert.match(summary(r),/TMB \(BIOIMPEDÂNCIA – VALOR INFORMADO\): 1\.600 KCAL\/DIA \| ESTIMATIVA MIFFLIN–ST JEOR: 1\.545 KCAL\/DIA/);
});
test('TMB da bioimpedância em branco mantém o cálculo original',()=>{
  const a=calculate(EXAMPLES[0]),b=calculate({...EXAMPLES[0],tmbMeasured:'  '});
  assert.equal(b.tmbMeasured,false);close(a.vet,b.vet);close(a.tmb,b.tmb);assert.equal(summary(a),summary(b));
});
test('TMB da bioimpedância: aceita vírgula, recusa valores fora de 600–4.000',()=>{
  close(calculate({...EXAMPLES[0],tmbMeasured:'1450,5'}).tmb,1450.5);
  assert.equal(calculate({...EXAMPLES[0],tmbMeasured:'300'}).ok,false);
  assert.equal(calculate({...EXAMPLES[0],tmbMeasured:'5000'}).ok,false);
  assert.equal(calculate({...EXAMPLES[0],tmbMeasured:'abc'}).ok,false);
});
test('TMB da bioimpedância: proteções de piso e de déficit continuam valendo',()=>{
  const piso=calculate({...EXAMPLES[0],tmbMeasured:'900',activity:'1.2',deficit:'15'});assert.equal(piso.energyOk,false);assert.equal(piso.vet,undefined);
  const def=calculate({...EXAMPLES[1],tmbMeasured:'2600',activity:'1.9',deficit:'20'});assert.equal(def.energyOk,false);
});

// --- Superávit energético / hipertrofia (acrescentado em 12/12/2026) ---
test('Hipertrofia: superávit de 10% sobre o GET',()=>{
  const r=calculate({...EXAMPLES[2],surplus:'10'});assert.equal(r.energyOk,true);
  close(r.vet,r.get*1.1);close(r.energySurplus,r.get*0.1);close(r.proteinKcal+r.lipidKcal+r.carbKcal,r.vet);
  assert.match(summary(r),/SUPERÁVIT: 10,0% \(\+\d+ KCAL\/DIA\)/);assert.doesNotMatch(summary(r),/DÉFICIT:/);
});
test('Hipertrofia: superávit zero mantém o cálculo original',()=>{
  for(const e of EXAMPLES){const a=calculate(e),b=calculate({...e,surplus:'0'});close(a.vet,b.vet);assert.equal(summary(a),summary(b));}
});
test('Hipertrofia: déficit e superávit juntos são recusados; faixa 0–20%',()=>{
  assert.equal(calculate({...EXAMPLES[0],surplus:'10'}).ok,false);
  assert.equal(calculate({...EXAMPLES[2],surplus:'25'}).ok,false);
  assert.ok(calculate({...EXAMPLES[1],deficit:'0',surplus:'10'}).warnings.some(w=>w.includes('Superávit')));
});

// --- Proteína até 2,2 g/kg (limite ampliado em 12/12/2026; o teste original recusava 2,1) ---
test('Proteína: aceita até 2,2 g/kg com aviso acima de 1,8; recusa 2,3',()=>{
  const r=calculate({...EXAMPLES[2],surplus:'10',protein:'2,2'});assert.equal(r.energyOk,true);close(r.protein,68*2.2);
  assert.ok(r.warnings.some(w=>w.includes('Proteína acima da faixa habitual')));
  assert.ok(!calculate({...EXAMPLES[2],protein:'1,8'}).warnings.some(w=>w.includes('Proteína acima')));
  assert.equal(calculate({...EXAMPLES[2],protein:'2,3'}).ok,false);
});
