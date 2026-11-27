(function(){
  const o=s=>`<span style="text-decoration:overline">${s}</span>`;
  window.ZQ={
  bool:[
    {q:`Podle De Morganova zákona je ${o('a + b')} rovno:`,a:[`${o('a')} · ${o('b')}`,`${o('a')} + ${o('b')}`,`${o('a · b')}`],ok:0,why:"Negace součtu = součin negací."},
    {q:"Zákon absorpce říká, že a + a·b =",a:["a","b","a·b"],ok:0,why:"Když a = 1, je to 1; když a = 0, je to 0. Výsledek je vždy a."},
    {q:`Výraz a + ${o('a')} je roven:`,a:["0","1","a"],ok:1,why:"Zákon o vyloučeném třetím (komplementarita): a + ā = 1, a · ā = 0."},
    {q:"a · 0 =",a:["a","1","0"],ok:2,why:"Nula je agresivní prvek součinu (a · 0 = 0), jednička součtu (a + 1 = 1)."},
    {q:"Funkce 3 proměnných má v pravdivostní tabulce řádků:",a:["3","6","8"],ok:2,why:"2<sup>n</sup> = 2<sup>3</sup> = 8 kombinací vstupů."},
    {q:"Kolik existuje různých Booleových funkcí 2 proměnných?",a:["4","8","16"],ok:2,why:"Tabulka má 4 řádky a každý může mít výstup 0 nebo 1: 2<sup>4</sup> = 16."},
    {q:"Minterm funkce f(a,b,c) s číslem 5 je:",a:[`a${o('b')}c`,`${o('a')}b${o('c')}`,`a + ${o('b')} + c`],ok:0,why:"5 = 101 → a, b̄, c (0 = negace). Maxterm by byl součet."},
    {q:"Úplná normální disjunktivní forma (ÚNDF) je:",a:["součet mintermů","součin maxtermů","součin mintermů"],ok:0,why:"ÚNDF = Σm (součet součinů), ÚNKF = ΠM (součin součtů)."},
    {q:"Distributivní zákon, který platí jen v Booleově algebře (ne u čísel):",a:["a + b·c = (a + b)(a + c)","a(b + c) = ab + ac","a + b = b + a"],ok:0,why:"Součet je distributivní vůči součinu: a + bc = (a + b)(a + c)."}
  ],
  min:[
    {q:"Proč se v Karnaughově mapě řádky a sloupce číslují 00, 01, 11, 10?",a:["sousedé se liší jen v jednom bitu (Grayův kód)","tak to vyjde podle velikosti čísel","aby byla mapa symetrická"],ok:0,why:"Sousední buňky se liší v jedné proměnné, takže se dají sloučit."},
    {q:"Smyčka v Karnaughově mapě může mít velikost:",a:["1, 2, 4, 8, …","1, 2, 3, 4, …","jen 2 nebo 4"],ok:0,why:"Mocniny dvou: každé zdvojení odstraní jednu proměnnou."},
    {q:"Smyčka 4 jedniček v mapě 4 proměnných dá term s počtem literálů:",a:["2","4","1"],ok:0,why:"4 = 2<sup>2</sup> buněk → vypadnou 2 proměnné, zůstanou 4 − 2 = 2."},
    {q:"Neurčený stav X (don't care) v mapě:",a:["smí se zahrnout do smyčky, ale nemusí","se musí vždy pokrýt","se nesmí nikdy zahrnout"],ok:0,why:"Použije se jen tehdy, když smyčku zvětší."},
    {q:"Krajní sloupce Karnaughovy mapy (00 a 10):",a:["jsou sousední, mapa se „stáčí“","sousední nejsou","sousedí jen v mapě 3 proměnných"],ok:0,why:"Liší se jen v jednom bitu, mapa je jako válec (u 4 proměnných i nahoře a dole)."},
    {q:"Při minimalizaci MNDF pokrýváme v mapě:",a:["jedničky","nuly","jen neurčené stavy"],ok:0,why:"MNDF z jedniček (součet součinů), MNKF z nul (součin součtů)."}
  ],
  hradla:[
    {q:"Hradlo, jehož výstup je 1 jen když jsou vstupy různé:",a:["XOR","XNOR","NAND"],ok:0,why:"XOR = nonekvivalence, XNOR = ekvivalence."},
    {q:"Které hradlo je univerzální (dá se z něj postavit cokoli)?",a:["NAND","XOR","AND"],ok:0,why:"Univerzální jsou NAND a NOR."},
    {q:"NOR(0, 0) =",a:["0","1","nedefinováno"],ok:1,why:"OR(0,0) = 0 a negace dá 1."},
    {q:"NOT z hradla NAND se udělá:",a:["spojením obou vstupů","připojením jednoho vstupu na 0","nejde to"],ok:0,why:"NAND(a, a) = ā."},
    {q:"Úplná sčítačka má výstupy:",a:["součet S a přenos C<sub>out</sub>","jen součet S","součet, rozdíl a přenos"],ok:0,why:"Vstupy a, b, C<sub>in</sub>; S = a ⊕ b ⊕ C<sub>in</sub>."},
    {q:"Multiplexor 8:1 má adresních (výběrových) vstupů:",a:["3","8","2"],ok:0,why:"2<sup>3</sup> = 8 datových vstupů."},
    {q:"Kombinační obvod se od sekvenčního liší tím, že:",a:["výstup závisí jen na aktuálních vstupech","má paměť a hodiny","pracuje jen s čísly"],ok:0,why:"Sekvenční obvody (klopné obvody, automaty) mají paměť."},
    {q:"Poloviční sčítačka počítá přenos jako:",a:["a · b","a ⊕ b","a + b"],ok:0,why:"S = a ⊕ b, C = a · b."}
  ],
  soustavy:[
    {q:"Jedna šestnáctková číslice odpovídá bitům:",a:["4","3","8"],ok:0,why:"16 = 2<sup>4</sup>. Osmičková číslice = 3 bity."},
    {q:"0x2F v desítkové soustavě je:",a:["47","32","215"],ok:0,why:"2·16 + 15 = 47."},
    {q:"Desetinnou část čísla převádíme do dvojkové soustavy:",a:["násobením 2, celé části odshora","dělením 2, zbytky odspodu","nejde to přesně nikdy"],ok:0,why:"Celou část dělením 2 (zbytky odspodu), desetinnou násobením 2."},
    {q:"Číslo 0,1<sub>10</sub> ve dvojkové soustavě:",a:["je nekonečný periodický rozvoj","je přesně 0,1","je 0,0001"],ok:0,why:"Přesně jdou jen součty mocnin 1/2, třeba 0,5, 0,25, 0,375."},
    {q:"BCD kód čísla 25 je:",a:["0010 0101","0001 1001","0011 0010"],ok:0,why:"Každá desítková číslice zvlášť na 4 bity: 2 → 0010, 5 → 0101."},
    {q:"Největší číslo na 8 bitech bez znaménka je:",a:["255","256","127"],ok:0,why:"2<sup>8</sup> − 1."}
  ],
  integer:[
    {q:"Rozsah 8bitového čísla ve dvojkovém doplňku je:",a:["−128 … 127","−127 … 127","0 … 255"],ok:0,why:"−2<sup>n−1</sup> … 2<sup>n−1</sup> − 1."},
    {q:"Dvě reprezentace nuly (+0 a −0) má:",a:["přímý kód a jedničkový doplněk","dvojkový doplněk","posunutá reprezentace"],ok:0,why:"Proto se v praxi používá dvojkový doplněk."},
    {q:"−1 na 8 bitech ve dvojkovém doplňku je:",a:["1111 1111","1000 0001","1111 1110"],ok:0,why:"256 − 1 = 255. 1000 0001 je −1 v přímém kódu, 1111 1110 v jedničkovém doplňku."},
    {q:"Dvojkový doplněk záporného čísla dostaneš:",a:["negací bitů a přičtením 1","jen negací bitů","nastavením znaménkového bitu"],ok:0,why:"Jedničkový doplněk + 1, nebo 2<sup>n</sup> − |x|."},
    {q:"V posunuté reprezentaci s K = 128 je kód 1000 0000 hodnota:",a:["0","128","−128"],ok:0,why:"Hodnota = kód − K = 128 − 128 = 0."},
    {q:"Rozšíření 8bitového záporného čísla na 16 bitů ve dvojkovém doplňku:",a:["zleva doplnit jedničky","zleva doplnit nuly","zprava doplnit nuly"],ok:0,why:"Rozšíření znaménka kopíruje MSB."}
  ],
  aritm:[
    {q:"Přetečení (V = 1) při sčítání čísel se znaménkem nastane, když:",a:["oba sčítance mají stejné znaménko a výsledek opačné","vznikne přenos z MSB","výsledek je nula"],ok:0,why:"Přenos z MSB je příznak C, ten hlídá čísla bez znaménka."},
    {q:"Odčítání a − b se v hardwaru dělá jako:",a:["a + dvojkový doplněk b","b − a a změna znaménka","a + jedničkový doplněk b"],ok:0,why:"Stačí jedna sčítačka a invertor (+1 přes vstupní přenos)."},
    {q:"Posuv doleva o 1 bit odpovídá:",a:["násobení 2","dělení 2","přičtení 1"],ok:0,why:"Posuv doprava = dělení 2."},
    {q:"Aritmetický posuv doprava se od logického liší tím, že:",a:["zleva kopíruje znaménkový bit","zleva doplňuje nuly","posouvá o 2 bity"],ok:0,why:"Zachová znaménko, −8 >> 1 = −4."},
    {q:"Příznak Z je 1, když:",a:["je výsledek nula","je výsledek záporný","vznikl přenos"],ok:0,why:"N = záporný (MSB), C = přenos, V = přetečení se znaménkem."},
    {q:"0111 1111 + 0000 0001 v 8 bitech se znaménkem:",a:["přeteče, V = 1","nepřeteče","nastaví jen C = 1"],ok:0,why:"127 + 1 = 128 se do −128 … 127 nevejde, vyjde 1000 0000 = −128."}
  ]};
})();
window.ZQmix=function(list,n){
  const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  return sh(list).slice(0,n||list.length).map(x=>{const ord=sh(x.a.map((_,i)=>i));return {q:x.q,a:ord.map(i=>x.a[i]),ok:ord.indexOf(x.ok),why:x.why};});
};
