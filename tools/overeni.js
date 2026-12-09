// Ověření generátorů příkladů nezávislým výpočtem: node tools/overeni.js
global.window=globalThis;global.document={createElement:()=>({}),head:{appendChild(){}}};
const fs=require('fs'),path=require('path');
for(const f of ['fxp.js','ints.js','logic.js','fp.js','cops.js','qhex.js'])
  if(fs.existsSync(path.join(__dirname,'../assets',f)))eval(fs.readFileSync(path.join(__dirname,'../assets',f),'utf8'));
let bad=0,ok=0;const fail=(n,m)=>{bad++;if(bad<30)console.log('CHYBA',n,m);};
const strip=s=>s.replace(/<sup>(.*?)<\/sup>/g,'^$1').replace(/<[^>]+>/g,'').replace(/−/g,'-');
const N=s=>Number(String(s).replace(/\s/g,'').replace(',','.'));
// nezávislý IEEE 754 binary16/32/64 kodér pro přesné dyadické hodnoty
function enc(x,w,t){const bias=2**(w-1)-1;const s=x<0||Object.is(x,-0)?1:0;x=Math.abs(x);let E,T;
  if(x===0){E=0;T=0n;}else{let e=Math.floor(Math.log2(x));while(2**e>x)e--;while(2**(e+1)<=x)e++;
    if(e<1-bias){E=0;T=BigInt(Math.round(x/2**(1-bias-t)));}else{E=e+bias;T=BigInt(Math.round((x/2**e-1)*2**t));}}
  const word=(BigInt(s)<<BigInt(w+t))|(BigInt(E)<<BigInt(t))|T;return word.toString(16).toUpperCase().padStart((1+w+t)/4,'0');}
function dec(h,w,t){const b=BigInt('0x'+h),bias=2**(w-1)-1;const s=Number(b>>BigInt(w+t)),E=Number((b>>BigInt(t))&((1n<<BigInt(w))-1n)),T=Number(b&((1n<<BigInt(t))-1n));
  const v=E===0?T/2**t*2**(1-bias):(1+T/2**t)*2**(E-bias);return s?-v:v;}
const clean=s=>String(s).replace(/^0x/i,'').replace(/\s/g,'').toUpperCase();
function run(name,gen,check,n=3000){for(let i=0;i<n;i++){let t;try{t=gen();}catch(e){fail(name,e.message);continue;}
  for(const f of t.fields)if(f.ans===undefined||String(f.ans).includes('NaN')||String(f.ans).includes('undefined'))fail(name,'divná odpověď '+f.ans);
  if(/NaN|undefined/.test(t.q+t.sol))fail(name,'NaN/undefined v textu: '+strip(t.q));
  for(const f of t.fields)if(f.check&&!f.check(f.show||String(f.ans).replace(/^0x/,'')))fail(name,'vlastní odpověď neprojde kontrolou '+f.ans);
  if(check){const m=check(t,strip(t.q));if(m!==true)fail(name,strip(t.q)+' → '+m);else ok++;}}}
