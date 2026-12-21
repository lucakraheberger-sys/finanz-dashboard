import {writeFileSync} from 'node:fs';
const BIN='https://data-api.binance.vision/api/v3';
const get=async u=>{const r=await fetch(u,{headers:{'User-Agent':'finanz-dashboard'}});if(!r.ok)throw new Error(u+' '+r.status);return r};
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const pool=async(a,fn,n=8)=>{let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<a.length){const x=a[i++];try{await fn(x)}catch(e){}}}))};
const Q=[['^spx','S&P 500','FOREXCOM:SPXUSD'],['^ndx','NASDAQ 100','NASDAQ:NDX'],['^dax','DAX','XETR:DAX'],['^dji','Dow Jones','FOREXCOM:DJI'],['spy.us','ETF SPY (S&P 500)','AMEX:SPY'],['qqq.us','ETF QQQ (NASDAQ 100)','NASDAQ:QQQ'],['vt.us','ETF VT (Welt)','AMEX:VT'],['xauusd','Gold (USD)','TVC:GOLD'],['xagusd','Silber (USD)','TVC:SILVER'],['cl.f','Öl WTI (USD)','TVC:USOIL'],['cb.f','Öl Brent (USD)','TVC:UKOIL'],['hg.f','Kupfer (USD)','COMEX:HG1!'],['ng.f','Erdgas (USD)','NYMEX:NG1!'],['eurusd','Euro in US-Dollar','FX:EURUSD']];
const S=[['aapl.us','Apple','NASDAQ:AAPL'],['msft.us','Microsoft','NASDAQ:MSFT'],['nvda.us','Nvidia','NASDAQ:NVDA'],['amzn.us','Amazon','NASDAQ:AMZN'],['googl.us','Alphabet','NASDAQ:GOOGL'],['meta.us','Meta','NASDAQ:META'],['tsla.us','Tesla','NASDAQ:TSLA'],['avgo.us','Broadcom','NASDAQ:AVGO'],['brk-b.us','Berkshire','NYSE:BRK.B'],['jpm.us','JPMorgan','NYSE:JPM'],['lly.us','Eli Lilly','NYSE:LLY'],['v.us','Visa','NYSE:V'],['wmt.us','Walmart','WMT'],['xom.us','Exxon','NYSE:XOM'],['ma.us','Mastercard','NYSE:MA']];
const rsi=(c,n=14)=>{let g=0,l=0;for(let i=c.length-n;i<c.length;i++){const d=c[i]-c[i-1];d>0?g+=d:l-=d}return l===0?100:100-100/(1+g/l)};
function an(c,fx,seas){const n=c.length,p=c[n-1],w=c.slice(-30),h=Math.max(...w),lo=Math.min(...w),pos=(p-lo)/(h-lo||1),r=rsi(c),t7=(p/c[n-8]-1)*100,t1=(p/c[n-2]-1)*100,m200=n>=200?avg(c.slice(-200)):null,m20=avg(c.slice(-20)),up3=c[n-1]>c[n-2]&&c[n-2]>c[n-3],rev=c[n-1]>c[n-2]&&c[n-2]>c[n-3]&&c[n-3]<c[n-7],f=v=>v.toFixed(0),f1=v=>v.toFixed(1).replace('.',','),m=v=>fx?(v/fx).toLocaleString('de-DE',{maximumFractionDigits:v/fx<10?3:0})+' €':v.toLocaleString('de-DE',{maximumFractionDigits:2});
 let k,s,t;
 if(pos>.85||r>72){k='dn';s='Abwarten: Kurs ganz oben, jetzt teuer';t=`Der Kurs steigt (${f1(t7)} % in 7 Tagen) und liegt ganz oben in der 30-Tage-Spanne (${f(pos*100)} %, RSI ${f(r)}). Er kann kurzfristig noch weiter hoch laufen, aber wer jetzt kauft, kauft am teuren Ende. Entweder jetzt mit hohem Rücksetzer-Risiko einsteigen oder auf einen Rücksetzer Richtung ${m(Math.max(m20,lo+(h-lo)*.6))} warten, das wäre der günstigere Einstieg.`}
 else if(t7>3&&up3&&pos>.5){k='up';s='Kaufen möglich: Aufwärtstrend läuft';t=`Der Kurs zieht an (${f1(t7)} % in 7 Tagen, drei Tage in Folge im Plus), RSI ${f(r)} ist noch nicht überhitzt. Jetzt noch einsteigen ist möglich. Wer den günstigsten Preis will, wartet auf einen kleinen Rücksetzer bis etwa ${m(m20)} (20-Tage-Schnitt) und riskiert, dass der Kurs ohne ihn weiterläuft.`}
 else if(t7<-5&&!rev){k='dn';s='Abwarten: Kurs fällt weiter';t=`${f1(t7)} % in 7 Tagen und noch keine Umkehr der Kerzen. Weiteres Rückgangspotenzial bis etwa ${m(lo)} (30-Tage-Tief, ${f((lo/p-1)*100)} %). Erst kaufen, wenn der Kurs dort stabil bleibt und dreht.`}
 else if(pos<.4&&r<48&&(rev||t1>1)){k='up';s='Kaufen: Umkehr aus günstiger Zone';t=`Der Kurs liegt im unteren Bereich der 30 Tage (${f(pos*100)} %, RSI ${f(r)}) und dreht nach oben. Günstiger Einstieg. Ziel nach oben: ${m(h)} (30-Tage-Hoch), Risiko: Rückfall unter ${m(lo)}.`}
 else if(t1<-2){k='dn';s='Abwarten: Kurs rutscht ab';t=`Heute ${f1(t1)} %. Der Kurs gibt nach, ein günstigerer Einstieg ist wahrscheinlich. Warten, bis die Abwärtsbewegung stoppt, mögliches Ziel nach unten ${m(Math.max(lo,p*.95))}.`}
 else{k='mut';s='Neutral: nichts Spannendes';t=`Kein klares Signal (RSI ${f(r)}, ${f(pos*100)} % der 30-Tage-Spanne, ${f1(t7)} % in 7 Tagen). Kaufen ist möglich, Warten kostet nichts. Günstig wird es nahe ${m(lo)}, teuer nahe ${m(h)}.`}
 if(m200)t+=` Der Kurs liegt ${p>m200?'über':'unter'} dem 200-Tage-Schnitt (${m(m200)}): ${p>m200?'langfristig intakter Aufwärtstrend.':'langfristig eher schwache Phase.'}`;
 if(seas!=null)t+=` Saisonal: im ${MON[new Date().getMonth()]} lief der Coin in den Vorjahren im Schnitt ${seas>=0?'+':''}${seas.toFixed(1).replace('.',',')} %.`;
 return{k,s,r:t}}
