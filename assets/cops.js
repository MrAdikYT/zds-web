/* Jazyk C: bitové, logické a relační operátory; bit, byte, bps */
(function(){
  const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const F=s=>`<span class="f">${s}</span>`;
  const cz=x=>String(x).replace('.',',');
  // dvojkový doplněk na 16 bitů jako řetězec (hodnoty v testu se do 16 bitů vejdou)
  const W=16;
  const bits=x=>{let u=((x%2**W)+2**W)%2**W,s='';for(let i=0;i<W;i++){s=(u%2)+s;u=Math.floor(u/2);}return s;};
  const val=s=>{let v=0;for(const c of s)v=v*2+(+c);return s[0]==='1'?v-2**W:v;};
  const grp=s=>s.replace(/(.{4})(?=.)/g,'$1 ');
  const bw=(a,b,f)=>{const A=bits(a),B=bits(b);let s='';for(let i=0;i<W;i++)s+=f(+A[i],+B[i]);return s;};
  const CO={};

  CO.expr=()=>{
    const kind=pick(['&','|','^','~','<<','>>','&','|','^','!','&&','||','rel']);
    let a=r(-99,99),b=r(-99,99);if(a===0)a=7;if(b===0)b=-3;
    let e,res,sol;
    const show=(n,x)=>`${n} = ${x} = ${grp(bits(x))}`;
    if(kind==='&'||kind==='|'||kind==='^'){
      const s=bw(a,b,kind==='&'?(x,y)=>x&y:kind==='|'?(x,y)=>x|y:(x,y)=>x^y);res=val(s);e=`a ${kind} b`;
      sol=`${show('a',a)}<br>${show('b',b)}<br>${kind==='&'?'AND: 1 jen kde jsou obě 1':kind==='|'?'OR: 1 kde je aspoň jedna 1':'XOR: 1 kde se bity liší'} → ${grp(s)} = <b>${res}</b>${res<0?' (MSB = 1, záporné: dvojkový doplněk)':''}`;
    }else if(kind==='~'){
      const s=bits(a).split('').map(c=>c==='1'?'0':'1').join('');res=val(s);e='~a';
      sol=`${show('a',a)}<br>NOT neguje každý bit → ${grp(s)} = <b>${res}</b>. Platí ~a = −a − 1.`;
    }else if(kind==='<<'){
      a=r(-40,40)||5;const k=r(1,3);const s=bits(a).slice(k)+'0'.repeat(k);res=val(s);e=`a << ${k}`;
      sol=`${show('a',a)}<br>Posuv doleva o ${k}: zprava doplň nuly → ${grp(s)} = <b>${res}</b> (= a · ${2**k}).`;
    }else if(kind==='>>'){
      const k=r(1,3);const s=bits(a)[0].repeat(k)+bits(a).slice(0,W-k);res=val(s);e=`a >> ${k}`;
      sol=`${show('a',a)}<br>Posuv doprava o ${k} u int: zleva se kopíruje znaménkový bit (aritmetický posuv) → ${grp(s)} = <b>${res}</b> (= ⌊a / ${2**k}⌋).`;
    }else if(kind==='!'){
      if(Math.random()<.3)a=0;res=a===0?1:0;e='!a';
      sol=`! je logická negace: nenulové → 0, nula → 1. a = ${a} → <b>${res}</b>.`;
    }else if(kind==='&&'||kind==='||'){
      if(Math.random()<.3)b=0;res=kind==='&&'?(a!==0&&b!==0?1:0):(a!==0||b!==0?1:0);e=`a ${kind} b`;
      sol=`Logický operátor bere každý operand jako pravda (≠ 0) / nepravda (0). a = ${a} je ${a?'pravda':'nepravda'}, b = ${b} je ${b?'pravda':'nepravda'}. Výsledek je vždy 0 nebo 1 → <b>${res}</b>. (Pozor, není to bitové ${kind==='&&'?'&':'|'}.)`;
    }else{
      const op=pick(['<','>','<=','>=','==','!=']);if(Math.random()<.25)b=a;
      res={'<':a<b,'>':a>b,'<=':a<=b,'>=':a>=b,'==':a===b,'!=':a!==b}[op]?1:0;e=`a ${op} b`;
      sol=`Relační operátor vrací 1 (pravda) nebo 0 (nepravda). ${a} ${op} ${b} → <b>${res}</b>.`;
    }
    return {q:`V jazyce C: ${F(`int a = ${a}, b = ${b}, x;<br>x = ${e};`)} Jaká je hodnota x (desítkově)?`,
      fields:[{label:'x =',type:'num',ans:res}],sol,
      _verify(){const A=a,B=b,k=+(e.match(/\d+$/)||[0])[0];const want={'a & b':A&B,'a | b':A|B,'a ^ b':A^B,'~a':~A,'!a':+!A,'a && b':+(A&&B?1:0),'a || b':+(A||B?1:0),
        'a < b':+(A<B),'a > b':+(A>B),'a <= b':+(A<=B),'a >= b':+(A>=B),'a == b':+(A==B),'a != b':+(A!=B)}[e];
        const w=want!==undefined?want:(e.startsWith('a <<')?A<<k:A>>k);return w===res||('čekám '+w+' dostal '+res);}};
  };

  CO.units=()=>{
    const t=r(0,5);let q,ans,sol,unit;
    if(t===0){const n=r(2,64);q=`Kolik bajtů (B) je ${n} KiB?`;ans=n*1024;unit='B';sol=`Binární předpona Ki = 2<sup>10</sup> = 1024. ${n} · 1024 = <b>${ans}</b> B.`;}
    else if(t===1){const n=r(2,64);q=`Kolik bitů (bit) je ${n} kB?`;ans=n*1000*8;unit='bit';sol=`k = 1000 (SI), 1 B = 8 bit. ${n} · 1000 · 8 = <b>${ans}</b> bit.`;}
    else if(t===2){const n=r(2,16);q=`Kolik KiB je ${n} MiB?`;ans=n*1024;unit='KiB';sol=`1 MiB = 1024 KiB. ${n} · 1024 = <b>${ans}</b> KiB.`;}
    else if(t===3){const MB=pick([1,2,5,10,25,50,100]),v=pick([1,2,4,5,8,10,20,40,50,100]);ans=MB*8/v;q=`Jak dlouho (v sekundách) trvá přenos souboru ${MB} MB rychlostí ${v} Mbit/s?`;unit='s';
      sol=`${MB} MB = ${MB} · 8 = ${MB*8} Mbit (obojí SI předpony). ${MB*8} / ${v} = <b>${cz(ans)}</b> s.`;}
    else if(t===4){const s=pick([2,4,5,8,10]),v=pick([1,2,4,8,16,100]);ans=s*v/8;q=`Kolik MB (SI) se přenese za ${s} s rychlostí ${v} Mbit/s?`;unit='MB';
      sol=`${s} · ${v} = ${s*v} Mbit, / 8 = <b>${cz(ans)}</b> MB.`;}
    else{const n=pick([1,2,4,8,16,32]);q=`Kolik bajtů je ${n} GiB? (jako mocnina dvou: 2<sup>?</sup>)`;ans=30+Math.log2(n);unit='exponent';
      sol=`1 GiB = 2<sup>30</sup> B, ${n} = 2<sup>${Math.log2(n)}</sup> → 2<sup>${ans}</sup> B, tedy exponent <b>${ans}</b>.`;}
    return {q,fields:[{label:unit+':',type:'num',ans}],sol:sol+'<br><small>Předpony: k, M, G = 10<sup>3</sup>, 10<sup>6</sup>, 10<sup>9</sup>; Ki, Mi, Gi = 2<sup>10</sup>, 2<sup>20</sup>, 2<sup>30</sup>. Rychlost (bit/s, bps) vždy v SI. b = bit, B = byte.</small>',
      _verify(){const m=q.match(/(\d+) (KiB|kB|MiB|MB|GiB)/);if(!m)return true;const n=+m[1];
        const B={KiB:1024,kB:1000,MiB:2**20,MB:1e6,GiB:2**30}[m[2]]*n;
        if(t===0)return ans===B||'x';if(t===1)return ans===B*8||'x';if(t===2)return ans*1024===B||'x';
        if(t===3){const v=+q.match(/(\d+) Mbit/)[1];return Math.abs(ans-B*8/(v*1e6))<1e-9||'x';}
        if(t===5)return 2**ans===B||'x';return true;}};
  };
  window.CO=CO;
})();