if(window.FP){
run('FP.toB16',FP.toB16,(t,q)=>{const x=N(q.match(/číslo (\S+) do/)[1]);const h=enc(x,5,10);return clean(t.fields[0].ans)===h||'čekám '+h+' dostal '+t.fields[0].ans;});
run('FP.toB32',FP.toB32,(t,q)=>{const x=N(q.match(/číslo (\S+) do/)[1]);const h=enc(x,8,23);return clean(t.fields[0].ans)===h||'čekám '+h;});
run('FP.fromB16',FP.fromB16,(t,q)=>{let m=q.match(/\(([0-9A-F]{4})\)H/),h;if(m)h=m[1];else{const b=q.split(':').pop().replace(/\s/g,'');h=parseInt(b,2).toString(16).padStart(4,'0').toUpperCase();}
  const v=dec(h,5,10);return Math.abs(N(t.fields[0].ans)-v)<1e-12||'čekám '+v+' dostal '+t.fields[0].ans;});
run('FP.b64hex',FP.b64hex,(t,q)=>{const h=q.match(/\(([0-9A-F ]+)\)H/)[1].replace(/ /g,'');const v=dec(h,11,52);return Math.abs(N(t.fields[0].ans)-v)<1e-12||'čekám '+v;});
run('FP.b32pow',FP.b32pow,(t,q)=>{const b=q.match(/Zápis ([01 ]+) je/)[1].replace(/ /g,'');const v=dec(parseInt(b,2).toString(16).padStart(8,'0'),8,23);return 2**Number(t.fields[0].ans)===Math.abs(v)||'čekám log2 '+v;});
run('FP.sciToB16',FP.sciToB16,(t,q)=>{const m=q.match(/= \(-1\)\^(\d) × 2\^(-?\d+) × 1,([01 ]+)\./);const s=+m[1],e=+m[2],fb=m[3].replace(/ /g,'');
  let v=1;for(let i=0;i<fb.length;i++)if(fb[i]==='1')v+=2**-(i+1);v*=2**e;if(s)v=-v;const h=enc(v,5,10);return clean(t.fields[0].ans)===h||'čekám '+h;});
run('FP.sci',FP.sci,(t,q)=>{const x=N(q.match(/číslo (\S+) převeď/)[1]);const [s,e,m]=t.fields.map(f=>f.ans);
  const mv=m.split(',');let v=parseInt(mv[0],2);if(mv[1])for(let i=0;i<mv[1].length;i++)if(mv[1][i]==='1')v+=2**-(i+1);
  return ((s==='1'?-1:1)*v*2**+e===x&&v>=1&&v<2)||'nesedí '+[s,e,m];});
}
if(window.IN){
run('IN.fromDec',IN.fromDec,(t,q)=>{const x=+q.match(/(\d+)10/)[1];return t.fields[0].ans===x.toString(2)&&t.fields[2].ans===x.toString(16).toUpperCase()||'x';});
run('IN.add',IN.add,(t,q)=>{const m=q.match(/\(tj\. (-?\d+) ([+-]) \(?(-?\d+)\)?\)/);const a=+m[1],b=+m[3],sub=m[2]==='-';const ex=sub?a-b:a+b;const u=((ex%256)+256)%256;
  const g=Object.fromEntries(t.fields.map(f=>[f.label,f.ans]));if(g['výsledek (8 b):']!==u.toString(2).padStart(8,'0'))return 'výsledek';
  if(g['N:']!==(u>=128?1:0)||g['Z:']!==(u===0?1:0)||g['V:']!==(ex<-128||ex>127?1:0))return 'příznak';
  if(!sub&&g['C:']!==(((a+256)%256+(b+256)%256)>255?1:0))return 'C';return true;});
run('IN.decode',IN.decode,(t,q)=>{const u=parseInt(q.match(/vzor ([01]{8})/)[1],2);const a=t.fields.map(f=>f.ans);return (a[0]===u&&a[1]===-(u&127)&&a[2]===-(255-u)&&a[3]===u-256)||'x';});
}
if(window.QH)run('QH.task',QH.drill,(t,q)=>{const m=q.match(/Q(\d+)\.(\d+).*?čísla (\S+) a (\S+)\./);const n=+m[2],a=N(m[3]),b=N(m[4]);const p=2**n;
  const R=x=>Math.sign(x)*Math.round(Math.abs(x)*p);const h=v=>(((v%65536)+65536)%65536).toString(16).toUpperCase().padStart(4,'0');
  const A=R(a),B=R(b);const exp=[h(A),h(B),h(A+B),h(A-B),((A+B)/p).toFixed(2),((A-B)/p).toFixed(2)];
  const g=t.fields.map(f=>f.show||String(f.ans));for(let i=0;i<6;i++)if(i<4?g[i]!==exp[i]:Math.abs(N(g[i])-N(exp[i]))>1e-9)return i+': čekám '+exp[i]+' dostal '+g[i];return true;});
if(window.CO){
  run('CO.expr',CO.expr,(t)=>{const r=t._verify();return r===true||r;});
  run('CO.units',CO.units,(t)=>{const r=t._verify();return r===true||r;});
}
// Adikovy vzorové příklady z projektu
if(window.QH){const S=[[3,7,1.26,-0.54,'00A1 FFBB 005C 00E6 0.72 1.80'],[8,6,21.08,-57.79,'0545 F18D F6D2 13B8 -36.72 78.88'],[3,11,0.74,-0.4,'05EC FCCD 02B9 091F 0.34 1.14'],[7,8,-25.65,8.6,'E65A 089A EEF4 DDC0 -17.05 -34.25'],[10,5,-97.69,-130.39,'F3CA EFB4 E37E 0416 -228.06 32.69']];
  for(const [m,n,a,b,exp] of S){const g=QH.solve(m,n,a,b).join(' ');if(g!==exp)fail('vzor Q'+m+'.'+n,g+' vs '+exp);else ok++;}}
console.log(`ověřeno ${ok} příkladů, chyb ${bad}`);process.exit(bad?1:0);