async function seas(s){const k=await (await get(`${BIN}/klines?symbol=${s}USDT&interval=1M&limit=72`)).json(),mo=new Date().getUTCMonth(),a=k.slice(0,-1).filter(x=>new Date(x[0]).getUTCMonth()===mo).map(x=>(x[4]/x[1]-1)*100);return a.length>=2?avg(a):null}
async function quotes(L){const r=await get('https://stooq.com/q/l/?s='+L.map(x=>x[0]).join('+')+'&f=sd2t2ohlcv&h&e=csv'),rows=(await r.text()).trim().split('\n').slice(1).map(l=>l.split(','));
 const o=L.map(x=>{const q=rows.find(a=>a[0].toLowerCase()===x[0]);if(!q)return null;const op=+q[3],c=+q[6];return isNaN(op)||isNaN(c)?null:{n:x[1],c:x[2],p:c,ch:(c/op-1)*100,sy:x[0]}}).filter(Boolean);
 await pool(o,async x=>{const t=await (await get(`https://stooq.com/q/d/l/?s=${x.sy}&i=d`)).text(),c=t.trim().split('\n').slice(1).map(l=>+l.split(',')[4]).filter(v=>v>0).slice(-300);if(c.length<40)throw 0;x.g=an(c,null,null)});
 o.forEach(x=>delete x.sy);return o}
