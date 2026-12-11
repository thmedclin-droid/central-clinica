const refs={
who:['OMS — Vermifugação em crianças','https://www.who.int/tools/elena/interventions/deworming'],
aap:['AAP — Medidas para líquidos orais em pediatria','https://publications.aap.org/pediatrics/article-abstract/135/4/e20150072/33600/Metric-Units-and-the-Preferred-Dosing-of-Orally'],
ivb:['Bula profissional Revectina — ivermectina 6 mg','https://dam.abbott.com/pt-br/documents/pdfs/nossas-bulas/r/BU%2015_Revectina_Bula_do_profissional.pdf'],
metmax:['McGraw Hill — Giardiasis, Quick Medical Diagnosis & Treatment Pediatrics','https://accesspediatrics.mhmedical.com/content.aspx?bookid=2196&sectionid=166957436'],
sbp:['SBP — Parasitoses intestinais, 2020 (tabela 2)','https://www.sbp.com.br/fileadmin/user_upload/22733c-DC-Parasitoses-Intestinais.pdf'],
diar:['SBP — Diarreia aguda infecciosa, 2023','https://www.sbp.com.br/fileadmin/user_upload/24048g-GPA-Diarreia_Aguda_Infecciosa.pdf'],
rem:['SMS São Paulo — REMUME dispensação, outubro/2026','https://prefeitura.sp.gov.br/documents/d/saude/remume_site_out__2026-pdf'],
sth:['CDC — helmintíases transmitidas pelo solo','https://www.cdc.gov/sth/hcp/clinical-care/'],
pin:['CDC — enterobíase','https://www.cdc.gov/pinworm/hcp/clinical-overview/'],
str:['CDC — estrongiloidíase','https://www.cdc.gov/strongyloides/hcp/clinical-care/'],
clm:['CDC — larva migrans cutânea','https://www.cdc.gov/zoonotic-hookworm/hcp/clinical-care/'],
tox:['CDC — toxocaríase','https://www.cdc.gov/toxocariasis/hcp/clinical-care/'],
gia:['CDC — giardíase','https://www.cdc.gov/giardia/hcp/clinical-care/'],
ms:['Ministério da Saúde — guia de bolso, giardíase','https://bvsms.saude.gov.br/bvs/publicacoes/Guia_volume1.pdf'],
tae:['CDC — teníase','https://www.cdc.gov/taeniasis/hcp/clinical-care/'],
hym:['CDC — himenolepíase','https://www.cdc.gov/hymenolepis/hcp/clinical-care/'],
sch:['Ministério da Saúde — esquistossomose','https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/e/esquistossomose/protocolos-de-tratamento/protocolos-de-tratamento'],
ame:['CDC — amebíase, Yellow Book','https://www.cdc.gov/yellow-book/hcp/preparing-international-travelers/travelers-diarrhea.html'],
sca:['CDC — escabiose','https://www.cdc.gov/scabies/hcp/clinical-care/'],
lice:['CDC — pediculose','https://www.cdc.gov/lice/hcp/clinical-care/']};
const meds={
alb:{name:'Albendazol',conc:40,form:'40 mg/mL suspensão oral (ou 400 mg mastigável)',status:'ubs',min:24},
meb:{name:'Mebendazol',conc:20,form:'20 mg/mL suspensão oral',status:'ubs',min:24},
iv:{name:'Ivermectina',tab:6,form:'6 mg comprimido',status:'ubs',min:60,minW:15},
met:{name:'Benzoilmetronidazol',conc:25,form:'40 mg/mL de benzoilmetronidazol = 25 mg/mL de metronidazol ativo',status:'ubs',min:12},
sec:{name:'Secnidazol',conc:30,form:'30 mg/mL suspensão oral (alternativa de fornecimento ao benzoilmetronidazol)',status:'ubs',min:24},
nit:{name:'Nitazoxanida',conc:20,form:'20 mg/mL suspensão oral',status:'other',min:12},
tin:{name:'Tinidazol',tab:500,form:'500 mg comprimido',status:'other',min:36},
pyr:{name:'Pamoato de pirantel',form:'Concentração em pirantel base: verificar rótulo',status:'other',min:24},
pra:{name:'Praziquantel',tab:600,form:'600 mg comprimido',status:'ref',min:48},
per5:{name:'Permetrina 5%',form:'50 mg/mL creme ou loção',status:'ubs',min:2},
per1:{name:'Permetrina 1%',form:'10 mg/mL loção capilar',status:'ubs',min:2}
};
const R=(id,mg,per,days,source,extra={})=>({id,mg,per,days,source,...extra});
const alb=(days=1,per=1,source='sth',extra={})=>R('alb',400,per,days,source,extra);
const meb=(days=3,per=2,extra={})=>R('meb',100,per,days,'sth',extra);
const iv=(days=1,extra={})=>R('iv',0.2,1,days,'str',{kg:true,...extra});
const nit=()=>R('nit',7.5,2,3,'sbp',{kg:true,max:500, note:'Administrar com alimento. Alternativa; confirmar bula e indicação.'});
const data={
routine:['Rotina / vermifugação preventiva','Criança assintomática · prevenção coletiva de geo-helmintíases',[]],
ascar:['Ascaridíase · Ascaris lumbricoides','Se vômitos biliosos, distensão importante ou suspeita de obstrução, encaminhar antes de tratar. EPF e avaliação clínica.',[alb(),meb(),nit()]],
anc:['Ancilostomíase · Ancylostoma/Necator','Investigar anemia e deficiência de ferro; EPF. Orientar calçados e saneamento.',[alb(),meb(),R('pyr',11,1,3,'sth',{kg:true,max:1000,note:'Dose expressa em pirantel base.'}),nit()]],
tri:['Tricuríase · Trichuris trichiura','Pesquisar anemia, diarreia persistente e prolapso retal; EPF.',[alb(3),meb(),iv(3,{source:'sth',note:'Alternativa; uso específico conforme avaliação.'})]],
ent:['Enterobíase · Oxiúrus','Teste da fita gomada; avaliar tratamento simultâneo dos contactantes, higiene das mãos, unhas, roupas e lençóis.',[alb(1,1,'pin',{repeat:14}),R('meb',100,1,1,'pin',{repeat:14}),R('pyr',11,1,1,'pin',{kg:true,max:1000,repeat:14,note:'Dose em pirantel base.'})]],
strong:['Estrongiloidíase não complicada / larva currens','Pesquisar larvas (Baermann/Rugai ou método apropriado). Risco de hiperinfecção com corticoides; controle individualizado, especialmente se sintomas persistirem.',[iv(2,{note:'Primeira escolha; CDC admite 1–2 dias, opção calculada: 2 dias.'}),alb(7,2,'str',{note:'Alternativa, menos eficaz.'})]],
giar:['Giardíase · Giardia duodenalis','EPF seriado ou antígeno fecal; avaliar hidratação, persistência e reinfecção.',[R('met',5,3,5,'diar',{kg:true,max:250,note:'15 mg/kg/dia em três doses; máximo de 250 mg/dose conforme Quick Medical Diagnosis & Treatment Pediatrics (ver referências). Usar concentração equivalente do ativo, não 40 mg/mL.'}),R('sec',30,1,1,'ms',{kg:true,max:2000,note:'Dose única conforme Ministério da Saúde (a tabela SBP 2020 descreve 2 dias); confirmar bula local.'}),nit(),R('tin',50,1,1,'sbp',{kg:true,max:2000,note:'Confirmar apresentação e possibilidade de divisão.'}),alb(5,1,'sbp',{note:'Alternativa para giardíase; não é esquema preferencial.'})]],
ameb:['Amebíase invasiva · E. histolytica','Confirmar espécie patogênica: E. dispar não exige tratamento. Disenteria grave ou suspeita de abscesso hepático requer avaliação urgente. Necessário agente luminal após terapia sistêmica.',[R('met',50/3,3,10,'diar',{kg:true,max:750,note:'50 mg/kg/dia em 3 doses. Seguido obrigatoriamente de agente luminal; confirmar acesso e esquema completo. Não usar como monoterapia.',review:true})]],
tae:['Teníase intestinal · Taenia spp.','Excluir sinais neurológicos ou suspeita de cisticercose antes de tratar; controle de fezes em 1 e 3 meses.',[R('pra',10,1,1,'tae',{kg:true,status:'other',note:'CDC 5–10 mg/kg, opção 10 mg/kg. REMUME restringe praziquantel à esquistossomose; confirmar acesso.',review:true}),alb(3,1,'tae',{review:true,note:'Alternativa; avaliar risco de cisticercose antes da administração.'})]],
hym:['Himenolepíase · Hymenolepis nana','EPF e reavaliação de cura; higiene e prevenção de transmissão.',[R('pra',25,1,1,'hym',{kg:true,status:'other',review:true,note:'REMUME restringe dispensação à esquistossomose.'}),nit()]],
sch:['Esquistossomose · S. mansoni','Encaminhar ao fluxo municipal de referência; avaliar formas graves e contraindicações. Tratamento supervisionado.',[R('pra',60,1,1,'sch',{kg:true,min:24,review:true,note:'60 mg/kg na criança conforme MS; repouso por 3 h. Confirmar faixa etária, arredondamento e protocolo de referência.'})]],
clm:['Larva migrans cutânea · Bicho geográfico','Lesão serpiginosa pruriginosa após contato com solo/areia. Avaliar infecção bacteriana secundária. Crianças pequenas podem precisar de tratamento tópico individualizado.',[alb(3,1,'clm'),iv(1,{source:'clm'})]],
tox:['Larva migrans visceral · Toxocaríase','Eosinofilia, sintomas sistêmicos, exposição a cães/gatos; investigar sorologia e órgãos acometidos. Tratamento e duração individualizados; encaminhar se grave.',[alb(5,2,'tox',{review:true,note:'Esquema CDC; duração ideal incerta. Confirmar forma visceral, gravidade e necessidade de anti-inflamatório.'}),R('meb',100,2,5,'tox',{review:true,note:'Alternativa CDC; avaliação individual.'})]],
ocular:['Larva migrans ocular','Encaminhar à oftalmologia com prioridade. Não iniciar antiparasitário automaticamente pelo risco inflamatório ocular.',[]],
neuro:['Neurocisticercose / suspeita neurológica','Avaliação especializada e neuroimagem; tratamento depende de localização, número e viabilidade das lesões. Sem receita automática.',[]],
scab:['Escabiose clássica','Tratar contatos próximos simultaneamente, lavar roupas e roupas de cama. Lactentes: incluir couro cabeludo e pescoço evitando olhos e boca. Escabiose crostosa exige avaliação especializada.',[R('per5',null,1,1,'sca',{repeat:7,topical:'Aplicar camada fina na pele conforme extensão e idade, deixar 8–14 horas e lavar. Repetir em 7 dias.'}),iv(1,{source:'sca',repeat:7,note:'Alternativa oral, repetir após 7 dias; avaliar bula e alimentação conforme protocolo.'})]],
ped:['Pediculose do couro cabeludo','Inspecionar contactantes, remover lêndeas com pente fino, evitar compartilhamento de objetos.',[R('per1',null,1,1,'lice',{repeat:9,topical:'Aplicar nos cabelos e couro cabeludo conforme bula, deixar 10 minutos e enxaguar. Reavaliar e repetir no dia 9 se necessário.'})]],
myi:['Miíase','Avaliar local e extensão; remoção mecânica das larvas e cuidado da ferida. Comprometimento ocular, nasal, oral ou extenso: avaliação urgente.',[]],
tun:['Tungíase · Bicho-de-pé','Avaliar lesões, infecção secundária e situação vacinal antitetânica. Manejo local seguro por profissional; não automatizar antiparasitário oral.',[]],
non:['Protozoários não patogênicos / E. dispar','Não indicar antiparasitário apenas pelo achado de Entamoeba coli, Endolimax nana, Iodamoeba bütschlii ou E. dispar. Investigar outras causas dos sintomas.',[]]
};
function calculate(r,w){
 const m=meds[r.id];
 if(r.topical)return {dose:null,vol:null,total:null};
 const target=Math.min(r.kg?w*r.mg:r.mg,r.max??Infinity);
 if(!m.conc)return {dose:target,vol:null,total:null};
 const raw=target/m.conc;
 for(const step of [5,1]){
  const ticks=Math.min(Math.round(raw*10/step+1e-10),Math.floor((r.max??Infinity)*10/(m.conc*step)+1e-10))*step;
  const dose=ticks*m.conc/10;
  if(ticks<=0||Math.abs(dose-target)>target*0.02+1e-9)continue;
  return {dose,vol:ticks/10,total:ticks*r.per*r.days*(r.repeat?2:1)/10,adjusted:Math.abs(target-dose)>1e-9,step:step/10,target};
 }
 return {manual:true,target};
}
function eligible(r,a,w){const m=meds[r.id];return a>=(r.min??m.min)&&w>=(m.minW??0)}
const fmt=n=>Number(n.toFixed(3)).toLocaleString('pt-BR',{maximumFractionDigits:3});
const link=k=>'<a target="_blank" rel="noopener" href="'+refs[k][1]+'">'+refs[k][0]+'</a>';
const $=id=>document.getElementById(id);
const sel=$('disease');sel.innerHTML='<option value="">Selecione…</option>'+Object.entries(data).map(([k,d])=>'<option value="'+k+'">'+d[0]+'</option>').join('');
$('refs').innerHTML='<ul>'+Object.keys(refs).map(k=>'<li>'+link(k)+'</li>').join('')+'</ul>';
const statusText={ubs:'REMUME · UBS',other:'Fora da dispensação UBS / confirmar acesso',ref:'REMUME · unidade de referência'};
const drafts=[];
function routineControls(){
 const active=sel.value==='routine';
 $('routineBox').hidden=!active;
 const age=Number($('years').value)*12+Number($('months').value);
 $('confirmBox').hidden=!active||!['annual','twice'].includes($('area').value)||age<12||age>=180||$('risk').checked||!$('form').checkValidity();
}
function routineResult(a,w){
 const area=$('area').value;
 let h='<section class="panel"><span class="tag">ROTINA · OMS</span><h2>Vermifugação preventiva</h2><p>'+Math.floor(a/12)+' anos e '+a%12+' meses · '+fmt(w)+' kg</p><p>O tempo desde a última dose, por si só, não indica tratamento anual. Avalie sintomas, exposição, saneamento, crescimento e casos na família. Se houver suspeita clínica, investigue a parasitose específica.</p>';
 const family='O vermífugo trata alguns vermes que a criança pode ter, mas ela pode se infectar novamente. Para prevenir, lave as mãos e os alimentos, ofereça água segura e incentive o uso de calçados.';
 drafts.push(family);
 const end='<details><summary>Como orientar a família</summary><p>'+family+'</p><button data-copy="0">Copiar orientação</button></details><p class="muted">'+link('who')+' · '+link('rem')+'</p></section>';
 let reason='';
 if($('risk').checked)reason='Condição especial assinalada. Avalie individualmente antes de qualquer tratamento.';
 else if(a<12)reason='Menor de 12 meses. Fora da estratégia coletiva da OMS.';
 else if(a>=180)reason='A partir de 15 anos, consultar a estratégia correspondente ao grupo e ao território.';
 else if(!area)reason='Prevalência desconhecida. Confirme os dados e o programa com a vigilância local. Sem prescrição automática.';
 else if(area==='low')reason='Abaixo de 20%, a OMS não indica vermifugação coletiva de rotina por esse critério. Avalie individualmente.';
 else {
 h+='<p><strong>Frequência coletiva segundo a OMS • '+(area==='annual'?'anual':'semestral')+'</strong></p><p>Confirme o calendário da ação local. Não programar repetição automática em 14 dias.</p>';
 if(a>=156)h+='<p>Entre 13 e 14 anos, confirme se o programa inclui essa faixa etária.</p>';
 if(a<24)h+='<p>De 12 a 23 meses, confira a autorização do protocolo local e a bula da suspensão. A recomendação da OMS é específica para programas coletivos.</p>';
 if(!$('program').checked)reason='Confirme a elegibilidade para a ação coletiva no formulário para ver a dose.';
 }
 if(reason)return h+'<div class="warn">'+reason+'</div>'+end;
 const mg=a<24?200:400,vol=mg/meds.alb.conc;
 drafts.push('USO ORAL\nALBENDAZOL 40 mg/mL — SUSPENSÃO ORAL\nADMINISTRAR '+vol+' mL ('+mg+' mg), VIA ORAL, EM DOSE ÚNICA. MEDIR COM SERINGA ORAL.');
 return h+'<article class="card"><span class="tag ubs">REMUME · UBS</span><h3>Albendazol 40 mg/mL</h3><p class="dose">'+vol+' mL · '+mg+' mg</p><p>Suspensão oral, dose única nesta ação. Dose fixa por idade.</p><button data-copy="1">Copiar prescrição</button></article>'+end;
}
$('form').addEventListener('input',e=>{
 if(e.target.id!=='program'&&e.target.id!=='only')$('program').checked=false;
 if(e.target.id==='disease')$('area').value='';
 routineControls();
});
$('form').addEventListener('reset',()=>{$('routineBox').hidden=true;$('confirmBox').hidden=true;drafts.length=0});
function render(){const f=$('form');if(!f.checkValidity())return;const a=Number($('years').value)*12+Number($('months').value),w=Number($('weight').value),d=data[sel.value];if(!d)return;const out=$('results');out.className='';drafts.length=0;
if(sel.value==='routine'){out.innerHTML=routineResult(a,w);return}
let html='<div class="panel"><span class="tag">RESULTADO CLÍNICO</span><h2>'+d[0]+'</h2><p>'+Math.floor(a/12)+' anos e '+a%12+' meses · '+fmt(w)+' kg</p><p>'+d[1]+'</p><p class="muted">Opções alternativas, não combinar automaticamente. Conferir diagnóstico, alergias, interações, formulação e bula antes de prescrever.</p></div>';
if($('risk').checked){out.innerHTML=html+'<div class="warn">Presença de condição especial: cálculo e receita automática bloqueados. Individualize a conduta e avalie necessidade de encaminhamento.</div>';return}
if(a<12)html+='<div class="warn">Lactente menor de 1 ano: avaliação pediátrica individualizada. Somente opções tópicas com limite etário documentado serão exibidas.</div>';
if(a<24&&a>=12)html+='<div class="warn">Menor de 2 anos: os esquemas usuais de alguns medicamentos não serão calculados. Avaliar bula e risco-benefício; não extrapolar dose de adulto.</div>';
if(w<15)html+='<div class="warn">Peso abaixo de 15 kg: ivermectina bloqueada.</div>';
let count=0;const order={ubs:0,ref:1,other:2};for(const r of [...d[2]].sort((x,y)=>order[x.status??meds[x.id].status]-order[y.status??meds[y.id].status])){const m=meds[r.id],s=r.status??m.status;if($('only').checked&&s!=='ubs')continue;count++;
html+='<article class="card"><span class="tag '+(s==='ubs'?'ubs':'')+'">'+statusText[s]+'</span><h3>'+m.name+'</h3><div class="muted">'+m.form+'</div>';
if(!eligible(r,a,w)){html+='<div class="warn">Não calcular: limite conservador desta ferramenta: idade ≥ '+fmt((r.min??m.min))+' meses'+(m.minW?' e peso ≥ '+m.minW+' kg':'')+'. Avaliar individualmente.</div><div class="muted">'+link(r.source)+'</div></article>';continue;}
const c=calculate(r,w);
if(c.manual){html+='<div class="warn">Alvo de '+fmt(c.target)+' mg por dose. A graduação disponível exige revisão individual. Cópia bloqueada.</div>'+link(r.source)+'</article>';continue}
if(c.adjusted)html+='<div class="warn">Sugestão para conferência · alvo de '+fmt(c.target)+' mg por dose. Variação de '+fmt(Number(((c.dose/c.target-1)*100).toFixed(2)))+'%. Confirme a dose e a graduação da seringa.</div>';
if(c.step===0.1)html+='<p>Use seringa oral com graduação de 0,1 mL.</p>';
const freq=r.per===1?'1 vez ao dia':r.per===2?'a cada 12 horas':'a cada 8 horas';const schedule=r.days===1&&r.per===1?'dose única':freq+' por '+r.days+' dias';let admin=r.topical?r.topical:fmt(c.dose)+' mg'+(c.vol!==null?' = '+fmt(c.vol)+' mL':'')+' por administração, via oral, '+schedule+'.';
if(r.repeat&&!r.topical)admin+=' Repetir o esquema em '+r.repeat+' dias.';
html+='<p class="dose">'+(r.topical?'Uso tópico':fmt(c.dose)+' mg'+(c.vol!==null?' · '+fmt(c.vol)+' mL':''))+'</p><p>'+admin+'</p>';
if(!r.topical)html+='<p class="muted">Regra: '+(r.kg?fmt(r.mg)+' mg/kg/dose (peso × fator)':'dose fixa')+(r.max?' · máximo '+r.max+' mg/dose':'')+(c.total!==null?' · volume total do esquema: '+fmt(c.total)+' mL':'')+'.</p>';
if(r.id==='iv'&&w<80){let band=w<25?0.5:w<36?1:w<51?1.5:w<66?2:2.5;html+='<p>Referência por faixa de peso em bula de ivermectina 6 mg: <strong>'+fmt(band)+' comprimido(s) ('+fmt(band*6)+' mg)</strong>. Conferir a bula do produto dispensado e se a faixa se aplica à indicação. '+link('ivb')+'</p>';}
if(m.tab){html+='<div class="warn">Equivalência teórica: '+fmt(c.dose/m.tab)+' comprimido(s). Não arredondar automaticamente: confirmar divisibilidade e dose realizável na apresentação disponível.</div>'}
if(r.note)html+='<p>'+r.note+'</p>';html+='<p class="muted">Fonte do esquema: '+link(r.source)+'</p>';
if(!r.review&&!m.tab&&!r.topical&&c.vol!==null){let draft='USO ORAL\n'+m.name.toUpperCase()+' — '+m.form+'\nADMINISTRAR '+fmt(c.vol)+' mL ('+fmt(c.dose)+' MG DE ATIVO), VIA ORAL, '+schedule.toUpperCase()+'.'+(r.repeat?' REPETIR EM '+r.repeat+' DIAS.':'')+'\nVOLUME TOTAL DO ESQUEMA: '+fmt(c.total)+' mL. MEDIR COM SERINGA ORAL COM GRADUAÇÃO DE '+fmt(c.step)+' mL.';drafts.push(draft);html+=(c.adjusted?'<label class="check"><input type="checkbox" data-approved> Confirmei o ajuste de dose e a graduação.</label>':'')+'<button '+(c.adjusted?'disabled ':'')+'data-copy="'+(drafts.length-1)+'">Copiar prescrição</button>'}else if(r.topical){drafts.push('USO TÓPICO\n'+m.name.toUpperCase()+' — '+m.form+'\n'+admin.toUpperCase());html+='<button data-copy="'+(drafts.length-1)+'">Copiar orientação</button>'}else{html+='<p class="muted">Prescrição final exige revisão manual '+(m.tab?'da apresentação e dose realizável.':'do esquema completo.')+'</p>'}html+='</article>'}
if(!count)html+='<div class="panel">Nenhuma opção automatizada para os critérios selecionados. Avalie as orientações acima ou retire o filtro UBS.</div>';out.innerHTML=html;}
$('form').addEventListener('submit',e=>{e.preventDefault();render()});$('form').addEventListener('input',()=>{if($('form').checkValidity())render();else{$('results').className='panel empty';$('results').textContent='Informe idade, peso e parasitose.';}});$('form').addEventListener('reset',()=>setTimeout(()=>{$('results').className='panel empty';$('results').textContent='Informe idade, peso e parasitose para comparar os esquemas.'},0));$('results').addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;try{await navigator.clipboard.writeText(drafts[Number(b.dataset.copy)]);b.textContent='Copiado!'}catch{const t=document.createElement('textarea');t.value=drafts[Number(b.dataset.copy)];b.after(t);t.select();}});

$('results').addEventListener('change',e=>{if(e.target.matches('[data-approved]'))e.target.closest('article').querySelector('button[data-copy]').disabled=!e.target.checked});