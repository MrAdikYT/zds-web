/* Qm.n (signed) v hexa: převod, součet, rozdíl (projekt 2) */
(function(){
  const fmts=[[3,7],[8,6],[3,11],[7,8],[10,5],[4,11],[5,10],[6,9],[2,13],[9,6],[11,4],[12,3],[4,8],[6,7]];
  const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const hex=N=>(((N%65536)+65536)%65536).toString(16).toUpperCase().padStart(4,'0');
  const r2=x=>Math.sign(x)*Math.round(Math.abs(x)*100)/100;
  const toN=(x,n)=>Math.sign(x)*Math.round(Math.abs(x)*Math.pow(2,n));
  const cz=x=>String(x).replace('.',',');
  const half=x=>Math.abs((Math.abs(x)*100)%1-0.5)<1e-9;
  const dt=x=>r2(x).toFixed(2);
  function num2(lim,n){let k,x;do{k=R(1,Math.floor(lim*100));if(Math.random()<.5)k=-k;x=k/100;}while(Math.abs((Math.abs(x)*Math.pow(2,n))%1-0.5)<1e-9);return x;}
  function task(){
    let m,n,a,b,A,Bn,lim;
    do{[m,n]=fmts[R(0,fmts.length-1)];lim=Math.pow(2,m)*0.45;a=num2(lim,n);b=num2(lim,n);A=toN(a,n);Bn=toN(b,n);}
    while(a===b||Math.abs(A+Bn)>=Math.pow(2,m+n)||Math.abs(A-Bn)>=Math.pow(2,m+n)||half((A+Bn)/2**n)||half((A-Bn)/2**n));
    return {m,n,a,b,A,B:Bn,S:A+Bn,D:A-Bn,p:Math.pow(2,n)};
  }
  const neg=N=>N<0?` → 65 536 − ${-N} = ${65536+N}`:'';
  function solve(m,n,a,b){const p=2**n,A=toN(a,n),B=toN(b,n);return [hex(A),hex(B),hex(A+B),hex(A-B),dt((A+B)/p),dt((A-B)/p)];}
  function drill(){
    const t=task(),F=`Q${t.m}.${t.n}`;
    return {q:`Formát <b>${F}</b> (signed), čísla <b>${cz(t.a)}</b> a <b>${cz(t.b)}</b>.`,
      fields:[{label:`1. ${cz(t.a)} hexa:`,type:"text",ans:hex(t.A)},{label:`2. ${cz(t.b)} hexa:`,type:"text",ans:hex(t.B)},
        {label:"3. součet hexa:",type:"text",ans:hex(t.S)},{label:"4. rozdíl hexa:",type:"text",ans:hex(t.D)},
        {label:"5. součet reálně:",type:"num",ans:r2(t.S/t.p),show:dt(t.S/t.p)},{label:"6. rozdíl reálně:",type:"num",ans:r2(t.D/t.p),show:dt(t.D/t.p)}],
      sol:`2<sup>${t.n}</sup> = ${t.p}.<br>${cz(t.a)} · ${t.p} = ${cz(Math.round(t.a*t.p*1e6)/1e6)} → ${t.A}${neg(t.A)} = <b>${hex(t.A)}</b><br>${cz(t.b)} · ${t.p} = ${cz(Math.round(t.b*t.p*1e6)/1e6)} → ${t.B}${neg(t.B)} = <b>${hex(t.B)}</b><br>`+
        `součet ${t.A} + (${t.B}) = ${t.S}${neg(t.S)} = <b>${hex(t.S)}</b>, ${t.S} / ${t.p} = ${cz(t.S/t.p)} → <b>${dt(t.S/t.p)}</b><br>rozdíl ${t.A} − (${t.B}) = ${t.D}${neg(t.D)} = <b>${hex(t.D)}</b>, ${t.D} / ${t.p} = ${cz(t.D/t.p)} → <b>${dt(t.D/t.p)}</b>`};
  }
  window.QH={task,solve,drill};
})();
