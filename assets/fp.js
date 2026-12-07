(function(){
  const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const F=s=>`<span class="f">${s}</span>`;
  const U=s=>String(s).toUpperCase();
  const cz=x=>String(x).replace('.',',');
  const g4=s=>s.replace(/\B(?=(\d{4})+(?!\d))/g,' ');
  const g4l=s=>s.replace(/(\d{4})(?=\d)/g,'$1 ');
  const hx=(x,n)=>U(x.toString(16).padStart(n,'0'));
  const clean=s=>String(s).replace(/0x|u\+|\s|_|,|;/gi,'').toUpperCase();
  const hexEq=a=>v=>{const c=clean(v).replace(/^0+(?=.)/,'');return c!==''&&c===clean(a).replace(/^0+(?=.)/,'');};
  const seqEq=a=>v=>clean(v)===clean(a);
  const decEq=x=>v=>{const s=String(v).trim().replace(/\s+/g,'').replace(',','.').replace('−','-');return s!==''&&!isNaN(Number(s))&&Math.abs(Number(s)-x)<1e-12;};
  const binEq=a=>v=>{const n=s=>String(s).replace(/[\s_]/g,'').replace(',','.').replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');return n(v)===n(a);};
  const intEq=x=>v=>String(v).trim().replace(/\s+/g,'').replace('−','-')===String(x);
  const sup=x=>`<sup>${x}</sup>`;

  const FMT={16:{w:5,t:10,bias:15},32:{w:8,t:23,bias:127},64:{w:11,t:52,bias:1023}};

  function fracBits(k){let s='';for(let i=0;i<k;i++)s+=(i===k-1?'1':String(r(0,1)));return s;}
  function valueOf(s,e,fb){let m=1;for(let i=0;i<fb.length;i++)if(fb[i]==='1')m+=2**-(i+1);return (s?-1:1)*m*2**e;}
  function decStr(x){let t=x.toFixed(12).replace(/0+$/,'').replace(/\.$/,'');return cz(t);}
  function binPoint(x){x=Math.abs(x);let ip=Math.floor(x),fp=x-ip,fs='';while(fp>0&&fs.length<40){fp*=2;if(fp>=1){fs+='1';fp-=1;}else fs+='0';}return {ip:ip.toString(2),fs};}
  function encode(bits,s,e,fb){
    const f=FMT[bits];let E=e+f.bias,T,den=false;
    if(E<=0){den=true;const shift=1-E;const all=('1'+fb);T=('0'.repeat(shift-1)+all).padEnd(f.t,'0').slice(0,f.t);E=0;}
    else T=fb.padEnd(f.t,'0');
    const word=String(s)+E.toString(2).padStart(f.w,'0')+T;
    let h='';for(let i=0;i<word.length;i+=4)h+=parseInt(word.slice(i,i+4),2).toString(16);
    return {E,T,word,hex:U(h),den};
  }
  function fieldsStr(bits,word){const f=FMT[bits];return `${word[0]} ${word.slice(1,1+f.w)} ${g4(word.slice(1+f.w))}`;}
  function hexGroups(h){return h.replace(/(.{4})(?=.)/g,'$1 ');}

  const FP={};

  FP.toB16=()=>{
    const s=r(0,1),e=r(-3,8),fb=fracBits(r(2,Math.min(6,e+7)));const x=valueOf(s,e,fb);
    const en=encode(16,s,e,fb);const bp=binPoint(x);
    return {q:`Převeď dekadické číslo ${F(decStr(x))} do formátu <b>binary16</b>. Odpověď napiš hexadecimálně.`,
      fields:[{label:'binary16 (hexa):',type:'text',ans:'0x'+en.hex,check:hexEq(en.hex)}],
      sol:`1. Celá a zlomková část zvlášť: ${decStr(Math.abs(x))} = ${bp.ip}${bp.fs?','+bp.fs:''}<sub>2</sub><br>
2. Normalizuj (posuň čárku za první jedničku): 1,${fb} × 2${sup(e)}, takže e = ${e}<br>
3. Exponent v posunutí: E = e + 15 = ${e+15} = ${en.E.toString(2).padStart(5,'0')}<br>
4. Znaménko s = ${s}, pole T = bity za čárkou doplněné nulami do 10: ${en.T}<br>
5. Slovo: ${fieldsStr(16,en.word)} → ${g4l(en.word)} = <b>0x${en.hex}</b>`};
  };

  FP.fromB16=()=>{
    const s=r(0,1),e=r(-3,6),fb=fracBits(r(1,5));const x=valueOf(s,e,fb);const en=encode(16,s,e,fb);
    const hexForm=Math.random()<0.5;
    const shown=hexForm?`(${en.hex})<sub>H</sub>`:fieldsStr(16,en.word);
    return {q:`Urči dekadickou hodnotu čísla ve formátu <b>binary16</b>: ${F(shown)}`,
      fields:[{label:'hodnota:',type:'text',ans:decStr(x),check:decEq(x)}],
      sol:`${hexForm?`1. Hexa na bity: ${g4l(en.word)}<br>`:''}Rozděl na pole: s = ${s}, E = ${en.word.slice(1,6)} = ${en.E}, T = ${en.T}<br>
e = E − 15 = ${e}. Před T dopiš skrytou jedničku: m = 1,${fb}<br>
Hodnota: ${s?'−':'+'}1,${fb} × 2${sup(e)} = ${s?'−':''}${binPoint(x).ip}${binPoint(x).fs?','+binPoint(x).fs:''}<sub>2</sub> = <b>${decStr(x)}</b>`};
  };

  FP.sciToB16=()=>{
    const den=Math.random()<0.35;
    let s=r(0,1),e,fb;
    if(den){e=pick([-15,-16]);fb=fracBits(r(3,e===-15?9:8));}
    else{e=r(-12,12);fb=fracBits(r(3,10));}
    const en=encode(16,s,e,fb);
    const mStr='1,'+g4l(fb);
    let sol;
    if(en.den){const sh=-14-e;sol=`e = ${e} je menší než e<sub>min</sub> = −14, číslo se <b>nedá normalizovat</b> → denormalizované (E = 0).<br>
Posuň čárku o ${sh} doleva, aby exponent byl −14: 1,${fb} × 2${sup(e)} = 0,${'0'.repeat(sh-1)}1${fb} × 2${sup(-14)}<br>
T = bity za čárkou doplněné do 10: ${en.T}<br>
Slovo: ${fieldsStr(16,en.word)} = <b>0x${en.hex}</b>`;}
    else sol=`E = e + 15 = ${e} + 15 = ${en.E} = ${en.E.toString(2).padStart(5,'0')}<br>
T = bity za čárkou (bez skryté jedničky), doplnit nulami do 10: ${en.T}<br>
Slovo: ${fieldsStr(16,en.word)} → ${g4l(en.word)} = <b>0x${en.hex}</b>`;
    return {q:`Číslo je zadané ve tvaru (−1)${sup('s')} × 2${sup('e')} × m = (−1)${sup(s)} × 2${sup(e)} × ${mStr}. Převeď ho do formátu <b>binary16</b>, odpověď hexadecimálně.`,
      fields:[{label:'binary16 (hexa):',type:'text',ans:'0x'+en.hex,check:hexEq(en.hex)}],sol};
  };

  FP.b32pow=()=>{
    const s=r(0,1),E=r(1,254),e=E-127;
    const word=String(s)+E.toString(2).padStart(8,'0')+'0'.repeat(23);
    return {q:`Zápis ${F(`${s} ${E.toString(2).padStart(8,'0')} 000 0000 0000 0000 0000 0000`)} je číslo ve formátu <b>binary32</b>. Jeho hodnotu lze zapsat jako ${s?'−':''}2${sup('e')}. Urči exponent e.`,
      fields:[{label:'e =',type:'text',ans:String(e),check:intEq(e)}],
      sol:`T = 0, takže m = 1,0. E = ${E.toString(2).padStart(8,'0')}<sub>2</sub> = ${E}. e = E − 127 = <b>${e}</b>. Hodnota ${s?'−':''}1,0 × 2${sup(e)}.`};
  };

  FP.b64hex=()=>{
    const s=r(0,1),e=r(-2,9),fb=fracBits(r(1,4));const x=valueOf(s,e,fb);const en=encode(64,s,e,fb);
    return {q:`Hexadecimální zápis ${F('('+hexGroups(en.hex)+')<sub>H</sub>')} je číslo ve formátu <b>binary64</b>. Urči jeho dekadickou hodnotu.`,
      fields:[{label:'hodnota:',type:'text',ans:decStr(x),check:decEq(x)}],
      sol:`První tři hexa číslice na bity: ${g4l(en.word.slice(0,16))} …<br>
s = ${s}, E = ${en.word.slice(1,12)} (11 bitů) = ${en.E}, e = E − 1023 = ${e}<br>
T začíná ${en.word.slice(12,16)}…, m = 1,${fb}<br>
Hodnota: ${s?'−':'+'}1,${fb} × 2${sup(e)} = <b>${decStr(x)}</b>`};
  };

  FP.toB32=()=>{
    const s=r(0,1),e=r(-3,9),fb=fracBits(r(2,Math.min(7,e+8)));const x=valueOf(s,e,fb);const en=encode(32,s,e,fb);const bp=binPoint(x);
    return {q:`Převeď dekadické číslo ${F(decStr(x))} do formátu <b>binary32</b>. Odpověď hexadecimálně (8 číslic).`,
      fields:[{label:'binary32 (hexa):',type:'text',ans:'0x'+en.hex,check:hexEq(en.hex)}],
      sol:`${decStr(Math.abs(x))} = ${bp.ip}${bp.fs?','+bp.fs:''}<sub>2</sub> = 1,${fb} × 2${sup(e)}<br>
E = e + 127 = ${en.E} = ${en.E.toString(2).padStart(8,'0')}<br>
Slovo: ${fieldsStr(32,en.word)} → ${g4l(en.word)} = <b>0x${hexGroups(en.hex)}</b>`};
  };

  FP.sci=()=>{
    let x,disp;
    if(Math.random()<0.6){x=r(3,200)*(Math.random()<0.3?-1:1);disp=String(x);}
    else{const s=r(0,1),e=r(-4,3),fb=fracBits(r(1,4));x=valueOf(s,e,fb);disp=decStr(x);}
    const s=x<0?1:0,a=Math.abs(x);const e=Math.floor(Math.log2(a));const m=a/2**e;const mb=binPoint(m);const mStr=mb.ip+(mb.fs?','+mb.fs:'');
    const bp=binPoint(a);
    return {q:`Dekadické číslo ${F(disp)} převeď do normalizovaného vědeckého zápisu (−1)${sup('s')} × 2${sup('e')} × m. Urči s, e a m (m dvojkově).`,
      fields:[{label:'s =',type:'text',ans:String(s),check:intEq(s)},{label:'e =',type:'text',ans:String(e),check:intEq(e)},{label:'m (dvojkově) =',type:'text',ans:mStr,check:binEq(mStr)}],
      sol:`${disp.replace('-','')} = ${bp.ip}${bp.fs?','+bp.fs:''}<sub>2</sub>. Čárku posuň za první jedničku (posun o ${Math.abs(e)} ${e>=0?'doleva':'doprava'}), tolik je exponent.<br>
s = <b>${s}</b>, e = <b>${e}</b>, m = <b>${mStr}</b>`};
  };

  const ZN={};
  function cpPick(len){
    if(len===1)return r(0x21,0x7e);
    if(len===2)return r(0x80,0x7ff);
    if(len===3){let c;do c=r(0x800,0xffff);while(c>=0xd800&&c<=0xdfff);return c;}
    return pick([r(0x10000,0x1ffff),r(0x1f300,0x1f6ff)]);
  }
  function utf8(cp){
    const b=cp.toString(2);
    if(cp<0x80)return {bytes:[cp],sol:`U+${hx(cp,4)} ≤ 7F, jeden bajt 0xxxxxxx: ${cp.toString(2).padStart(8,'0')}`};
    const L=cp<0x800?2:cp<0x10000?3:4;const nb=[11,16,21][L-2];const bits=b.padStart(nb,'0');
    const parts=[];let p=0;const first=nb-6*(L-1);parts.push(bits.slice(0,first));p=first;for(let i=1;i<L;i++){parts.push(bits.slice(p,p+6));p+=6;}
    const pre=['','','110','1110','11110'][L];
    const bytes=parts.map((x,i)=>parseInt((i===0?pre:'10')+x,2));
    const sol=`U+${hx(cp,4)} = ${g4(cp.toString(2).padStart(Math.ceil(cp.toString(2).length/4)*4,'0'))}<sub>2</sub>. Rozsah ${['','','80–7FF','800–FFFF','10000–10FFFF'][L]} → <b>${L} bajty</b> (${nb} bitů).<br>
Rozděl bity zprava po 6: ${parts.join(' | ')}<br>
Přidej prefixy (${pre} pro první bajt, 10 pro další): ${parts.map((x,i)=>(i===0?pre:'10')+x).map(g4l).join(' &nbsp; ')}<br>
Hexa: ${bytes.map(x=>'0x'+hx(x,2)).join(' ')}`;
    return {bytes,sol};
  }
  function utf16(cp){
    if(cp<0x10000)return {words:[cp],sol:`U+${hx(cp,4)} je v BMP (≤ FFFF) → jedno 16bitové slovo = přímo kódová pozice: 0x${hx(cp,4)}.`};
    const v=cp-0x10000,hi=v>>10,lo=v&0x3ff,w1=0xd800+hi,w2=0xdc00+lo;
    return {words:[w1,w2],sol:`Mimo BMP → náhradní pár. U+${hx(cp,5)} − 0x10000 = 0x${hx(v,5)} = ${g4(v.toString(2).padStart(20,'0'))}<br>
Horních 10 bitů = 0x${hx(hi,3)}, vedoucí slovo 0xD800 + 0x${hx(hi,3)} = 0x${hx(w1,4)}<br>
Dolních 10 bitů = 0x${hx(lo,3)}, koncové slovo 0xDC00 + 0x${hx(lo,3)} = 0x${hx(w2,4)}`};
  }
  const le=w=>{const h=hx(w,4);return h.slice(2)+h.slice(0,2);};

  ZN.utf8byte=()=>{
    const L=pick([2,3,4,4]);const cp=cpPick(L);const u=utf8(cp);const n=r(1,L);const asBin=Math.random()<0.4;
    const b=u.bytes[n-1];
    return {q:`Urči <b>Byte ${n}</b> formátu UTF-8 pro kódovou pozici ${F('U+'+hx(cp,4))}. Odpověď ${asBin?'binárně (8 bitů)':'hexadecimálně'}.`,
      fields:[asBin?{label:'binárně:',type:'text',ans:b.toString(2).padStart(8,'0'),check:v=>v.replace(/\s/g,'')===b.toString(2).padStart(8,'0')}:{label:'0x',type:'text',ans:hx(b,2),check:hexEq(hx(b,2))}],
      sol:u.sol+`<br>Byte ${n} = <b>${asBin?g4l(b.toString(2).padStart(8,'0')):'0x'+hx(b,2)}</b>`};
  };
  ZN.utf8all=()=>{
    const L=pick([2,3,3,4]);const cp=cpPick(L);const u=utf8(cp);const ans=u.bytes.map(x=>hx(x,2)).join(' ');
    return {q:`Zakóduj ${F('U+'+hx(cp,4))} do UTF-8. Napiš všechny bajty hexadecimálně (např. CE B2).`,
      fields:[{label:'UTF-8:',type:'text',ans,check:seqEq(ans)}],sol:u.sol};
  };
  ZN.utf8dec=()=>{
    const L=pick([2,3,3,4]);const cp=cpPick(L);const u=utf8(cp);const bs=u.bytes.map(x=>'0x'+hx(x,2)).join(' ');
    const bits=u.bytes.map(x=>x.toString(2).padStart(8,'0'));const pl=[0,0,3,4,5][L];
    const pay=bits.map((x,i)=>i===0?x.slice(pl):x.slice(2));
    return {q:`Kterou kódovou pozici kóduje UTF-8 sekvence ${F(bs)}?`,
      fields:[{label:'U+',type:'text',ans:hx(cp,4),check:hexEq(hx(cp,4))}],
      sol:`Bajty binárně: ${bits.map(g4l).join(' &nbsp; ')}<br>
První bajt začíná ${'1'.repeat(L)}0 → ${L} bajty. Odstraň prefixy (${'1'.repeat(L)}0 a u dalších 10): ${pay.join(' | ')}<br>
Spoj: ${pay.join('')} = <b>U+${hx(cp,4)}</b>`};
  };
  ZN.utf16=()=>{
    const big=Math.random()<0.55;const cp=big?cpPick(4):cpPick(3);const u=utf16(cp);const isLE=Math.random()<0.6;
    const ans=u.words.map(w=>isLE?le(w):hx(w,4)).join(' ');
    return {q:`Zapiš kódovou pozici ${F('U+'+hx(cp,4))} v <b>UTF-16${isLE?'LE':'BE'}</b> (hexadecimálně, po slovech).`,
      fields:[{label:'0x',type:'text',ans,check:seqEq(ans)}],
      sol:u.sol+`<br>${isLE?'Little endian: v každém slově prohoď bajty (nižší bajt první): ':'Big endian: vyšší bajt první: '}<b>${u.words.map(w=>'0x'+(isLE?le(w):hx(w,4))).join(' ')}</b>`};
  };
  ZN.utf16dec=()=>{
    const cp=cpPick(4);const u=utf16(cp);const isLE=Math.random()<0.6;const shown=u.words.map(w=>'0x'+(isLE?le(w):hx(w,4))).join(' ');
    const v=cp-0x10000;
    return {q:`Kterou kódovou pozici kóduje ${F(shown)} v <b>UTF-16${isLE?'LE':'BE'}</b>?`,
      fields:[{label:'U+',type:'text',ans:hx(cp,5),check:hexEq(hx(cp,5))}],
      sol:`${isLE?`LE → prohoď bajty ve slovech: 0x${hx(u.words[0],4)} 0x${hx(u.words[1],4)}<br>`:''}
Vedoucí − 0xD800 = 0x${hx(u.words[0]-0xd800,3)}, koncové − 0xDC00 = 0x${hx(u.words[1]-0xdc00,3)}<br>
Spoj 10 + 10 bitů: ${g4((u.words[0]-0xd800).toString(2).padStart(10,'0')+(u.words[1]-0xdc00).toString(2).padStart(10,'0'))} = 0x${hx(v,5)}<br>
Přičti 0x10000: <b>U+${hx(cp,5)}</b>`};
  };
  ZN.utf32=()=>{
    const cp=pick([cpPick(3),cpPick(3),cpPick(4)]);const be=hx(cp,8);const leS=be.match(/../g).reverse().join('');const isLE=Math.random()<0.5;const dir=Math.random()<0.5;
    if(dir)return {q:`Zapiš ${F('U+'+hx(cp,4))} v <b>UTF-32${isLE?'LE':'BE'}</b> jako jedno hexa číslo (8 číslic).`,
      fields:[{label:'0x',type:'text',ans:isLE?leS:be,check:seqEq(isLE?leS:be)}],
      sol:`UTF-32 = kódová pozice doplněná nulami na 32 bitů: 0x${be} (BE).${isLE?` LE = bajty v opačném pořadí: <b>0x${leS}</b>`:` <b>0x${be}</b>`}`};
    return {q:`Kód ${F('0x'+(isLE?leS:be))} je ve formátu <b>UTF-32${isLE?'LE':'BE'}</b>. Urči kódovou pozici.`,
      fields:[{label:'U+',type:'text',ans:hx(cp,4),check:hexEq(hx(cp,4))}],
      sol:`${isLE?`LE → otoč pořadí bajtů: 0x${be}. `:''}Odstraň úvodní nuly: <b>U+${hx(cp,4)}</b>`};
  };

  window.FP=FP;window.ZN=ZN;
})();
