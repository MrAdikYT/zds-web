(function(){
  const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const BYTE_Q=[[3,4],[4,3],[2,5],[1,6],[0,7],[5,2],[6,1]];
  const BYTE_UQ=[[4,4],[3,5],[2,6],[0,8],[5,3],[6,2],[1,7]];

  function F(m,f,signed){
    const w=m+f+(signed?1:0);
    return {m,f,signed,w,name:(signed?'Q':'UQ')+m+'.'+f,
      min:signed?-Math.pow(2,m):0,
      max:Math.pow(2,m)-Math.pow(2,-f),
      res:Math.pow(2,-f),
      lo:signed?-Math.pow(2,w-1):0,
      hi:signed?Math.pow(2,w-1)-1:Math.pow(2,w)-1};
  }
  function randFmt(signed){const p=pick(signed?BYTE_Q:BYTE_UQ);return F(p[0],p[1],signed);}
  function raw(N,w){return ((N%Math.pow(2,w))+Math.pow(2,w))%Math.pow(2,w);}
  function bin(N,w){return raw(N,w).toString(2).padStart(w,'0');}
  function dot(b,f){if(!f)return b;return b.slice(0,b.length-f)+'.'+b.slice(b.length-f);}
  function bitsOf(N,F){return dot(bin(N,F.w),F.f);}
  function signedOf(u,w,signed){return signed&&u>=Math.pow(2,w-1)?u-Math.pow(2,w):u;}
  function cz(x){
    let s=String(Math.round(x*1e10)/1e10);
    if(/e/.test(s))s=x.toFixed(10).replace(/0+$/,'');
    return s.replace('.',',');
  }
  function randN(F,nonzeroFrac){
    let N;do{N=r(F.lo,F.hi);}while(nonzeroFrac&&F.f>0&&(N%Math.pow(2,F.f)===0||Math.abs(N)<2));
    return N;
  }
  window.FX={r,pick,F,randFmt,raw,bin,dot,bitsOf,signedOf,cz,randN};
})();
