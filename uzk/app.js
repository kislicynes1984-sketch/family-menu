(function(){
'use strict';
const c=window.UZKCalc;const $=id=>document.getElementById(id);
const defaults={tab:'direct',pair:'12',dpath:'auto',apath:'manual',mode:'fixed',directT:'',directS1:'',directS2:'',angleT:'',angleDeg:'',angleL1:'',angleL2:'',signal1:'',signal2:'',sopAlpha:'',correctionL:''};
let state={...defaults};try{const old=JSON.parse(localStorage.getItem('uzk_calc_state_v1')||'null');if(old&&typeof old==='object')state={...state,...old};}catch(e){}
const ids={directT:'direct-t',directS1:'direct-s1',directS2:'direct-s2',angleT:'angle-t',angleDeg:'angle-deg',angleL1:'angle-l1',angleL2:'angle-l2',signal1:'signal1',signal2:'signal2',sopAlpha:'sop-alpha',correctionL:'correction-l'};
const format=(n,d=2)=>Number.isFinite(n)?n.toLocaleString('ru-RU',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const save=()=>{try{localStorage.setItem('uzk_calc_state_v1',JSON.stringify(state));}catch(e){}};
function rerender(){
  document.querySelectorAll('[data-tab]').forEach(b=>{let active=b.dataset.tab===state.tab;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active))});
  $('direct-content').hidden=state.tab!=='direct';$('angle-content').hidden=state.tab!=='angle';
  document.querySelectorAll('[data-pair]').forEach(b=>b.classList.toggle('active',b.dataset.pair===state.pair));
  document.querySelectorAll('[data-dpath]').forEach(b=>b.classList.toggle('active',b.dataset.dpath===state.dpath));
  document.querySelectorAll('[data-apath]').forEach(b=>b.classList.toggle('active',b.dataset.apath===state.apath));
  document.querySelectorAll('[name="measurement"]').forEach(el=>el.checked=el.value===state.mode);
  document.querySelectorAll('.mode').forEach(el=>el.classList.toggle('chosen',el.querySelector('input').value===state.mode));
  let equal=state.mode==='equal';
  $('measurement-label1').textContent=(equal?'Усиление G₁, дБ':'Уровень A₁, дБ');
  $('measurement-label2').textContent=(equal?'Усиление G₂, дБ':'Уровень A₂, дБ');
  $('measurement-note').innerHTML=equal?'<b>Если сигналы выровняли по высоте</b><span>Запишите усиление (дБ) для каждого сигнала. У более слабого сигнала необходимое усиление больше. Используем ΔA = G₂ − G₁. Две одинаковые высоты (80% / 80%) вводить нельзя.</span>':'<b>При неизменном усилении</b><span>Используем ΔA = A₁ − A₂. Вводите амплитудные уровни сигналов в дБ на одной шкале.</span>';
  const p1=$('signal1'),p2=$('signal2');p1.placeholder=equal?'Например, 28':'Например, 70';p2.placeholder=equal?'Например, 36':'Например, 62';
  Object.entries(ids).forEach(([name,id])=>{if(document.activeElement!==$(id) && $(id).value!==state[name])$(id).value=state[name];});
  const dp=c.directPaths(state.directT,state.pair);if(state.dpath==='auto'){state.directS1=Number.isFinite(dp[0])?format(dp[0],2):'';state.directS2=Number.isFinite(dp[1])?format(dp[1],2):'';}
  $('direct-s1').disabled=state.dpath==='auto';$('direct-s2').disabled=state.dpath==='auto';$('direct-s1').value=state.directS1;$('direct-s2').value=state.directS2;
  if(state.apath==='auto') {const ap=c.anglePaths(state.angleT,state.angleDeg);state.angleL1=Number.isFinite(ap[0])?format(ap[0],2):'';state.angleL2=Number.isFinite(ap[1])?format(ap[1],2):'';}
  $('angle-l1').disabled=state.apath==='auto';$('angle-l2').disabled=state.apath==='auto';$('angle-l1').value=state.angleL1;$('angle-l2').value=state.angleL2;
  $('angle-pathnote').textContent=state.apath==='auto'?'Условная геометрия: L₁ = t / cos θ; L₂ = 2t / cos θ. Применяйте только если схема прозвучивания это допускает.':'Для реальной геометрии предпочтительно вводить пути, определённые по развертке дефектоскопа.';
  const deg=c.parse(state.angleDeg);$('angle-warning').hidden=!(state.tab==='angle'&&Number.isFinite(deg)&&deg>52);
  let x=state.tab==='direct'?state.directS1:state.angleL1, y=state.tab==='direct'?state.directS2:state.angleL2;
  let calc=c.compute({kind:state.tab,path1:x,path2:y,level1:state.signal1,level2:state.signal2,mode:state.mode});
  if(state.tab==='angle' && (!Number.isFinite(deg)||deg<45||deg>70))calc={ok:false,error:'Введите угол ввода в диапазоне 45–70°.'};
  if(state.tab==='angle' && !(c.parse(state.angleT)>0))calc={ok:false,error:'Введите толщину металла больше нуля.'};
  $('alpha-number').textContent=calc.ok?format(calc.alpha,2):'—';
  $('result-breakdown').hidden=!calc.ok;
  $('result-message').textContent=calc.ok?(calc.negative?'Отрицательный результат: проверьте измеренные уровни, пути и поправку.':'Расчёт по приближённой формуле исходной таблицы. Не учитывает потери отражения отдельно.'):(c.parse(x)>0||state.signal1||state.signal2?calc.error:'Введите результаты измерений — калькулятор рассчитает затухание.');
  if(calc.ok){$('delta-measured').textContent=format(calc.measured)+' дБ';$('delta-geom').textContent=format(calc.geom)+' дБ';$('delta-material').textContent=format(calc.material)+' дБ';$('delta-distance').textContent=format(calc.roundtrip)+' мм';}
  const gc=c.correction(calc.ok?calc.alpha:NaN,state.sopAlpha,state.correctionL);$('correction-result').textContent=Number.isFinite(gc)?(gc>=0?'+':'')+format(gc,2)+' дБ':'— дБ';
  save();
}
Object.entries(ids).forEach(([name,id])=>{$(id).addEventListener('input',e=>{state[name]=e.target.value;rerender();});});
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{state.tab=b.dataset.tab;state.signal1='';state.signal2='';rerender();}));
document.querySelectorAll('[data-pair]').forEach(b=>b.addEventListener('click',()=>{state.pair=b.dataset.pair;rerender();}));
document.querySelectorAll('[data-dpath]').forEach(b=>b.addEventListener('click',()=>{state.dpath=b.dataset.dpath;rerender();}));
document.querySelectorAll('[data-apath]').forEach(b=>b.addEventListener('click',()=>{state.apath=b.dataset.apath;rerender();}));
document.querySelectorAll('[name="measurement"]').forEach(b=>b.addEventListener('change',()=>{if(state.mode!==b.value){state.mode=b.value;state.signal1='';state.signal2='';rerender();}}));
$('example').addEventListener('click',()=>{let eq=state.mode==='equal';if(state.tab==='direct'){state.directT='20';state.dpath='auto';if(state.pair==='34'){state.signal1=eq?'28':'56,50';state.signal2=eq?'32,48':'52,02';}else{state.signal1=eq?'28':'70';state.signal2=eq?'36':'62';}}else{state.angleT='40';state.angleDeg='50';state.apath='auto';state.signal1=eq?'20':'70';state.signal2=eq?'32':'58';}rerender();});
$('reset').addEventListener('click',()=>{const tab=state.tab,mode=state.mode;state={...defaults,tab,mode};rerender();});
rerender();
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
