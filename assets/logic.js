(function(){
  const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const V='abcd';

  /* ---------- parser: a'b + !c(d+a) ---------- */
  function parse(src,n){
    const s=String(src).replace(/\s+/g,'').replace(/[∨|]/g,'+').replace(/[·∧&*.]/g,'*').replace(/[¬~!\/]/g,'!').replace(/[’`´]/g,"'").toLowerCase();
    if(!s)return null;
    let i=0;
    function or(){let t=[and()];while(s[i]==='+'){i++;t.push(and());}return t.length===1?t[0]:{op:'or',k:t};}
    function and(){const t=[un()];for(;;){if(s[i]==='*'){i++;t.push(un());continue;}if(i<s.length&&/[a-z01(!]/.test(s[i])){t.push(un());continue;}break;}return t.length===1?t[0]:{op:'and',k:t};}
    function un(){if(s[i]==='!'){i++;return post({op:'not',k:[un()]});}return post(atom());}
    function post(x){while(s[i]==="'"){i++;x={op:'not',k:[x]};}return x;}
    function atom(){
      const c=s[i];
      if(c==='('){i++;const x=or();if(s[i]!==')')throw 0;i++;return x;}
      if(c==='0'||c==='1'){i++;return {op:'c',v:+c};}
      const k=V.indexOf(c);if(k<0||k>=n)throw 0;i++;return {op:'v',v:k};
    }
    try{const x=or();if(i!==s.length)return null;return x;}catch(e){return null;}
  }
  function ev(x,a){
    switch(x.op){case 'c':return x.v;case 'v':return a[x.v];case 'not':return 1-ev(x.k[0],a);
      case 'and':return x.k.every(y=>ev(y,a))?1:0;case 'or':return x.k.some(y=>ev(y,a))?1:0;}
  }
  function bitsOf(i,n){const a=[];for(let k=0;k<n;k++)a.push((i>>(n-1-k))&1);return a;}
  function table(x,n){const t=[];for(let i=0;i<(1<<n);i++)t.push(ev(x,bitsOf(i,n)));return t;}
  function sopStats(x){
    const lit=y=>y.op==='v'||(y.op==='not'&&y.k[0].op==='v');
    const term=y=>lit(y)?1:(y.op==='and'&&y.k.every(lit)?y.k.length:-1);
    if(x.op==='c')return {t:0,l:0};
    const ts=x.op==='or'?x.k:[x];let l=0;
    for(const y of ts){const c=term(y);if(c<0)return null;l+=c;}
    return {t:ts.length,l};
  }

  /* ---------- minimalizace (úplné prohledání pro n ≤ 4) ---------- */
  function minimize(ones,dc,n){
    const N=1<<n,isOne=new Set(ones),ok=new Set(ones.concat(dc||[]));
    if(!ones.length)return {terms:[],t:0,l:0};
    const cubes=[];
    for(let mask=0;mask<N;mask++)for(let val=0;val<N;val++){
      if(val&~mask&(N-1))continue;
      const cov=[];for(let m=0;m<N;m++)if((m&mask)===val)cov.push(m);
      if(cov.every(m=>ok.has(m)))cubes.push({mask,val,cov,lits:popc(mask)});
    }
    const primes=cubes.filter(c=>!cubes.some(d=>d!==c&&d.cov.length>c.cov.length&&c.cov.every(m=>d.cov.includes(m)))&&c.cov.some(m=>isOne.has(m)));
    let best=null;
    function rec(start,chosen,covered){
      if(best&&chosen.length>best.length)return;
      if(ones.every(m=>covered.has(m))){const l=chosen.reduce((s,c)=>s+c.lits,0);
        if(!best||chosen.length<best.length||(chosen.length===best.length&&l<best.l)){best=chosen.slice();best.l=l;}return;}
      const first=ones.find(m=>!covered.has(m));
      for(const p of primes){if(!p.cov.includes(first))continue;const nc=new Set(covered);p.cov.forEach(m=>nc.add(m));chosen.push(p);rec(0,chosen,nc);chosen.pop();}
    }
    rec(0,[],new Set());
    return {terms:best,t:best.length,l:best.l};
  }
  function popc(x){let c=0;while(x){c+=x&1;x>>=1;}return c;}
  function cubeStr(c,n){if(!c.mask)return '1';let s='';for(let k=0;k<n;k++){const b=1<<(n-1-k);if(c.mask&b)s+=V[k]+((c.val&b)?'':"'");}return s;}
  function sopStr(res,n){if(!res.terms.length)return '0';return res.terms.map(c=>cubeStr(c,n)).join(' + ');}
  function pretty(s){return String(s).replace(/([a-d])'/g,'<span style="text-decoration:overline">$1</span>');}

  /* ---------- Karnaughova mapa ---------- */
  const G2=[0,1,3,2];
  function kmap(vals,n){
    const rv=n===2?1:(n===3?1:2),cv=n-rv;
    const rows=rv===1?[0,1]:G2,cols=cv===1?[0,1]:G2;
    const lab=(k,w)=>k.toString(2).padStart(w,'0');
    const rn=V.slice(0,rv),cn=V.slice(rv,n);
    let h=`<table class="kmap"><tr><th>${rn}\\${cn}</th>${cols.map(c=>`<th>${lab(c,cv)}</th>`).join('')}</tr>`;
    for(const rr of rows){h+=`<tr><th>${lab(rr,rv)}</th>`;for(const cc of cols){const m=(rr<<cv)|cc;h+=`<td><b>${vals[m]}</b><sub>${m}</sub></td>`;}h+='</tr>';}
    return h+'</table>';
  }
  const kcss=document.createElement('style');kcss.textContent=`table.kmap{border-collapse:collapse;width:auto;margin:10px 0;font-family:var(--mono)}
  table.kmap th,table.kmap td{border:1px solid var(--line);padding:6px 12px;text-align:center;min-width:3em}
  table.kmap th{color:var(--muted);font-weight:600}table.kmap td b{font-size:1.15rem}table.kmap td sub{color:var(--muted);font-size:.7rem;margin-left:4px}
  table.tt{border-collapse:collapse;width:auto;margin:10px 0;font-family:var(--mono)}table.tt th,table.tt td{border:1px solid var(--line);padding:3px 10px;text-align:center}`;
  document.head.appendChild(kcss);
  function ttable(cols,n,heads){
    let h=`<table class="tt"><tr><th>#</th>${V.slice(0,n).split('').map(c=>`<th>${c}</th>`).join('')}${heads.map(x=>`<th>${x}</th>`).join('')}</tr>`;
    for(let i=0;i<(1<<n);i++)h+=`<tr><td>${i}</td>${bitsOf(i,n).map(b=>`<td>${b}</td>`).join('')}${cols.map(c=>`<td>${c[i]}</td>`).join('')}</tr>`;
    return h+'</table>';
  }

  /* ---------- kontrolní funkce ---------- */
  const eqTo=(t,n)=>g=>{const x=parse(g,n);return !!x&&table(x,n).every((v,i)=>t[i]==='X'||v===t[i]);};
  const minTo=(t,n,res)=>g=>{const x=parse(g,n);if(!x)return false;if(!table(x,n).every((v,i)=>t[i]==='X'||v===t[i]))return false;const s=sopStats(x);return !!s&&s.t<=res.t&&s.l<=res.l;};
  const setOf=g=>String(g).split(/[\s,;]+/).filter(Boolean).map(Number);
  const setEq=arr=>g=>{const a=setOf(g);if(a.some(isNaN))return false;return a.length===arr.length&&new Set(a).size===a.length&&arr.every(x=>a.includes(x));};

  /* ---------- náhodné funkce ---------- */
  function randFn(n,minOnes,maxOnes){const N=1<<n;let ones;do{ones=[];for(let m=0;m<N;m++)if(Math.random()<.45)ones.push(m);}while(ones.length<minOnes||ones.length>maxOnes);return ones;}
  function exprFn(){const e=pick(["a'b + bc","(a + b)c'","ab' + a'c","(a + c')(b + c)","a'b'c + ab","(ab)' + c","a + b'c","(a + b)' + ac","ac + bc' + a'b'","a(b + c')","(a' + b)(a + c)","ab + (b + c)'"]);return {e,x:parse(e,3)};}

  /* ---------- generátory ---------- */
  const LG={};
  LG.eval=()=>{const {e,x}=exprFn();const i=r(0,7),a=bitsOf(i,3);
    return {q:`f(a,b,c) = <span class="f">${pretty(e)}</span>. Kolik je f pro a = ${a[0]}, b = ${a[1]}, c = ${a[2]}?`,
      fields:[{label:'f =',type:'num',ans:ev(x,a)}],sol:`Dosaď: <span class="f">${e.replace(/[abc]/g,m=>a['abc'.indexOf(m)])}</span> = ${ev(x,a)} (apostrof = negace). Pořadí: negace, pak součin (AND), nakonec součet (OR).`};};
  LG.column=()=>{const {e,x}=exprFn();const t=table(x,3);
    return {q:`f(a,b,c) = <span class="f">${pretty(e)}</span>. Napiš sloupec pravdivostní tabulky pro řádky 0 až 7 (abc = 000, 001, … 111) jako 8 bitů.`,
      fields:[{label:'f (řádky 0–7):',type:'bin',ans:t.join('')}],sol:ttable([t],3,['f'])};};
  LG.minterms=()=>{const n=pick([3,3,4]);const ones=randFn(n,2,(1<<n)-3);const t=[...Array(1<<n)].map((_,i)=>ones.includes(i)?1:0);const zeros=t.map((v,i)=>v?-1:i).filter(i=>i>=0);
    return {q:`Funkce je zadaná pravdivostní tabulkou. Napiš čísla mintermů (kde f = 1) a maxtermů (kde f = 0), oddělené čárkou.`+ttable([t],n,['f']),
      fields:[{label:'f = Σm(…):',type:'text',ans:ones.join(','),check:setEq(ones)},{label:'f = ΠM(…):',type:'text',ans:zeros.join(','),check:setEq(zeros)}],
      sol:`Mintermy = řádky s jedničkou: ${ones.join(', ')}. Maxtermy = řádky s nulou: ${zeros.join(', ')}. Dohromady dají všechny řádky 0 až ${(1<<n)-1}.`};};
  LG.fromExpr=()=>{const {e,x}=exprFn();const t=table(x,3),ones=t.map((v,i)=>v?i:-1).filter(i=>i>=0);
    return {q:`Zapiš funkci f(a,b,c) = <span class="f">${pretty(e)}</span> jako součet mintermů (čísla řádků, kde f = 1).`,
      fields:[{label:'f = Σm(…):',type:'text',ans:ones.join(','),check:setEq(ones)}],sol:ttable([t],3,['f'])+`f = Σm(${ones.join(', ')}).`};};
  LG.sopFromTable=()=>{const ones=randFn(3,2,3);const t=[...Array(8)].map((_,i)=>ones.includes(i)?1:0);
    const s=ones.map(m=>bitsOf(m,3).map((b,k)=>V[k]+(b?'':"'")).join('')).join(' + ');
    return {q:`Napiš úplnou normální disjunktivní formu (ÚNDF, součet mintermů) funkce f(a,b,c) = Σm(${ones.join(', ')}). Negaci piš apostrofem: a' = negace a.`,
      fields:[{label:'f =',type:'text',ans:s,check:g=>{const x=parse(g,3);if(!x)return false;const st=sopStats(x);return table(x,3).every((v,i)=>v===t[i])&&!!st&&st.t===ones.length&&st.l===3*ones.length;}}],
      sol:`Každý minterm obsahuje všechny 3 proměnné: 1 → proměnná, 0 → její negace. ${ones.map(m=>`${m} = ${bitsOf(m,3).join('')} → ${pretty(bitsOf(m,3).map((b,k)=>V[k]+(b?'':"'")).join(''))}`).join(', ')}.`};};
  LG.demorgan=()=>{const {e,x}=exprFn();const t=table(x,3).map(v=>1-v);
    return {q:`Napiš negaci funkce f = <span class="f">${pretty(e)}</span> tak, aby negace byla jen nad jednotlivými proměnnými (De Morgan). Negaci piš apostrofem.`,
      fields:[{label:"f' =",type:'text',ans:sopStr(minimize(t.map((v,i)=>v?i:-1).filter(i=>i>=0),[],3),3),check:g=>{const y=parse(g,3);if(!y||!eqTo(t,3)(g))return false;const deep=z=>z.op==='not'?z.k[0].op==='v':(z.k||[]).every(deep);return deep(y);}}],
      sol:`De Morgan: (x + y)' = x'·y', (x·y)' = x' + y'. Například jedna z možných odpovědí (už zjednodušená): <span class="f">${pretty(sopStr(minimize(t.map((v,i)=>v?i:-1).filter(i=>i>=0),[],3),3))}</span>.`};};
  function kmTask(n,withDc){
    const N=1<<n;let ones,dc=[];
    do{ones=randFn(n,2,N-3);if(withDc){dc=[];for(let m=0;m<N;m++)if(!ones.includes(m)&&Math.random()<.15)dc.push(m);}}while(minimize(ones,dc,n).t<2);
    const res=minimize(ones,dc,n),t=[...Array(N)].map((_,m)=>ones.includes(m)?1:(dc.includes(m)?'X':0));
    return {ones,dc,res,t};
  }
  LG.km=(n,withDc)=>()=>{n=n||pick([3,4]);const k=kmTask(n,withDc===undefined?Math.random()<.4:withDc);
    return {q:`Minimalizuj Karnaughovou mapou funkci f = Σm(${k.ones.join(', ')})${k.dc.length?` + d(${k.dc.join(', ')})`:''}. Napiš minimální součtový tvar (MNDF). Negaci piš apostrofem, např. a'b + cd'.`+kmap(k.t,n),
      fields:[{label:'f =',type:'text',ans:sopStr(k.res,n),show:pretty(sopStr(k.res,n))+` (zápis: ${sopStr(k.res,n)})`,check:minTo(k.t,n,k.res)}],
      sol:`Minimum je ${k.res.t} ${k.res.t===1?'term':(k.res.t<5?'termy':'termů')} s ${k.res.l} literály: <span class="f">${pretty(sopStr(k.res,n))}</span>. Smyčky: ${k.res.terms.map(c=>`${pretty(cubeStr(c,n))} pokrývá ${c.cov.join(', ')}`).join('; ')}.${k.dc.length?' X (neurčené stavy) se smí do smyčky zahrnout, když ji zvětší, ale nemusí se pokrýt.':''} Uznává se i jiný stejně krátký zápis.`};};
  LG.simplify=()=>{const {e,x}=exprFn();const t=table(x,3),ones=t.map((v,i)=>v?i:-1).filter(i=>i>=0),res=minimize(ones,[],3);
    return {q:`Zjednoduš na co nejkratší součtový tvar: f = <span class="f">${pretty(e)}</span>.`,
      fields:[{label:'f =',type:'text',ans:sopStr(res,3),show:pretty(sopStr(res,3))+` (zápis: ${sopStr(res,3)})`,check:minTo(t,3,res)}],
      sol:`f = Σm(${ones.join(', ')}), minimální tvar <span class="f">${pretty(sopStr(res,3))}</span> (${res.l} literálů).`+kmap(t,3)};};

  /* hradla */
  const GATES={AND:(a,b)=>a&b,OR:(a,b)=>a|b,NAND:(a,b)=>1-(a&b),NOR:(a,b)=>1-(a|b),XOR:(a,b)=>a^b,XNOR:(a,b)=>1-(a^b)};
  function circ(){const g1=pick(Object.keys(GATES)),g2=pick(Object.keys(GATES)),neg=Math.random()<.3;
    const f=(a,b,c)=>{let y=GATES[g2](GATES[g1](a,b),c);return neg?1-y:y;};
    return {d:`${neg?'NOT( ':''}${g2}( ${g1}(a, b), c )${neg?' )':''}`,f};}
  LG.gates=()=>{const c=circ();const i=r(0,7),a=bitsOf(i,3),t=[...Array(8)].map((_,k)=>{const b=bitsOf(k,3);return c.f(b[0],b[1],b[2]);});
    return {q:`Obvod: výstup Y = <span class="f">${c.d}</span>. a) Jaké je Y pro a = ${a[0]}, b = ${a[1]}, c = ${a[2]}? b) Napiš sloupec Y pro řádky 0–7 (abc = 000 … 111).`,
      fields:[{label:'a) Y =',type:'num',ans:t[i]},{label:'b) Y (řádky 0–7):',type:'bin',ans:t.join('')}],sol:ttable([t],3,['Y'])};};
  LG.gate1=()=>{const g=pick(Object.keys(GATES)),a=r(0,1),b=r(0,1);
    return {q:`Kolik je <b>${g}</b>(${a}, ${b})?`,fields:[{label:'výstup:',type:'num',ans:GATES[g](a,b)}],
      sol:`${g}: ${ttable([[0,1,2,3].map(k=>GATES[g](k>>1,k&1))],2,[g])}`};};
  LG.adder=()=>{const a=r(0,1),b=r(0,1),c=r(0,1),s=a^b^c,co=(a&b)|(c&(a^b));
    return {q:`Úplná sčítačka: a = ${a}, b = ${b}, c<sub>in</sub> = ${c}. Kolik je součet S a přenos C<sub>out</sub>?`,
      fields:[{label:'S =',type:'num',ans:s},{label:'C<sub>out</sub> =',type:'num',ans:co}],
      sol:`S = a ⊕ b ⊕ c<sub>in</sub> = ${s}, C<sub>out</sub> = ab + c<sub>in</sub>(a ⊕ b) = ${co}. Jinými slovy ${a} + ${b} + ${c} = ${a+b+c} = ${co}${s}<sub>2</sub>.`};};
  LG.mux=()=>{const d=[r(0,1),r(0,1),r(0,1),r(0,1)],s1=r(0,1),s0=r(0,1);
    return {q:`Multiplexor 4:1 má vstupy D0 = ${d[0]}, D1 = ${d[1]}, D2 = ${d[2]}, D3 = ${d[3]} a adresu S1 S0 = ${s1}${s0}. Jaký je výstup Y?`,
      fields:[{label:'Y =',type:'num',ans:d[s1*2+s0]}],sol:`Adresa ${s1}${s0}<sub>2</sub> = ${s1*2+s0}, na výstup jde D${s1*2+s0} = ${d[s1*2+s0]}.`};};
  LG.decoder=()=>{const n=pick([2,3]),k=r(0,(1<<n)-1);const out=[...Array(1<<n)].map((_,i)=>i===k?1:0).reverse().join('');
    return {q:`Dekodér ${n} → ${1<<n} (výstupy aktivní v 1) má na vstupu ${k.toString(2).padStart(n,'0')}. Napiš výstupy Y${(1<<n)-1} … Y0.`,
      fields:[{label:`Y${(1<<n)-1}…Y0:`,type:'bin',ans:out}],sol:`Vstup ${k.toString(2).padStart(n,'0')}<sub>2</sub> = ${k}, aktivní je jen Y${k}: ${out}.`};};

  window.LG=Object.assign(LG,{parse,table,minimize,sopStr,pretty,kmap,ttable,bitsOf});
})();
