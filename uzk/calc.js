/* Exact formula structures from the provided workbook (unit dB/m).
   direct: (A1-A2-20 log10(S2/S1))/(S2-S1)*1000
   angle:  (A1-A2-20 log10(L2/L1))/(2*(L2-L1))*1000
   Equal-height method replaces A1-A2 by G2-G1. */
(function (root) {
  'use strict';
  const parse = (value) => {
    if (typeof value === 'number') return value;
    if (value === '' || value == null) return NaN;
    return Number(String(value).trim().replace(/\s/g,'').replace(',','.'));
  };
  function compute({kind, path1, path2, level1, level2, mode='fixed'}) {
    const a = parse(level1), b=parse(level2), x=parse(path1), y=parse(path2);
    if (![a,b,x,y].every(Number.isFinite)) return {ok:false, error:'Введите все четыре числовых значения.'};
    if (x<=0 || y<=0 || y<=x) return {ok:false, error:'Пути должны быть положительными, причём второй путь больше первого.'};
    const measured = mode === 'equal' ? b-a : a-b;
    const geom = 20*Math.log10(y/x);
    const roundtrip = kind === 'angle' ? 2*(y-x) : (y-x);
    const material = measured-geom;
    const alpha = material/roundtrip*1000;
    if (!Number.isFinite(alpha)) return {ok:false, error:'Не удалось вычислить коэффициент.'};
    return {ok:true,alpha,measured,geom,material,roundtrip, path1:x,path2:y,kind,mode,negative:alpha<0};
  }
  function directPaths(t,pair){t=parse(t);if(!(t>0))return [NaN,NaN];return pair==='34'?[6*t,8*t]:[2*t,4*t];}
  function anglePaths(t,deg){t=parse(t);deg=parse(deg);if(!(t>0&&deg>=45&&deg<=70))return[NaN,NaN];const c=Math.cos(deg*Math.PI/180);return[t/c,2*t/c];}
  function correction(alphaObj,alphaSop,L){const a=parse(alphaObj), b=parse(alphaSop), l=parse(L);if(![a,b,l].every(Number.isFinite)||l<=0)return NaN;return 2*(a-b)*l/1000;}
  root.UZKCalc={parse,compute,directPaths,anglePaths,correction};
})(typeof window !== 'undefined' ? window : globalThis);
