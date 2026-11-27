(function(){
  const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const B=s=>`<span class="f">${s}</span>`;
  const bin=(x,w)=>(((x%2**w)+2**w)%2**w).toString(2).padStart(w,'0');
  const grp=s=>s.replace(/\B(?=(\d{4})+(?!\d))/g,' ');
  const U=s=>s.toUpperCase();
  const cz=x=>String(x).replace('.',',');
  const sub=(x,b)=>`${x}<sub>${b}</sub>`;
  function divs(x,b){let s=[],q=x;if(q===0)return '0';while(q>0){s.push(`${q} : ${b} = ${Math.floor(q/b)} zb. ${U((q%b).toString(b))}`);q=Math.floor(q/b);}return s.join('<br>')+'<br>Zbytky odspodu: '+U(x.toString(b));}
  const IN={};

  /* ---------- soustavy ---------- */
  IN.fromDec=()=>{const x=r(20,999);
    return {q:`Převeď ${sub(x,10)} do dvojkové, osmičkové a šestnáctkové soustavy.`,
      fields:[{label:'dvojkově:',type:'bin',ans:x.toString(2)},{label:'osmičkově:',type:'text',ans:x.toString(8)},{label:'šestnáctkově:',type:'text',ans:U(x.toString(16))}],
      sol:`Dělení 2:<br>${divs(x,2)} = ${grp(x.toString(2))}<br>Osmičkově po trojicích bitů zprava: ${x.toString(2).padStart(Math.ceil(x.toString(2).length/3)*3,'0').replace(/(...)/g,'$1 ')}→ ${x.toString(8)}. Šestnáctkově po čtveřicích: ${grp(x.toString(2).padStart(Math.ceil(x.toString(2).length/4)*4,'0'))} → ${U(x.toString(16))}.`};};
  IN.toDec=()=>{const b=pick([2,8,16,2,16]),x=r(b===2?20:50,b===2?255:4000),s=U(x.toString(b));
    const digs=s.split('').map((d,i)=>`${parseInt(d,b)}·${b}<sup>${s.length-1-i}</sup>`).join(' + ');
    return {q:`Převeď ${sub(s,b)} do desítkové soustavy.`,fields:[{label:'desítkově:',type:'num',ans:x}],sol:`${digs} = ${x}.`};};
  IN.hexBin=()=>{if(Math.random()<.5){const x=r(256,65535),h=U(x.toString(16));return {q:`Převeď ${sub(h,16)} do dvojkové soustavy.`,fields:[{label:'dvojkově:',type:'bin',ans:x.toString(2)}],sol:`Každou hexa číslici nahraď 4 bity: ${h.split('').map(d=>`${d} = ${parseInt(d,16).toString(2).padStart(4,'0')}`).join(', ')} → ${grp(x.toString(2))}.`};}
    const x=r(64,65535),b2=x.toString(2);return {q:`Převeď ${sub(grp(b2),2)} do šestnáctkové soustavy.`,fields:[{label:'šestnáctkově:',type:'text',ans:U(x.toString(16))}],sol:`Rozděl na čtveřice zprava: ${grp(b2.padStart(Math.ceil(b2.length/4)*4,'0'))} → ${U(x.toString(16))}.`};};
  IN.frac=()=>{const f=r(2,5),k=r(1,2**f-1);const ip=r(0,40),x=ip+k/2**f;if(k%2===0)return IN.frac();
    const fb=k.toString(2).padStart(f,'0');let steps=[],y=k/2**f;for(let i=0;i<f;i++){const z=y*2;steps.push(`${cz(y)}·2 = ${cz(z)} → ${Math.floor(z)}`);y=z-Math.floor(z);}
    return {q:`Převeď ${sub(cz(x),10)} do dvojkové soustavy (s řádovou čárkou).`,fields:[{label:'dvojkově:',type:'text',ans:ip.toString(2)+','+fb,show:ip.toString(2)+','+fb,check:g=>String(g).replace(/\s/g,'').replace('.',',').replace(/^0+(?=\d)/,'').replace(/^,/,'0,')===(ip.toString(2)+','+fb).replace(/^0+(?=\d)/,'').replace(/^,/,'0,')}],
      sol:`Celá část ${ip} = ${ip.toString(2)}. Desetinnou část násob 2 a zapisuj celé části odshora:<br>${steps.join('<br>')}<br>Výsledek ${ip.toString(2)},${fb}.`};};
  IN.base=()=>{const b=pick([3,4,5,6,7]),x=r(30,400),s=x.toString(b);
    if(Math.random()<.5)return {q:`Převeď ${sub(x,10)} do soustavy o základu ${b}.`,fields:[{label:`základ ${b}:`,type:'text',ans:s}],sol:divs(x,b)};
    return {q:`Převeď ${sub(s,b)} do desítkové soustavy.`,fields:[{label:'desítkově:',type:'num',ans:x}],sol:s.split('').map((d,i)=>`${d}·${b}<sup>${s.length-1-i}</sup>`).join(' + ')+` = ${x}.`};};
  IN.bcd=()=>{const x=r(10,999),s=String(x).split('').map(d=>(+d).toString(2).padStart(4,'0')).join(' ');
    return {q:`Zapiš ${sub(x,10)} v kódu BCD (8421).`,fields:[{label:'BCD:',type:'bin',ans:s}],sol:`Každá desítková číslice zvlášť na 4 bity: ${String(x).split('').map(d=>`${d} → ${(+d).toString(2).padStart(4,'0')}`).join(', ')}. Pozor, BCD ≠ dvojková hodnota (${x} = ${x.toString(2)}).`};};

  /* ---------- reprezentace integer ---------- */
  function sm(x,w){return (x<0?'1':'0')+bin(Math.abs(x),w-1);}
  function oc(x,w){return x<0?bin(2**w-1+x,w):bin(x,w);}
  IN.codes=()=>{const w=8,x=r(-127,127)||-1,K=pick([128,127]);
    return {q:`Zapiš ${x} na ${w} bitů v přímém kódu (znaménko + absolutní hodnota), v jedničkovém doplňku, ve dvojkovém doplňku a v posunuté reprezentaci s posunutím K = ${K}.`,
      fields:[{label:'přímý kód:',type:'bin',ans:sm(x,w)},{label:'jedničkový doplněk:',type:'bin',ans:oc(x,w)},{label:'dvojkový doplněk:',type:'bin',ans:bin(x,w)},{label:`posunutá (K = ${K}):`,type:'bin',ans:bin(x+K,w)}],
      sol:`|${x}| = ${Math.abs(x)} = ${bin(Math.abs(x),7)}.<br>Přímý kód: znaménkový bit ${x<0?1:0} + absolutní hodnota → ${sm(x,w)}.<br>Jedničkový doplněk: ${x<0?'neguj všechny bity kladného čísla':'kladné číslo beze změny'} → ${oc(x,w)}.<br>Dvojkový doplněk: ${x<0?'jedničkový doplněk + 1 (nebo 256 − '+Math.abs(x)+' = '+(256+x)+')':'kladné číslo beze změny'} → ${bin(x,w)}.<br>Posunutá: x + K = ${x} + ${K} = ${x+K} → ${bin(x+K,w)}.`};};
  IN.decode=()=>{const w=8,u=r(129,254),s=bin(u,w);const sv=-(u-128),ov=-(255-u),tv=u-256;
    return {q:`Bitový vzor ${B(s)} (8 bitů). Jakou hodnotu představuje jako číslo bez znaménka, v přímém kódu, v jedničkovém a ve dvojkovém doplňku?`,
      fields:[{label:'bez znaménka:',type:'num',ans:u},{label:'přímý kód:',type:'num',ans:sv},{label:'jedničkový doplněk:',type:'num',ans:ov},{label:'dvojkový doplněk:',type:'num',ans:tv}],
      sol:`Bez znaménka ${u}. Přímý: MSB = 1 → záporné, zbytek ${s.slice(1)} = ${u-128} → ${sv}. Jedničkový: neguj → ${bin(255-u,8)} = ${255-u} → ${ov}. Dvojkový: ${u} − 256 = ${tv}.`};};
  IN.range=()=>{const n=pick([4,5,6,8,10,12,16]);
    return {q:`Jaký je rozsah čísel na ${n} bitech?`,
      fields:[{label:'bez znaménka max:',type:'num',ans:2**n-1},{label:'dvojkový doplněk min:',type:'num',ans:-(2**(n-1))},{label:'dvojkový doplněk max:',type:'num',ans:2**(n-1)-1},{label:'přímý kód min:',type:'num',ans:-(2**(n-1)-1)}],
      sol:`Bez znaménka 0 … 2<sup>${n}</sup> − 1 = ${2**n-1}. Dvojkový doplněk −2<sup>${n-1}</sup> … 2<sup>${n-1}</sup> − 1 = ${-(2**(n-1))} … ${2**(n-1)-1}. Přímý kód a jedničkový doplněk ±(2<sup>${n-1}</sup> − 1) = ±${2**(n-1)-1}, mají dvě nuly.`};};
  IN.ext=()=>{const x=r(-128,127),h8=U(bin(x,8).replace(/(....)/g,'$1 ').trim().split(' ').map(q=>parseInt(q,2).toString(16)).join('')),h16=U(parseInt(bin(x,16),2).toString(16).padStart(4,'0'));
    return {q:`Číslo ve dvojkovém doplňku 0x${h8} (8 bitů) rozšiř na 16 bitů. Jaká je hodnota?`,
      fields:[{label:'16 bitů hexa:',type:'text',ans:h16},{label:'hodnota:',type:'num',ans:x}],
      sol:`Rozšíření znaménka: zleva se doplní kopie MSB (${x<0?'1 → FF':'0 → 00'}). 0x${h16} = ${x}.`};};

  /* ---------- aritmetika ---------- */
  IN.add=()=>{const w=8,sub_=Math.random()<.45;let a=r(-128,127),b=r(-128,127);
    const ua=(a+256)%256,ub=(b+256)%256,op=sub_?(256-ub)%256:ub,s=ua+op,u=s%256,C=sub_?(ua>=ub?1:0):(s>255?1:0),res=u>=128?u-256:u,exact=sub_?a-b:a+b;
    const msb=x=>x>=128?1:0,V=(exact<-128||exact>127)?1:0;
    return {q:`8bitová aritmetika ve dvojkovém doplňku: ${B(bin(a,8))} ${sub_?'−':'+'} ${B(bin(b,8))} (tj. ${a} ${sub_?'−':'+'} ${b<0?'('+b+')':b}). Napiš výsledek a příznaky.`,
      fields:[{label:'výsledek (8 b):',type:'bin',ans:bin(u,8)},{label:'N:',type:'num',ans:msb(u)},{label:'Z:',type:'num',ans:u===0?1:0},].concat(sub_?[]:[{label:'C:',type:'num',ans:C}]).concat([{label:'V:',type:'num',ans:V}]),
      sol:`${sub_?`Odčítání = přičtení dvojkového doplňku: −(${b}) → ${bin(op,8)}. `:''}${ua} + ${op} = ${s}${s>255?' → přenos z MSB, zbude '+u:''}. Výsledek ${bin(u,8)} = ${res} se znaménkem (${u} bez znaménka).<br>N = MSB = ${msb(u)}, Z = ${u===0?1:0}. ${sub_?'C se u odčítání v různých procesorech definuje různě, proto ho tu nepočítáme.':'C = '+C+' (přenos z nejvyššího bitu).'} V = ${V}: správný výsledek ${exact} ${V?'není':'je'} v rozsahu −128 … 127.`};};
  IN.shift=()=>{const x=r(-120,120),k=r(1,3),dir=pick(['L','R','R']);
    if(dir==='L'){const y=((x*2**k)%256+256)%256;return {q:`Číslo ${x} (8 b, dvojkový doplněk ${B(bin(x,8))}) posuň o ${k} bit${k>1?'y':''} doleva. Napiš výsledných 8 bitů.`,fields:[{label:'výsledek:',type:'bin',ans:bin(y,8)}],sol:`Posuv doleva = násobení 2<sup>${k}</sup>, zprava se doplní nuly: ${bin(y,8)}${(x*2**k<-128||x*2**k>127)?' (přetečení, ×'+2**k+' už se do 8 bitů nevejde)':' = '+x*2**k}.`};}
    const y=Math.floor(x/2**k);return {q:`Číslo ${x} (8 b, dvojkový doplněk ${B(bin(x,8))}) aritmeticky posuň o ${k} bit${k>1?'y':''} doprava. Napiš výsledných 8 bitů a hodnotu.`,
      fields:[{label:'výsledek:',type:'bin',ans:bin(y,8)},{label:'hodnota:',type:'num',ans:y}],sol:`Aritmetický posuv doprava kopíruje znaménkový bit (${x<0?1:0}), je to dělení 2<sup>${k}</sup> zaokrouhlené dolů: ⌊${x}/${2**k}⌋ = ${y} → ${bin(y,8)}.`};};
  IN.mul=()=>{const a=r(2,15),b=r(2,15);return {q:`Vynásob bez znaménka ${B(a.toString(2))} × ${B(b.toString(2))}.`,fields:[{label:'dvojkově:',type:'bin',ans:(a*b).toString(2)},{label:'desítkově:',type:'num',ans:a*b}],
      sol:`Násobení posuvem a sčítáním: pro každou 1 v ${b.toString(2)} přičti ${a.toString(2)} posunuté o pozici: ${b.toString(2).split('').reverse().map((d,i)=>d==='1'?(a<<i).toString(2):null).filter(Boolean).join(' + ')} = ${(a*b).toString(2)} = ${a*b}.`};};

  window.IN=IN;
})();
