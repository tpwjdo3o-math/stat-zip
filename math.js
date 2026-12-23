// Decimal input is represented with integer millionths for exact class boundaries.
export const SCALE=1e6, LIMIT=10000;
export function parseNumbers(text){
 const tokens=text.trim().split(/[\s,;]+/).filter(Boolean);if(tokens.length>LIMIT)throw Error('자료는 집단별 10,000개까지 입력할 수 있습니다.');
 return tokens.map((s,i)=>{if(!/^[+-]?(?:\d+(?:\.\d{0,6})?|\.\d{1,6})$/.test(s))throw Error(`${i+1}번째 값 “${s.slice(0,24)}”: 숫자를 확인하세요. 소수 여섯째 자리까지 입력할 수 있습니다.`);const n=Number(s);if(!Number.isFinite(n)||Math.abs(n)>1e9)throw Error('숫자는 -10억~10억 범위로 입력하세요.');return n;});
}
export function summary(a){if(!a.length)return {n:0,mean:null,median:null,modes:[],min:null,max:null};const s=[...a].sort((a,b)=>a-b),m=new Map();for(const x of a)m.set(x,(m.get(x)||0)+1);const top=Math.max(...m.values());return {n:a.length,mean:a.reduce((t,x)=>t+BigInt(Math.round(x*SCALE)),0n).toString()/SCALE/a.length,median:(s[Math.floor((s.length-1)/2)]+s[Math.floor(s.length/2)])/2,modes:top===1&&m.size>1?[]:[...m].filter(([,n])=>n===top).map(([x])=>x).sort((a,b)=>a-b),min:s[0],max:s.at(-1)};}
export function autoClasses(a){if(!a.length)return {start:0,width:10};const lo=Math.min(...a),hi=Math.max(...a);let raw=(hi-lo)/Math.max(1,Math.ceil(Math.log2(a.length)+1));if(!raw)raw=Math.max(Math.abs(lo)/10,1);const p=10**Math.floor(Math.log10(raw)),w=Math.max(1e-6,[1,2,5,10].find(x=>x*p>=raw)*p);return {start:Math.round(Math.floor(lo/w)*w*SCALE)/SCALE,width:Math.round(w*SCALE)/SCALE};}
export function classes(groups,start,width){
 if(!Number.isFinite(start)||Math.abs(start)>1e9||!Number.isFinite(width)||width<1e-6||width>2e9)throw Error('계급 시작값과 크기를 확인하세요. 크기는 0.000001~20억입니다.');
 if(start!==Number(start.toFixed(6))||width!==Number(width.toFixed(6)))throw Error('계급 시작값과 크기는 소수 여섯째 자리까지 입력하세요.');
 const si=Math.round(start*SCALE),wi=Math.round(width*SCALE),all=groups.flat();if(!all.length)return [];
 if(all.some(x=>Math.round(x*SCALE)<si))throw Error('시작값이 최솟값보다 큽니다. 모든 자료를 포함하도록 시작값을 낮추세요.');
 const count=Math.floor((Math.max(...all.map(x=>Math.round(x*SCALE)))-si)/wi)+1;if(count>60)throw Error('계급은 최대 60개입니다. 계급의 크기를 키우거나 시작값을 조정하세요.');
 const bins=Array.from({length:count},(_,i)=>({lo:(si+i*wi)/SCALE,hi:(si+(i+1)*wi)/SCALE,mid:(si+(i+.5)*wi)/SCALE,f:groups.map(()=>0),r:groups.map(()=>0)}));
 groups.forEach((a,g)=>{for(const x of a)bins[Math.floor((Math.round(x*SCALE)-si)/wi)].f[g]++;bins.forEach(b=>b.r[g]=a.length?b.f[g]/a.length:0);if(bins.reduce((t,b)=>t+b.f[g],0)!==a.length)throw Error('도수 합 검증 실패');});return bins;
}
export function categories(text){const map=new Map();for(const [i,line] of text.split(/\r?\n/).entries()){if(!line.trim())continue;const parts=line.split(/\t|,/).map(s=>s.trim());if(parts.length!==2||!parts[0]||!/^\d+$/.test(parts[1])||Number(parts[1])>1e7)throw Error(`${i+1}행: 범주, 도수 형식으로 입력하세요. 도수는 0~1천만의 정수입니다.`);if(parts[0].length>30)throw Error('범주 이름은 30자 이내로 입력하세요.');map.set(parts[0],(map.get(parts[0])||0)+Number(parts[1]));}if(map.size>30)throw Error('범주는 최대 30개입니다.');return [...map].map(([label,n])=>({label,n}));}
export function stems(groups){const all=groups.flat();let decimals=0;for(const n of all){let d=0;while(d<6&&Math.abs(n*10**d-Math.round(n*10**d))>1e-7)d++;decimals=Math.max(decimals,d);}const unit=10**-decimals,map=new Map();groups.forEach((a,g)=>a.forEach(n=>{const v=Math.round(Math.abs(n)*10**decimals),stem=Math.floor(v/10),leaf=v%10,key=(n<0?'-':'+')+stem;if(!map.has(key))map.set(key,{stem,negative:n<0,leaves:groups.map(()=>[])});map.get(key).leaves[g].push(leaf);}));const rows=[...map.values()].sort((a,b)=>a.negative!==b.negative?(a.negative?-1:1):a.negative?b.stem-a.stem:a.stem-b.stem);rows.forEach(r=>r.leaves.forEach(a=>a.sort((a,b)=>a-b)));return {unit,rows};}
export const fmt=n=>n==null?'—':Number(n.toFixed(6)).toLocaleString('ko-KR',{maximumFractionDigits:6});