async function rss(u,src){const x=await (await get(u)).text(),o=[];for(const m of x.matchAll(/<item>([\s\S]*?)<\/item>/g)){const b=m[1],g=t=>(b.match(new RegExp('<'+t+'[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</'+t+'>'))||[])[1];let t=(g('title')||'').trim();const d=Date.parse(g('pubDate')),gn=src==='GN';if(!t||!g('link'))continue;if(gn)t=t.replace(/\s+-\s+[^-]+$/,'');o.push({t,u:g('link').trim(),s:gn?(g('source')||'Google News'):src,d:isNaN(d)?Date.now():d,x:gn?'':(g('description')||'').replace(/<[^>]+>/g,'').replace(/&[a-z#0-9]+;/g,' ').trim().slice(0,220)})}return o}
const uniq=a=>{const s=new Set();return a.filter(x=>!s.has(x.t)&&s.add(x.t)).sort((a,b)=>b.d-a.d)};
const GN=q=>'https://news.google.com/rss/search?q='+encodeURIComponent(q)+'&hl=de&gl=DE&ceid=DE:de';
const FEEDS=[['CoinDesk','https://www.coindesk.com/arc/outboundfeeds/rss/'],['Cointelegraph','https://cointelegraph.com/rss'],['Decrypt','https://decrypt.co/feed'],['CryptoSlate','https://cryptoslate.com/feed/'],['Bitcoin Magazine','https://bitcoinmagazine.com/.rss/full/'],['GN','Krypto Nachrichten']];
const TOP={bitcoin:'Bitcoin Kurs',ethereum:'Ethereum Kurs',solana:'Solana Kurs',xrp:'XRP Ripple Kurs',gold:'Goldpreis',silber:'Silberpreis',oel:'Ölpreis Brent',kupfer:'Kupferpreis',eurusd:'Euro Dollar Wechselkurs'};
const PP=['Elon Musk Krypto','Donald Trump Bitcoin Krypto','Trump Familie Krypto','Michael Saylor Bitcoin','Vitalik Buterin','Justin Sun Tron','Arthur Hayes','Brian Armstrong Coinbase','Changpeng Zhao Binance','Jensen Huang Nvidia','Jerome Powell Fed Zinsen','Larry Fink BlackRock Bitcoin','Jamie Dimon Bitcoin','Cathie Wood Bitcoin','Paul Atkins SEC Krypto','Scott Bessent Krypto','Mark Zuckerberg Meta','Brad Garlinghouse Ripple','Anatoly Yakovenko Solana','Mike Novogratz','Christine Lagarde EZB'];
const ok=(p,d)=>p.catch(e=>{console.log('Fehler',e.message);return d});
const [q,st]=await Promise.all([ok(quotes(Q),[]),ok(quotes(S),[])]);
const news=uniq((await Promise.all(FEEDS.map(f=>ok(f[0]==='GN'?rss(GN(f[1]),'GN'):rss(f[1],f[0]),[])))).flat()).slice(0,80);
const top={};await Promise.all(Object.entries(TOP).map(async([k,v])=>{top[k]=uniq(await ok(rss(GN(v),'GN'),[])).slice(0,8)}));
const ppl=uniq((await Promise.all(PP.map(v=>ok(rss(GN(v),'GN'),[]).then(a=>a.map(x=>({...x,p:v})))))).flat()).slice(0,60);
const sg={};
try{const fx=+(await (await get(BIN+'/ticker/price?symbol=EURUSDT')).json()).price;
 let syms=['BTC','ETH','SOL','XRP','LINK','AVAX','BNB','ADA','DOGE','NEAR','DOT','TRX'];
 try{syms=(await (await get('https://api.coingecko.com/api/v3/coins/markets?vs_currency=eur&order=market_cap_desc&per_page=100')).json()).map(x=>x.symbol.toUpperCase())}catch(e){console.log('CoinGecko Fehler')}
 await pool([...new Set(syms)],async s=>{const k=await (await get(`${BIN}/klines?symbol=${s}USDT&interval=1d&limit=300`)).json(),c=k.map(x=>+x[4]);if(c.length<40)throw 0;sg[s]=an(c,fx,await seas(s).catch(()=>null))})}catch(e){console.log('Signal Fehler',e.message)}
writeFileSync('data.json',JSON.stringify({t:new Date().toISOString(),q,st,news,top,ppl,sg}));
console.log('ok',q.length,st.length,news.length,ppl.length,Object.keys(sg).length);
