/* Emanet — portföy, bütçe ve zekât defteri. Tek dosya, bağımlılık: js/vendor/supabase.js (isteğe bağlı). */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const todayISO=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const LS="emanet-state-v1",MK="emanet-market-v1",FXK="emanet-fx-v1",WK="emanet-watch-v1",OWN="emanet-owner",GUEST="emanet-guest";
const CFG=window.EMANET_CONFIG||{};
const APP_VERSION="3.54";

const KINDS={hisse:"Hisse (BIST)",abd:"ABD hissesi",fon:"Yatırım fonu (TEFAS)",ppf:"Para piyasası fonu",altin:"Altın",gumus:"Gümüş",doviz:"Döviz",kripto:"Kripto",nakit:"Nakit",mevduat:"Mevduat / katılım hesabı",bes:"BES",emlak:"Gayrimenkul",diger:"Diğer"};
const CASH_LBL="Nakit (bütçe)";
const KIND_COLOR={hisse:"--c2",abd:"--c8",fon:"--c5",ppf:"--c3",altin:"--c1",gumus:"--c7",doviz:"--c9",kripto:"--c6",nakit:"--c3",mevduat:"--c10",bes:"--c4",emlak:"--c6",diger:"--c7"};
const PRICED=["hisse","abd","fon","ppf","kripto","diger"];
const FUNDS=["fon","ppf"];
/* açılır listeden seçilen hazır ürünler: [kod, ad, market.gold anahtarı] */
const PRESETS={
  altin:[["GAU","Gram altın","gram"],["CEYREK","Çeyrek altın","ceyrek"],["YARIM","Yarım altın","yarim"],["TAM","Tam altın","tam"],["CUM","Cumhuriyet altını","cumhuriyet"],["RESAT","Reşat altın","resat"],["HAMIT","Hamit altın","hamit"],["ATA","Ata altın","ata"],["AZIZ","Aziz altın","aziz"],["22AYAR","22 ayar altın / bilezik (gram)","ayar22"],["18AYAR","18 ayar altın (gram)","ayar18"],["14AYAR","14 ayar altın (gram)","ayar14"]],
  gumus:[["GUMUS","Gram gümüş","gumus"]],
  doviz:Object.entries({USD:"Amerikan doları",EUR:"Euro",GBP:"İngiliz sterlini",CHF:"İsviçre frangı",RUB:"Rus rublesi",SAR:"Suudi riyali",JPY:"Japon yeni",AED:"BAE dirhemi",CAD:"Kanada doları",AUD:"Avustralya doları",CNY:"Çin yuanı",KWD:"Kuveyt dinarı",QAR:"Katar riyali",AZN:"Azerbaycan manatı",DKK:"Danimarka kronu",SEK:"İsveç kronu",NOK:"Norveç kronu",GEL:"Gürcistan larisi",BGN:"Bulgar levası",RON:"Romen leyi",KZT:"Kazak tengesi"}).map(([c,n])=>[c,n,null])
};
/* yazdıkça öneri listeleri */
const SUGG={
  hisse:[["THYAO","Türk Hava Yolları"],["ASELS","Aselsan"],["GARAN","Garanti BBVA"],["AKBNK","Akbank"],["YKBNK","Yapı Kredi"],["ISCTR","İş Bankası (C)"],["HALKB","Halkbank"],["VAKBN","Vakıfbank"],["TSKB","TSKB"],["KCHOL","Koç Holding"],["SAHOL","Sabancı Holding"],["AGHOL","Anadolu Grubu Holding"],["DOHOL","Doğan Holding"],["ALARK","Alarko Holding"],["TKFEN","Tekfen Holding"],["BIMAS","BİM Mağazalar"],["MGROS","Migros"],["SOKM","Şok Marketler"],["ULKER","Ülker"],["AEFES","Anadolu Efes"],["CCOLA","Coca-Cola İçecek"],["EREGL","Ereğli Demir Çelik"],["KRDMD","Kardemir (D)"],["BRSAN","Borusan Boru"],["TUPRS","Tüpraş"],["PETKM","Petkim"],["SISE","Şişecam"],["SASA","Sasa Polyester"],["HEKTS","Hektaş"],["GUBRF","Gübre Fabrikaları"],["FROTO","Ford Otosan"],["TOASO","Tofaş"],["DOAS","Doğuş Otomotiv"],["OTKAR","Otokar"],["TTRAK","Türk Traktör"],["ARCLK","Arçelik"],["VESTL","Vestel"],["PGSUS","Pegasus"],["TAVHL","TAV Havalimanları"],["TCELL","Turkcell"],["TTKOM","Türk Telekom"],["ENKAI","Enka İnşaat"],["EKGYO","Emlak Konut GYO"],["ENJSA","Enerjisa"],["AKSEN","Aksa Enerji"],["ZOREN","Zorlu Enerji"],["ODAS","Odaş Elektrik"],["ASTOR","Astor Enerji"],["EUPWR","Europower Enerji"],["CWENE","CW Enerji"],["ALFAS","Alfa Solar"],["GESAN","Girişim Elektrik"],["KONTR","Kontrolmatik"],["MIATK","Mia Teknoloji"],["REEDR","Reeder Teknoloji"],["LOGO","Logo Yazılım"],["KAREL","Karel Elektronik"],["CIMSA","Çimsa"],["OYAKC","Oyak Çimento"],["ISMEN","İş Yatırım"],["MAVI","Mavi Giyim"],["KCAER","Kocaer Çelik"]],
  abd:[["AAPL","Apple"],["MSFT","Microsoft"],["NVDA","NVIDIA"],["AMZN","Amazon"],["GOOGL","Alphabet (A)"],["META","Meta Platforms"],["TSLA","Tesla"],["AVGO","Broadcom"],["AMD","Advanced Micro Devices"],["INTC","Intel"],["QCOM","Qualcomm"],["MU","Micron"],["TSM","TSMC"],["ASML","ASML"],["ORCL","Oracle"],["CRM","Salesforce"],["ADBE","Adobe"],["IBM","IBM"],["PLTR","Palantir"],["NFLX","Netflix"],["UBER","Uber"],["SHOP","Shopify"],["BRK.B","Berkshire Hathaway (B)"],["JPM","JPMorgan Chase"],["V","Visa"],["MA","Mastercard"],["KO","Coca-Cola"],["PEP","PepsiCo"],["JNJ","Johnson & Johnson"],["PG","Procter & Gamble"],["WMT","Walmart"],["COST","Costco"],["DIS","Walt Disney"],["NKE","Nike"],["BA","Boeing"],["LPTH","LightPath Technologies"],["SPY","SPDR S&P 500 ETF"],["VOO","Vanguard S&P 500 ETF"],["QQQ","Invesco QQQ (Nasdaq 100)"],["VTI","Vanguard Total Stock Market ETF"]],
  kripto:[["BTC","Bitcoin"],["ETH","Ethereum"],["SOL","Solana"],["XRP","XRP"],["BNB","BNB"],["ADA","Cardano"],["DOGE","Dogecoin"],["AVAX","Avalanche"],["DOT","Polkadot"],["LINK","Chainlink"],["USDT","Tether"]]
};
const trLow=s=>String(s||"").toLocaleLowerCase("tr");
/* Kategoriler: hazır liste başlangıçtır; kullanıcı ekleyip çıkarabilir, sıralayabilir (ayarlarda cats alanında tutulur). */
const DEF_CATS={in:["Maaş","Ek ödemeler (kurs, görev, ikramiye)","Yan gelir","Kira geliri","Yatırım getirisi","Hediye","Diğer gelir"],
  out:["Kira & aidat","Faturalar","Market & mutfak","Kredi kartı harcaması","Kredi / taksit","Ulaşım & araç","Eğitim","Sağlık","Çocuk","Giyim","Ev & eşya","Dışarıda yemek & eğlence","Abonelikler","Hediye","Yardım & sadaka","Diğer gider"],
  save:["Birikim","Altın","Fon ve yatırım","Döviz","Acil durum fonu","BES"]};
const catList=t=>{const c=state&&state.settings&&state.settings.cats;return c&&Array.isArray(c[t])&&c[t].length?c[t]:DEF_CATS[t]};
/* alt kategoriler (yalnız gider): hazır liste yalnızca Faturalar için; kullanıcı her gider kategorisine ekleyip çıkarabilir (ayarlar: subs) */
const DEF_SUBS={"Faturalar":["Telefon","İnternet","Su","Doğalgaz","Elektrik","ChatGPT","Claude","Netflix"]};
const subList=c=>{const m=state&&state.settings&&state.settings.subs;return m&&Array.isArray(m[c])?m[c]:(DEF_SUBS[c]||[])};
function subsSet(c,l){const st=S();st.subs=st.subs||{};st.subs[c]=l}
/* sabit ödeme adından alt kategori: "İnternet" → İnternet, "Elektrik faturası" → Elektrik */
const subFor=(c,name)=>{const n=trLow(name||"");return n?subList(c).find(x=>{const k=trLow(x);return n===k||n.startsWith(k+" ")||n.startsWith(k)}):undefined};
const CATS={get in(){return catList("in")},get out(){return catList("out")},get save(){return catList("save")}};
const CAT_MAP={"Kira":"Kira & aidat","Market":"Market & mutfak","Ulaşım":"Ulaşım & araç","Ev":"Ev & eşya","Eğlence":"Dışarıda yemek & eğlence","Sadaka / Bağış":"Yardım & sadaka","Abonelik":"Abonelikler","Satış":"Yan gelir","Temettü / Faiz dışı getiri":"Yatırım getirisi","Diğer":null};

/* para birimleri: ilk üçü gösterim birimi olabilir; diğerleri varlık ve işlemlerde kullanılır, kuru otomatik gelir (bulunamazsa ayarlardan elle) */
const FX_NAMES={USD:"Amerikan doları",EUR:"Euro",GBP:"İngiliz sterlini",CHF:"İsviçre frangı",JPY:"Japon yeni",RUB:"Rus rublesi",SAR:"Suudi riyali",AED:"BAE dirhemi",CAD:"Kanada doları",AUD:"Avustralya doları",CNY:"Çin yuanı",DKK:"Danimarka kronu",SEK:"İsveç kronu",NOK:"Norveç kronu",KWD:"Kuveyt dinarı",QAR:"Katar riyali",AZN:"Azerbaycan manatı",GEL:"Gürcistan larisi",BGN:"Bulgar levası",RON:"Romen leyi",KZT:"Kazak tengesi"};
const CURS=["TRY","USD","EUR",...Object.keys(FX_NAMES).filter(c=>c!=="USD"&&c!=="EUR")],CURS_BASE=["TRY","USD","EUR"];
/* kullanılan dövizler: varlıklar, TL cinsinden döviz varlıkları ve işlemler */
function fxInUse(){const o=new Set();(state.portfolios||[]).forEach(p=>p.holdings.forEach(h=>{if(h.cur&&h.cur!=="TRY"&&!isG(h.cur))o.add(h.cur);if(h.kind==="doviz"){const u=(h.symbol||"").toUpperCase();if(FX_NAMES[u])o.add(u)}}));
  (state.tx||[]).forEach(t=>{if(t.cur&&t.cur!=="TRY"&&FX_NAMES[t.cur])o.add(t.cur)});return CURS.filter(c=>o.has(c))}
const CUR_OPTS=CURS.map(c=>[c,c==="TRY"?"TRY · Türk lirası":c+" · "+FX_NAMES[c]]);
/* Borç/alacak için ek birimler: altın ve gümüş adet/gram olarak tutulur, TL karşılığı güncel fiyattan hesaplanır */
const DUNITS={gram:["Gram altın","gr altın"],ayar22:["22 ayar altın (gram)","gr 22 ayar"],ceyrek:["Çeyrek altın","çeyrek"],yarim:["Yarım altın","yarım"],tam:["Tam altın","tam"],cumhuriyet:["Cumhuriyet altını","cumhuriyet"],ata:["Ata altın","ata"],resat:["Reşat altın","reşat"],hamit:["Hamit altın","hamit"],gumus:["Gram gümüş","gr gümüş"]};
const DEBT_UNITS=[["TRY","TL"],["USD","Dolar"],["EUR","Euro"],...Object.entries(DUNITS).map(([k,v])=>["G:"+k,v[0]])];
const isG=c=>typeof c==="string"&&c.slice(0,2)==="G:";
const unitName=c=>isG(c)?(DUNITS[c.slice(2)]||[c])[0]:c;
const HM=["Muharrem","Safer","Rebiülevvel","Rebiülahir","Cemaziyelevvel","Cemaziyelahir","Recep","Şaban","Ramazan","Şevval","Zilkade","Zilhicce"];
const COINS=[["cumhuriyet","Cumhuriyet altını"],["hamit","Hamit lira"],["aziz","Aziz lira"],["resat","Reşat lira"]];
const MONTHS=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];

/* hicri takvim */
let HCAL="islamic-umalqura";
try{if(new Intl.DateTimeFormat("en-u-ca-islamic-umalqura").resolvedOptions().calendar!=="islamic-umalqura")HCAL="islamic"}catch(e){HCAL="islamic"}
const HF=new Intl.DateTimeFormat("en-US-u-ca-"+HCAL+"-nu-latn",{year:"numeric",month:"numeric",day:"numeric",timeZone:"UTC"});
/* Diyanet takvimi (data/hicri.json, günlük): hicri ay başlarının miladi günleri. Tabloda olan tarihler Diyanet'e göre,
   olmayanlar (çok eski / ileri tarihler) tarayıcının Ümmü'l-Kura takvimine göre hesaplanır. */
let HTAB=(()=>{try{return JSON.parse(localStorage.getItem("emanet-hicri")||"null")}catch(e){return null}})();
function hTab(){if(!HTAB||!HTAB.starts)return null;if(!HTAB._s)HTAB._s=Object.entries(HTAB.starts).map(([k,v])=>{const[y,m]=k.split("-").map(Number);return{y,m,s:v}}).sort((a,b)=>a.s.localeCompare(b.s));return HTAB._s}
function hTabFind(iso){const L=hTab();if(!L)return null;let i=-1;for(let k=0;k<L.length&&L[k].s<=iso;k++)i=k;if(i<0)return null;
  const b=L[i],nx=L[i+1],d=Math.round((Date.parse(iso)-Date.parse(b.s))/864e5)+1,nm=b.m===12?[b.y+1,1]:[b.y,b.m+1];
  if(nx&&nx.y===nm[0]&&nx.m===nm[1])return iso<nx.s?{y:b.y,m:b.m,d}:null;
  return d<=29?{y:b.y,m:b.m,d}:null}
async function loadHicri(){for(const u of marketUrls().map(x=>x.replace("market.json","hicri.json"))){try{const d=await getJSON(u);if(d&&d.starts){const ch=!HTAB||JSON.stringify(HTAB.starts)!==JSON.stringify(d.starts);HTAB=d;try{localStorage.setItem("emanet-hicri",JSON.stringify(d))}catch(e){}if(ch&&ready)renderSoon();return}}catch(e){}}}
function toH(iso){const t=hTabFind(iso);if(t)return t;const p=HF.formatToParts(new Date(iso+"T00:00:00Z"));const g=t=>+((p.find(x=>x.type===t)||{}).value||"").replace(/\D/g,"");return{y:g("year"),m:g("month"),d:g("day")}}
function fromH(y,m,d){
  {const L=hTab(),b=L&&L.find(x=>x.y===y&&x.m===m);if(b){const iso=new Date(Date.parse(b.s)+(d-1)*864e5).toISOString().slice(0,10),h=hTabFind(iso);if(h&&h.y===y&&h.m===m&&h.d===d)return iso;if(d>29)return fromH(y,m,29)}}
  const ap=Date.UTC(622,6,16)+((y-1)*354.36667+(m-1)*29.5306+(d-1))*864e5;
  for(let k=0;k<=50;k++)for(const s of k?[k,-k]:[0]){const iso=new Date(ap+s*864e5).toISOString().slice(0,10);const h=toH(iso);if(h.y===y&&h.m===m&&h.d===d)return iso}
  return d>29?fromH(y,m,29):null;
}
const fmtH=iso=>{if(!iso)return"";const h=toH(iso);return h.d+" "+HM[h.m-1]+" "+h.y};
const defaultSettings=()=>({theme:"system",accent:"kobalt",fontSize:"m",compact:false,base:"TRY",rates:{USD:44,EUR:51},goldGram:0,coins:{cumhuriyet:0,hamit:0,aziz:0,resat:0},ratesUpdated:null,autoPrices:true,feeRate:0,tone:"gri",nisabGram:96,hawlH:null,hawlStart:"",hawlSet:true,zakatRecv:true,zakatDebt:true,zakatKinds:{hisse:true,abd:true,fon:true,ppf:true,altin:true,gumus:true,doviz:true,kripto:true,nakit:true,mevduat:true,bes:false,emlak:false,diger:true},hide:false,start:"ozet"});
const emptyState=()=>({v:1,updatedAt:0,settings:defaultSettings(),portfolios:[],tx:[],debts:[],zakatPaid:[],cards:[],recurring:[],goals:[],alerts:[],budgets:{}});

let ufe=null,tufe=null;
let fxhist={}, market=null, lastWatch="[]", fxBusy=false;
let sb=null, sbUser=null;
try{fxhist=JSON.parse(localStorage.getItem(FXK)||"{}")||{}}catch(e){}
try{market=JSON.parse(localStorage.getItem(MK)||"null");if(market&&market.gold)goldDerive(market.gold)}catch(e){}
try{lastWatch=localStorage.getItem(WK)||"[]"}catch(e){}
let state=null, ready=false, mode="pending", saving=false, pendingSave=false, saveTimer=null, lastLocalWrite=0;
let view={ozPf:(()=>{try{localStorage.removeItem("emanet-ozpf")}catch(e){}return null})(),   // açılışta her zaman ana portföy; seçim yalnızca açık kaldığı sürece
tab:"ozet",pf:null,owner:"all",zOwner:null,month:todayISO().slice(0,7),txType:"all",debtDir:"lent"};

function normalize(s){
  const e=emptyState(); s=Object.assign(e,s||{});
  s.settings=Object.assign(defaultSettings(),s.settings||{});
  s.settings.rates=Object.assign({USD:44,EUR:51},s.settings.rates||{});
  s.settings.zakatKinds=Object.assign(defaultSettings().zakatKinds,s.settings.zakatKinds||{});
  s.settings.coins=Object.assign({cumhuriyet:0,hamit:0,aziz:0,resat:0},s.settings.coins||{});
  if(!s.settings.nisabGramSet){s.settings.nisabGram=96;s.settings.nisabGramSet=true}
  if(!s.settings.hawlSet){s.settings.hawlH=null;s.settings.hawlStart="";s.settings.hawlSet=true}
  if(s.settings.hawlH&&!s.settings.hawlH.y)s.settings.hawlH=null;
  if(!s.settings.hawlBy){s.settings.hawlBy={};if(s.settings.hawlH)s.settings.hawlBy[s.settings.mainOwner||"Ben"]=s.settings.hawlH}
  s.settings.hawlH=null;
  // BIST kodları en az 4 karakterdir; "hisse" olarak girilmiş 3 karakterli kodlar TEFAS fonudur
  (s.portfolios||[]).forEach(p=>(p.holdings||[]).forEach(h=>{if(h&&h.kind==="hisse"&&/^[A-Za-z0-9]{3}$/.test((h.symbol||"").trim()))h.kind="fon"}));
  ["portfolios","tx","debts","zakatPaid","cards","recurring","goals","alerts"].forEach(k=>{if(!Array.isArray(s[k]))s[k]=[]});
  if(!s.hist||typeof s.hist!=="object"||Array.isArray(s.hist))s.hist={};
  if(!s.budgets||typeof s.budgets!=="object")s.budgets={};
  s.tx.forEach(t=>{if(t.cat in CAT_MAP)t.cat=CAT_MAP[t.cat]||(t.type==="in"?"Diğer gelir":"Diğer gider")});
  s.portfolios.forEach(p=>{if(!Array.isArray(p.holdings))p.holdings=[];if(!p.owner)p.owner=s.settings.mainOwner||"Ben";if(p.inSummary===undefined)p.inSummary=true;
    p.holdings.forEach(h=>{if(h.kind==="hisse"&&h.cur==="USD")h.kind="abd";if(+h.qty>0&&+h.qty<=1e-8)h.qty=0;try{dustFix(h)}catch(e){}
      if(h.kind==="bes"&&!h.bes){const pr=(+h.qty||0)*(+h.cost||0),v=(+h.qty||0)*(+h.price||0);h.bes={principal:pr,gain:v-pr,state:0,stateGain:0};h.qty=1;h.cost=pr;h.price=v;h.trades=[]}})});
  s.debts.forEach(d=>{if(!Array.isArray(d.payments))d.payments=[]});
  /* zekât portföy bazında: kişi bazlı eski kayıtları portföye taşı */
  {const mo=s.settings.mainOwner||"Ben",own=p=>p.owner||mo;
   const pfFor=o=>{const m=s.portfolios.find(p=>p.id===s.settings.mainPf);if(m&&own(m)===o)return m.id;const f=s.portfolios.find(p=>own(p)===o);return f?f.id:(m||s.portfolios[0]||{}).id};
   if(!s.settings.hawlPf){s.settings.hawlPf={};Object.entries(s.settings.hawlBy||{}).forEach(([o,v])=>{const id=pfFor(o);if(id&&v)s.settings.hawlPf[id]=v})}
   s.zakatPaid.forEach(z=>{if(!z.pf)z.pf=pfFor(z.owner||mo)});
   const mp=(s.portfolios.find(p=>p.id===s.settings.mainPf)||s.portfolios[0]||{}).id;
   s.debts.forEach(d=>{if(!d.pf&&mp)d.pf=mp})}
  /* takip listesindeki mükerrer kayıtlar: aynı kod iki kez, kripto adının yazıldığı kopya (ETHEREUM → ETH),
     fon olarak da tutulan kodun hisse/ABD kopyası. Yalnızca takip listesinden düşer; varlıklara dokunulmaz. */
  if(Array.isArray(s.follow)&&s.follow.length){const AL={BITCOIN:"BTC",ETHEREUM:"ETH",RIPPLE:"XRP",SOLANA:"SOL",DOGECOIN:"DOGE",CARDANO:"ADA",TETHER:"USDT"},seen=new Set(),has=new Set(s.follow.map(f=>f.k+":"+f.s));
    (s.portfolios||[]).forEach(p=>(p.holdings||[]).forEach(h=>{if(h.symbol)has.add(h.kind+":"+String(h.symbol).toUpperCase().trim())}));
    s.follow=s.follow.filter(f=>{const k=f.k+":"+f.s;if(seen.has(k))return false;seen.add(k);
      if(f.k==="kripto"&&AL[f.s]&&has.has("kripto:"+AL[f.s]))return false;
      if((f.k==="hisse"||f.k==="abd")&&(has.has("fon:"+f.s)||has.has("ppf:"+f.s)))return false;return true})}
  return s;
}
try{const c=localStorage.getItem(LS);if(c){state=normalize(JSON.parse(c));view.tab=state.settings.start||"ozet"}}catch(e){}

/* ---------- money ---------- */
const S=()=>state.settings;
const AUTO=()=>S().autoPrices!==false&&!!market;
const rate=c=>{if(c==="TRY")return 1;if(isG(c)){const v=market&&market.gold&&+market.gold[c.slice(2)];return v>0?v:+S().rates[c]||0}if(AUTO()&&market.fx&&+market.fx[c]>0)return +market.fx[c];return +S().rates[c]||0};
const GOLDMAP=[["GAU","gram"],["GRAM","gram"],["CUM","cumhuriyet"],["CUMHURIYET","cumhuriyet"],["RESAT","resat"],["REŞAT","resat"],["HAMIT","hamit"],["AZIZ","aziz"],["ATA","ata"],["CEYREK","ceyrek"],["ÇEYREK","ceyrek"],["YARIM","yarim"],["TAM","tam"],["22AYAR","ayar22"],["BILEZIK","ayar22"],["18AYAR","ayar18"],["14AYAR","ayar14"]];
/* ayar altın: kaynakta fiyatı yoksa gram (24 ayar) fiyatı ve milyemden hesaplanır */
const AYAR={ayar22:.916,ayar18:.750,ayar14:.585};
function goldDerive(g){if(g&&+g.gram>0)for(const[k,f]of Object.entries(AYAR))if(!(+g[k]>0)||g["_"+k])g[k]=+(g.gram*f).toFixed(2),g["_"+k]=1;return g}
function goldKey(h){const sy=(h.symbol||"").toUpperCase().trim();const f=GOLDMAP.find(([k])=>k===sy);if(f)return f[1];
  const n=(h.name||"").toLocaleLowerCase("tr");if(/22\s*ayar|bilezik/.test(n))return"ayar22";if(/18\s*ayar/.test(n))return"ayar18";if(/14\s*ayar/.test(n))return"ayar14";if(n.includes("gram"))return"gram";if(n.includes("çeyrek"))return"ceyrek";if(n.includes("yarım"))return"yarim";if(n.includes("cumhuriyet"))return"cumhuriyet";if(n.includes("reşat"))return"resat";if(n.includes("hamit"))return"hamit";if(n.includes("aziz"))return"aziz";if(n.includes("ata"))return"ata";if(n.includes("tam"))return"tam";return null}
function effPrice(h){
  if(AUTO()){
    if(h.kind==="altin"){const k=goldKey(h);const v=k&&market.gold&&+market.gold[k];if(v>0&&h.cur==="TRY")return{p:v,auto:true}}
    if(h.kind==="gumus"){const v=market.gold&&+market.gold.gumus;if(v>0&&h.cur==="TRY")return{p:v,auto:true}}
    // TL cinsinden tutulan döviz (ör. "USD · 140 adet · birim fiyatı TL"): birim fiyatı güncel kurdur
    if(h.kind==="doviz"&&h.cur==="TRY"){const u=(h.symbol||h.name||"").toLocaleUpperCase("tr");const c=CURS.find(x=>x!=="TRY"&&new RegExp("\\b"+x+"\\b").test(u))||(/DOLAR/.test(u)?"USD":/EURO/.test(u)?"EUR":/STERL|POUND/.test(u)?"GBP":/RUBLE/.test(u)?"RUB":/R[İI]YAL/.test(u)?"SAR":"");const v=c&&market.fx&&+market.fx[c];if(v>0)return{p:v,auto:true}}
    const sy=(h.symbol||"").toUpperCase().trim();
    const q=market.quotes&&sy&&(market.quotes[h.kind+":"+sy]||(h.kind==="abd"?market.quotes["hisse:"+sy]:null));
    if(q&&+q.p>0&&(!q.cur||q.cur===h.cur))return{p:+q.p,auto:true,t:q.t};
  }
  return{p:+h.price||0,auto:false};
}
const toBase=(a,c)=>{const r=rate(c||"TRY"),b=rate(S().base);return b?(+a||0)*r/b:0};
function fmt(v,cur,opts={}){
  cur=cur||S().base;
  if(S().hide&&!opts.show) return "••••";
  if(isG(cur))return(v<0?"−":"")+fmtN(Math.abs(v||0),3)+" "+(DUNITS[cur.slice(2)]||[0,cur])[1];
  const a=Math.abs(v), d=opts.dec!=null?opts.dec:(a>=1000||Math.abs(a-Math.round(a))<1e-9?0:2);
  try{return new Intl.NumberFormat("tr-TR",{style:"currency",currency:cur,minimumFractionDigits:d,maximumFractionDigits:d}).format(v||0).replace(/^-/,"−")}catch(e){return (v||0).toFixed(d)+" "+cur}
}
const fmtN=(v,d=2)=>new Intl.NumberFormat("tr-TR",{maximumFractionDigits:d}).format(v||0);
const fmtPct=v=>(v>0.04?"+":v<-0.04?"−":"")+"%"+new Intl.NumberFormat("tr-TR",{maximumFractionDigits:1,minimumFractionDigits:1}).format(Math.abs(v||0));
const fmtDate=d=>{if(!d)return"";const x=new Date(d+"T00:00:00");return x.toLocaleDateString("tr-TR",{day:"numeric",month:"short",year:x.getFullYear()!==new Date().getFullYear()?"numeric":undefined})};
const daysBetween=(a,b)=>Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/864e5);

/* ---------- calcs ---------- */
const hVal=h=>toBase((+h.qty||0)*effPrice(h).p,h.cur);
function fxOf(h,c){if(c==="TRY")return 1;if(h.fxAt&&+h.fxAt[c]>0)return +h.fxAt[c];return rate(c)}
function costIn(h,c){const raw=(+h.qty||0)*(+h.cost||0);if(c===h.cur)return raw;const tl=raw*fxOf(h,h.cur);return tl/(fxOf(h,c)||1)}
const hCost=h=>toBase(costIn(h,"TRY"),"TRY");
/* alınan temettü ve kâr payları (net): toplam getiriye eklenir */
const hDiv=h=>+h.divs>0?toBase(+h.divs,h.cur):0;
const divOf=list=>list.reduce((a,h)=>a+hDiv(h),0);
const gramPrice=()=>AUTO()&&market.gold&&+market.gold.gram>0?+market.gold.gram:goldInfo().gram;
function eqv(baseVal){const tl=baseVal*rate(S().base);const g=gramPrice();return{USD:rate("USD")?tl/rate("USD"):0,EUR:rate("EUR")?tl/rate("EUR"):0,g:g?tl/g:0}}
/* TL ve dolar bazında kâr/zarar: dolar maliyeti her alımın kendi günündeki kurla */
/* ---------- günlük kâr/zarar ----------
   state.day: bugünün ve bir önceki kayıt gününün birim değerleri (TL) ve dolar kuru.
   Günlük K/Z = miktar × (şimdiki birim değer − önceki günün birim değeri). Bugün alınan varlıkta baz, alış maliyetidir. */
function dayRoll(){
  const d=todayISO();let ch=false;
  const D=state.day=state.day&&state.day.cur?state.day:{d,cur:{},ref:null};
  if(D.d!==d){if(Object.keys(D.cur).length)D.ref={d:D.d,h:D.cur};D.d=d;D.cur={};ch=true}
  const usd=+rate("USD").toFixed(4),live=new Set();
  state.portfolios.forEach(p=>p.holdings.forEach(h=>{if(!(+h.qty>0))return;live.add(h.id);
    const u=+(effPrice(h).p*rate(h.cur)).toFixed(6),o=D.cur[h.id];
    const a=effPrice(h).auto?1:0;if(!o||o.u!==u||o.s!==usd||o.a!==a){D.cur[h.id]={u,s:usd,a};ch=true}}));
  Object.keys(D.cur).forEach(id=>{if(!live.has(id)){delete D.cur[id];ch=true}});
  return ch;
}
const dayRef=()=>state.day&&state.day.ref&&state.day.d===todayISO()?state.day.ref:null;
/* Önceki günün kapanışı (fiyat dalındaki data/close.json): sunucu her 10 dakikada yazar, cihazın o gün açılıp açılmamasına bağlı değildir.
   Varlık için kapanış fiyatı varsa günlük K/Z ondan hesaplanır; yoksa cihazda tutulan son görülen değere düşülür. */
let closeD=null;
const closeOK=()=>closeD&&closeD.prev&&closeD.prev.p&&closeD.d===todayISO()?closeD.prev:null;
function closeKey(h){
  if(h.kind==="altin"){const k=goldKey(h);return k&&h.cur==="TRY"?["gold:"+k]:[]}
  if(h.kind==="gumus")return h.cur==="TRY"?["gold:gumus"]:[];
  const sy=(h.symbol||"").toUpperCase().trim();if(!sy)return[];
  return h.kind==="abd"?["q:abd:"+sy,"q:hisse:"+sy]:["q:"+h.kind+":"+sy];
}
function dayPL(h){
  const q=+h.qty||0;if(!(q>0))return null;
  const ep=effPrice(h),uNow=ep.p*rate(h.cur),usd=rate("USD");let u0,s0;
  const cp=closeOK(),k=cp&&ep.auto?closeKey(h).find(x=>+cp.p[x]>0):null;
  const fx0=c=>c==="TRY"?1:+cp.p["fx:"+c]||0;
  if(cp&&h.buyDate&&h.buyDate>cp.d){u0=costIn(h,"TRY")/q;s0=fxOf(h,"USD")}           // kapanıştan sonra alındı: baz alış maliyeti
  else if(k){u0=+cp.p[k]*fx0(h.cur);s0=fx0("USD")}
  else if(cp&&!ep.auto&&fx0(h.cur)>0&&fx0("USD")>0){u0=ep.p*fx0(h.cur);s0=fx0("USD")}   // elle girilen fiyat (BES gibi): gün içinde fiyat değişmez, yalnızca kur etkisi
  else{
    /* kaynağın kendi "önceki kapanış" fiyatı (Yahoo, TEFAS): sunucunun dünkü kaydında olmayan yeni varlıklar için */
    const qk=ep.auto&&market&&market.quotes?[...closeKey(h).map(x=>x.slice(2))].map(x=>market.quotes[x]).find(x=>x&&+x.pc>0):null;
    const ref=dayRef(),r=ref&&ref.h[h.id];
    if(qk){u0=+qk.pc*(cp&&fx0(h.cur)>0?fx0(h.cur):rate(h.cur));s0=cp&&fx0("USD")>0?fx0("USD"):usd}
    else if(r&&!(r.a===0&&ep.auto)){u0=r.u;s0=r.s}                                    // elle girilen fiyattan otomatiğe geçtiyse karşılaştırılmaz
    else if(ref&&h.buyDate&&h.buyDate>ref.d){u0=costIn(h,"TRY")/q;s0=fxOf(h,"USD")}
    else if(!ep.auto){u0=uNow;s0=usd}                                                 // elle fiyat: gün içinde değişmez
    else return null;
  }
  if(!(u0>0)||!(s0>0)||!(usd>0))return null;
  return{pl:q*(uNow-u0)/rate(S().base),base:q*u0/rate(S().base),plU:q*(uNow/usd-u0/s0),baseU:q*u0/s0};
}
function daySum(hs){let pl=0,b=0,plU=0,bU=0,n=0;hs.forEach(h=>{const d=dayPL(h);if(d){pl+=d.pl;b+=d.base;plU+=d.plU;bU+=d.baseU;n++}});return n?{pl,pct:b?pl/b*100:0,plU,pctU:bU?plU/bU*100:0}:null}
const dayLabel=()=>{if(closeOK())return"bugün";const r=dayRef();if(!r)return"";const g=daysBetween(r.d,todayISO());return g<=1?"bugün":"son "+g+" günde"};
/* Varlık tablosunun sağ sütunu beş bilgi arasında döner: değer, günlük K/Z, toplam K/Z, adet, fiyat */
/* Varlık tablosunun sağ sütunu: üstte her zaman değer, altta seçilen bilgi. Varsayılan günlük değişim. */
const COLS=[["day","Günlük"],["total","Toplam"],["qty","Adet · pay"]];
const colMode=()=>COLS.some(c=>c[0]===S().col)?S().col:"day";
const plMode=()=>S().plMode==="total"?"total":"day";
/* Tutarın hemen altındaki iki rozet: Günlük ve Toplam kâr/zarar. Para birimi karttaki ₺/$ seçiciyle değişir.
   Rozete dokunmak, varlık tablosundaki K/Z sütununun günlük mü toplam mı olacağını seçer. */
const plCur=()=>S().plCur==="USD"?"USD":"TRY";
const curSeg=()=>`<div class="curseg h" role="group" aria-label="Kâr/zarar para birimi">${[["TRY","₺"],["USD","$"]].map(([k,l])=>`<button data-act="plcur" data-k="${k}" aria-pressed="${plCur()===k}" aria-label="${k==="TRY"?"Türk lirası":"Dolar"}">${l}</button>`).join("")}</div>`;
function plChips(hs,v,c){
  if(!hs.length)return"";
  const usd=plCur()==="USD",day=plMode()==="day",cur=usd?"USD":S().base;
  const vU=rate("USD")?v*rate(S().base)/rate("USD"):0,cU=hs.reduce((a,h)=>a+costIn(h,"USD"),0);
  const dv=divOf(hs),dvU=rate("USD")?dv*rate(S().base)/rate("USD"):0;
  const tot=usd?{pl:vU-cU+dvU,pct:cU?(vU-cU+dvU)/cU*100:0}:{pl:v-c+dv,pct:c?(v-c+dv)/c*100:0};
  const d=daySum(hs),dd=d?(usd?{pl:d.plU,pct:d.pctU}:{pl:d.pl,pct:d.pct}):null;
  // tek rozet: dokununca Günlük ↔ Toplam arasında değişir
  const dl=d&&dayLabel()!=="bugün"?"Son "+dayLabel().replace(/^son /,""):"Günlük",x=day?dd:tot,label=day?dl:"Toplam",other=day?"toplam":"günlük";
  return `<div class="plchips"><button class="delta one ${x?(x.pl>=0?"up":"down"):""}" data-act="plmode" aria-label="${label} kâr/zarar. ${other[0].toLocaleUpperCase("tr")+other.slice(1)} değişimi görmek için dokunun"><small>${label}</small>${x?`<b>${x.pl>=0?"▲":"▼"} ${S().hide?"••••":fmt(Math.abs(x.pl),cur,{dec:0})}</b><span>%${fmtN(Math.abs(x.pct),day?2:1)}</span>`:`<b>—</b>`}<i class="swap" aria-hidden="true">${ic(I.akis,13)}</i></button></div>`;
}
/* Geniş ekranda üst kartın sağında: günlük, toplam kâr/zarar ve maliyet yan yana (telefonda tek rozet yeterli) */
function heroStats(hs,v,c){
  if(!hs.length)return"";
  const usd=plCur()==="USD",cur=usd?"USD":S().base;
  const vU=rate("USD")?v*rate(S().base)/rate("USD"):0,cU=hs.reduce((a,h)=>a+costIn(h,"USD"),0);
  const dv=divOf(hs),dvU=rate("USD")?dv*rate(S().base)/rate("USD"):0;
  const tot=usd?{pl:vU-cU+dvU,pct:cU?(vU-cU+dvU)/cU*100:0}:{pl:v-c+dv,pct:c?(v-c+dv)/c*100:0};
  const d=daySum(hs),dd=d?(usd?{pl:d.plU,pct:d.pctU}:{pl:d.pl,pct:d.pct}):null;
  const t=(l,x,dec)=>`<div class="hs ${x?(x.pl>=0?"up":"down"):""}"><small>${l}</small>${x?`<b class="num">${x.pl>=0?"+":"−"}${S().hide?"••••":fmt(Math.abs(x.pl),cur,{dec:0})}</b><span class="num">${x.pl>=0?"▲":"▼"} %${fmtN(Math.abs(x.pct),dec)}</span>`:`<b>—</b><span>${dayLabel()||"—"}</span>`}</div>`;
  return `<div class="hstats">${t(d&&dayLabel()!=="bugün"?"Son "+dayLabel().replace(/^son /,""):"Günlük",dd,2)}${t("Toplam kâr/zarar",tot,1)}<div class="hs"><small>Maliyet</small><b class="num">${S().hide?"••••":fmt(usd?cU:c,cur,{dec:0})}</b><span>${hs.length} varlık</span></div></div>`;
}
function eqvChips(baseVal){const e=eqv(baseVal);if(S().hide)return`<div class="eqv"><span>≈ ••••</span></div>`;return `<div class="eqv"><span>${fmt(e.USD,"USD",{dec:0})}</span><span>${fmt(e.EUR,"EUR",{dec:0})}</span>${e.g?`<span>${fmtN(e.g,1)} g altın</span>`:""}</div>`}
const eyeBtn=()=>`<button class="icon-btn" data-act="hide" aria-label="${S().hide?"Tutarları göster":"Tutarları gizle"}" aria-pressed="${S().hide}">${S().hide?I.eyeOff:I.eye}</button>`;
function eqvLine(baseVal){const e=eqv(baseVal);if(S().hide)return"≈ •••• ";return "≈ "+fmt(e.USD,"USD",{dec:0})+" · "+fmt(e.EUR,"EUR",{dec:0})+(e.g?" · "+fmtN(e.g,1)+" g altın":"")}
/* Gelir-gider bakiyesi: ana portföyün nakdi sayılır.
   Bakiye = başlangıç + gelirler − giderler (bugüne kadar). Kartla yapılan harcama gider sayıldığı için
   ödenmemiş kart borcu kendiliğinden düşülmüş olur; kart ödemesi tekrar düşülmez. */
const cashOn=()=>S().cashLink!==false&&!!mainPf();
function cashBal(){
  const s=S(),from=s.cashStartDate||"",t=todayISO();let b=toBase(+s.cashStart||0,s.cashStartCur||"TRY");
  state.tx.forEach(x=>{if(!x.date||x.date>t||(from&&x.date<from))return;if(x.type==="in")b+=toBase(x.amount,x.cur);else if(x.type==="out"||x.type==="save")b-=toBase(x.amount,x.cur)});
  return b;
}
const isMainPf=p=>!!p&&mainPf()===p;
function pfTotals(p){let v=0,c=0;p.holdings.forEach(h=>{v+=hVal(h);c+=hCost(h)});return{v,c,pl:v-c,plp:c?(v-c)/c*100:0}}
const MAIN=()=>S().mainOwner||"Ben";
const ownerOf=p=>p.owner||MAIN();
const mainPf=()=>state.portfolios.find(p=>p.id===S().mainPf&&!p._shared)||state.portfolios.find(p=>!p._shared)||null;
/* ---------- paylaşılan portföyler ----------
   Sahibi bir portföyü e-postayla paylaşır (emanet_share tablosu) ve yetki verir: "view" (yalnızca görür) ya da "edit" (düzenler).
   Gelen portföyler state.portfolios'a yalnızca ekranda eklenir (_shared); kaydedilen veriye hiç girmez (pure).
   Düzenleme yetkisinde alan kişi portföyün tamamını değil, yalnızca değiştirdiği varlıkları "değişiklik paketi" olarak yollar
   ({set:[varlık…], del:[id…]}, emanet_share_edit işlevi; satırın "edits" listesine eklenir). Sahibinin uygulaması açılınca paketleri
   sırayla kendi portföyüne işler (varlık düzeyinde; aynı varlığı ikisi birden değiştirdiyse sonraki geçerli olur), listeyi boşaltır
   ve yeni kopyayı yayımlar (emanet_share_ack). Böylece iki taraf aynı anda farklı varlıklarla uğraşırsa kimse diğerini silmez.
   Kasa bağlantıları (satıştan gelen para / alımın parası) portföyün kendi içindeyse kopyada "__self" olarak taşınır. */
let sharedIn=[],myShares=[],shareErr="",shareEditOk=true;
const ownPfs=()=>state.portfolios.filter(p=>!p._shared);
const canEdit=p=>!!p&&(!p._shared||p._shared.role==="edit");
const editPfs=()=>state.portfolios.filter(canEdit);
/* paylaşılan portföyün borç/alacakları: pf alanı "sh_…" olan kayıtlar; yalnızca ekranda durur, kaydedilmez */
const isShD=d=>/^sh_/.test((d&&d.pf)||"");
let shDebtsLive=[],shDebtsOf=null;
function pure(){if(!state||!state.portfolios)return state;const sp=state.portfolios.some(p=>p._shared),sd=(state.debts||[]).some(isShD);
  return sp||sd?{...state,portfolios:ownPfs(),debts:(state.debts||[]).filter(d=>!isShD(d))}:state}
function injectShared(){if(!state||!state.portfolios)return;
  // veri buluttan yeniden yüklendiyse (yeni state nesnesi) paylaşılan borçları geri koy
  if(state!==shDebtsOf&&Array.isArray(state.debts)){shDebtsOf=state;if(shDebtsLive.length&&!state.debts.some(isShD))state.debts=state.debts.concat(shDebtsLive)}const own=ownPfs();if(own.length+sharedIn.length===state.portfolios.length&&sharedIn.every((x,i)=>state.portfolios[own.length+i]===x))return;state.portfolios=own.concat(sharedIn)}
/* varlıklardaki kasa bağlantısının portföy kimliğini çevirir (derin kopya döner) */
function mapCash(hs,from,to){return JSON.parse(JSON.stringify(hs||[]),(k,v)=>k==="cash"&&v&&typeof v==="object"&&v.pf===from?{...v,pf:to}:v)}
/* paylaşıma giden borç kopyası: bütçe bağlantıları (tx) ve portföy kimliği çıkarılır */
const debtCopy=d=>{const x=JSON.parse(JSON.stringify(d));delete x.tx;delete x.pf;delete x._sh;(x.payments||[]).forEach(p=>delete p.tx);return x};
const pfDebts=id=>(state.debts||[]).filter(d=>(d.pf||(mainPf()||{}).id)===id);
const pfSnap=p=>({name:p.name,color:p.color,owner:p.owner,holdings:mapCash(p.holdings,p.id,"__self"),debts:pfDebts(p.id).map(debtCopy)});
const isDebtItem=x=>x&&x.__debt;
function applyDebtEdits(ds,edits){const L=(ds||[]).slice();(edits||[]).forEach(e=>{(e.del||[]).forEach(id=>{if(!/^debt:/.test(id))return;const i=L.findIndex(d=>"debt:"+d.id===id);if(i>=0)L.splice(i,1)});
  (e.set||[]).forEach(x=>{if(!isDebtItem(x))return;const d={...x};delete d.__debt;const i=L.findIndex(y=>y.id===d.id);if(i>=0)L[i]=d;else L.push(d)})});return L}
function applyEdits(hs,edits){const L=hs.slice();(edits||[]).forEach(e=>{(e.del||[]).forEach(id=>{const i=L.findIndex(h=>h.id===id);if(i>=0)L.splice(i,1)});
  (e.set||[]).forEach(h=>{if(!h||!h.id||isDebtItem(h))return;const i=L.findIndex(x=>x.id===h.id);if(i>=0)L[i]=h;else L.push(h)})});return L}
const shRecv={};   // alan taraf: son alınan/gönderilen varlıklar (id → JSON); değişiklik paketi buna göre hesaplanır
let shPushing=false;
// karşılaştırma için sabit biçim: boş (null) alanlar ve "_" ile başlayan ekran alanları yok sayılır (ör. çizim sırasında eklenen fxAt:null)
const canonJ=o=>JSON.stringify(o,(k,v)=>v===null||(k&&k[0]==="_"&&k[1]!=="_")?undefined:v);
const holdJ=p=>{const m={};mapCash(p.holdings,p.id,"__self").forEach(h=>m[h.id]=canonJ(h));
  (state.debts||[]).filter(d=>d.pf===p.id).forEach(d=>m["debt:"+d.id]=canonJ({...debtCopy(d),__debt:1}));return m};
async function loadShares(){
  if(!cloudOn())return;const me=(sbUser.email||"").toLowerCase();
  try{
    let a=await sb.from("emanet_share").select("id,pf_id,email,role,edits,updated_at").eq("owner",sbUser.id);
    if(a.error&&/role|edits|column/i.test(a.error.message||"")){shareEditOk=false;a=await sb.from("emanet_share").select("id,pf_id,email,updated_at").eq("owner",sbUser.id)}else if(!a.error)shareEditOk=true;
    if(a.error){shareErr=/emanet_share|relation|schema cache|not exist/i.test(a.error.message||"")?"setup":"err";return}
    shareErr="";const prevAck=new Map(myShares.map(r=>[r.id,r._ack||0]));myShares=a.data||[];
    // sahip: bekleyen değişiklik paketlerini kendi portföyüne işle (onaylanmamış önceki işleme varsa tekrar işleme)
    const got=[];for(const r of myShares){const done=prevAck.get(r.id)||0;if(done){r._ack=done;continue}
      if(!Array.isArray(r.edits)||!r.edits.length)continue;const p=ownPfs().find(x=>x.id===r.pf_id);if(!p)continue;
      const inc=r.edits.map(e=>({...e,set:normalize({portfolios:[{id:p.id,name:p.name,holdings:mapCash((e.set||[]).filter(x=>!isDebtItem(x)),"__self",p.id)}]}).portfolios[0].holdings}));
      p.holdings=applyEdits(p.holdings,inc);
      // borç/alacak paketleri: sahibin bütçe bağlantıları korunur, silinen kaydın bütçe karşılığı da silinir
      r.edits.forEach(e=>{(e.del||[]).forEach(id=>{if(!/^debt:/.test(id))return;const did=id.slice(5);state.debts=state.debts.filter(d=>d.id!==did);state.tx=state.tx.filter(t=>!(t.debt&&t.debt.d===did))});
        (e.set||[]).forEach(x=>{if(!isDebtItem(x))return;const d={...x,pf:p.id};delete d.__debt;const o=state.debts.find(y=>y.id===d.id);
          if(o){if(o.tx)d.tx=o.tx;(d.payments||[]).forEach(pp=>{const op=(o.payments||[]).find(z=>z.id===pp.id);if(op&&op.tx)pp.tx=op.tx});Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,d);if(o.tx&&state.tx.some(t=>t.id===o.tx))debtTxSync(o)}
          else state.debts.push({payments:[],...d})})});r._ack=r.edits.length;got.push((r.edits[r.edits.length-1].by||r.email)+" · "+p.name)}
    if(got.length)commit("Paylaşılan portföyde değişiklik işlendi: "+[...new Set(got)].join(", "));
    if(!shPushing){const b=await sb.from("emanet_share").select(shareEditOk?"id,owner_email,pf_id,data,role,edits,updated_at":"id,owner_email,pf_id,data,updated_at").eq("email",me).neq("owner",sbUser.id);
      if(!b.error){const old=new Map(sharedIn.map(x=>[x.id,x]));
        // gönderilmemiş değişikliği olan (düzenlenebilir) portföyler: önce o gitsin, bu turda dokunulmaz
        const keep=new Set(sharedIn.filter(p=>p._shared.role==="edit"&&JSON.stringify(holdJ(p))!==JSON.stringify(shRecv[p.id]||{})).map(p=>p.id));
        sharedIn=(b.data||[]).filter(r=>r.data&&Array.isArray(r.data.holdings)).map(r=>{const id="sh_"+r.id,o=old.get(id);
          if(o&&keep.has(id))return o;
          const hs=mapCash(applyEdits(r.data.holdings,r.edits),"__self",id);
          const pf=normalize({portfolios:[{...r.data,holdings:hs,id}]}).portfolios[0];pf._shared={from:r.owner_email||"",at:r.updated_at,role:r.role==="edit"?"edit":"view",row:r.id};
          if(o&&JSON.stringify(o.holdings)===JSON.stringify(pf.holdings)&&o.name===pf.name&&o._shared.role===pf._shared.role){o._debts=applyDebtEdits(r.data.debts||[],r.edits).map(d=>({payments:[],...d,pf:id}));return o}
          pf._debts=applyDebtEdits(r.data.debts||[],r.edits).map(d=>({payments:[],...d,pf:id}));return pf});
        // borçlar: gönderilmemiş değişikliği olan portföyün borçlarına dokunma
        state.debts=(state.debts||[]).filter(d=>!isShD(d)||keep.has(d.pf)).concat(sharedIn.filter(p=>!keep.has(p.id)).flatMap(p=>p._debts||[]));
        shDebtsLive=state.debts.filter(isShD);shDebtsOf=state;
        sharedIn.forEach(p=>{if(!keep.has(p.id))shRecv[p.id]=holdJ(p)});
        injectShared();if(ready)render()}}
  }catch(e){}
}
/* alan taraf: düzenlenebilir paylaşılan portföylerdeki değişiklikleri paket olarak yolla */
async function pushEdits(){
  if(!cloudOn()||shPushing)return;const L=sharedIn.filter(p=>p._shared.role==="edit");if(!L.length)return;shPushing=true;
  try{for(const p of L){const now=holdJ(p),was=shRecv[p.id]||{},set=[],del=[];
      Object.entries(now).forEach(([id,j])=>{if(was[id]!==j)set.push(JSON.parse(j))});Object.keys(was).forEach(id=>{if(!(id in now))del.push(id)});
      if(!set.length&&!del.length)continue;
      const{error}=await sb.rpc("emanet_share_edit",{p_id:p._shared.row,p_delta:{set,del}});
      if(error){toast("Değişiklik "+p._shared.from+" kişisine gönderilemedi: "+(/izin|permission|yetki/i.test(error.message||"")?"düzenleme yetkin yok":error.message||""));continue}
      shRecv[p.id]=now}shDebtsLive=state.debts.filter(isShD)}
  finally{shPushing=false}
}
const shareSent={};
async function pushShares(){
  if(!cloudOn())return;await pushEdits();if(!myShares.length)return;
  for(const r of myShares){const p=ownPfs().find(x=>x.id===r.pf_id);if(!p)continue;const j=JSON.stringify(pfSnap(p));if(shareSent[r.id]===j&&!r._ack)continue;
    try{let error;
      if(r._ack){({error}=await sb.rpc("emanet_share_ack",{p_id:r.id,p_n:r._ack,p_data:JSON.parse(j)}));if(!error){r._ack=0;r.edits=[]}}
      else({error}=await sb.from("emanet_share").update({data:JSON.parse(j),updated_at:new Date().toISOString()}).eq("id",r.id));
      if(!error)shareSent[r.id]=j}catch(e){}}
}
setInterval(()=>{if(document.visibilityState==="visible")loadShares()},2*60e3);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")loadShares()});
const ROLE_L={view:"Görüntüleyebilir",edit:"Düzenleyebilir"};
function shareBlock(p){
  if(!cloudOn())return `<div class="note">Paylaşmak için e-postayla giriş yapmış olmalısınız.</div>`;
  if(shareErr==="setup")return `<div class="note">Paylaşım için Supabase'de bir kez kurulum SQL'i çalıştırılmalı (README'deki "Portföy paylaşımı" bölümü).</div>`;
  const rows=myShares.filter(r=>r.pf_id===p.id);
  const roleSel=(v,attr)=>`<select class="shr-role" ${attr} aria-label="Yetki">${Object.entries(ROLE_L).map(([k,l])=>`<option value="${k}" ${k===v?"selected":""}>${l}</option>`).join("")}</select>`;
  return `<div class="shr"><div class="label sh-sec" style="margin:0 0 6px">Paylaşım</div>
    ${rows.map(r=>`<div class="shr-r"><span class="shr-m">${esc(r.email)}</span>${shareEditOk?roleSel(r.role||"view",`data-role="${r.id}"`):""}<button type="button" class="btn ghost sm" data-unshare="${r.id}">Kaldır</button></div>`).join("")}
    <div class="shr-add"><input type="email" id="shrMail" placeholder="ornek@eposta.com" autocomplete="off" inputmode="email">${shareEditOk?roleSel("view",'id="shrRole"'):""}<button type="button" class="btn sm" id="shrAdd">Paylaş</button></div>
    <div class="sub" style="font-size:.76rem;margin-top:6px">Paylaştığın kişi bu e-postayla Emanet'e giriş yaptığında portföyü kendi ekranında görür. <b>Görüntüleyebilir</b>: yalnızca bakar. <b>Düzenleyebilir</b>: varlık ekler, alım-satım girer, düzeltir; değişiklikleri senin uygulaman açılınca bu portföye işlenir. Portföyün adı, rengi, paylaşımı ve silinmesi yalnızca sende. Bütçe, borçlar ve zekât paylaşılmaz.</div>
    ${shareEditOk?"":`<div class="note" style="margin-top:8px">Düzenleme yetkisi verebilmek için Supabase'de paylaşımın güncel SQL'ini bir kez çalıştırman gerekiyor (README → Portföy paylaşımı).</div>`}</div>`;
}
function bindShare(sh,p){
  const add=sh.querySelector("#shrAdd");if(add)add.onclick=async()=>{const m=sh.querySelector("#shrMail").value.trim().toLowerCase(),rs=sh.querySelector("#shrRole"),role=rs?rs.value:"view";
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m))return toast("Geçerli bir e-posta girin");if(m===(sbUser.email||"").toLowerCase())return toast("Kendi e-postanızla paylaşamazsınız");
    add.disabled=true;const row={pf_id:p.id,email:m,owner_email:sbUser.email,data:pfSnap(p),updated_at:new Date().toISOString(),...(shareEditOk?{role}:{})};
    const{error}=await sb.from("emanet_share").upsert(row,{onConflict:"owner,pf_id,email"});
    add.disabled=false;if(error){toast("Paylaşılamadı: "+(error.message||""));return}await loadShares();toast(p.name+" "+m+" ile paylaşıldı · "+ROLE_L[role].toLocaleLowerCase("tr"));pfSheet(p)};
  sh.querySelectorAll("[data-role]").forEach(s=>s.onchange=async()=>{const{error}=await sb.from("emanet_share").update({role:s.value}).eq("id",s.dataset.role);if(error)return toast("Yetki değiştirilemedi");await loadShares();toast("Yetki: "+ROLE_L[s.value])});
  sh.querySelectorAll("[data-unshare]").forEach(b=>b.onclick=async()=>{const{error}=await sb.from("emanet_share").delete().eq("id",b.dataset.unshare);if(error)return toast("Kaldırılamadı");await loadShares();toast("Paylaşım kaldırıldı");pfSheet(p)});
}
function owners(){const o=[MAIN()];state.portfolios.forEach(p=>{const x=ownerOf(p);if(!o.includes(x))o.push(x)});return o}
const getHawl=id=>(S().hawlPf||{})[id]||null;
function setHawl(id,v){S().hawlPf=S().hawlPf||{};if(v)S().hawlPf[id]=v;else delete S().hawlPf[id]}
/* zekât hesabı portföy bazında; zOwner seçili portföyün kimliğini döndürür */
const zOwner=()=>{if(view.zOwner==="__all")return(mainPf()||{}).id||"";if(!view.zOwner||!state.portfolios.some(p=>p.id===view.zOwner))view.zOwner=(mainPf()||{}).id||"";return view.zOwner};
const pfName=id=>{const p=state.portfolios.find(x=>x.id===id);return p?p.name+(owners().length>1?" ("+ownerOf(p)+")":""):"Portföy"};
function allHoldings(pfId,owner){return state.portfolios.filter(p=>(pfId==="all"||p.id===pfId)&&(!owner||owner==="all"||ownerOf(p)===owner)).flatMap(p=>p.holdings.map(h=>({...h,_pf:p})))}
const debtPaid=d=>d.payments.reduce((s,p)=>s+(+p.amount||0),0);
const debtLeft=d=>Math.max(0,(+d.amount||0)-debtPaid(d));
function debtSum(dir,pf){return state.debts.filter(d=>d.dir===dir&&(!pf||(d.pf||(mainPf()||{}).id)===pf)).reduce((s,d)=>s+toBase(debtLeft(d),d.cur),0)}
function monthTx(m){return state.tx.filter(t=>(t.date||"").slice(0,7)===m)}
function monthSum(m){let i=0,o=0,s=0;monthTx(m).forEach(t=>{const v=toBase(t.amount,t.cur);if(t.type==="in")i+=v;else if(t.type==="out")o+=v;else if(t.type==="save")s+=v});return{i,o,s}}
/* aylık tasarruf hedefi: sabit tutar ya da o ayın gelirinin yüzdesi */
function saveTarget(ms){const t=S().saveTarget;if(!t||!(+t.v>0))return 0;return t.mode==="pct"?ms.i*(+t.v)/100:toBase(+t.v,"TRY")}
const dim=(y,m)=>new Date(y,m,0).getDate();
function dayIn(month,day){const[y,m]=month.split("-").map(Number);return month+"-"+String(Math.min(+day||1,dim(y,m))).padStart(2,"0")}
const cardById=id=>state.cards.find(c=>c.id===id);
/* her kredi kartının kendi rengi (sıraya göre); işlem listesinde kart etiketi bu renkte görünür */
const CARD_COLORS=["--c4","--c5","--c9","--c8","--c6","--c1","--c3","--c2"];
const cardColor=c=>c.color||CARD_COLORS[Math.max(0,state.cards.indexOf(c))%CARD_COLORS.length];
const cardTag=c=>`<span class="ctag" style="--x:var(${cardColor(c)})">${ic(I.card,12)}${esc(c.name)}</span>`;
function cardBal(c){const t=todayISO();let sp=0,pd=0;state.tx.forEach(x=>{if(x.type==="out"&&x.method===c.id&&x.date<=t)sp+=toBase(x.amount,x.cur);if(x.type==="card"&&x.card===c.id)pd+=toBase(x.amount,x.cur)});return{sp,pd,bal:sp-pd}}
function nextDue(day){const t=todayISO();let d=dayIn(t.slice(0,7),day);if(d<t){const[y,m]=t.slice(0,7).split("-").map(Number);const n=new Date(y,m,1);d=dayIn(n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0"),day)}return d}
/* Sabit kalem bu ay ödendi mi: "Öde" ile girilen kayıt ya da elle girilmiş aynı türde, aynı kategoride, tutarı %3'ten az farklı bir kayıt.
   Elle girilen kira gibi kalemler böylece hem "bekleyen" hem "harcanan" diye iki kez sayılmaz. */
const recPaid=(r,month)=>state.tx.find(x=>x.rid===r.id&&(x.date||"").slice(0,7)===month)
  ||state.tx.find(x=>!x.rid&&x.type===r.type&&x.cat===r.cat&&(x.date||"").slice(0,7)===month&&Math.abs(toBase(x.amount,x.cur)-toBase(r.amount,r.cur))<=Math.max(1,toBase(r.amount,r.cur)*.03));
function hawl(o){
  const h=getHawl(o||zOwner()), t=todayISO();
  if(!h)return null;
  let y=h.y, start=fromH(y,h.m,h.d)||t, next=fromH(y+1,h.m,h.d)||addDays(start,354), i=0;
  while(next<=t&&i++<200){y++;start=next;next=fromH(y+1,h.m,h.d)||addDays(start,354)}
  return{start,next,left:daysBetween(t,next),total:Math.max(1,daysBetween(start,next)),started:start<=t};
}
function goldInfo(){
  if(AUTO()&&market.gold&&+market.gold.resatAlis>0)return{gram:+market.gold.resatAlis/7.2,coin:{k:"resatAlis",n:"Reşat altın alışı"+(market.gold.resatKaynak?", "+market.gold.resatKaynak:""),v:+market.gold.resatAlis}};
  const c=Object.assign({},S().coins||{});
  if(AUTO()&&market.gold)COINS.forEach(([k])=>{if(+market.gold[k]>0)c[k]=+market.gold[k]});
  let best=null;
  COINS.forEach(([k,n])=>{const v=+c[k]||0;if(v>0&&(!best||v<best.v))best={k,n,v}});
  return best?{gram:best.v/7.2,coin:best}:{gram:0,coin:null};
}
function addDays(d,n){const x=new Date(d+"T00:00:00");x.setDate(x.getDate()+n);return new Date(x.getTime()-x.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
function zakat(o){
  o=o||zOwner();
  const s=S(); const byKind={}; let assets=0;const isMain=!!mainPf()&&mainPf().id===o;
  state.portfolios.filter(p=>p.id===o).forEach(p=>p.holdings.forEach(h=>{if(s.zakatKinds[h.kind]){const v=hVal(h);byKind[h.kind]=(byKind[h.kind]||0)+v;assets+=v}}));
  const recv=s.zakatRecv?debtSum("lent",o):0, debt=s.zakatDebt?debtSum("borrowed",o):0;
  const cash=isMain&&cashOn()&&s.zakatCash!==false?cashBal():0;
  const net=assets+cash+recv-debt;
  const gi=goldInfo();
  const nisab=toBase((+s.nisabGram||0)*gi.gram,"TRY");
  const netGram=gi.gram?(net*rate(s.base))/gi.gram:0;
  const due=net>=nisab&&nisab>0?net*0.025:0;
  const h=hawl(o);
  const paid=!h?0:state.zakatPaid.filter(z=>z.pf===o&&z.date>=h.start&&z.date<h.next).reduce((a,z)=>a+toBase(z.amount,z.cur),0);
  return{byKind,assets,cash,recv,debt,net,nisab,due,paid,left:Math.max(0,due-paid),hawl:h,reached:net>=nisab&&nisab>0,gold:gi,netGram,owner:o,isMain};
}

/* ---------- persistence ---------- */
function cacheLocal(){try{localStorage.setItem(LS,JSON.stringify(pure()))}catch(e){}notifSnap()}
/* ---------- değer geçmişi: her portföy için günde bir kayıt [tarih, değer TL, maliyet TL, dolar kuru, gram altın] ---------- */
/* Değer geçmişi ve getiri hesapları yatırımları izler: nakit ve mevduat hariç tutulur (para eklemek "değer arttı" gibi görünmesin).
   Yeni kayıtlar nakit tutarını ayrıca saklar; eski kayıtlarda, nakit varlığın alım tarihine bakılarak tahmin edilir.
   Portföy yalnızca nakit/mevduattan oluşuyorsa olduğu gibi gösterilir. */
const CASH_KINDS=["nakit","mevduat"];
const cashOnly=p=>{const hs=p.holdings.filter(h=>+h.qty>0);return hs.length>0&&hs.every(h=>CASH_KINDS.includes(h.kind))};
function cashAt(p,d){let v=0,c=0;const b=rate(S().base);
  p.holdings.forEach(h=>{if(!CASH_KINDS.includes(h.kind))return;const tr=h.trades||[];let q;
    if(tr.length){q=0;tr.forEach(t=>{if((t.date||"")<=d)q+=(t.type==="sell"?-1:t.type==="buy"?1:0)*(+t.qty||0)})}else q=h.buyDate&&h.buyDate>d?0:(+h.qty||0);
    if(q>0){const u=toBase(effPrice(h).p,h.cur)*b;v+=q*u;c+=+h.qty>0?q*hCost(h)*b/+h.qty:q*u}});
  return{v,c}}
function histOf(id){
  const a=state.hist&&state.hist[id]||[],p=state.portfolios.find(x=>x.id===id);
  if(!p||cashOnly(p)||!p.holdings.some(h=>CASH_KINDS.includes(h.kind))&&!a.some(r=>r[5]>0))return a;
  return a.map(r=>{let xv=r[5],xc=r[6];if(xv==null){const e=cashAt(p,r[0]);xv=e.v;xc=e.c}return[r[0],Math.max(0,r[1]-xv),Math.max(0,r[2]-(xc||0)),r[3],r[4]]});
}
const histHasCash=ids=>ids.some(id=>{const p=state.portfolios.find(x=>x.id===id);return p&&!cashOnly(p)&&p.holdings.some(h=>CASH_KINDS.includes(h.kind)&&+h.qty>0)});
function snapshot(){
  if(!state||!ready)return false;
  const d=todayISO(),usd=rate("USD"),g=gramPrice();let ch=dayRoll();
  state.hist=state.hist||{};
  const live=new Set(state.portfolios.map(p=>p.id));
  Object.keys(state.hist).forEach(k=>{if(!live.has(k)){delete state.hist[k];ch=true}});
  state.portfolios.forEach(p=>{
    if(/\(örnek\)/.test(p.name||"")&&!p.holdings.length)return;
    const t=pfTotals(p),b=rate(S().base),v=Math.round(t.v*b),c=Math.round(t.c*b);
    if(!(v>0)&&!(state.hist[p.id]||[]).length)return;
    const ch_=p.holdings.filter(h=>CASH_KINDS.includes(h.kind)),xv=Math.round(ch_.reduce((s,h)=>s+hVal(h),0)*b),xc=Math.round(ch_.reduce((s,h)=>s+hCost(h),0)*b);
    const a=state.hist[p.id]=state.hist[p.id]||[],last=a[a.length-1],row=[d,v,c,+usd.toFixed(4),Math.round(g),xv,xc];
    if(last&&last[0]===d){if(last[1]!==v||last[2]!==c||last[5]!==xv||last[6]!==xc){a[a.length-1]=row;ch=true}}
    else{a.push(row);if(a.length>1500)a.splice(0,a.length-1500);ch=true}
  });
  return ch;
}
/* fiyat güncellenince ya da gün değişince: kayıt değiştiyse sessizce kaydet */
function snapshotSave(){if(snapshot()){state.updatedAt=Date.now();cacheLocal();scheduleSave();return true}return false}
function histSeries(ids,unit,range){
  const by={};
  ids.forEach(id=>histOf(id).forEach(r=>{const o=by[r[0]]=by[r[0]]||{v:0,c:0,usd:r[3],g:r[4]};o.v+=r[1];o.c+=r[2]}));
  let rows=Object.keys(by).sort().map(d=>({d,...by[d]}));
  if(range&&range!=="all"){const from=addDays(todayISO(),-range);rows=rows.filter(r=>r.d>=from)}
  const conv=r=>unit==="USD"?(r.usd?r.v/r.usd:0):unit==="GAU"?(r.g?r.v/r.g:0):r.v;
  return rows.map(r=>({d:r.d,y:conv(r)}));
}
/* büyük tutar: para birimi simgesi küçük ve soluk */
const money=(v,cur,o)=>fmt(v,cur,o).replace(/([₺$€])/,'<span class="cur">$1</span>');
function histSum(ids){const by={};ids.forEach(id=>histOf(id).forEach(r=>{by[r[0]]=(by[r[0]]||0)+r[1]}));return Object.keys(by).sort().map(d=>({d,y:by[d]}))}
/* bir önceki kayıt gününe göre değişim rozeti */
/* toplam kartının içindeki ince eğilim çizgisi (son 60 kayıt) */
let sparkDrawn=false;
function spark(ids){
  const a=histSum(ids).slice(-60);if(a.length<3)return"";
  const W=300,H=56,ys=a.map(p=>p.y),mn=Math.min(...ys),mx=Math.max(...ys),sp=(mx-mn)||1;
  const X=i=>(W*i/(a.length-1)).toFixed(1),Y=v=>(4+(H-8)*(1-(v-mn)/sp)).toFixed(1);
  const d=a.map((p,i)=>(i?"L":"M")+X(i)+" "+Y(p.y)).join(" ");
  const first=!sparkDrawn;sparkDrawn=true;
  return `<svg class="hero-spark${first?" draw":""}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${H} L0 ${H} Z" fill="url(#sg)"/><path class="ln" d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function histCard(ids,title){
  const unit=view.hUnit||"TRY",range=view.hRange||90;
  const all=histSeries(ids,unit,"all"),pts=histSeries(ids,unit,range);
  const segU=`<div class="seg" role="group" aria-label="Birim">${[["TRY","₺"],["USD","$"],["GAU","g altın"]].map(([k,l])=>`<button data-act="hunit" data-k="${k}" aria-pressed="${unit===k}">${l}</button>`).join("")}</div>`;
  const segR=`<div class="seg" role="group" aria-label="Dönem">${[[30,"1A"],[90,"3A"],[365,"1Y"],["all","Tümü"]].map(([k,l])=>`<button data-act="hrange" data-k="${k}" aria-pressed="${String(range)===String(k)}">${l}</button>`).join("")}</div>`;
  const fu=v=>unit==="GAU"?fmtN(v,1)+" g":fmt(v,unit,{dec:0});
  let body;
  if(all.length<2)body=`<div class="sub">Grafik günlük kayıtlardan oluşur. İlk kayıt bugün alındı; uygulamayı açtığınız her gün yeni bir nokta eklenir.</div>`;
  else if(pts.length<2)body=`<div class="sub">Bu dönemde yeterli kayıt yok. Daha uzun bir dönem seçin.</div>`;
  else{
    const W=640,H=200,pl=6,pr=6,pt=14,pb=24,ys=pts.map(p=>p.y),mn=Math.min(...ys),mx=Math.max(...ys),sp=(mx-mn)||Math.abs(mx)||1,lo=mn-sp*.12,hi=mx+sp*.12;
    const t0=new Date(pts[0].d).getTime(),t1=new Date(pts[pts.length-1].d).getTime()||t0+1;
    const X=p=>pl+(W-pl-pr)*((new Date(p.d).getTime()-t0)/((t1-t0)||1)),Y=p=>pt+(H-pt-pb)*(1-(p.y-lo)/(hi-lo));
    const line=pts.map((p,i)=>(i?"L":"M")+X(p).toFixed(1)+" "+Y(p).toFixed(1)).join(" ");
    const first=pts[0],last=pts[pts.length-1],chg=last.y-first.y,pct=first.y?chg/first.y*100:0,up=chg>=0;
    const col=up?"var(--pos)":"var(--neg)";
    body=`<div class="hist-top"><div><div class="num hist-val ${up?"pos-t":"neg-t"}">${S().hide?"••••":(up?"+":"")+fu(chg)} <small>${fmtPct(pct)}</small></div><div class="sub">${fmtDate(first.d)} – ${fmtDate(last.d)} arası değişim</div></div></div>
    <div class="hist-wrap" data-pts='${JSON.stringify(pts.map(p=>[+(X(p)/W).toFixed(4),+(Y(p)/H).toFixed(4),fmtDate(p.d),S().hide?"••••":fu(p.y)])).replace(/'/g,"&#39;")}'><svg class="hist" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(title)}: ${fmtDate(first.d)} ile ${fmtDate(last.d)} arası değişim ${fmtPct(pct)}">
      <defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
      ${[0,.5,1].map(f=>`<line x1="${pl}" x2="${W-pr}" y1="${(pt+(H-pt-pb)*f).toFixed(1)}" y2="${(pt+(H-pt-pb)*f).toFixed(1)}" stroke="var(--line)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join("")}
      <path d="${line} L${X(last).toFixed(1)} ${H-pb} L${X(first).toFixed(1)} ${H-pb} Z" fill="url(#hg)"/>
      <path d="${line}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    </svg><div class="hcur" hidden><i class="hl"></i><i class="hd" style="background:${col}"></i><span class="ht"></span></div></div>
    <div class="hist-x"><span>${fmtDate(first.d)}</span><span>en düşük ${S().hide?"••":fu(mn)} · en yüksek ${S().hide?"••":fu(mx)}</span><span>${fmtDate(last.d)}</span></div>`;
  }
  const CH=`<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
  let sum=`<span class="sub">kayıt birikiyor</span>`;
  if(pts.length>=2){const f=pts[0],l=pts[pts.length-1],c=l.y-f.y,pc=f.y?c/f.y*100:0;sum=`<span class="num ${c>=0?"pos-t":"neg-t"}">${S().hide?"••••":(c>=0?"+":"")+fu(c)} <small>${fmtPct(pc)}</small></span>`}
  if(!view.histOpen)return `<section class="card fold"><button class="foldh" data-act="histtoggle" aria-expanded="false"><h2>${esc(title)}</h2>${sum}${CH}</button></section>`;
  return `<section class="card fold open"><div class="sec" style="margin-bottom:10px;flex-wrap:wrap"><button class="foldh" data-act="histtoggle" aria-expanded="true" style="width:auto"><h2>${esc(title)}</h2>${CH}</button>${segU}</div>${body}${all.length>=2?`<div style="margin-top:12px">${segR}</div>`:""}${histHasCash(ids)?`<div class="sub" style="margin-top:8px">Nakit ve mevduat bu grafiğe dahil değildir; yalnızca yatırımların değeri izlenir.</div>`:""}</section>`;
}
/* ---------- günlük kâr/zarar takvimi ----------
   Her kayıt günü için: (değer − maliyet) farkının bir önceki kayda göre değişimi + o aralıkta yapılan satışların gerçekleşen kârı.
   Böylece alım yapmak ya da satmak "kazandım/kaybettim" gibi görünmez. Uygulamanın açılmadığı günler boş kalır;
   arada boş gün varsa değişim, açıldığı ilk güne yazılır. Nakit ve mevduat dahil değildir. */
/* günlük kapanışlardan kâr/zarar: her gün için Σ (o günün başındaki adet × fiyat farkı × kur).
   Adet, bugünkü adetten o günden sonraki alım-satımlar geri alınarak bulunur; böylece alım ve satış kâr/zarar sayılmaz.
   Sikke, ayar altın gibi birimi seriden farklı olanlar için bugünkü fiyat / serinin son kapanışı oranı kullanılır.
   Fiyat serisi olmayan varlıklar (nakit, mevduat, BES, elle fiyatlananlar) hesaba girmez. */
function plDaysMkt(ids){
  if(!tech||!tech.s)return null;const today=todayISO(),at=(ser,d)=>{let lo=0,hi=ser.length-1,r=null;while(lo<=hi){const m=(lo+hi)>>1;if(ser[m][0]<=d){r=ser[m][1];lo=m+1}else hi=m-1}return r};
  const fxS=c=>c==="TRY"?null:(tech.s["fx:"+c]&&tech.s["fx:"+c].dd)||null;
  const items=[];const days=new Set();
  ids.forEach(id=>{const p=state.portfolios.find(x=>x.id===id);if(!p)return;p.holdings.forEach(h=>{
    if(CASH_KINDS.includes(h.kind)||h.kind==="bes")return;const k=techKey(h),T=k&&tech.s[k];if(!T||!Array.isArray(T.dd)||T.dd.length<2)return;
    const ser=T.dd.slice(),ep=effPrice(h),cur=+ep.p,lastC=+ser[ser.length-1][1];
    if(ser[ser.length-1][0]<today&&cur>0&&ep.auto&&k.indexOf("gold:")!==0&&k.indexOf("fx:")!==0)ser.push([today,cur]);
    const scale=cur>0&&lastC>0&&(k.indexOf("gold:")===0||k.indexOf("fx:")===0)?cur/lastC:1;
    const tr=(h.trades||[]).filter(t=>t&&t.date&&(t.type==="buy"||t.type==="sell")&&+t.qty>0).sort((a,b)=>a.date<b.date?-1:1);
    if(!(+h.qty>0)&&!tr.length)return;
    const c=h.cur||"TRY";items.push({h,ser,scale,tr,q:+h.qty||0,fx:fxS(c),fxNow:c==="TRY"?1:rate(c)});ser.forEach(x=>days.add(x[0]))})});
  if(!items.length)return null;
  const qAt=(it,d)=>{let q=it.q;for(let i=it.tr.length-1;i>=0;i--){const t=it.tr[i];if(t.date<=d)break;q+=t.type==="buy"?-t.qty:+t.qty}return Math.max(0,q)};
  const ds=[...days].sort(),out={};
  for(let i=1;i<ds.length;i++){const d0=ds[i-1],d=ds[i];let pl=0,v0=0,any=false;
    items.forEach(it=>{const q=qAt(it,d0);if(!q)return;const p0=at(it.ser,d0),p1=at(it.ser,d);if(p0==null||p1==null)return;
      const f0=it.fx?(at(it.fx,d0)||it.fxNow):it.fxNow,f1=it.fx?(at(it.fx,d)||it.fxNow):it.fxNow;
      pl+=q*it.scale*(p1*f1-p0*f0);v0+=q*it.scale*p0*f0;any=true});
    if(any&&v0>0)out[d]={pl:pl/rate(S().base),pct:pl/v0*100,gap:1}}
  return Object.keys(out).length?out:null;
}
function plDays(ids){const m=plDaysMkt(ids);if(m)return m;return plDaysHist(ids)}
function plDaysHist(ids){
  const by={};ids.forEach(id=>histOf(id).forEach(r=>{const o=by[r[0]]=by[r[0]]||{v:0,c:0};o.v+=r[1];o.c+=r[2]}));
  const ds=Object.keys(by).sort(),rz={};
  ids.forEach(id=>{const p=state.portfolios.find(x=>x.id===id);if(p)p.holdings.forEach(h=>{try{realizedReal(h).forEach(x=>{rz[x.date]=(rz[x.date]||0)+x.plTL})}catch(e){}})});
  const out={};
  for(let i=1;i<ds.length;i++){const a=by[ds[i-1]],b=by[ds[i]];let pl=(b.v-b.c)-(a.v-a.c);
    Object.keys(rz).forEach(d=>{if(d>ds[i-1]&&d<=ds[i])pl+=rz[d]});
    out[ds[i]]={pl:pl/rate(S().base),pct:a.v>0?pl/a.v*100:0,gap:daysBetween(ds[i-1],ds[i])}}
  return out;
}
function plCal(ids){
  const D=plDays(ids),keys=Object.keys(D);if(!keys.length)return"";
  const t=todayISO(),m0=t.slice(0,7),[Y,M]=(view.calM||m0).split("-").map(Number);
  const mk=`${Y}-${String(M).padStart(2,"0")}`,first=new Date(Y,M-1,1),nd=new Date(Y,M,0).getDate(),lead=(first.getDay()+6)%7;
  const minM=keys[0].slice(0,7),inM=keys.filter(k=>k.startsWith(mk)),tot=inM.reduce((a,k)=>a+D[k].pl,0),up=inM.filter(k=>D[k].pl>0).length,dn=inM.filter(k=>D[k].pl<0).length;
  const hide=S().hide,sel=view.calSel&&D[view.calSel]&&view.calSel.startsWith(mk)?view.calSel:inM[inM.length-1];
  const cell=d=>{const k=`${mk}-${String(d).padStart(2,"0")}`,x=D[k];
    if(!x)return `<span class="pd${k===t?" today":""}${k>t?" fut":""}"><b>${d}</b></span>`;
    const a=Math.round(10+Math.min(1,Math.abs(x.pct)/2.5)*45);
    return `<button class="pd has${k===sel?" sel":""}" data-act="plday" data-k="${k}" style="--cb:color-mix(in srgb,var(${x.pl>=0?"--pos":"--neg"}) ${a}%,var(--surface))" aria-label="${fmtDate(k)}: ${hide?"":fmtPct(x.pct)}"><b>${d}</b><small class="num">${x.pct>=0?"+":"−"}${fmtN(Math.abs(x.pct),Math.abs(x.pct)<10?1:0)}</small></button>`};
  const sx=sel&&D[sel];
  return `<section class="card plcal"><div class="sec" style="margin-bottom:8px"><h2>Günlük kâr/zarar</h2>
    <div class="calnav"><button class="icon-btn sm" data-act="plcalm" data-k="-1" ${mk<=minM?"disabled":""} aria-label="Önceki ay">${ic(I.left,16)}</button><b>${MONTHS[M-1]} ${Y}</b><button class="icon-btn sm" data-act="plcalm" data-k="1" ${mk>=m0?"disabled":""} aria-label="Sonraki ay">${ic(I.right,16)}</button></div></div>
    <div class="calsum"><span>Bu ay <b class="num ${tot>=0?"pos-t":"neg-t"}">${hide?"••••":(tot>=0?"+":"−")+fmt(Math.abs(tot),null,{dec:0})}</b></span><span class="sub">${up} gün artı · ${dn} gün eksi</span></div>
    <div class="pdg" role="grid">${["Pt","Sa","Ça","Pe","Cu","Ct","Pz"].map(w=>`<span class="pdw">${w}</span>`).join("")}${"<span></span>".repeat(lead)}${Array.from({length:nd},(_,i)=>cell(i+1)).join("")}</div>
    ${sx?`<div class="calsel"><b>${fmtDate(sel)}</b><span class="num ${sx.pl>=0?"pos-t":"neg-t"}">${hide?"••••":(sx.pl>=0?"+":"−")+fmt(Math.abs(sx.pl),null,{dec:0})} (${fmtPct(sx.pct)})</span>${sx.gap>1?`<small class="sub">${sx.gap} günlük değişim (arada uygulama açılmadı)</small>`:""}</div>`:`<div class="sub calsel">Bu ay kayıt yok.</div>`}
    <p class="sub calnote">${plDaysMkt(ids)?"Her gün, o günün kapanış fiyatlarıyla hesaplanır (hafta sonu ve tatil günleri boş). Alım ve satışlar kâr/zarar sayılmaz. Nakit, mevduat, BES ve fiyat geçmişi olmayan varlıklar dahil değildir.":"Renkli günler uygulamanın açıldığı günlerdir. Alım ve satışlar kâr/zarar sayılmaz; satışın kârı satış gününe yazılır. Nakit ve mevduat dahil değildir."}</p></section>`;
}
/* ---------- kutu grafiği: her varlık değeri kadar yer kaplar, rengi seçilen değişime göre ---------- */
function squarify(items,x,y,w,h){const out=[];let L=items.slice();
  const worst=(row,side,sum)=>{const s2=sum*sum,mx=Math.max(...row.map(r=>r.a)),mn=Math.min(...row.map(r=>r.a));return Math.max(side*side*mx/s2,s2/(side*side*mn))};
  while(L.length){const side=Math.min(w,h);let row=[L[0]],sum=L[0].a,i=1;
    while(i<L.length){const n=row.concat(L[i]),ns=sum+L[i].a;if(worst(n,side,ns)<=worst(row,side,sum)){row=n;sum=ns;i++}else break}
    if(w>=h){const rw=sum/h;let yy=y;row.forEach(r=>{const rh=r.a/rw;out.push({...r,x,y:yy,w:rw,h:rh});yy+=rh});x+=rw;w-=rw}
    else{const rh=sum/w;let xx=x;row.forEach(r=>{const rw=r.a/rh;out.push({...r,x:xx,y,w:rw,h:rh});xx+=rw});y+=rh;h-=rh}
    L=L.slice(i)}
  return out}
function tmapCard(hs,total){
  /* hangi türler kutuda olsun: varsayılan olarak BES dışarıda (uzun vadeli, günlük değişimi yok); türlere dokunarak eklenip çıkarılır */
  const all=hs.filter(h=>hVal(h)>0&&!CASH_KINDS.includes(h.kind)),ex=Array.isArray(S().tmEx)?S().tmEx:["bes"],kinds=[...new Set(all.map(h=>h.kind))];
  const list=all.filter(h=>!ex.includes(h.kind));if(all.length<2)return"";
  const m=view.tmMode||"day",W=100,H=62,T=list.reduce((a,h)=>a+hVal(h),0);
  const items=list.map(h=>{const x=cellData([h],total),p=m==="day"?(x.day?x.day.pct:null):x.tot.pct;return{o:h,a:hVal(h)/T*W*H,p,v:hVal(h)}}).sort((a,b)=>b.a-a.a);
  const R=squarify(items,0,0,W,H),lim=m==="day"?3:40,hide=S().hide;
  const boxes=R.map(r=>{const p=r.p,c=p==null?"var(--surface-2)":`color-mix(in srgb,var(${p>=0?"--pos":"--neg"}) ${Math.round(18+Math.min(1,Math.abs(p)/lim)*62)}%,var(--surface))`,
      big=r.w>13&&r.h/H*100>30,mid=r.w>7.5&&r.h/H*100>13,sy=(r.o.symbol||r.o.name||"").toUpperCase();
    return `<button class="tm-b${Math.abs(p||0)/lim>.55?" strong":""}" data-act="edit-h" data-id="${r.o.id}" data-pf="${r.o._pf?r.o._pf.id:view.pf}" style="left:${r.x.toFixed(3)}%;top:${(r.y/H*100).toFixed(3)}%;width:${r.w.toFixed(3)}%;height:${(r.h/H*100).toFixed(3)}%;--tb:${c}" title="${esc(r.o.name)} · ${p==null?"—":fmtPct(p)}" aria-label="${esc(r.o.name)}, payı %${fmtN(r.v/T*100,1)}, ${p==null?"değişim yok":fmtPct(p)}">${mid?`<b>${esc(sy.slice(0,big?10:6))}</b>`:""}${mid&&p!=null?`<small class="num">${fmtPct(p)}</small>`:""}${big&&!hide?`<em class="num">${fmt(r.v,null,{dec:0})}</em>`:""}</button>`}).join("");
  return `<section class="card tmap"><div class="sec" style="margin-bottom:10px"><h2>Kutu grafiği</h2><div class="seg" role="group" aria-label="Renk">${[["day","Günlük"],["total","Toplam"]].map(([k,l])=>`<button data-act="tmmode" data-k="${k}" aria-pressed="${m===k}">${l}</button>`).join("")}</div></div>
    ${kinds.length>1?`<div class="tm-k" role="group" aria-label="Kutuda gösterilecek türler">${kinds.map(k=>`<button class="chip sm${ex.includes(k)?"":" on"}" data-act="tmkind" data-k="${k}" aria-pressed="${!ex.includes(k)}"><i style="background:var(${KIND_COLOR[k]||"--c7"})"></i>${esc((KINDS[k]||k).replace(/\s*\(.*\)/,""))}</button>`).join("")}</div>`:""}
    ${list.length?`<div class="tm" style="aspect-ratio:${W}/${H}">${boxes}</div>`:`<div class="sub" style="padding:18px 0;text-align:center">Gösterilecek tür seçilmedi. Yukarıdan en az birini seç.</div>`}
    <p class="sub calnote">Kutunun büyüklüğü varlığın portföydeki payı, rengi ${m==="day"?"bugünkü":"alıştan bu yana"} değişimdir. Dokununca varlık açılır.</p></section>`;
}
/* ---------- haftalık performans ve hikâye videosu ----------
   Her varlığın son 7 günlük değişimi tech.json'daki haftalık kapanışlardan (7 gün önceki ya da ondan önceki son kapanış) ve bugünkü fiyattan hesaplanır.
   Portföyün haftalık değişimi varlıkların değerle ağırlıklı ortalamasıdır. Nakit, mevduat, BES ve değişim verisi olmayanlar dışarıda.
   Video tarayıcıda çizilir (1080×1920, ~13 sn) ve telefonun kendi kaydedicisiyle (MediaRecorder) MP4 ya da WebM olarak kaydedilir; hiçbir veri dışarı gitmez. */
function weekPct(h){
  const k=techKey(h),T=k&&tech&&tech.s&&tech.s[k];if(!T||!T.sp||T.sp.length<2)return null;
  const lim=addDays(todayISO(),-7);let base=null;for(let i=T.sp.length-1;i>=0;i--){if(T.sp[i][0]<=lim){base=+T.sp[i][1];break}}
  if(!(base>0))return null;const ep=effPrice(h);let cur=ep.auto&&+ep.p>0&&k.indexOf("gold:")!==0&&k.indexOf("fx:")!==0?+ep.p:+(T.last||T.sp[T.sp.length-1][1]);
  if(!(cur>0))return null;return (cur/base-1)*100;
}
function weekData(hs){
  const rows=[];const by=new Map();
  hs.forEach(h=>{if(CASH_KINDS.includes(h.kind)||h.kind==="bes")return;const v=hVal(h);if(!(v>0))return;const p=weekPct(h);if(p==null||!isFinite(p))return;
    const key=h.kind+":"+(h.symbol||h.name);const o=by.get(key);if(o){o.v+=v;return}const r={h,v,p,sym:(h.symbol||h.name||"").toUpperCase(),name:h.name||""};by.set(key,r);rows.push(r)});
  if(!rows.length)return null;const T=rows.reduce((a,r)=>a+r.v,0),pct=rows.reduce((a,r)=>a+r.v*r.p,0)/T,pl=rows.reduce((a,r)=>a+(r.v-r.v/(1+r.p/100)),0);
  const sorted=rows.slice().sort((a,b)=>b.p-a.p);
  return {pct,pl,n:rows.length,up:sorted.filter(r=>r.p>0).slice(0,3),down:sorted.filter(r=>r.p<0).reverse().slice(0,3),from:addDays(todayISO(),-7),to:todayISO()};
}
/* varlık simgesinin resim dosyası (videoda kullanılır); yoksa null → harfli kutu çizilir */
function avSrc(h){const sy=(h.symbol||"").toUpperCase().trim(),k=h.kind;
  if(k==="altin"||k==="gumus"||METAL_ETF[sy])return "icons/metal/"+(k==="gumus"||METAL_ETF[sy]==="s"?"silver-bar":GOLD_COIN.has(sy)?"gold-coin":/22AYAR|BILEZIK/.test(sy)?"gold-bangle":"gold-bar")+".svg";
  if(k==="doviz"){const c=CUR_SIGN[sy]?sy:h.cur!=="TRY"?h.cur:sy;return FX_IMG.has(c)?"icons/fx/"+c+".webp":null}
  if((k==="fon"||k==="ppf")){const f=fonKurum(h);return f?"icons/fon/"+f+".webp":null}
  if(k==="hisse"&&BIST_LOGO.has(sy))return "icons/bist/"+sy+".webp";
  if(k==="abd"&&ABD_LOGO.has(sy.replace(".","-")))return "icons/abd/"+sy.replace(".","-")+".webp";
  return null}
function weekCard(hs){
  const W=weekData(hs);if(!W)return"";const hide=S().hide;
  const row=r=>`<button class="wk-r" data-act="edit-h" data-id="${r.h.id}" data-pf="${r.h._pf?r.h._pf.id:view.pf}">${hAv(r.h)}<span class="wk-n"><b>${esc(r.sym.slice(0,10))}</b><small>${esc(r.name)}</small></span><span class="num ${r.p>=0?"pos-t":"neg-t"}">${fmtPct(r.p)}</span></button>`;
  return `<section class="card wk"><div class="sec" style="margin-bottom:10px"><h2>Bu hafta</h2><span class="num ${W.pct>=0?"pos-t":"neg-t"}" style="font-weight:700">${fmtPct(W.pct)}${hide?"":` · ${W.pl>=0?"+":"−"}${fmt(Math.abs(W.pl),"TRY",{dec:0})}`}</span></div>
    <div class="wk-g">${W.up.length?`<div><div class="label">En çok yükselenler</div>${W.up.map(row).join("")}</div>`:""}${W.down.length?`<div><div class="label">En çok düşenler</div>${W.down.map(row).join("")}</div>`:""}</div>
    <button class="btn wk-share" data-act="story" type="button">${ic(I.play,16)}Hikâye videosu olarak paylaş</button>
    <p class="sub calnote">Son 7 günün değişimi; nakit, mevduat ve BES dahil değil. Bilgi amaçlıdır, yatırım tavsiyesi değildir.</p></section>`;
}
/* ---- video çizimi ---- */
const SW_=1080,SH_=1920,SDUR=13.5;
const ez=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fitText(c,t,maxW){if(c.measureText(t).width<=maxW)return t;while(t.length>1&&c.measureText(t+"…").width>maxW)t=t.slice(0,-1);return t+"…"}
const pctTxt=p=>(p>=0?"+%":"−%")+fmtN(Math.abs(p),Math.abs(p)<10?2:1);
function storyFrame(c,t,D){
  const F='"Plus Jakarta Sans",system-ui,sans-serif',N='"Emanet Rakam","Plus Jakarta Sans",system-ui,sans-serif',up=D.pct>=0;
  const G="#3FD68B",R="#FF6B6B",gc=up?G:R;
  // zemin: koyu lacivert, değişimin yönüne göre çok hafif renkli ışık
  const g=c.createLinearGradient(0,0,0,SH_);g.addColorStop(0,"#0B1224");g.addColorStop(1,"#131C36");c.fillStyle=g;c.fillRect(0,0,SW_,SH_);
  const rg=c.createRadialGradient(SW_*.8,SH_*.12,0,SW_*.8,SH_*.12,900);rg.addColorStop(0,(up?"rgba(63,214,139,":"rgba(255,107,107,")+(.16+.04*Math.sin(t*1.6))+")");rg.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=rg;c.fillRect(0,0,SW_,SH_);
  // üst bilgi şeridi: ilerleme çizgileri (hikâye tarzı)
  const segs=[[0,3.4],[3.4,7.6],[7.6,11.8],[11.8,SDUR]];segs.forEach(([a,b],i)=>{const x=60+i*(SW_-120+16)/4,w=(SW_-120+16)/4-16;c.fillStyle="rgba(255,255,255,.22)";rr(c,x,56,w,8,4);c.fill();
    const f=Math.max(0,Math.min(1,(t-a)/(b-a)));if(f>0){c.fillStyle="#fff";rr(c,x,56,w*f,8,4);c.fill()}});
  c.textBaseline="alphabetic";
  c.fillStyle="rgba(255,255,255,.85)";c.font=`700 36px ${F}`;c.textAlign="left";c.fillText("Emanet",60,130);
  c.fillStyle="rgba(255,255,255,.55)";c.font=`500 30px ${F}`;c.textAlign="right";c.fillText(D.range,SW_-60,130);
  const scene=t<3.4?0:t<7.6?1:t<11.8?2:3,st=[0,3.4,7.6,11.8][scene],lt=t-st;
  const fadeIn=ez(lt/.5),fadeOut=scene<3?1-ez((lt-([3.4,4.2,4.2][scene]-.35))/.35):1,al=Math.min(fadeIn,fadeOut);
  c.save();c.globalAlpha=al;const dy=(1-fadeIn)*40;
  if(scene===0){
    c.textAlign="left";c.fillStyle="rgba(255,255,255,.7)";c.font=`600 44px ${F}`;c.fillText("Haftalık performans",60,560+dy);
    c.fillStyle="#fff";c.font=`700 58px ${F}`;c.fillText(fitText(c,D.title,SW_-120),60,640+dy);
    const v=D.pct*ez(lt/1.6);c.fillStyle=gc;c.font=`800 210px ${N}`;c.fillText(pctTxt(v),52,880+dy);
    if(D.pl!=null){c.fillStyle="rgba(255,255,255,.82)";c.font=`600 56px ${N}`;c.fillText((D.pl>=0?"+":"−")+fmt(Math.abs(D.pl)*ez(lt/1.6),"TRY",{dec:0}),60,980+dy)}
    c.fillStyle="rgba(255,255,255,.55)";c.font=`500 34px ${F}`;c.fillText(`${D.n} varlığın son 7 günü`,60,D.pl!=null?1050:990);
    // küçük çubuk: yükselen / düşen sayısı
    const tot=D.nUp+D.nDn||1,bw=SW_-120,by=1150+dy;c.fillStyle="rgba(255,255,255,.12)";rr(c,60,by,bw,22,11);c.fill();
    const wu=bw*D.nUp/tot*ez((lt-.6)/1);c.fillStyle=G;rr(c,60,by,Math.max(0,wu),22,11);c.fill();
    c.fillStyle=R;const wd=bw*D.nDn/tot*ez((lt-.6)/1);if(wd>0){rr(c,60+bw-wd,by,wd,22,11);c.fill()}
    c.font=`600 32px ${F}`;c.fillStyle=G;c.textAlign="left";c.fillText(`${D.nUp} yükselen`,60,by+76);c.fillStyle=R;c.textAlign="right";c.fillText(`${D.nDn} düşen`,SW_-60,by+76);
  }else if(scene===1||scene===2){
    const L=scene===1?D.up:D.down,col=scene===1?G:R;
    c.textAlign="left";c.fillStyle="#fff";c.font=`800 76px ${F}`;c.fillText(scene===1?"En çok yükselenler":"En çok düşenler",60,420+dy);
    c.fillStyle="rgba(255,255,255,.55)";c.font=`500 34px ${F}`;c.fillText("Son 7 gün",60,476+dy);
    if(!L.length){c.fillStyle="rgba(255,255,255,.7)";c.font=`600 44px ${F}`;c.fillText(scene===1?"Bu hafta yükselen olmadı.":"Bu hafta düşen olmadı.",60,700)}
    const mx=Math.max(...L.map(r=>Math.abs(r.p)),.01);
    L.forEach((r,i)=>{const d=.25+i*.28,a=ez((lt-d)/.5),y=600+i*300+(1-a)*60;c.save();c.globalAlpha=al*a;
      c.fillStyle="rgba(255,255,255,.07)";rr(c,60,y,SW_-120,250,36);c.fill();
      // simge
      const ix=100,iy=y+40,is=120;c.fillStyle="#fff";rr(c,ix,iy,is,is,28);c.fill();
      if(r.img&&r.img.complete&&r.img.naturalWidth){c.save();rr(c,ix,iy,is,is,28);c.clip();const pad=r.metal?10:0;c.drawImage(r.img,ix+pad,iy+pad,is-2*pad,is-2*pad);c.restore()}
      else{c.fillStyle=r.col;rr(c,ix,iy,is,is,28);c.fill();c.fillStyle="#fff";c.font=`800 ${r.sym.length>4?34:42}px ${F}`;c.textAlign="center";c.fillText(r.sym.slice(0,5),ix+is/2,iy+is/2+14)}
      c.textAlign="left";c.fillStyle="#fff";c.font=`800 54px ${F}`;c.fillText(fitText(c,r.sym,420),260,y+100);
      c.fillStyle="rgba(255,255,255,.6)";c.font=`500 32px ${F}`;c.fillText(fitText(c,r.name,430),260,y+146);
      const v=r.p*ez((lt-d)/1.1);c.textAlign="right";c.fillStyle=col;c.font=`800 70px ${N}`;c.fillText(pctTxt(v),SW_-100,y+120);
      const bw=SW_-200-60,bx=100,byy=y+196;c.fillStyle="rgba(255,255,255,.1)";rr(c,bx,byy,bw+60,14,7);c.fill();
      c.fillStyle=col;rr(c,bx,byy,Math.max(14,(bw+60)*Math.abs(r.p)/mx*ez((lt-d)/1.1)),14,7);c.fill();c.restore()});
  }else{
    const a=ez(lt/.6);c.textAlign="center";c.fillStyle="#fff";c.font=`800 92px ${F}`;c.fillText("Emanet",SW_/2,820+(1-a)*30);
    c.fillStyle="rgba(255,255,255,.7)";c.font=`500 38px ${F}`;c.fillText("Portföy · Bütçe · Zekât",SW_/2,890);
    c.fillStyle=gc;c.font=`800 120px ${N}`;c.fillText(pctTxt(D.pct),SW_/2,1100);c.fillStyle="rgba(255,255,255,.6)";c.font=`500 34px ${F}`;c.fillText("bu hafta",SW_/2,1160);
    c.fillStyle="rgba(255,255,255,.4)";c.font=`500 28px ${F}`;c.fillText("Bilgi amaçlıdır, yatırım tavsiyesi değildir.",SW_/2,SH_-120);
  }
  c.restore();
}
async function storyData(hs,showAmt){
  const W=weekData(hs);if(!W)return null;const pf=view.pf!=="all"&&state.portfolios.find(p=>p.id===view.pf);
  const dd=d=>new Date(d+"T00:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"short"});
  const prep=r=>{const src=avSrc(r.h),o={sym:r.sym,name:r.name,p:r.p,metal:!!src&&src.indexOf("metal/")>=0,col:`hsl(${avHue(r.sym)} 45% 42%)`};if(src){o.img=new Image();o.img.src=src}return o};
  const all=hs.filter(h=>!CASH_KINDS.includes(h.kind)&&h.kind!=="bes"&&hVal(h)>0).map(weekPct).filter(p=>p!=null);
  const D={title:pf?pf.name:"Tüm portföyler",range:dd(W.from)+" – "+dd(W.to),pct:W.pct,pl:showAmt?W.pl:null,n:W.n,up:W.up.map(prep),down:W.down.map(prep),nUp:all.filter(p=>p>0).length,nDn:all.filter(p=>p<0).length};
  await Promise.all([...D.up,...D.down].filter(o=>o.img).map(o=>o.img.decode().catch(()=>{})));
  try{await document.fonts.load('800 40px "Emanet Rakam"');await document.fonts.load('700 40px "Plus Jakarta Sans"');await document.fonts.ready}catch(e){}
  return D;
}
function storyMime(){if(!window.MediaRecorder)return null;for(const m of ["video/mp4;codecs=avc1.42E01E","video/mp4;codecs=avc1","video/mp4","video/webm;codecs=vp9","video/webm;codecs=vp8","video/webm"])try{if(MediaRecorder.isTypeSupported(m))return m}catch(e){}return null}
async function storySheet(){
  const hs=allHoldings(view.pf||"all",view.owner);if(!weekData(hs))return toast("Haftalık değişim için yeterli fiyat geçmişi yok");
  let showAmt=false,D=await storyData(hs,false),raf=0,t0=performance.now(),busy=false;const mime=storyMime();
  openSheet(`<h3>Haftalık hikâye</h3>
    <div class="st-wrap"><canvas id="stC" width="${SW_}" height="${SH_}" aria-label="Haftalık performans hikâyesi önizlemesi"></canvas></div>
    <label class="tgl-row"><input type="checkbox" id="stAmt"> <span>Tutarı da göster <small class="sub">(kapalıyken yalnızca yüzdeler)</small></span></label>
    <div class="st-prog" id="stProg" hidden><i></i><span>Video hazırlanıyor…</span></div>
    <div class="actions eq"><button class="btn primary" id="stRec" type="button" ${mime?"":"disabled"}>${mime?"Videoyu oluştur":"Bu tarayıcı video kaydetmiyor"}</button><button class="btn" id="stImg" type="button">Resim olarak kaydet</button></div>
    <p class="sub" style="font-size:.76rem;margin-top:8px">Video telefonunda oluşturulur (13 sn, 1080×1920, Instagram/WhatsApp hikâyesine uygun); veriler hiçbir yere gönderilmez. Oluşurken bu ekranda kal.</p>`);
  const sh=$("#sheet"),cv=sh.querySelector("#stC"),c=cv.getContext("2d");
  const loop=()=>{if(!cv.isConnected){cancelAnimationFrame(raf);return}if(!busy){const t=((performance.now()-t0)/1000)%SDUR;storyFrame(c,t,D)}raf=requestAnimationFrame(loop)};loop();
  sh.querySelector("#stAmt").onchange=async e=>{showAmt=e.target.checked;D=await storyData(hs,showAmt);t0=performance.now()};
  const fname=ext=>`emanet-haftalik-${todayISO()}.${ext}`;
  const deliver=async(blob,ext,label)=>{const f=new File([blob],fname(ext),{type:blob.type});
    try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:"Haftalık performans"});return}}catch(e){if(e&&e.name==="AbortError")return}
    const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);toast(label+" indirildi")};
  sh.querySelector("#stImg").onclick=()=>{busy=true;storyFrame(c,2.6,D);cv.toBlob(b=>{busy=false;if(b)deliver(b,"png","Resim")},"image/png")};
  sh.querySelector("#stRec").onclick=async()=>{if(busy)return;busy=true;const btn=sh.querySelector("#stRec"),pr=sh.querySelector("#stProg");btn.disabled=true;pr.hidden=false;
    try{const st=cv.captureStream(30),chunks=[];const rec=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:6e6});rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
      const done=new Promise(r=>rec.onstop=r);rec.start(500);const s0=performance.now();
      await new Promise(res=>{const step=()=>{const t=(performance.now()-s0)/1000;storyFrame(c,Math.min(t,SDUR-.001),D);pr.querySelector("i").style.width=Math.min(100,t/SDUR*100)+"%";if(t<SDUR)requestAnimationFrame(step);else res()};step()});
      rec.stop();await done;st.getTracks().forEach(k=>k.stop());
      const blob=new Blob(chunks,{type:mime.split(";")[0]});await deliver(blob,mime.indexOf("mp4")>=0?"mp4":"webm","Video")}
    catch(e){toast("Video oluşturulamadı: "+(e&&e.message||""))}
    finally{busy=false;btn.disabled=false;pr.hidden=true;t0=performance.now()}};
}
/* ---------- beyannameye girilecek rakamlar ----------
   Hazır Beyan'da iki ayrı bölüme girilen toplamlar: yurt dışı hisse satışları (değer artışı kazancı) ve yurt dışı temettüler
   (menkul sermaye iradı). Rakama dokununca panoya kopyalanır. Kesin tutarlar ve mahsup için mali müşavir onayı gerekir. */
function bynCard(Y,S_,D_,sel){
  const sum=(a,k)=>a.reduce((s,x)=>s+x[k],0),c2=v=>v.toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2}),sale=sum(S_,"sale"),idx=sum(S_,"idx"),gain=sum(S_,"gain"),gr=sum(D_,"tl"),wt=sum(D_,"taxTL");
  const row=(l,v,sub)=>`<button class="byn-r" type="button" data-copy="${(Math.round(v*100)/100).toFixed(2).replace(".",",")}"><span>${l}${sub?`<small class="sub">${sub}</small>`:""}</span><b class="num">${c2(v)} ₺</b><i aria-hidden="true">${ic(I.copy||I.doc,14)}</i></button>`;
  return `<section class="card byn"><div class="sec" style="margin-bottom:6px"><h2>Beyannameye girilecekler</h2><span class="sub">${esc(sel.name)} · ${Y}</span></div>
    <p class="sub" style="font-size:.78rem;margin:0 0 10px">Hazır Beyan'da (hazirbeyan.gib.gov.tr) ${Y+1} Mart ayında. Rakama dokununca kopyalanır.</p>
    ${S_.length?`<div class="byn-g"><div class="label">Değer artışı kazancı · yurt dışı hisse ve fon satışları</div>
      ${row("Satış bedeli toplamı",sale,"satış günü kuruyla, komisyon düşülmüş")}
      ${row("Maliyet toplamı",idx,"alış günü kuruyla, gerekiyorsa Yİ-ÜFE ile endekslenmiş")}
      ${row(gain>=0?"Safi kazanç":"Safi zarar",gain,"kârlı ve zararlı satışlar birbirinden düşülmüş")}</div>`:""}
    ${D_.length?`<div class="byn-g"><div class="label">Menkul sermaye iradı · yurt dışı temettüler</div>
      ${row("Gayrisafi (brüt) temettü",gr,"ödeme günü kuruyla, yurt dışı kesinti dahil")}
      ${wt>0?row("Yurt dışında ödenen vergi",wt,"mahsup edilebilir; sınırı için mali müşavirine danış"):""}</div>`:""}
    <p class="kr-sum">Hesap, uygulamadaki kayıtlara ve işlem günlerinin piyasa kurlarına dayanır; beyanda TCMB döviz alış kuru kullanılır, küçük farklar olabilir. Bilgi amaçlıdır; beyan öncesinde mali müşavirine kontrol ettir.</p></section>`;
}
/* eksik ya da şüpheli kayıtlar: beyan rakamlarını bozabilecek durumlar */
function bynCheck(Y,sel,S_,D_){
  const L=[];const y=String(Y);
  S_.filter(x=>x.unmatched).forEach(x=>L.push(`${esc(x.h.symbol||x.h.name)}: ${fmtDate(x.date)} satışında satılan adet kayıtlı alımlardan fazla. Eksik alımları tarihleriyle ekle.`));
  S_.filter(x=>!x.fxOk).forEach(x=>L.push(`${esc(x.h.symbol||x.h.name)}: ${fmtDate(x.date)} satışının kuru henüz alınamadı (geçici kur kullanıldı).`));
  D_.filter(x=>!(x.tax>0)&&x.h.kind==="abd").forEach(x=>L.push(`${esc(x.h.symbol||x.h.name)}: ${fmtDate(x.date)} temettüsünde yurt dışı kesinti girilmemiş. ABD temettülerinde genellikle kesinti yapılır; aracı kurum ekstrene bak.`));
  sel.holdings.filter(h=>h.cur!=="TRY"&&+h.qty>0&&!(h.trades||[]).some(t=>t.type==="buy")).forEach(h=>L.push(`${esc(h.symbol||h.name)}: alım işlemi kayıtlı değil. Satarsan maliyeti hesaplanamaz; alımlarını tarih ve fiyatıyla ekle.`));
  sel.holdings.filter(h=>h.cur!=="TRY").forEach(h=>(h.trades||[]).forEach(t=>{if(t.type==="buy"&&!t.date)L.push(`${esc(h.symbol||h.name)}: tarihsiz bir alım var; kur ve endeksleme için tarih gerekli.`)}));
  return `<section class="card byn-chk"><div class="sec" style="margin-bottom:6px"><h2>Kayıt kontrolü</h2><span class="${L.length?"neg-t":"pos-t"} num" style="font-weight:700">${L.length?L.length+" uyarı":"sorun yok"}</span></div>
    ${L.length?`<ul class="byn-l">${[...new Set(L)].slice(0,12).map(x=>`<li>${x}</li>`).join("")}</ul>`:`<div class="sub">Yabancı para cinsinden varlıklarındaki kayıtlar beyan hesabı için tamam görünüyor.</div>`}</section>`;
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-copy]");if(!b)return;const v=b.dataset.copy;
  (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>toast(v+" kopyalandı")).catch(()=>toast(v))});
/* ---------- enflasyona karşı gerçek getiri ----------
   Son 1 yıl, haftalık: portföyün değeri (o haftaki adet × kapanış × kur) ile aynı paranın TÜFE kadar büyüseydi ulaşacağı değer.
   Başlangıçtaki değer ilk yatırım sayılır; yıl içindeki alımlar para girişi, satışlar para çıkışı olarak kendi tarihlerinden itibaren TÜFE ile büyütülür. */
function realData(ids){
  if(!tech||!tech.s||!tufe)return null;const today=todayISO(),start=addDays(today,-364);
  const at=(ser,d)=>{let lo=0,hi=ser.length-1,r=null;while(lo<=hi){const m=(lo+hi)>>1;if(ser[m][0]<=d){r=ser[m][1];lo=m+1}else hi=m-1}return r};
  const fxSer=c=>c==="TRY"?null:(tech.s["fx:"+c]&&tech.s["fx:"+c].sp)||null;
  const items=[];ids.forEach(id=>{const p=state.portfolios.find(x=>x.id===id);if(!p)return;p.holdings.forEach(h=>{
    if(CASH_KINDS.includes(h.kind)||h.kind==="bes")return;const k=techKey(h),T=k&&tech.s[k];if(!T||!T.sp||T.sp.length<10)return;
    const ser=T.sp,ep=effPrice(h),cur=+ep.p,lastC=+ser[ser.length-1][1],scale=cur>0&&lastC>0&&(k.indexOf("gold:")===0||k.indexOf("fx:")===0)?cur/lastC:1;
    const tr=(h.trades||[]).filter(t=>t&&t.date&&(t.type==="buy"||t.type==="sell")&&+t.qty>0).sort((a,b)=>a.date<b.date?-1:1);
    if(!(+h.qty>0)&&!tr.length)return;const c=h.cur||"TRY";items.push({h,ser,scale,tr,q:+h.qty||0,fx:fxSer(c),fxNow:c==="TRY"?1:rate(c),cur:c})})});
  if(!items.length)return null;
  const qAt=(it,d)=>{let q=it.q;for(let i=it.tr.length-1;i>=0;i--){const t=it.tr[i];if(t.date<=d)break;q+=t.type==="buy"?-t.qty:+t.qty}return Math.max(0,q)};
  const fxAt=(it,d)=>it.fx?(at(it.fx,d)||it.fxNow):it.fxNow;
  const val=d=>items.reduce((a,it)=>{const q=qAt(it,d);if(!q)return a;const p=at(it.ser,d);return p==null?a:a+q*it.scale*p*fxAt(it,d)},0);
  const pts=[];for(let d=start;d<=today;d=addDays(d,7))pts.push(d);if(pts[pts.length-1]!==today)pts.push(today);
  const TL=d=>{const x=tufeLevel(d);return x&&x.v>0?x.v:null};const c0=TL(start);if(!c0)return null;
  const flows=[];items.forEach(it=>it.tr.forEach(t=>{if(t.date<=start||t.date>today)return;const f=(t.fx&&+t.fx[it.cur])||fxAt(it,t.date);const amt=(+t.price||0)*(+t.qty||0)*(it.cur==="TRY"?1:f);flows.push({d:t.date,a:t.type==="buy"?amt:-amt})}));
  const v0=val(start);if(!(v0>0))return null;
  const rows=pts.map(d=>{const cd=TL(d)||c0;let inf=v0*cd/c0,nom=v0;flows.forEach(f=>{if(f.d<=d){const cf=TL(f.d)||c0;inf+=f.a*cd/cf;nom+=f.a}});const v=d===today?items.reduce((a,it)=>a+(it.q?it.q*(+effPrice(it.h).p||0)*(it.cur==="TRY"?1:it.fxNow):0),0):val(d);return{d,v,inf,nom}});
  const L=rows[rows.length-1];return{rows,v:L.v,inf:L.inf,nom:L.nom,real:(L.v/L.inf-1)*100,tufe:((TL(today)||c0)/c0-1)*100,est:!!(tufeLevel(today)||{}).est};
}
function realCard(ids){
  const R=realData(ids);if(!R)return"";const hide=S().hide,W=320,H=150,P=6;
  const all=R.rows.flatMap(r=>[r.v,r.inf]),mn=Math.min(...all)*.98,mx=Math.max(...all)*1.02,X=i=>P+i/(R.rows.length-1)*(W-2*P),Yv=v=>H-P-(v-mn)/(mx-mn)*(H-2*P);
  const path=k=>R.rows.map((r,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Yv(r[k]).toFixed(1)).join("");
  const up=R.real>=0,mo=d=>new Date(d+"T00:00:00").toLocaleDateString("tr-TR",{month:"short",year:"2-digit"});
  return `<section class="card real"><div class="sec" style="margin-bottom:6px"><h2>Enflasyona karşı</h2><span class="sub">son 1 yıl</span></div>
    <div class="real-v"><b class="num ${up?"pos-t":"neg-t"}">${fmtPct(R.real)}</b><span>gerçek getiri<small class="sub">TÜFE bu dönemde ${fmtPct(R.tufe)}${R.est?" (son aylar tahmini)":""}</small></span></div>
    <svg class="real-ch" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Portföy değeri ile enflasyona göre olması gereken değer, son bir yıl">
      <path d="${path("inf")}" fill="none" stroke="var(--c9)" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>
      <path d="${path("v")}L${X(R.rows.length-1)} ${H}L${X(0)} ${H}Z" fill="var(--accent)" opacity=".08"/>
      <path d="${path("v")}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>
    <div class="real-ax"><span>${mo(R.rows[0].d)}</span><span>${mo(R.rows[R.rows.length-1].d)}</span></div>
    <div class="real-lg"><span><i style="background:var(--accent)"></i>Portföy <b class="num">${hide?"••••":fmt(R.v,"TRY",{dec:0})}</b></span><span><i class="dash"></i>Enflasyon kadar büyüseydi <b class="num">${hide?"••••":fmt(R.inf,"TRY",{dec:0})}</b></span></div>
    <p class="sub calnote">${up?"Portföyün bu dönemde enflasyonun üstünde büyüdü.":"Portföyün bu dönemde enflasyonun gerisinde kaldı."} Yıl başındaki değer ve yıl içindeki alım-satımlar kendi tarihlerinden itibaren TÜFE ile büyütülerek karşılaştırılır. Nakit, mevduat, BES ve fiyat geçmişi olmayan varlıklar dahil değildir.</p></section>`;
}
function commit(msg){if(msg)buzz(14);snapshot();state.updatedAt=Date.now();lastLocalWrite=state.updatedAt;cacheLocal();applyPrefs();render();if(msg)toast(msg);scheduleSave();syncWatch()}
function watchItems(){const seen={},out=[];state.portfolios.filter(p=>!/\(örnek\)/.test(p.name||"")).forEach(p=>p.holdings.forEach(h=>{if((+h.qty>0||(h.trades||[]).some(t=>t.type==="sell"))&&PRICED.includes(h.kind)&&h.symbol){const s=h.symbol.toUpperCase().trim(),k=h.kind+":"+s;if(/^[A-Z0-9.\-]{1,12}$/.test(s)&&!seen[k]){seen[k]=1;out.push({k:h.kind,s,c:h.cur})}}}));
  (state.follow||[]).forEach(f=>{const k=f.k+":"+f.s;if(!seen[k]){seen[k]=1;out.push({k:f.k,s:f.s,c:f.c})}});return out}
/* İzlenen kodlar: giriş yapıldıysa ortak izleme listesine eklenir; fiyat işi (GitHub Actions) bu listeyi okur. */
async function syncWatch(){
  ensureFx();
  if(!state)return;
  const items=watchItems(),j=JSON.stringify(items.map(i=>i.k+":"+i.s).sort());
  if(j===lastWatch)return;
  let known=[];try{known=JSON.parse(lastWatch||"[]")}catch(e){}
  const fresh=items.filter(i=>!known.includes(i.k+":"+i.s));
  if(!fresh.length){lastWatch=j;try{localStorage.setItem(WK,j)}catch(e){}return}
  if(!sb||!sbUser)return;
  try{
    const{error}=await sb.from("emanet_watch").upsert(fresh.map(i=>({kind:i.k,symbol:i.s,cur:i.c})),{onConflict:"kind,symbol",ignoreDuplicates:true});
    if(error)return;
    lastWatch=j;try{localStorage.setItem(WK,j)}catch(e){}
    if(S().autoPrices!==false&&fresh.some(i=>!(market&&market.quotes&&market.quotes[i.k+":"+i.s])))toast("Yeni ürünün fiyatı birkaç dakika içinde gelir");
  }catch(e){}
}
/* Geçmiş tarihli alımlar için o günün kuru (Avrupa Merkez Bankası referans kuru, frankfurter.dev) */
async function fxFetch(d){
  const urls=["https://api.frankfurter.dev/v1/"+d+"?base=USD&symbols=TRY,EUR","https://api.frankfurter.app/"+d+"?from=USD&to=TRY,EUR"];
  for(const u of urls){try{const r=await fetch(u);if(!r.ok)continue;const j=await r.json();const usd=+(j.rates||{}).TRY,e=+(j.rates||{}).EUR;if(usd>0)return{USD:usd,EUR:e>0?usd/e:0,src:"AMB kuru "+(j.date||d)}}catch(e){}}
  return null;
}
async function ensureFx(){
  if(fxBusy||!state)return;
  const dates=[...new Set(state.portfolios.flatMap(p=>p.holdings).flatMap(pendingFxDates))].filter(d=>!fxhist[d]).slice(0,20);
  if(!dates.length)return;
  fxBusy=true;let n=0;
  for(const d of dates){const f=await fxFetch(d);if(f){fxhist[d]=f;n++}}
  fxBusy=false;
  if(n){try{localStorage.setItem(FXK,JSON.stringify(fxhist))}catch(e){}fillFx()}
}
/* ---------- alış günü kuru ----------
   Her alım işlemi kendi gününün kurunu taşır (t.fx). Varlığın alış kuru (h.fxAt),
   alımların TL tutarına göre ağırlıklı ortalamasıdır; satışlar maliyeti orantılı azaltır.
   Böylece dolar maliyeti = her alımın TL tutarı ÷ o günün dolar kuru toplamıdır. */
function fxLookup(d){
  if(!d||d>todayISO())return null;
  if(d===todayISO())return{USD:rate("USD"),EUR:rate("EUR"),src:"Güncel kur ("+fmtDate(d)+")"};
  const f=fxhist[d];if(f&&+f.USD>0)return{USD:+f.USD,EUR:+f.EUR||0,src:f.src||("Kur "+d)};
  return null;
}
const buysOf=h=>(h.trades||[]).filter(t=>t.type==="buy");
function pendingFxDates(h){
  const t=todayISO(),b=buysOf(h);
  const extra=h.cur==="TRY"?[]:(h.trades||[]).filter(x=>(x.type==="sell"||x.type==="div")&&!x.fx&&x.date&&x.date<t&&!fxhist[x.date]).map(x=>x.date);
  return [...pendingFxDates0(h,t,b),...extra];
}
function pendingFxDates0(h,t,b){
  if(b.length>=2)return b.filter(x=>!x.fx&&x.date&&x.date<t&&!fxhist[x.date]).map(x=>x.date);
  return h.buyDate&&!h.fxAt&&h.buyDate<t&&!fxhist[h.buyDate]?[h.buyDate]:[];
}
const fxWaiting=h=>(!h.fxAt&&!!h.buyDate&&h.buyDate<todayISO())||!!(h.fxAt&&h.fxAt.pending);
function recalcFx(h){
  const b=buysOf(h);
  if(b.length<2){
    if(!h.buyDate){h.fxAt=null;return}
    if(h.fxAt&&!h.fxAt.pending&&!h.fxAt.multi&&(!h.fxAt.date||h.fxAt.date===h.buyDate))return;
    const t0=b[0]&&b[0].date===h.buyDate?b[0]:null;
    const f=(t0&&t0.fx)||fxLookup(h.buyDate);
    if(f&&t0&&!t0.fx)t0.fx=f;
    h.fxAt=f?{USD:+f.USD,EUR:+f.EUR||0,src:f.src,date:h.buyDate}:null;return;
  }
  const tr=(h.trades||[]).slice().sort((a,c)=>(a.date||"").localeCompare(c.date||""));
  let q=0,T=0,U=0,E=0,pend=false;
  tr.forEach(t=>{
    if(t.type==="buy"){
      if(!t.fx){const f=fxLookup(t.date);if(f)t.fx=f}
      let f=t.fx;if(!f){pend=true;f={USD:rate("USD"),EUR:rate("EUR")}}
      const amt=(+t.qty||0)*(+t.price||0)+(+t.fee||0);
      const tl=amt*(h.cur==="TRY"?1:(+f[h.cur]||rate(h.cur)));
      T+=tl;U+=f.USD?tl/f.USD:0;E+=+f.EUR?tl/f.EUR:0;q+=+t.qty||0;
    }else if(t.type==="sell"&&q>0){const r=Math.min(1,(+t.qty||0)/q);T*=1-r;U*=1-r;E*=1-r;q-=+t.qty||0}
  });
  h.fxAt=U>0?{USD:T/U,EUR:E>0?T/E:0,src:"Alımların ağırlıklı ortalaması",multi:true,pending:pend||undefined}:null;
}
/* ---------- Yİ-ÜFE ile endeksleme ----------
   Maliyet, alış ayından bir önceki ayın endeksinden son yayımlanan aya (bugünden bir önceki ay) taşınır. */
const prevMonth=d=>{const[y,m]=d.slice(0,7).split("-").map(Number);return new Date(Date.UTC(y,m-2,1)).toISOString().slice(0,7)};
const fmtYM=ym=>{const[y,m]=ym.split("-").map(Number);return MONTHS[m-1]+" "+y};
const ufeAt=ym=>ufe&&ufe.idx&&+ufe.idx[ym]||0;
function ufeEnd(){const want=prevMonth(todayISO()),l=ufe&&ufe.latest;const ym=l&&l<want?l:want;return{ym,v:ufeAt(ym)}}
function ufeRatio(date){if(!date)return null;const b=prevMonth(date),e=ufeEnd();if(!e.v)return null;if(b>=e.ym)return 1;const bv=ufeAt(b);return bv?e.v/bv:null}
/* Her alım ayrı bir parti olarak izlenir; satışlar en eski partiden düşülür (ilk giren ilk çıkar, vergide de böyledir).
   Her partinin TL maliyeti kendi alış ayının endeksiyle güncellenir:
   - reel maliyet: tüm partiler endekslenir (ekonomik karşılaştırma için);
   - vergi için maliyet: yalnızca endeks artışı %10'u bulan partiler endekslenir (GVK mük. 81, değer artış kazancı). */
function ufeLots(h){
  const b=buysOf(h);if(!b.length||!b.every(t=>t.date))return null;
  const tr=(h.trades||[]).filter(t=>t.type==="buy"||t.type==="sell").slice().sort((a,c)=>(a.date||"").localeCompare(c.date||""));
  const lots=[];
  for(const t of tr){
    if(t.type==="buy"){const q=+t.qty||0;if(!(q>0))continue;const fx=h.cur==="TRY"?1:((t.fx&&+t.fx[h.cur])||fxOf(h,h.cur));const k=ufeRatio(t.date);if(k==null)return null;
      lots.push({date:t.date,q,unit:((+t.price||0)*q+(+t.fee||0))*fx/q,k,fxPending:h.cur!=="TRY"&&!(t.fx&&+t.fx[h.cur])})}
    else{let r=+t.qty||0;while(r>1e-9&&lots.length){const l=lots[0],x=Math.min(l.q,r);l.q-=x;r-=x;if(l.q<=1e-9)lots.shift()}}
  }
  return lots.filter(l=>l.q>1e-9);
}
function ufeInfo(h){
  let lots=ufeLots(h),from=null;
  if(lots===null&&h.buyDate){const k=ufeRatio(h.buyDate);if(k==null)return null;lots=[{date:h.buyDate,q:+h.qty||0,unit:+h.qty?costIn(h,"TRY")/+h.qty:0,k}]}
  if(!lots||!lots.length)return null;
  let T=0,X=0,XT=0;lots.forEach(l=>{const c=l.q*l.unit;l.cost=c;l.real=c*l.k;l.tax=l.k>=1.1?c*l.k:c;T+=c;X+=l.real;XT+=l.tax;if(!from||l.date<from)from=l.date});
  if(!(T>0))return null;
  return{ratio:X/T,costTL:X,cost:toBase(X,"TRY"),taxCost:toBase(XT,"TRY"),baseTL:T,from:prevMonth(from),to:ufeEnd().ym,multi:lots.length>1,lots};
}
function ufeSum(hs){let c=0,v=0,n=0;hs.forEach(h=>{const u=ufeInfo(h);if(u){c+=u.cost;v+=hVal(h)}else n++});return{c,v,n,pl:v-c,plp:c?(v-c)/c*100:0}}
/* ---------- işlem defteri: miktar, ortalama maliyet ve gerçekleşen K/Z işlemlerden hesaplanır ---------- */
const byDate=(a,c)=>(a.date||"").localeCompare(c.date||"");
function tradeQty(h){let q=0;(h.trades||[]).slice().sort(byDate).forEach(t=>{q+=t.type==="buy"?(+t.qty||0):t.type==="sell"?-(+t.qty||0):0});return q}
function ensureTrades(h){
  h.trades=h.trades||[];
  const sold=h.trades.filter(t=>t.type==="sell").reduce((s,t)=>s+(+t.qty||0),0);
  if(!buysOf(h).length){
    if(!(+h.qty>0)&&!sold)return;
    const first=h.trades.map(t=>t.date).filter(Boolean).sort()[0];
    h.trades.unshift({id:uid(),type:"buy",date:h.buyDate||first||"",qty:(+h.qty||0)+sold,price:+h.cost||0,fee:0,legacy:true,fx:h.fxAt&&!h.fxAt.pending&&!h.fxAt.multi?{USD:+h.fxAt.USD,EUR:+h.fxAt.EUR||0,src:h.fxAt.src}:undefined});
    h.realizedLegacy=0;return;
  }
  /* elle düzenlenmiş eski kayıt: işlemler miktarı tutmuyorsa tek açılış kaydına indir */
  if(Math.abs(tradeQty(h)-(+h.qty||0))>1e-9){
    h.realizedLegacy=+h.realized||0;
    h.trades=+h.qty>0?[{id:uid(),type:"buy",date:h.buyDate||"",qty:+h.qty,price:+h.cost||0,fee:0,legacy:true,fx:h.fxAt&&!h.fxAt.pending?{USD:+h.fxAt.USD,EUR:+h.fxAt.EUR||0,src:h.fxAt.src}:undefined}]:[];
  }
}
/* satıştan sonra kalan yuvarlama artığı (son işlem satış, kalan < satılanın binde biri ve < 0,01): son satışa eklenir, varlık kapanır */
function dustFix(h){const q=+h.qty||0;if(!(q>0)||q>=0.01||!Array.isArray(h.trades)||!h.trades.length)return;
  const last=h.trades.slice().sort((a,c)=>(a.date||"").localeCompare(c.date||"")).pop();if(!last||last.type!=="sell"||!(q<(+last.qty||0)*1e-3))return;
  // açılışta çalıştığı için yeniden hesaplama yapılmaz: artık son satışa eklenir, miktar sıfırlanır (K/Z farkı kuruş altıdır)
  last.qty=Math.round(((+last.qty||0)+q)*1e10)/1e10;h.qty=0}
function rebuild(h){
  const tr=(h.trades||[]).slice().sort(byDate);let q=0,c=0,real=+h.realizedLegacy||0,divs=0;
  for(const t of tr){
    const tq=+t.qty||0,amt=tq*(+t.price||0);
    if(t.type==="div"){divs+=+t.amount||0;continue}
    if(t.type==="buy"){c=(q*c+amt+(+t.fee||0))/(q+tq);q+=tq}
    else{if(tq>q+1e-9)return fmtDate(t.date)+" tarihli satış, o tarihte elinizdeki miktardan fazla.";const gross=amt-(+t.fee||0)-tq*c;const tax=t.taxAmt!=null&&t.taxAmt!==""?+t.taxAmt||0:Math.max(0,gross)*(+t.taxRate||0)/100;t.tax=tax;const pl=gross-tax;t.pl=pl;real+=pl;q-=tq}
  }
  // ondalık toplama artığı (ör. 2,5+3,1+3,1826−8,7826 = 0,000000000000002) "elde var" sayılmasın
  h.qty=q>1e-8?Math.round(q*1e10)/1e10:0;if(tr.some(t=>t.type==="buy"))h.cost=c;h.realized=real;if(divs)h.divs=divs;else delete h.divs;
  const bd=buysOf(h).map(t=>t.date).filter(Boolean).sort()[0];if(bd)h.buyDate=bd;
  h.fxAt=null;recalcFx(h);return null;
}
const hKey=h=>h.kind==="bes"?"bes|"+h.id:[h.kind,h.cur,(h.symbol||"").toLocaleUpperCase("tr").trim()||(h.kind==="altin"&&goldKey(h))||trLow(h.name).trim(),trLow(h.broker||"").trim()].join("|");
/* aracı kurumlar: her portföyün kendi listesi (p.brokers) + o portföydeki varlıklarda yazan kurumlar */
const BROKER_HINT=["Midas","Garanti BBVA Yatırım","Enpara","Foneria","Osmanlı Yatırım","İş Yatırım","Yapı Kredi Yatırım","Akbank","QNB Invest","Kuveyt Türk","Ziraat Yatırım","Gedik Yatırım","İnfo Yatırım","Halk Yatırım","Vakıf Yatırım","Ünlü & Co","Papara","Paribu","BtcTurk","Binance","Kuyumcu","Evde"];
const pfBrokers=p=>p?[...new Set([...(p.brokers||[]),...p.holdings.map(h=>h.broker).filter(Boolean)])]:[];
function mergeInto(a,b){
  const snapA=JSON.stringify(a);ensureTrades(a);ensureTrades(b);
  a.trades=a.trades.concat(b.trades||[]);a.realizedLegacy=(+a.realizedLegacy||0)+(+b.realizedLegacy||0);
  if(!a.symbol&&b.symbol)a.symbol=b.symbol;
  const err=rebuild(a);if(err){Object.assign(a,JSON.parse(snapA));return false}return true;
}
function mergeDuplicates(){
  let n=0;
  state.portfolios.forEach(p=>{const seen={};p.holdings=p.holdings.filter(h=>{const k=hKey(h);const a=seen[k];if(a&&mergeInto(a,h)){n++;return false}if(!a)seen[k]=h;return true})});
  return n;
}
function fillFx(){
  if(!ready||!state)return;let n=0;setTimeout(ensureFx,0);
  const merged=mergeDuplicates();
  state.portfolios.forEach(p=>p.holdings.forEach(h=>{const before=JSON.stringify([h.fxAt,h.trades]);recalcFx(h);if(JSON.stringify([h.fxAt,h.trades])!==before)n++}));
  if(merged)commit(merged+" tekrar eden varlık tek satırda birleştirildi");
  else if(n)commit(n+" varlığın alış günü kuru güncellendi");
}
/* ---------- canlı fiyat: uygulama açıkken 30 saniyede bir (Supabase Edge Function "fiyat") ----------
   Fiyat dosyası 10 dakikada bir gelir; bunun üstüne açık ekranda son fiyatlar bindirilir. BIST kaynağında ~15 dk gecikmelidir.
   Fonksiyon kurulu değilse sessizce dosyadaki fiyatlarla devam edilir. Reşat (nisap) fiyatına dokunulmaz. */
let live=null,liveFail=0;
const okNear=(n,o)=>n>0&&(!(o>0)||Math.abs(n/o-1)<.15);
function liveApply(m){
  if(!m||!live)return m;const r={...m,quotes:{...(m.quotes||{})},fx:{...(m.fx||{})},gold:{...(m.gold||{})}};
  Object.entries(live.quotes||{}).forEach(([k,q])=>{const o=r.quotes[k];if(q&&okNear(+q.p,o&&+o.p)&&(!o||!o.cur||!q.cur||o.cur===q.cur))r.quotes[k]={...(o||{}),p:+q.p,cur:q.cur||(o&&o.cur),t:q.t}});
  Object.entries(live.fx||{}).forEach(([c,v])=>{if(okNear(+v,+r.fx[c]))r.fx[c]=+v});
  Object.entries(live.gold||{}).forEach(([k,v])=>{if(!/^resat/.test(k)&&okNear(+v,+r.gold[k]))r.gold[k]=+v});
  r.liveAt=live.t;return r;
}
/* ekrandaki fiyatlar: [data-pk] anahtarı → değer. Canlı yenilemeden önce alınır, sonra değişenler kısa süre yeşil/kırmızı yanar */
function priceMap(){const o={};document.querySelectorAll("#main [data-pk]").forEach(el=>{const v=parseFloat(el.dataset.pv);if(isFinite(v))o[el.dataset.pk]=v});return o}
function flashDiff(o){if(S().hide)return;document.querySelectorAll("#main [data-pk]").forEach(el=>{const a=o[el.dataset.pk],b=parseFloat(el.dataset.pv);
  if(isFinite(a)&&isFinite(b)&&Math.abs(b-a)>Math.abs(a)*1e-7){el.classList.remove("fl-up","fl-dn");void el.offsetWidth;el.classList.add(b>a?"fl-up":"fl-dn")}})}
async function liveTick(){
  if(!ready||!state||!CFG.supabaseUrl||!AUTO()||document.visibilityState!=="visible"||liveFail>=3)return;
  const keys=watchItems().filter(i=>["hisse","abd","kripto"].includes(i.k)).map(i=>i.k+":"+i.s).concat((S().mkt||MKT_DEF).map(id=>MKT_Y[id]).filter(Boolean).map(y=>"y:"+y));
  try{
    const r=await fetch(CFG.supabaseUrl.replace(/\/$/,"")+"/functions/v1/fiyat?k="+encodeURIComponent(keys.join(",")),{headers:{apikey:CFG.supabaseKey},cache:"no-store"});
    if(!r.ok){liveFail++;return}
    const d=await r.json();if(!d||!d.t)return;liveFail=0;
    const before=JSON.stringify([market&&market.quotes,market&&market.fx,market&&market.gold]);
    live=d;let base=null;try{base=JSON.parse(localStorage.getItem(MK)||"null")}catch(e){}
    market=liveApply(base&&base.updatedAt?base:market);if(market&&market.gold)market.gold=goldDerive({...market.gold});
    if(JSON.stringify([market.quotes,market.fx,market.gold])!==before||view.tab==="takip"||view.tab==="ozet"){const pv=priceMap();render();flashDiff(pv)}
    else{const el=document.querySelector(".vh-t small");if(el)el.textContent=priceLabel()}
  }catch(e){liveFail++}
}
setInterval(liveTick,30000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){liveFail=0;setTimeout(liveTick,500)}});
setTimeout(liveTick,2500);
function priceLabel(){if(!AUTO())return"Fiyatlar elle girilir";if(market&&market.liveAt&&Date.now()-Date.parse(market.liveAt)<5*60e3)return"Canlı · "+new Date(market.liveAt).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit",second:"2-digit"})+" · BIST ~15 dk gecikmeli";return"Fiyatlar "+marketWhen()}
function marketWhen(){if(!market||!market.updatedAt)return"";const d=new Date(market.updatedAt);return d.toLocaleDateString("tr-TR",{day:"numeric",month:"short"})+" "+d.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})}

/* ---------- piyasa verisi ----------
   Fiyatlar depodaki data/market.json dosyasından okunur; dosyayı .github/workflows/prices.yml 10 dakikada bir günceller ("fiyat" dalında). */
/* Fiyat dosyasındaki hatalardan yalnızca sizin elinizde olup fiyatı gelmeyenler gösterilir (silinmiş ya da başkasına ait semboller değil) */
function myMarketErrors(){
  if(!market||!market.errors)return[];const q=market.quotes||{};
  const mine=state?state.portfolios.flatMap(p=>p.holdings).filter(h=>+h.qty>0&&h.symbol):[];
  return market.errors.filter(e=>{const sy=(e.split(":")[0]||"").trim().toUpperCase();return mine.some(h=>h.symbol.toUpperCase()===sy&&!q[h.kind+":"+sy]&&!(h.kind==="abd"&&q["hisse:"+sy]))});
}
function marketUrls(){
  const u=[];if(CFG.marketUrl)u.push(CFG.marketUrl);
  const m=location.hostname.match(/^([^.]+)\.github\.io$/),repo=location.pathname.split("/").filter(Boolean)[0];
  if(m&&repo&&!/\.html?$/.test(repo))u.push("https://raw.githubusercontent.com/"+m[1]+"/"+repo+"/"+(CFG.dataBranch||CFG.branch||"main")+"/data/market.json");
  u.push("data/market.json");return u;
}
async function getJSON(url){const r=await fetch(url+(url.includes("?")?"&":"?")+"t="+Math.floor(Date.now()/6e4),{cache:"no-store"});if(!r.ok)throw new Error(String(r.status));return r.json()}
async function loadMarket(announce){
  let got=null;
  for(const u of marketUrls()){try{const d=await getJSON(u);if(d&&d.updatedAt){got=d;break}}catch(e){}}
  if(got&&market&&market.updatedAt&&got.updatedAt<market.updatedAt)got=market;   // yedek kopya elimizdekinden eskiyse kullanma
  if(!got){if(announce)toast("Fiyat dosyasına ulaşılamadı; internet bağlantınızı kontrol edin");return}
  const changed=!market||market.updatedAt!==got.updatedAt;
  try{localStorage.setItem(MK,JSON.stringify(got))}catch(e){}
  market=liveApply(got);if(market&&market.gold)market.gold=goldDerive({...market.gold});
  if(changed&&ready){snapshotSave();render();fillFx()}
  if(changed||!closeD)loadClose();
  if(announce)toast(changed?"Fiyatlar güncellendi":"Fiyatlar güncel · "+marketWhen());
}
let bench=null,tech=null;
async function loadTech(){for(const u of marketUrls().map(x=>x.replace("market.json","tech.json"))){try{const d=await getJSON(u);if(d&&d.s){tech=d;return}}catch(e){}}}
async function loadClose(){for(const u of marketUrls().map(x=>x.replace("market.json","close.json"))){try{const d=await getJSON(u);if(d&&d.d){if(d.prev&&d.prev.p&&+d.prev.p["gold:gram"]>0)for(const[k,f]of Object.entries(AYAR))if(!(+d.prev.p["gold:"+k]>0))d.prev.p["gold:"+k]=d.prev.p["gold:gram"]*f;const ch=JSON.stringify(d.prev)!==JSON.stringify(closeD&&closeD.prev)||!closeD||closeD.d!==d.d;closeD=d;if(ch&&ready)renderSoon();return}}catch(e){}}}
let benchBusy=false;
async function loadBench(){if(benchBusy)return;benchBusy=true;try{for(const u of marketUrls().map(x=>x.replace("market.json","bench.json"))){try{const d=await getJSON(u);if(d&&d.xu100){d._at=Date.now();bench=d;if(ready&&(view.tab==="portfoy"||view.tab==="takip"))renderSoon();return}}catch(e){}}}finally{benchBusy=false}}
/* piyasa haberleri (data/news.json, yarım saatte bir): {t:{altin:[{t,s,u,d}]...}, th:{altin:[[tema,adet]]...}} */
let news=null,newsBusy=false;
async function loadNews(){if(newsBusy)return;newsBusy=true;try{for(const u of marketUrls().map(x=>x.replace("market.json","news.json"))){try{const d=await getJSON(u);if(d&&d.t){d._at=Date.now();const ch=!news||news.updatedAt!==d.updatedAt;news=d;if(ch&&ready&&(view.tab==="takip"||view.tab==="ozet"))renderSoon();return}}catch(e){}}}finally{newsBusy=false}}
const newsStale=()=>!news||Date.now()-(news._at||0)>10*6e4;
const NEWS_T=[{k:"altin",n:"Altın",m:"xau"},{k:"gumus",n:"Gümüş",m:"xag"},{k:"btc",n:"Bitcoin",m:"btc"},{k:"bist",n:"BIST 100",m:"xu100"},{k:"dolar",n:"Dolar",m:"usd"},{k:"petrol",n:"Petrol",m:"brent"}];
/* günlük değişim bu eşiği aşarsa "sert hareket" sayılır (%) */
const NEWS_SH={xau:2,xag:3,btc:4,xu100:2.5,usd:1.5,brent:3};
function sharpMoves(){if(!bench)return[];return NEWS_T.map(x=>{const ch=mktChg(x.m,"1g");return ch&&ch.c!=null&&Math.abs(ch.c)>=NEWS_SH[x.m]?{...x,c:ch.c}:null}).filter(Boolean)}
function ago(iso){const m=Math.round((Date.now()-Date.parse(iso))/6e4);if(!(m>=0))return"";return m<60?Math.max(1,m)+" dk önce":m<24*60?Math.round(m/60)+" sa önce":Math.round(m/1440)+" gün önce"}
/* tek kart: üstte her piyasanın günlük değişimi + başlıklarda öne çıkan sebep; altta tüm konulardan en dikkat çekici başlıklar.
   önem puanı: aynı gelişmeyi anlatan başlık sayısı (n), konunun bugün sert hareket etmesi, başlığın bir sebep anlatması, tazelik.
   aynı gelişmenin farklı sitelerdeki başlıkları tek satırda toplanır. */
const NW_WHY=/neden|nedeni|etkisi|etkiled|beklenti|\bfed\b|faiz|enflasyon|tutanak|savaş|gerilim|ateşkes|tarife|gümrük|opec|\barz\b|stok|kâr satış|kar satış|tasfiye|yasa[ğk]|düzenleme|rezerv|\betf\b|bilanço|tcmb|merkez bankası|veri/i;
const nwToks=t=>new Set(fold(t).replace(/[^a-z0-9 ]+/g," ").split(/\s+/).filter(w=>w.length>=4&&!/^(altin|gumus|bitcoin|borsa|dolar|petrol|brent|fiyat|fiyati|fiyatlari|bugun|yuzde|icin|daha|kadar|haber|haberleri|piyasa|piyasalar|turkiye|ekonomisi|istanbul)$/.test(w)));
const nwSim=(a,b)=>{let n=0;for(const w of a)if(b.has(w))n++;return n>=2&&n/(a.size+b.size-n)>=.25};
function newsTop(sm,max){if(!news||!news.t)return[];const by=new Map();
  NEWS_T.forEach(T=>(news.t[T.k]||[]).forEach(x=>{const k=fold(x.t).replace(/[^a-z0-9]+/g,"");const e=by.get(k);if(e){if(!e.tags.includes(T.n))e.tags.push(T.n);if(sm.some(y=>y.k===T.k))e.hot=true}else by.set(k,{...x,tags:[T.n],hot:sm.some(y=>y.k===T.k)})}));
  const age=x=>x.d?(Date.now()-Date.parse(x.d))/36e5:24;
  const L=[...by.values()].filter(x=>x.q&&!x.cb&&!x.r&&age(x)<=30&&(NW_WHY.test(x.t)||(+x.n||0)>=2)).map(x=>({...x,w:nwToks(x.t),sc:(+x.n||0)*2+(x.hot?6:0)+(NW_WHY.test(x.t)?3:0)-age(x)/4})).sort((a,b)=>b.sc-a.sc);
  const out=[];for(const x of L){const twin=out.find(o=>nwSim(o.w,x.w));if(twin){twin.more=(twin.more||0)+1;x.tags.forEach(t=>{if(!twin.tags.includes(t))twin.tags.push(t)});continue}out.push(x);if(out.length>=max)break}
  return out}
function newsCard(){if(newsStale())setTimeout(loadNews,0);
  const sm=sharpMoves(),all=!!view.nwAll,top=newsTop(sm,all?10:5),S_=news&&news.sum,sumOk=!!(S_&&S_.i&&S_.i.length&&Date.now()-Date.parse(S_.at)<8*36e5);
  const row=T=>{const ch=bench?mktChg(T.m,"1g"):null,c=ch&&ch.c,hot=sm.some(y=>y.k===T.k),th=news&&news.th&&news.th[T.k]||[];
    return `<div class="nw-row${hot?" hot":""}"><b>${esc(T.n)}</b><span class="num ${c==null?"":c>=0?"pos-t":"neg-t"}">${c==null?"—":(c>=0?"+":"−")+"%"+fmtN(Math.abs(c),2)}</span><span class="nw-why">${th.length?th.slice(0,2).map(x=>esc(x[0])).join(" · "):"—"}</span></div>`};
  return `<section class="card" id="newsCard"><div class="sec" style="margin-bottom:8px"><h2>Piyasa gündemi</h2>${news&&news.updatedAt?`<span class="sub">${ago(news.updatedAt)}</span>`:""}</div>
    ${sm.length?`<div class="nw-alert ${sm[0].c<0?"neg":"pos"}"><b>Sert hareket</b><span>${sm.map(x=>esc(x.n)+" "+(x.c>=0?"+":"−")+"%"+fmtN(Math.abs(x.c),1)).join(" · ")}</span></div>`:""}
    <div class="nw-sum"><div class="nw-row nw-hd"><span>Piyasa</span><span>Bugün</span><span>Başlıklarda öne çıkan</span></div>${NEWS_T.map(row).join("")}</div>
    ${sumOk?`<h3 class="nw-h">Bugünün özeti</h3>${S_.g?`<p class="nw-gen">${esc(S_.g)}</p>`:""}
      <div class="nw-list">${S_.i.map(x=>{const tg=x.k.map(k=>(NEWS_T.find(t=>t.k===k)||{}).n).filter(Boolean),hot=x.k.some(k=>sm.some(y=>y.k===k));
        return `<div class="nw-sm${hot?" hot":""}"><span class="nw-tags">${tg.map(t=>`<i>${esc(t)}</i>`).join("")}</span><b class="nw-t">${esc(x.b)}</b><p>${esc(x.o)}</p><span class="nw-src">Kaynak: ${x.src.map(c=>`<a href="${esc(c.u)}" target="_blank" rel="noopener noreferrer" title="${esc(c.t)}">${esc(/^https?:/.test(c.s||"")?(c.s.split("/")[2]||"").replace(/^www\./,""):c.s||"haber")}</a>`).join(", ")}</span></div>`}).join("")}</div>
      <p class="sub nw-ai">Yapay zekâ ile yalnızca güvenilir kaynakların başlıklarından özetlendi · ${ago(S_.at)}. Hata içerebilir; önemli kararlar için haberin kendisine bak.</p>
      <button class="btn ghost sm" data-act="nwhead" style="margin-top:4px">${view.nwHead?"Başlıkları gizle":"Başlıkları göster"}</button>`:""}
    ${sumOk&&!view.nwHead?"":`<h3 class="nw-h">${sumOk?"Başlıklar":"Dikkat çeken gelişmeler"}</h3>
    ${!news?`<div class="sub" style="padding:10px 0">Haberler yükleniyor…</div>`:top.length?`<div class="nw-list">${top.map(x=>`<a class="nw-it${x.hot?" hot":""}" href="${esc(x.u)}" target="_blank" rel="noopener noreferrer"><span class="nw-tags">${x.tags.map(t=>`<i>${esc(t)}</i>`).join("")}</span><span class="nw-t">${esc(x.t.replace(/\s+\|\s+[^|]{3,45}$/,""))}</span><span class="sub">${esc(/^https?:/.test(x.s||"")?(x.s.split("/")[2]||"").replace(/^www\./,""):x.s||"")}${x.d?(x.s?" · ":"")+ago(x.d):""}${x.more?" · +"+x.more+" benzer başlık":""}</span></a>`).join("")}</div>
      ${all||top.length>=5?`<button class="btn ghost sm" data-act="nwall" style="margin-top:6px">${all?"Daha az göster":"Daha fazla gelişme"}</button>`:""}`:`<div class="sub" style="padding:10px 0">Bugün güvenilir kaynaklarda sebep anlatan ya da birçok kaynağın yazdığı bir gelişme yok.</div>`}`}
    <p class="sub nw-foot">Yalnızca ekonomi yayınları ve haber ajanslarından (Bloomberg HT, AA, Ekonomim, Dünya, Foreks vb.), bir sebep anlatan ya da birçok kaynağın yazdığı başlıklar gösterilir; "son dakika", "kaç TL" ve tık tuzağı başlıklar elenir. Öne çıkan konular başlıklardaki kelimelerin sayımıdır. Yorum ya da al-sat tavsiyesi değildir.</p></section>`}
async function loadTufe(){try{const d=await getJSON("data/tufe.json");if(d&&d.m){tufe=d;if(ready)render()}}catch(e){}}
async function loadUfe(){try{const d=await getJSON("data/ufe.json");if(d&&d.idx){ufe=d;if(ready)render()}}catch(e){}}
async function refreshNow(btn){btn.disabled=true;btn.textContent="Denetleniyor…";await loadMarket(true);btn.disabled=false;btn.textContent="Şimdi denetle"}

/* ---------- bulut: Supabase (e-posta ile giriş, satır başına bir kullanıcı) ---------- */
/* Eşitleme durumu yalnızca dikkat gerektiğinde görünür (çevrimdışı, kaydedilemedi, buluta ulaşılamadı). */
const QUIET=/^(Bu cihazda tutuluyor|Girişsiz · bu cihazda|Eşitlendi|Eşitleniyor…|Kaydediliyor…|Yükleniyor)$/;
function setSync(kind,text){const el=$("#sync");el.className="sync"+(kind==="cloud"?" cloud":"")+(QUIET.test(text)?" quiet":"");el.querySelector("span").textContent=text}
const cloudOn=()=>!!(sb&&sbUser);
function scheduleSave(){if(!cloudOn())return;clearTimeout(saveTimer);saveTimer=setTimeout(flush,800)}
async function flush(){
  if(!cloudOn()||!state)return;
  if(saving){pendingSave=true;return}
  saving=true;setSync("cloud","Kaydediliyor…");
  let err=null;
  try{const r=await sb.from("emanet_state").upsert({user_id:sbUser.id,data:pure(),updated_at:state.updatedAt});err=r.error}catch(e){err=e}
  saving=false;
  if(err)setSync("local","Kaydedilemedi · cihazda duruyor");else{setSync("cloud","Eşitlendi");backupNow();pushShares()}
  if(pendingSave){pendingSave=false;flush()}
}
/* Otomatik yedek: her günün son hâli ayrı bir kayıt olarak saklanır (35 gün). Boş veri yedeklenmez.
   Aynı gün içinde en çok yarım saatte bir yazılır; böylece hatalı bir kayıt dünkü yedeği ezemez. */
const BK="emanet-bak";
async function backupNow(){
  if(!cloudOn()||!state||!(state.portfolios.length||state.tx.length))return;
  const day=todayISO(),now=Date.now();let last={};try{last=JSON.parse(localStorage.getItem(BK)||"{}")||{}}catch(e){}
  if(last.u===sbUser.id&&last.d===day&&now-last.t<30*60e3)return;
  try{
    const meta={pf:state.portfolios.length,h:state.portfolios.reduce((a,p)=>a+p.holdings.filter(h=>+h.qty>0).length,0),tx:state.tx.length,v:Math.round(state.portfolios.reduce((a,p)=>a+pfTotals(p).v,0)*rate(S().base))};
    const {error}=await sb.from("emanet_backup").upsert({user_id:sbUser.id,day,data:pure(),meta,updated_at:new Date().toISOString()},{onConflict:"user_id,day"});
    if(error)return;
    localStorage.setItem(BK,JSON.stringify({u:sbUser.id,d:day,t:now}));
    if(last.d!==day)sb.from("emanet_backup").delete().eq("user_id",sbUser.id).lt("day",addDays(day,-35)).then(()=>{},()=>{});
  }catch(e){}
}
async function backupSheet(){
  openSheet(`<h3>Otomatik yedekler</h3><div class="sub" id="bkBody">Yedekler getiriliyor…</div>`);
  let rows=null,msg="";
  try{const r=await sb.from("emanet_backup").select("day,meta,updated_at").eq("user_id",sbUser.id).order("day",{ascending:false}).limit(40);if(r.error)msg=/emanet_backup|relation|schema cache|not find/i.test(r.error.message||"")?"Yedek tablosu henüz kurulmamış; Supabase'de kurulum SQL'inin son hâlini bir kez çalıştırmak gerekiyor.":"Yedekler okunamadı: "+(r.error.message||"");else rows=r.data||[]}catch(e){msg="Yedekler okunamadı; bağlantıyı kontrol edin."}
  const body=document.getElementById("bkBody");if(!body)return;
  if(!rows){body.textContent=msg;return}
  if(!rows.length){body.textContent="Henüz yedek yok. İlk yedek, bir sonraki kayıtta kendiliğinden alınır.";return}
  const t=todayISO();
  body.className="";body.innerHTML=`<div class="note" style="margin-bottom:8px">Her günün son hâli saklanır (35 gün). Geri yüklemek, şu anki verinizin yerine o günkü hâli koyar; hemen ardından “Geri al” ile vazgeçebilirsiniz.</div><div class="list">${rows.map(r=>{const m=r.meta||{},n=daysBetween(r.day,t);
    return `<div class="row"><div class="main"><div class="t">${fmtDate(r.day)}${n===0?" · bugün":n===1?" · dün":" · "+n+" gün önce"}</div><div class="s">${m.pf||0} portföy · ${m.h||0} varlık · ${m.tx||0} işlem${m.v?" · "+fmt(m.v/rate(S().base),null,{dec:0}):""}</div></div><button class="btn sm" data-bk="${r.day}">Geri yükle</button></div>`}).join("")}</div><div class="err" id="bkErr"></div>`;
  body.querySelectorAll("[data-bk]").forEach(b=>b.onclick=async()=>{
    if(!b.dataset.c){body.querySelectorAll("[data-bk]").forEach(x=>{delete x.dataset.c;x.textContent="Geri yükle";x.classList.remove("primary")});b.dataset.c="1";b.textContent="Evet, yükle";b.classList.add("primary");return}
    b.disabled=true;b.textContent="Yükleniyor…";
    try{const r=await sb.from("emanet_backup").select("data").eq("user_id",sbUser.id).eq("day",b.dataset.bk).single();if(r.error||!r.data||!r.data.data)throw new Error("yok");
      const snap=JSON.stringify(pure());state=normalize(r.data.data);closeSheet();commit();toast(fmtDate(b.dataset.bk)+" yedeği yüklendi",snap)}
    catch(e){b.disabled=false;b.textContent="Geri yükle";delete b.dataset.c;const er=document.getElementById("bkErr");if(er)er.textContent="Yedek yüklenemedi; yeniden deneyin."}
  });
}
async function pull(first){
  if(!cloudOn()||saving)return;
  let data=null,error=null;
  try{const r=await sb.from("emanet_state").select("data,updated_at").eq("user_id",sbUser.id).maybeSingle();data=r.data;error=r.error}catch(e){error=e}
  if(error){mode="local";setSync("local","Buluta ulaşılamadı · cihazda duruyor");return}
  mode="cloud";
  const rAt=data?+data.updated_at||0:0,lAt=state&&state.updatedAt||0;
  if(data&&rAt>lAt){state=normalize(data.data);cacheLocal();if(first)view.tab=state.settings.start||"ozet";applyPrefs();render();setTimeout(fillFx,0)}
  else if(lAt>rAt)scheduleSave();
  setSync("cloud","Eşitlendi");
}
/* ilk yüklemede (cihazda önbellek yokken) rakamlar yerine yer tutucular */
function skeleton(){const m=$("#main");if(!m)return;const bar=w=>`<span class="sk" style="width:${w}"></span>`;
  m.innerHTML=`<div class="skel" aria-busy="true" aria-label="Verileriniz getiriliyor"><section class="hero net">${bar("40%")}${bar("62%").replace('class="sk"','class="sk big"')}${bar("50%")}</section>${[0,1,2].map(()=>`<section class="card">${bar("35%")}${[0,1,2].map(()=>`<div class="sk-row">${bar("44%")}${bar("22%")}</div>`).join("")}</section>`).join("")}</div>`}
async function onLogin(user){
  sbUser=user;let owner=null;try{owner=localStorage.getItem(OWN)}catch(e){}
  /* başka bir hesabın önbelleği bu hesaba yüklenmesin */
  if(owner&&owner!==user.id){state=null;try{localStorage.removeItem(LS)}catch(e){}}
  try{localStorage.setItem(OWN,user.id);localStorage.removeItem(GUEST)}catch(e){}
  hideAuth();mode="cloud";setSync("cloud","Eşitleniyor…");
  /* önbellekte veri varsa beklemeden göster; buluttan gelene kadar dokunuşlar kapalı (çakışma olmasın) */
  if(!state)skeleton();else{try{applyPrefs();document.body.classList.add("booting");render()}catch(e){}}
  try{await pull(true)}finally{document.body.classList.remove("booting")}
  ready=true;applyPrefs();if(state&&state.updatedAt)snapshotSave();render();handleGo();loadShares();setTimeout(()=>{fillFx();syncWatch()},0);
}
/* ---------- uygulama kilidi (yalnızca bu cihaz) ----------
   PIN'in kendisi saklanmaz; tuzlanmış SHA-256 özeti tutulur. Parmak izi/yüz tanıma, telefonun kendi doğrulamasıyla (WebAuthn) yapılır.
   Kilit ayarı hesaba eşitlenmez: her cihaz kendi kilidini kurar. Bildirimler kilitten etkilenmez. */
const LK="emanet-lock";
const lockCfg=()=>{try{const c=JSON.parse(localStorage.getItem(LK)||"null");return c&&c.h?c:null}catch(e){return null}};
const lockSave=c=>{try{c?localStorage.setItem(LK,JSON.stringify(c)):localStorage.removeItem(LK)}catch(e){}};
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pinHash(pin,salt){const d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(salt+":"+pin));return b64(d)}
async function bioAvail(){try{return !!(window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){return false}}
async function bioCreate(){const ch=crypto.getRandomValues(new Uint8Array(32)),uid=crypto.getRandomValues(new Uint8Array(16));
  const c=await navigator.credentials.create({publicKey:{challenge:ch,rp:{name:"Emanet",id:location.hostname},user:{id:uid,name:"emanet-kilit",displayName:"Emanet kilidi"},
    pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required",residentKey:"discouraged"},timeout:60000,attestation:"none"}});
  return c?b64(c.rawId):null}
async function bioCheck(id){const a=await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:"public-key",id:unb64(id),transports:["internal"]}],userVerification:"required",timeout:60000,rpId:location.hostname}});return !!a}
let lockedNow=false,hiddenAt=0;
function lockShow(){const c=lockCfg();if(!c){lockHide();return}lockedNow=true;document.documentElement.classList.add("locked");
  if(document.getElementById("applock"))return;try{document.getElementById("sheet")&&closeSheet()}catch(e){}
  const d=document.createElement("div");d.id="applock";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Emanet kilitli");
  d.innerHTML=`<div class="lk-in"><div class="lk-ic">${ic(I.lock,28)}</div><h2>Emanet kilitli</h2><p class="lk-msg" id="lkMsg">PIN'ini gir</p>
    <div class="lk-dots" id="lkDots">${"<i></i>".repeat(c.len||4)}</div>
    <div class="lk-pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join("")}${c.bio?`<button data-k="bio" aria-label="Parmak izi ya da yüz tanıma ile aç">${ic(I.finger,26)}</button>`:"<span></span>"}<button data-k="0">0</button><button data-k="del" aria-label="Sil">${ic(I.left,22)}</button></div>
    <button class="lk-forgot" id="lkForgot">PIN'i unuttum</button></div>`;
  document.body.appendChild(d);let pin="",busy=false;const dots=d.querySelectorAll(".lk-dots i"),msg=d.querySelector("#lkMsg");
  const paint=()=>dots.forEach((x,i)=>x.classList.toggle("on",i<pin.length));
  const wait=()=>{const c2=lockCfg();return c2&&c2.until&&Date.now()<c2.until?Math.ceil((c2.until-Date.now())/1000):0};
  const tryPin=async()=>{if(busy)return;const w=wait();if(w){msg.textContent=w+" saniye bekle";pin="";paint();return}busy=true;const c2=lockCfg();
    if(await pinHash(pin,c2.s)===c2.h){c2.bad=0;delete c2.until;lockSave(c2);lockHide()}
    else{c2.bad=(c2.bad||0)+1;if(c2.bad>=5){c2.until=Date.now()+30000;c2.bad=0}lockSave(c2);d.querySelector(".lk-dots").classList.add("shake");setTimeout(()=>d.querySelector(".lk-dots")&&d.querySelector(".lk-dots").classList.remove("shake"),450);
      msg.textContent=c2.until?"Çok fazla deneme, 30 saniye bekle":"Yanlış PIN";pin="";paint()}busy=false};
  const bio=async()=>{const c2=lockCfg();if(!c2||!c2.bio)return;try{if(await bioCheck(c2.bio))lockHide()}catch(e){msg.textContent="Parmak izi olmadı, PIN'i gir"}};
  const key=k=>{if(k==="bio")return bio();if(k==="del"){pin=pin.slice(0,-1);paint();return}if(pin.length>=(lockCfg().len||4))return;pin+=k;paint();if(pin.length===(lockCfg().len||4))setTimeout(tryPin,90)};
  d.querySelectorAll(".lk-pad button").forEach(b=>b.onclick=()=>key(b.dataset.k));
  d.addEventListener("keydown",e=>{if(/^[0-9]$/.test(e.key))key(e.key);else if(e.key==="Backspace")key("del")});d.tabIndex=-1;setTimeout(()=>d.focus(),50);
  d.querySelector("#lkForgot").onclick=()=>{msg.innerHTML=cloudOn()?`PIN'i sıfırlamak için çıkış yapıp yeniden giriş yap; verilerin hesabında durur. <button class="btn sm" id="lkOut" style="margin-top:8px">Çıkış yap</button>`:"Veriler yalnızca bu cihazda olduğu için PIN sıfırlanamaz. Yedek dosyan varsa uygulama verilerini silip yedeği yükleyebilirsin.";
    const o=document.getElementById("lkOut");if(o)o.onclick=()=>{lockSave(null);lockHide();signOut()}};
  if(c.bio)setTimeout(bio,350)}
function lockHide(){lockedNow=false;document.documentElement.classList.remove("locked");const d=document.getElementById("applock");if(d)d.remove()}
document.addEventListener("visibilitychange",()=>{const c=lockCfg();if(!c)return;
  if(document.visibilityState==="hidden"){hiddenAt=Date.now();if(!(c.delay>0))document.documentElement.classList.add("locked")}
  else if(!lockedNow){if(Date.now()-hiddenAt>=(c.delay||0)*1000)lockShow();else document.documentElement.classList.remove("locked")}});
function lockSetup(){const c=lockCfg();
  formSheet({title:c?"PIN'i değiştir":"Uygulama kilidi",submit:"Kaydet",fields:[
    ...(c?[{id:"old",label:"Şu anki PIN",type:"password",value:"",ph:"••••"}]:[]),
    {id:"p1",label:"Yeni PIN (4–6 rakam)",type:"password",value:"",ph:"••••"},{id:"p2",label:"Yeni PIN (tekrar)",type:"password",value:"",ph:"••••"}],
    extra:`<div class="note">PIN yalnızca bu cihazda, şifrelenmiş özet olarak saklanır. Unutursan çıkış yapıp yeniden giriş yaparak sıfırlayabilirsin; verilerin hesabında kalır.</div>`,
    onOpen:form=>{form.querySelectorAll("input[type=password]").forEach(i=>{i.inputMode="numeric";i.autocomplete="off";i.maxLength=6;i.pattern="[0-9]*"})},
    onSave:async v=>{if(c&&await pinHash(v.old||"",c.s)!==c.h)return"Şu anki PIN yanlış.";if(!/^[0-9]{4,6}$/.test(v.p1))return"PIN 4–6 rakam olmalı.";if(v.p1!==v.p2)return"İki PIN aynı değil.";
      const salt=b64(crypto.getRandomValues(new Uint8Array(16)));lockSave({...(c||{delay:60}),h:await pinHash(v.p1,salt),s:salt,len:v.p1.length,bad:0});render();toast(c?"PIN değiştirildi":"Uygulama kilidi açıldı");
      if(!c&&await bioAvail())setTimeout(()=>{if(confirm("Parmak izi ya da yüz tanımayla da açılsın mı?"))lockBio(true)},300)}})}
async function lockBio(on){const c=lockCfg();if(!c)return;if(!on){delete c.bio;lockSave(c);render();toast("Parmak izi kapatıldı");return}
  try{const id=await bioCreate();if(id){c.bio=id;lockSave(c);render();toast("Parmak izi / yüz tanıma açıldı")}}catch(e){toast("Parmak izi kurulamadı: telefonda ekran kilidi ve parmak izi tanımlı olmalı")}}
async function lockOff(){const c=lockCfg();if(!c)return;
  formSheet({title:"Kilidi kapat",submit:"Kapat",fields:[{id:"old",label:"PIN",type:"password",value:"",ph:"••••"}],
    onOpen:form=>{const i=form.elements.old;i.inputMode="numeric";i.maxLength=6},
    onSave:async v=>{if(await pinHash(v.old||"",c.s)!==c.h)return"PIN yanlış.";lockSave(null);render();toast("Uygulama kilidi kapatıldı")}})}
async function signOut(){
  try{clearTimeout(saveTimer);await flush()}catch(e){}
  try{await sb.auth.signOut()}catch(e){}
  sbUser=null;state=null;try{localStorage.removeItem(LS);localStorage.removeItem(OWN)}catch(e){}lockSave(null);lockHide();
  view.tab="ozet";showAuth();
}
/* ---------- günlük kullanım sınırı ----------
   Uygulama ekranda açıkken geçen süre her cihazda ayrı sayılır. Sınır dolunca ekran ertesi gün 00:00'a kadar kilitlenir;
   servis çalışanı ayrı çalıştığı için bildirimler etkilenmez. */
const UK="emanet-usage";
function usageRead(){let u={};try{u=JSON.parse(localStorage.getItem(UK)||"{}")||{}}catch(e){}return u.d===todayISO()?u:{d:todayISO(),s:0}}
const usageToday=()=>usageRead().s||0;
function usageCheck(){
  const lim=state&&+S().useLimit,el=document.getElementById("uselock");
  if(!lim||usageToday()<lim*60){if(el)el.remove();return false}
  if(!el){closeSheet&&document.getElementById("sheet")&&closeSheet();
    const d=document.createElement("div");d.id="uselock";d.setAttribute("role","dialog");d.setAttribute("aria-label","Günlük süre doldu");
    d.innerHTML=`<div class="ul-in"><div class="ul-ic">${ic(I.clock,30)}</div><h2>Bugünkü süren doldu</h2><p>Günlük ${lim} dakikalık kullanım sınırına ulaştın. Emanet yarın 00:00'da yeniden açılır.</p><p class="ul-left" id="ulLeft"></p><p class="ul-sub">Bildirimler gelmeye devam ediyor.</p></div>`;
    document.body.appendChild(d)}
  const m=new Date(),mid=new Date(m.getFullYear(),m.getMonth(),m.getDate()+1),left=Math.max(0,mid-m),h=Math.floor(left/36e5),mi=Math.floor(left%36e5/6e4);
  const l=document.getElementById("ulLeft");if(l)l.textContent=(h?h+" saat ":"")+mi+" dakika sonra";
  return true;
}
setInterval(()=>{
  if(!ready||!state||document.visibilityState!=="visible")return;
  const lim=+S().useLimit;if(!lim){usageCheck();return}
  if(document.getElementById("uselock")){usageCheck();return}
  const u=usageRead();u.s=(u.s||0)+5;try{localStorage.setItem(UK,JSON.stringify(u))}catch(e){}
  const left=lim*60-u.s;
  if(left===120)toast("Bugünkü sürenden 2 dakika kaldı");
  if(left<=0)usageCheck();
},5000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&ready)usageCheck()});
/* ana ekran kısayolları: ?go=out | in | save | buy | sell | <sekme> */
let goDone=false;
function handleGo(){
  setTimeout(liveTick,300);
  if(usageCheck())return;
  if(goDone)return;goDone=true;
  let g=null;try{g=new URLSearchParams(location.search).get("go");if(g)history.replaceState(null,"",location.pathname+location.hash)}catch(e){}
  if(!g||!state||!state.portfolios)return;
  if(TABS.some(t=>t[0]===g)||g==="takip"){view.tab=g;render();return}
  setTimeout(()=>{if(g==="out"||g==="in"||g==="save")txSheet(null,{type:g});else if(g==="buy"||g==="sell")pickHolding(g);else if(g==="add")addMenu();else if(g==="quick"){addMenu();setTimeout(()=>{const q=document.getElementById("qaIn");if(q)q.focus()},120)}},60);
}
/* bildirimden gelen bağlantı (#zekat gibi) ilgili sekmeyi açar */
function hashTab(){const h=location.hash.slice(1);if(TABS.some(t=>t[0]===h)||h==="takip"){view.tab=h;try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}return true}return false}
window.addEventListener("hashchange",()=>{if(hashTab()&&ready)render()});
async function boot(){
  hashTab();
  loadMarket();loadUfe();loadTufe();loadBench();loadHicri();loadTech();
  setInterval(()=>{if(!document.hidden)loadMarket()},3*6e4);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){loadMarket();pull()}});
  const net=()=>{if(!navigator.onLine)setSync("local","Çevrimdışı · değişiklikler cihazda");else if(cloudOn()){pull()}else if(ready)setSync("local",sb?"Girişsiz · bu cihazda":"Bu cihazda tutuluyor")};
  window.addEventListener("offline",net);window.addEventListener("online",net);
  if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"))navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>{const up=()=>{try{r.update()}catch(e){}};document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")up()})}).catch(()=>{});
  if(!(CFG.supabaseUrl&&CFG.supabaseKey&&window.supabase)){goLocal();return}
  try{sb=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey)}catch(e){sb=null;goLocal();return}
  sb.auth.onAuthStateChange((ev,session)=>{
    if(ev==="PASSWORD_RECOVERY")setTimeout(newPassSheet,0);
    else if(ev==="SIGNED_IN"&&session&&(!sbUser||sbUser.id!==session.user.id))setTimeout(()=>onLogin(session.user),0);
  });
  let session=null;try{session=(await sb.auth.getSession()).data.session}catch(e){}
  if(session){if(!sbUser)await onLogin(session.user)}
  else{let g=null;try{g=localStorage.getItem(GUEST)}catch(e){}if(g)goLocal("Girişsiz · bu cihazda");else showAuth()}
}
function goLocal(msg){mode="local";ready=true;hideAuth();setSync("local",msg||"Bu cihazda tutuluyor");applyPrefs();if(state&&state.updatedAt)snapshotSave();render();handleGo();setTimeout(fillFx,0)}

/* ---------- giriş ekranı ---------- */
const AUTH_ERR={"Invalid login credentials":"E-posta veya şifre hatalı.","Email not confirmed":"E-posta adresiniz henüz onaylanmamış. Gelen kutunuzdaki bağlantıya tıklayın.","User already registered":"Bu e-posta ile zaten bir hesap var. Giriş yapın."};
const authMsg=e=>{const m=e&&e.message||"";return AUTH_ERR[m]||(/rate limit/i.test(m)?"Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin.":/password/i.test(m)?"Şifre en az 6 karakter olmalı.":/fetch|network/i.test(m)?"Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.":"İşlem tamamlanamadı: "+m)};
function hideAuth(){$("#auth").hidden=true}
function showAuth(){
  const el=$("#auth");el.hidden=false;
  el.innerHTML=`<div class="auth-card">
    <div class="auth-brand"><img src="icons/icon-192.png" alt="" width="52" height="52"><b>Emanet</b></div>
    <h2>Birikiminiz, zekâtınız ve bütçeniz tek defterde.</h2>
    <form id="authF" novalidate class="form">
      <div class="field"><label for="auE">E-posta</label><input id="auE" type="email" autocomplete="email" inputmode="email" placeholder="ornek@eposta.com"></div>
      <div class="field"><label for="auP">Şifre</label><div class="pw"><input id="auP" type="password" autocomplete="current-password" placeholder="En az 6 karakter"><button type="button" class="btn ghost sm" id="auShow" aria-pressed="false">Göster</button></div></div>
      <div class="err" id="auErr" role="alert"></div>
      <button class="btn primary" type="submit" id="auIn">Giriş yap</button>
      <button class="btn" type="button" id="auUp">Hesap oluştur</button>
    </form>
    <div class="auth-links"><button class="btn ghost sm" id="auReset">Şifremi unuttum</button><button class="btn ghost sm" id="auGuest">Girişsiz dene</button></div>
    <p class="sub">Verileriniz hesabınıza özel saklanır; başka kimse göremez. Girişsiz denerseniz kayıtlar yalnızca bu cihazda kalır.</p>
  </div>`;
  const E=el.querySelector("#auE"),P=el.querySelector("#auP"),err=el.querySelector("#auErr");
  const say=(t,ok)=>{err.textContent=t;err.classList.toggle("ok",!!ok)};
  const need=pw=>{if(!/^\S+@\S+\.\S+$/.test(E.value.trim())){say("Geçerli bir e-posta adresi girin.");E.focus();return false}if(pw&&P.value.length<6){say("Şifre en az 6 karakter olmalı.");P.focus();return false}return true};
  const busy=(b,on,label)=>{b.disabled=on;if(label)b.textContent=label};
  const back=location.origin+location.pathname;
  el.querySelector("#authF").onsubmit=async e=>{e.preventDefault();if(!need(true))return;const b=el.querySelector("#auIn");busy(b,true,"Giriş yapılıyor…");say("");
    const{data,error}=await sb.auth.signInWithPassword({email:E.value.trim(),password:P.value});busy(b,false,"Giriş yap");
    if(error)say(authMsg(error));else if(data&&data.user&&!sbUser)onLogin(data.user)};
  el.querySelector("#auUp").onclick=async()=>{if(!need(true))return;const b=el.querySelector("#auUp");busy(b,true,"Hesap açılıyor…");say("");
    const{data,error}=await sb.auth.signUp({email:E.value.trim(),password:P.value,options:{emailRedirectTo:back}});busy(b,false,"Hesap oluştur");
    if(error)say(authMsg(error));else if(data&&data.session){if(!sbUser)onLogin(data.session.user)}else say("Onay e-postası gönderildi. Gelen kutunuzdaki bağlantıya tıklayın, sonra giriş yapın.",true)};
  el.querySelector("#auReset").onclick=async()=>{if(!need(false))return;const{error}=await sb.auth.resetPasswordForEmail(E.value.trim(),{redirectTo:back});say(error?authMsg(error):"Şifre yenileme bağlantısı e-posta adresinize gönderildi.",!error)};
  el.querySelector("#auShow").onclick=e=>{const on=P.type==="password";P.type=on?"text":"password";e.currentTarget.textContent=on?"Gizle":"Göster";e.currentTarget.setAttribute("aria-pressed",on)};
  el.querySelector("#auGuest").onclick=()=>{try{localStorage.setItem(GUEST,"1")}catch(e){}goLocal("Girişsiz · bu cihazda")};
}
function newPassSheet(){
  formSheet({title:"Yeni şifre belirleyin",fields:[{id:"pw",label:"Yeni şifre",type:"password",value:"",ph:"En az 6 karakter"}],
    onSave:v=>{if((v.pw||"").length<6)return"Şifre en az 6 karakter olmalı.";sb.auth.updateUser({password:v.pw}).then(r=>toast(r.error?authMsg(r.error):"Şifreniz değiştirildi"))}});
}

/* ---------- prefs ---------- */
function applyPrefs(){
  const r=document.documentElement;
  if(!state){return}
  const s=S();
  if(s.theme==="system")r.removeAttribute("data-app-theme");else r.setAttribute("data-app-theme",s.theme);
  r.setAttribute("data-fs",s.fontSize||"m");
  r.classList.toggle("simple",!!s.simple);
  r.setAttribute("data-accent",s.accent||"kobalt");
  if(s.tone&&s.tone!=="gri")r.setAttribute("data-tone",s.tone);else r.removeAttribute("data-tone");
  requestAnimationFrame(()=>{try{const bg=getComputedStyle(document.body).backgroundColor;document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute("content",bg))}catch(e){}});
  r.setAttribute("data-compact",s.compact?"1":"0");
  $("#eyeBtn").innerHTML=s.hide?I.eyeOff:I.eye;
  $("#eyeBtn").setAttribute("aria-pressed",s.hide?"true":"false");
}

/* ---------- icons ---------- */
const STAR=`<svg class="star" viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" d="M24 4.2 29.8 10H38v8.2l5.8 5.8-5.8 5.8V38h-8.2L24 43.8 18.2 38H10v-8.2L4.2 24 10 18.2V10h8.2z"/><circle cx="24" cy="24" r="6.5" fill="var(--star-hole,#fff)"/></svg>`;
const sv=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
/* Tek tip ikon seti: 24'lük ızgara, 1.8 çizgi, yuvarlak uç. Hepsi aynı elden; emoji ya da harf yok. */
const I={
  ozet:sv('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
  portfoy:sv('<path d="M11 4a8.5 8.5 0 1 0 9 9h-9z"/><path d="M14.5 3.2a8 8 0 0 1 6.3 6.3h-6.3z"/>'),
  akis:sv('<path d="M7 20V5M7 5 3.5 8.5M7 5l3.5 3.5M17 4v15M17 19l-3.5-3.5M17 19l3.5-3.5"/>'),
  borc:sv('<path d="M4 8h15M19 8l-3.5-3.5M19 8l-3.5 3.5M20 16H5M5 16l3.5-3.5M5 16l3.5 3.5"/>'),
  zekat:sv('<circle cx="14.5" cy="6.5" r="3"/><path d="M3 14h3l3.2-1.5a3 3 0 0 1 2.4-.1l3.2 1.3a1.5 1.5 0 0 1-.6 2.9H11"/><path d="M14.6 16.4l4.4-2a1.55 1.55 0 0 1 1.4 2.8l-5.6 3.1a4 4 0 0 1-3 .3L6 19H3"/>'),
  plus:sv('<path d="M12 5v14M5 12h14"/>'),
  x:sv('<path d="M6 6l12 12M18 6 6 18"/>'),
  check:sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  trash:sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'),
  eye:sv('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  eyeOff:sv('<path d="M3 3l18 18M10.6 5.1A9.8 9.8 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
  left:sv('<path d="M15 6l-6 6 6 6"/>'),right:sv('<path d="M9 6l6 6-6 6"/>'),
  edit:sv('<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>'),
  buy:sv('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>'),
  sell:sv('<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19.5h14"/>'),
  card:sv('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h3"/>'),
  wallet:sv('<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H17v3"/><path d="M4 7.5V17a2.5 2.5 0 0 0 2.5 2.5H20V8H6.5A2.5 2.5 0 0 1 4 7.5z"/><path d="M16 13.75h.01"/>'),
  repeat:sv('<path d="M4 11V9.5A3.5 3.5 0 0 1 7.5 6H19M19 6l-3-3M19 6l-3 3M20 13v1.5a3.5 3.5 0 0 1-3.5 3.5H5M5 18l3-3M5 18l3 3"/>'),
  target:sv('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h.01"/>'),
  home:sv('<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5v10h12v-10"/><path d="M10 19.5v-5h4v5"/>'),
  cart:sv('<path d="M3 4h2.5l2.2 10.5h9.8l2-7.5H6.5"/><circle cx="9" cy="18.5" r="1.4"/><circle cx="16.5" cy="18.5" r="1.4"/>'),
  bolt:sv('<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>'),
  car:sv('<path d="M5 17v-5l1.8-4.6A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.4L19 12v5"/><path d="M5 12h14M4 17h16M6.5 17v2M17.5 17v2M8 14.5h.01M16 14.5h.01"/>'),
  book:sv('<path d="M5 4.5h10.5A2.5 2.5 0 0 1 18 7v13H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M5 17.5A2.5 2.5 0 0 1 7.5 15H18"/>'),
  health:sv('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>'),
  child:sv('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.8h.01M15 9.8h.01"/>'),
  shirt:sv('<path d="M8.5 4 4 7l2 3.5 2-1V20h8V9.5l2 1L20 7l-4.5-3a3.5 3.5 0 0 1-7 0z"/>'),
  sofa:sv('<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3"/><path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M6 18v2M18 18v2"/>'),
  food:sv('<path d="M7 3v18M4.5 3v4.5a2.5 2.5 0 0 0 5 0V3"/><path d="M17 21V3c-2.2 1.2-3.5 3.6-3.5 6.5V13H17"/>'),
  play:sv('<rect x="3.5" y="5" width="17" height="12" rx="2.5"/><path d="M10.5 9v4l3.5-2zM8 20.5h8"/>'),
  gift:sv('<rect x="4" y="9" width="16" height="4" rx="1"/><path d="M5.5 13v7h13v-7M12 9v11"/><path d="M12 9C10.8 5.5 6.5 5 6.5 7.5S9.5 9 12 9zm0 0c1.2-3.5 5.5-4 5.5-1.5S14.5 9 12 9z"/>'),
  heart:sv('<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>'),
  bank:sv('<path d="M4 9.5 12 4l8 5.500z"/><path d="M6.5 12.500v5M10.2 12.500v5M13.8 12.500v5M17.5 12.500v5M4 20h16"/>'),
  brief:sv('<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.500M3.5 13h17"/>'),
  sliders:sv('<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>'),
  sort:sv('<path d="M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3"/>'),
  up:sv('<path d="M6 15l6-6 6 6"/>'),
  down:sv('<path d="M6 9l6 6 6-6"/>'),
  expand:sv('<path d="M7 9l5-5 5 5M7 15l5 5 5-5"/>'),
  collapse:sv('<path d="M7 4l5 5 5-5M7 20l5-5 5 5"/>'),
  spark:sv('<path d="M12 4l1.9 5.100L19 11l-5.1 1.900L12 18l-1.9-5.100L5 11l5.1-1.900z"/>'),
  trend:sv('<path d="M4 16.500l5-5 3.5 3.500L20 7.5"/><path d="M14.5 7.500H20V13"/>'),
  trendDn:sv('<g transform="matrix(1 0 0 -1 0 24)"><path d="M4 16.500l5-5 3.5 3.500L20 7.5"/><path d="M14.5 7.500H20V13"/></g>'),
  key:sv('<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.500M16 7l2.5 2.500M13.5 9.500l2 2"/>'),
  dots:sv('<path d="M6 12h.01M12 12h.01M18 12h.01"/>'),
  candle:sv('<path d="M7 4v3M7 15v4M17 5v4M17 15v5"/><rect x="5" y="7" width="4" height="8" rx="1"/><rect x="15" y="9" width="4" height="6" rx="1"/>'),
  globe:sv('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.500c2.6 2.4 3.8 5.2 3.8 8.500s-1.2 6.1-3.8 8.500c-2.6-2.4-3.8-5.2-3.8-8.500S9.4 5.9 12 3.500z"/>'),
  layers:sv('<path d="M12 4 3.5 8.5 12 13l8.5-4.500z"/><path d="M3.5 12.5 12 17l8.5-4.500M3.5 16 12 20.5 20.5 16"/>'),
  note:sv('<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 12h.01M17.5 12h.01"/>'),
  copy:sv('<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>'),
  printer:sv('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'),
  ingot:sv('<path d="M8.5 5.500h7l2 5.500h-11z"/><path d="M5 13h6.500l1.8 5.500H3.200zM14.5 13H19l1.8 5.500h-7.5"/>'),
  coin:sv('<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.300c-.5-.9-1.4-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1 1.8 2.7 2.100c1.8.3 2.8.9 2.8 2.200s-1.2 2.1-2.8 2.100c-1.3 0-2.4-.6-2.9-1.600M12 6v1.900M12 16.300V18"/>'),
  hex:sv('<path d="M12 3.500l7.4 4.250v8.500L12 20.500l-7.4-4.250v-8.500z"/><path d="M12 8.500l3 1.750v3.500L12 15.500l-3-1.750v-3.500z"/>'),
  umbrella:sv('<path d="M3.5 12a8.5 8.5 0 0 1 17 0z"/><path d="M12 12v6.500a2 2 0 0 1-4 0M12 3.500v-1"/>'),
  clock:sv('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  lock:sv('<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
  finger:sv('<path d="M7 11a5 5 0 0 1 10 0v1.5c0 2.4-.6 4.7-1.7 6.8"/><path d="M12 11v2.5c0 2.8-.9 5.4-2.4 7.5"/><path d="M4.6 15.5c.3-1.3.4-2.7.4-4.5a7 7 0 0 1 12.2-4.7"/><path d="M9.5 11c0 4-1.1 6.4-2.6 8.3"/><path d="M19 9.6c.1.5.1.9.1 1.4"/>'),
  bell:sv('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>'),
  user:sv('<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
  search:sv('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'),
  brush:sv('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17"/><path d="M12 7.5h4.5M12 12h6M12 16.5h4.5"/>'),
  camera:sv('<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.5-2.5h5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.5"/>'),
  building:sv('<path d="M5 20.500v-15A1.5 1.5 0 0 1 6.5 4h7A1.5 1.5 0 0 1 15 5.500v15M15 10h3a1.5 1.5 0 0 1 1.5 1.500v9M3.5 20.500h17M8.5 8h3M8.5 11.500h3M8.5 15h3"/>')
};
const ic=(svg,n=16)=>svg.replace('aria-hidden="true"',`width="${n}" height="${n}" aria-hidden="true"`);
const KIND_ICON={hisse:I.candle,abd:I.globe,fon:I.layers,ppf:I.note,altin:I.ingot,gumus:I.ingot,doviz:I.coin,kripto:I.hex,nakit:I.wallet,mevduat:I.bank,bes:I.umbrella,emlak:I.building,diger:I.dots};
/* ---------- varlık simgesi ----------
   BIST hissesinde şirket logosu (icons/bist: açık lisanslı logo seti, MIT), dövizde para işareti, altın ve gümüşte külçe,
   diğer kodlu varlıklarda kodun harfleri. Harfli simgenin rengi koddan türetilir; fonlarda kurucu kurumun adından (aynı kurumun fonları aynı renk). */
const BIST_LOGO=new Set("A1CAP,A1YEN,AAGYO,ACSEL,ADEL,ADESE,ADGYO,AEFES,AFYON,AGESA,AGHOL,AGROT,AGYO,AHGAZ,AHSGY,AKBNK,AKCNS,AKENR,AKFGY,AKFIS,AKFYE,AKGRT,AKHAN,AKMGY,AKSA,AKSEN,AKSGY,AKSUE,AKYHO,ALARK,ALBRK,ALBTN,ALCAR,ALCTL,ALFAS,ALGYO,ALKA,ALKIM,ALKLC,ALMAD,ALTNY,ALVES,ANELE,ANGEN,ANHYT,ANSGR,APBDL,APLIB,APX30,ARASE,ARCLK,ARDYZ,ARENA,ARFYE,ARMGD,ARSAN,ARTMS,ARZUM,ASELS,ASGYO,ASTOR,ASUZU,ATAGY,ATAKP,ATATP,ATATR,ATEKS,ATLAS,ATSYH,AVGYO,AVHOL,AVOD,AVPGY,AVTUR,AYCES,AYDEM,AYEN,AYES,AYGAZ,AZTEK,BAGFS,BAHKM,BAKAB,BALAT,BALSU,BANVT,BARMA,BASCM,BASGZ,BAYRK,BEGYO,BERA,BESLR,BESTE,BETAE,BEYAZ,BFREN,BIENY,BIGCH,BIGEN,BIGTK,BIMAS,BINBN,BINHO,BIOEN,BIZIM,BJKAS,BKRGY,BLCYT,BLUME,BMSCH,BMSTL,BNTAS,BOBET,BORLS,BORSK,BOSSA,BRISA,BRKO,BRKSN,BRKVY,BRLSM,BRMEN,BRSAN,BRYAT,BSOKE,BTCIM,BUCIM,BULGS,BURCE,BURVA,BVSAN,BYDNR,CANTE,CASA,CATES,CCOLA,CELHA,CEMAS,CEMTS,CEMZY,CEOEM,CGCAM,CIMSA,CITAS,CLEBI,CMBTN,CMENT,CONSE,COSMO,CRDFA,CRFSA,CUSAN,CVKMD,CWENE,DAGHL,DAGI,DAPGM,DARDL,DCTTR,DENGE,DERHL,DERIM,DESA,DESPC,DEVA,DGATE,DGGYO,DGNMO,DIRIT,DITAS,DJIST,DMLKT,DMRGD,DMSAS,DNISI,DOAS,DOBUR,DOCO,DOFER,DOFRB,DOGUB,DOHOL,DOKTA,DSTKF,DUNYH,DURDO,DURKN,DYOBY,DZGYO,EBEBK,ECILC,ECOGR,ECZYT,EDATA,EDIP,EFOR,EGEEN,EGEGY,EGEPO,EGGUB,EGPRO,EGSER,EKDMR,EKGYO,EKIM,EKIZ,EKOS,EKSUN,ELITE,EMKEL,EMNIS,EMPAE,ENDAE,ENERY,ENJSA,ENKAI,ENPRA,ENSRI,ENTRA,EPLAS,ERBOS,ERCB,EREGL,ERSU,ESCAR,ESCOM,ESEN,ETILR,ETYAT,EUHOL,EUKYO,EUPWR,EUREN,EUYO,EYGYO,FADE,FENER,FLAP,FMIZP,FONET,FORMT,FORTE,FRIGO,FRMPL,FROTO,FZLGY,GARAN,GARFA,GATEG,GEDIK,GEDZA,GENIL,GENKM,GENTS,GEREL,GESAN,GIPTA,GLBMD,GLCVY,GLDTR,GLRMK,GLRYH,GLYHO,GMTAS,GOKNR,GOLDA,GOLTS,GOODY,GOZDE,GRNYO,GRSEL,GRTHO,GRTRK,GSDDE,GSDHO,GSRAY,GUBRF,GUNDG,GWIND,GZNMI,HALKB,HATEK,HATSN,HDFGS,HEDEF,HEKTS,HKTM,HLGYO,HOROZ,HRKET,HTTBT,HUBVC,HUNER,HURGZ,ICBCT,ICUGS,IDEAS,IDGYO,IEYHO,IHAAS,IHEVA,IHGZT,IHLAS,IHLGM,IHYAY,IMASM,INDES,INFO,INGRM,INTEK,INTEM,INTET,INVEO,INVES,IPEKE,ISBIR,ISBTR,ISCTR,ISDMR,ISFIN,ISGSY,ISGYO,ISKPL,ISMEN,ISSEN,ISVEA,ISYAT,ITTFH,IZENR,IZFAS,IZINV,IZMDC,JANTS,KAPLM,KARCL,KAREL,KARSN,KARTN,KARYE,KATMR,KAYSE,KBORU,KCAER,KCHOL,KENT,KERVN,KERVT,KFEIN,KGYO,KIMMR,KLGYO,KLKIM,KLMSN,KLNMA,KLRHO,KLSER,KLSYN,KLYPV,KMPUR,KNFRT,KOCMT,KONKA,KONTR,KONYA,KOPOL,KORDS,KOTON,KOZAA,KOZAL,KPEKS,KRDMA,KRDMB,KRDMD,KRGYO,KRONT,KRPLS,KRSTL,KRTEK,KRVGD,KSTUR,KTLEV,KTSKR,KUTPO,KUVVA,KUYAS,KZBGY,KZGYO,LIDER,LIDFA,LILAK,LINK,LKMNH,LMKDC,LOGO,LRSHO,LUKSK,LXGYO,LYDHO,LYDYE,MAALT,MACKO,MAGEN,MAKIM,MAKTK,MANAS,MARBL,MARKA,MARMR,MARTI,MASFN,MAVI,MCARD,MEDTR,MEGAP,MEGMT,MEKAG,MEPET,MERCN,MERIT,MERKO,METEN,METRO,METUR,MEYSU,MGROS,MHRGY,MIATK,MIPAZ,MMCAS,MNDRS,MNDTR,MOBTL,MOGAN,MOPAS,MPARK,MRGYO,MRSHL,MSGYO,MTRKS,MTRYO,MZHLD,NATEN,NETAS,NETCD,NETGL,NIBAS,NTGAZ,NTHOL,NUGYO,NUHCM,OBAMS,OBASE,ODAS,ODINE,OFSYM,ONCSM,ONRYT,OPX30,ORCAY,ORGE,ORMA,ORZAX,OSMEN,OSTIM,OTKAR,OTTO,OYAKC,OYAYO,OYLUM,OYYAT,OZATD,OZGYO,OZKGY,OZRDN,OZSUB,OZYSR,PAGYO,PAHOL,PAMEL,PAPIL,PARSN,PASEU,PATEK,PCILT,PEGYO,PEKGY,PENGD,PENTA,PETKM,PETUN,PGSUS,PINSU,PKART,PKENT,PLTUR,PNLSN,PNSUT,POLHO,POLTK,PRDGS,PRKAB,PRKME,PRZMA,PSDTC,PSGYO,QNBFB,QNBFK,QNBFL,QNBTR,QUAGR,QUICK,RALYH,RAYSG,REEDR,RGYAS,RNPOL,RODRG,RTALB,RUBNS,RUZYE,RYGYO,RYSAS,SAFKR,SAHOL,SAMAT,SANEL,SANFM,SANKO,SARAE,SARKY,SASA,SAYAS,SDTTR,SEGMN,SEGYO,SEKFK,SEKUR,SELEC,SELGD,SELVA,SERNT,SEYKM,SILVR,SISE,SKBNK,SKTAS,SKYLP,SKYMD,SMART,SMRTG,SMRVA,SNGYO,SNICA,SNKRN,SNPAM,SODSN,SOHOE,SOKE,SOKM,SONME,SRVGY,SSAAT,SUMAS,SUNTK,SURGY,SUWEN,SVGYO,TABGD,TARKM,TATEN,TATGD,TAVHL,TBORG,TCELL,TCKRC,TDGYO,TEHOL,TEKTU,TETMT,TEZOL,TGSAS,THYAO,TKFEN,TKNKA,TKNSA,TLMAN,TMPOL,TMSN,TNZTP,TOASO,TRALT,TRCAS,TRENJ,TRGYO,TRHOL,TRILC,TRMET,TSGYO,TSKB,TSPOR,TTKOM,TTRAK,TUCLK,TUKAS,TUPRS,TUREX,TURGG,TURSG,UCAYM,UFUK,ULAS,ULKER,ULUFA,ULUSE,ULUUN,UNLU,USAK,USDTR,USHOL,UZERB,VAKBN,VAKFA,VAKFN,VAKKO,VANGD,VBTYZ,VERTU,VERUS,VESBE,VESTL,VEYAS,VKFYO,VKGYO,VKING,VRGYO,VSNMD,YAPRK,YATAS,YAYLA,YBTAS,YEOTK,YESIL,YGGYO,YGYO,YIGIT,YKBNK,YKSLN,YONGA,YUNSA,YYAPI,YYLGD,Z30EA,Z30KE,Z30KP,ZEDUR,ZELOT,ZERGY,ZGOLD,ZGYO,ZOREN,ZPBDL,ZPLIB,ZPT10,ZPX30,ZRE20,ZRGYO,ZSR25,ZTM15".split(","));
const ABD_LOGO=new Set("A,AA,AADX,AAL,AAMI,AAOI,AAON,AAP,AAPD,AAPL,AAT,AB,ABBV,ABCB,ABCL,ABG,ABM,ABNB,ABSI,ABT,ABTC,ABUS,ABX,ACAD,ACCO,ACCV,ACDC,ACEL,ACGL,ACHC,ACHR,ACI,ACIC,ACIW,ACLS,ACM,ACMR,ACN,ACNB,ACRS,ACT,ACTG,ACWI,ACWX,ACYN,AD,ADAM,ADBE,ADBG,ADC,ADEA,ADI,ADM,ADMA,ADNT,ADP,ADPT,ADSE,ADSK,ADT,ADTN,ADUS,AEBI,AEE,AEHR,AEIS,AEO,AEP,AER,AESI,AEVA,AEXA,AFG,AFL,AFRI,AFRM,AFYA,AGCC,AGCO,AGEN,AGG,AGIO,AGL,AGM,AGNC,AGNT,AGO,AGQ,AGRO,AGX,AGYS,AHCO,AHR,AHRT,AI,AIFU,AIG,AII,AIN,AIOT,AIP,AIPO,AIQ,AIR,AIT,AIZ,AJG,AKAM,AKR,ALAB,ALB,ALEC,ALG,ALGM,ALGN,ALGT,ALH,ALHC,ALK,ALKS,ALKT,ALL,ALLE,ALLT,ALLY,ALM,ALMS,ALNT,ALNY,ALOY,ALRM,ALRS,ALSN,ALT,ALV,ALVO,ALX,AM,AMAL,AMAT,AMBA,AMBP,AMBQ,AMC,AMCR,AMCX,AMD,AMDD,AMDL,AME,AMG,AMGN,AMH,AMKR,AMLP,AMLX,AMN,AMP,AMPH,AMPL,AMPX,AMR,AMRC,AMRX,AMRZ,AMSC,AMSF,AMT,AMTB,AMTM,AMZD,AMZN,AMZU,AN,ANAB,ANDE,ANET,ANF,ANGL,ANGO,ANGX,ANIP,ANNX,ANRO,AOM,AON,AOR,AORT,AOS,AOSL,APA,APAM,APD,APEI,APG,APH,APLD,APLE,APO,APOG,APP,APPF,APPN,APPS,APPX,APTV,AQST,AR,ARCB,ARCC,ARCO,ARDT,ARDX,ARE,ARES,ARHS,ARKO,ARLO,ARLP,ARMG,ARMK,AROC,AROW,ARQQ,ARQT,ARR,ARRY,ARTNA,ARVN,ARW,ARWR,ARX,ARXS,AS,ASAN,ASB,ASC,ASH,ASHR,ASIC,ASIX,ASMB,ASND,ASO,ASPN,ASST,ASTE,ASTH,ASTL,ASTS,ASUR,ATEC,ATEN,ATER,ATEX,ATI,ATLC,ATMU,ATNI,ATO,ATR,ATRC,ATRO,AU,AUB,AUGO,AUPH,AUR,AURA,AVA,AVAH,AVAV,AVBC,AVBP,AVDE,AVDV,AVEM,AVEX,AVGO,AVIR,AVLV,AVNT,AVO,AVPT,AVR,AVS,AVT,AVTR,AVTX,AVUV,AVY,AWI,AWK,AWR,AX,AXGN,AXON,AXP,AXS,AXSM,AXTA,AXTI,AYI,AZO,AZTA,AZZ,BA,BAC,BAH,BAI,BALL,BALY,BAM,BANC,BAND,BANF,BANR,BAP,BATRA,BAX,BBAI,BBCP,BBDC,BBIO,BBNX,BBSI,BBT,BBWI,BBY,BC,BCAL,BCAT,BCAX,BCC,BCI,BCML,BCO,BCPC,BCRX,BCSF,BDC,BDN,BDX,BE,BEAM,BELFA,BEN,BEPC,BETA,BF-A,BFAM,BFC,BFH,BFLY,BFS,BFST,BG,BGC,BGIN,BGS,BH,BHB,BHE,BHF,BHRB,BHVN,BIIB,BIL,BILL,BINC,BIO,BIP,BIRK,BITB,BITI,BITO,BITU,BIV,BIZD,BJ,BJRI,BKD,BKDV,BKE,BKLN,BKNG,BKR,BKSY,BKU,BKV,BL,BLBD,BLCO,BLDR,BLK,BLKB,BLLN,BLMN,BLSH,BLX,BLZE,BMBL,BMI,BMNR,BMRC,BMRN,BMY,BN,BND,BNDX,BNED,BNL,BNO,BNTC,BNY,BOAT,BOC,BOH,BOIL,BOKF,BOND,BOOT,BORR,BOTZ,BOX,BPOP,BR,BRBR,BRBS,BRC,BRCB,BRK-A,BRKR,BRO,BROS,BRSL,BRSP,BRUN,BRX,BRZE,BSCQ,BSCR,BSCS,BSCU,BSM,BSP,BSRR,BSV,BSVN,BSX,BSY,BTAL,BTC,BTDR,BTGO,BTSG,BTU,BUG,BULL,BURL,BUSE,BV,BVS,BW,BWA,BWB,BWFG,BWIN,BWMX,BWX,BWXT,BX,BXC,BXMT,BXP,BXSL,BY,BYD,C,CAAP,CAC,CACC,CACI,CAG,CAH,CAI,CAKE,CAL,CALM,CALX,CALY,CAMP,CAMT,CAR,CARE,CARG,CARL,CARR,CARS,CART,CASH,CASS,CASY,CAT,CATY,CAVA,CB,CBAN,CBC,CBIO,CBK,CBL,CBLL,CBNA,CBNK,CBRE,CBRL,CBRS,CBSH,CBT,CBU,CC,CCAP,CCB,CCBG,CCC,CCCC,CCEC,CCEP,CCI,CCK,CCL,CCNE,CCS,CCSI,CD,CDE,CDLR,CDNA,CDNS,CDP,CDRE,CDRO,CDW,CDZI,CE,CECO,CEG,CELC,CELH,CENT,CENX,CERS,CERT,CEVA,CF,CFFI,CFFN,CFG,CFR,CG,CGBD,CGBL,CGCB,CGCP,CGDG,CGDV,CGEM,CGGE,CGGO,CGGR,CGHM,CGIC,CGIE,CGMS,CGNT,CGNX,CGON,CGSM,CGUS,CGXU,CHCO,CHCT,CHD,CHDN,CHE,CHEF,CHH,CHKP,CHMG,CHRD,CHRN,CHRW,CHTR,CHWY,CHYM,CI,CIBR,CIEN,CIFR,CIM,CINF,CINT,CIVB,CIX,CL,CLB,CLBK,CLBT,CLDT,CLDX,CLF,CLFD,CLH,CLM,CLMB,CLMT,CLNE,CLOV,CLSK,CLVT,CLX,CLYM,CMC,CMCL,CMCO,CMCSA,CMDB,CME,CMF,CMG,CMI,CMP,CMPR,CMRE,CMS,CNA,CNC,CNH,CNK,CNM,CNMD,CNNE,CNO,CNOB,CNP,CNR,CNS,CNX,CNXC,CNXN,COCO,CODI,COF,COFS,COGT,COHR,COHU,COIN,COKE,COLB,COLD,COLL,COLM,COMP,CON,CONL,CONY,COO,COP,COPX,COR,CORB,CORO,CORT,CORZ,COSO,COST,COTY,COUR,CPA,CPAY,CPB,CPF,CPK,CPNG,CPRI,CPRT,CPS,CPT,CQP,CR,CRAI,CRBG,CRC,CRCA,CRCL,CRCT,CRD-A,CRDO,CRF,CRGY,CRH,CRI,CRK,CRL,CRM,CRMD,CRMG,CRML,CRNC,CROX,CRS,CRSP,CRSR,CRTO,CRUS,CRVL,CRVS,CRWD,CRWG,CRWV,CSCO,CSGP,CSIQ,CSL,CSR,CSTL,CSTM,CSV,CSW,CSWC,CSX,CTA,CTAS,CTBI,CTEV,CTGO,CTKB,CTMX,CTNM,CTO,CTOS,CTRE,CTRI,CTRN,CTS,CTSH,CTVA,CUBE,CUBI,CURB,CUZ,CV,CVBF,CVCO,CVEO,CVI,CVLG,CVLT,CVNA,CVS,CVSA,CVX,CW,CWBC,CWCO,CWEN,CWH,CWK,CWST,CWT,CXM,CXT,CXW,CYD,CYPH,CYRX,CYTK,CZFS,CZNC,CZR,D,DAC,DAKT,DAL,DAN,DAPP,DAR,DASH,DAVE,DBA,DBC,DBD,DBX,DC,DCH,DCI,DCO,DCOM,DCTH,DD,DDOG,DDS,DE,DEA,DEC,DECK,DEI,DELL,DFAC,DFAE,DFAI,DFAR,DFAU,DFAX,DFCF,DFEM,DFH,DFIN,DFIV,DFNM,DFSV,DFTX,DG,DGICA,DGII,DGRO,DGX,DHC,DHI,DHR,DHT,DIA,DIN,DINO,DIOD,DIS,DJCO,DK,DKL,DKNG,DKS,DLB,DLO,DLR,DLTR,DLX,DMAC,DMC,DMLP,DMRA,DNA,DNLI,DNOW,DNTH,DNUT,DOC,DOCN,DOCS,DOCU,DOG,DOLE,DORM,DOV,DOW,DOX,DPST,DPZ,DRH,DRI,DRN,DRS,DRVN,DSGN,DSP,DSX,DT,DTCR,DTE,DTIL,DTM,DUHP,DUK,DUOL,DVA,DVN,DX,DXC,DXCM,DXJ,DXPE,DY,DYN,DYNF,EAT,EBAY,EBC,EBF,ECG,ECHO,ECL,ECO,ECPG,ECVT,ECX,ED,EDIT,EDV,EE,EEFT,EEM,EFA,EFC,EFOR,EFSC,EFX,EG,EGBN,EGHT,EGP,EGY,EHC,EIDO,EIG,EIX,EL,ELAN,ELF,ELMT,ELS,ELV,ELVN,EMB,EMBC,EMBD,EME,EMLC,EMN,EMR,EMXC,ENOV,ENPH,ENR,ENS,ENSG,ENTA,ENTG,ENTX,ENVA,EOG,EOLS,EOSE,EPAC,EPAM,EPC,EPD,EPR,EPRT,EQBK,EQH,EQIX,EQT,EQX,ERAS,ERIE,ERII,EROC,ES,ESAB,ESCA,ESE,ESEA,ESI,ESNT,ESQ,ESRT,ESS,ESTA,ESTC,ET,ETD,ETH,ETHE,ETHT,ETHW,ETN,ETON,ETOR,ETR,ETSY,EUFN,EVC,EVCM,EVER,EVEX,EVGO,EVH,EVI,EVLV,EVR,EVRG,EVTC,EVV,EW,EWA,EWBC,EWC,EWH,EWJ,EWS,EWT,EWTX,EWW,EWY,EWZ,EWZS,EXC,EXE,EXEL,EXLS,EXP,EXPD,EXPE,EXPO,EXR,EXTR,EYE,EZPW,F,FA,FAF,FANG,FAST,FBIN,FBIZ,FBK,FBNC,FBND,FBP,FBRT,FBYD,FCBC,FCEL,FCF,FCFS,FCN,FCNCA,FCPT,FCX,FDBC,FDL,FDMT,FDS,FDUS,FDX,FDXF,FE,FEIM,FELC,FELE,FELG,FELV,FENC,FENI,FENY,FERG,FESM,FET,FEZ,FFBC,FFIN,FFIV,FG,FHB,FHI,FHN,FIBK,FICO,FIG,FIGR,FIGS,FIP,FIS,FISI,FISV,FITB,FIVE,FIVN,FIX,FIZZ,FLEX,FLG,FLGB,FLGT,FLJP,FLKR,FLMI,FLNC,FLNG,FLO,FLOC,FLR,FLRN,FLS,FLTR,FLUT,FLY,FLYW,FMAO,FMBH,FMC,FMDE,FMNB,FN,FNB,FND,FNDA,FNDE,FNDF,FNDX,FNF,FNGU,FNKO,FNLC,FOR,FORM,FOSL,FOUR,FOX,FOXF,FPE,FPH,FPI,FPS,FR,FRAF,FRBA,FRBT,FRHC,FRME,FRMI,FRO,FROG,FRPH,FRPT,FRSH,FRST,FRT,FRVO,FSBC,FSBW,FSCO,FSK,FSLR,FSLY,FSOL,FSS,FSTR,FSUN,FTAI,FTCA,FTDR,FTHI,FTI,FTK,FTNT,FTRE,FTSM,FTV,FUBO,FUL,FULT,FUN,FVD,FVR,FWONA,FWRD,FWRG,FXI,FXN,G,GABC,GAIN,GAP,GATX,GBCI,GBDC,GBIL,GBLI,GBTC,GBX,GCBC,GCMG,GCO,GCT,GD,GDDY,GDOT,GDRX,GDX,GDXD,GDXJ,GDXU,GDYN,GE,GEF,GEHC,GEL,GEN,GENI,GEO,GERN,GEV,GEVO,GFF,GFL,GFS,GGG,GGLL,GH,GHC,GHM,GHRS,GIC,GIII,GILD,GILT,GIS,GKOS,GL,GLAD,GLBE,GLD,GLDM,GLIBA,GLNG,GLOB,GLP,GLPI,GLRE,GLUE,GLW,GLXY,GM,GME,GMED,GNE,GNK,GNL,GNRC,GNTX,GNW,GO,GOF,GOGO,GOLD,GOLF,GOOD,GOOGL,GPC,GPI,GPIQ,GPIX,GPK,GPN,GPOR,GPRE,GPRK,GRAB,GRAL,GRBK,GRC,GRDN,GRID,GRMN,GRND,GRNT,GRNY,GROY,GRPN,GS,GSAT,GSBC,GSBD,GSG,GSHD,GSL,GSM,GSOL,GT,GTE,GTES,GTLB,GTM,GTN,GTX,GTY,GVA,GWRE,GWW,GXO,GYRE,H,HACK,HAE,HAFC,HAL,HALO,HAPN,HAS,HASI,HAWK,HAYW,HBAN,HBB,HBCP,HBNB,HBNC,HBT,HCA,HCC,HCI,HCKT,HCSG,HD,HDV,HE,HEI,HELE,HESM,HFWA,HG,HGER,HGTY,HGV,HHH,HIFS,HIG,HII,HIMS,HIPO,HIW,HL,HLF,HLI,HLIO,HLIT,HLLY,HLMN,HLNE,HLT,HMN,HNGE,HNI,HNRG,HNST,HOG,HOMB,HON,HONA,HOOD,HOPE,HOV,HP,HPE,HPK,HPQ,HQY,HR,HRB,HRI,HRL,HRMY,HROW,HRTG,HSIC,HST,HSTM,HSY,HTB,HTFL,HTGC,HTH,HTLD,HTO,HTZ,HUBB,HUBG,HUBS,HUM,HUN,HURN,HUT,HVT,HWC,HWKN,HWM,HXL,HY,HYG,HYGH,HYLB,HYLN,HYMB,HYT,IA,IALT,IART,IAT,IAU,IAUM,IBB,IBCP,IBDS,IBDT,IBDU,IBDW,IBEX,IBIT,IBKR,IBM,IBOC,IBP,IBRX,IBTA,IBTG,IBTH,IBTI,ICE,ICFI,ICHR,ICLN,ICLR,ICUI,IDA,IDCC,IDEF,IDEV,IDMO,IDT,IDXX,IDYA,IE,IEF,IEI,IEMG,IEP,IESC,IEUR,IEX,IEZ,IFF,IFS,IGF,IGIB,IGIC,IGLB,IGSB,IHAK,IHI,IHS,III,IIIN,IIIV,IIPR,IJH,IJR,ILF,ILMN,ILPT,IMAX,IMKTA,IMMX,IMNM,IMSR,IMTX,IMVT,INBX,INCY,INDB,INDI,INDP,INFQ,INGM,INGR,INIO,INMD,INN,INNV,INO,INOD,INR,INSM,INSP,INSW,INTA,INTC,INTR,INTU,INVA,INVH,INVX,IONL,IONQ,IONS,IONX,IOSP,IOT,IOVA,IP,IPAR,IPGP,IPI,IPSC,IQLT,IQQ,IQV,IR,IRD,IRDM,IRE,IREG,IREN,IRM,IRMD,IRON,IRT,IRTC,IRWD,ISBA,ISRG,ISTR,IT,ITIC,ITOT,ITRI,ITRN,ITT,ITW,IUSB,IUSG,IVES,IVLU,IVR,IVT,IVV,IVW,IVZ,IWD,IWF,IWM,IWN,IWP,IWR,IXN,IXUS,IYR,J,JAAA,JAKK,JAN,JANX,JAZZ,JBGS,JBHT,JBI,JBIO,JBL,JBLU,JBND,JBS,JBSS,JBTM,JCAP,JCI,JEF,JEPI,JEPQ,JETS,JFR,JGRO,JHX,JJSF,JKHY,JLL,JMBS,JMSB,JMTG,JNJ,JNK,JOBY,JOE,JOUT,JPC,JPIE,JPM,JPST,JXN,KAI,KALU,KARO,KBDC,KBE,KBH,KBR,KD,KDK,KDP,KE,KEEL,KELYA,KEN,KEX,KEY,KEYS,KFRC,KFY,KGS,KHC,KIDS,KIE,KIM,KINS,KKR,KLAC,KLAR,KLIC,KMB,KMDA,KMI,KMPR,KMT,KMTS,KMX,KN,KNF,KNSA,KNSL,KNTK,KNX,KO,KOD,KODK,KOP,KOPN,KORU,KOS,KPLT,KR,KRC,KRE,KREF,KRG,KRMN,KRNT,KRNY,KRO,KRP,KRT,KRUS,KRYS,KSS,KTB,KTOS,KURA,KVYO,KWEB,KWR,KYIV,KYMR,KYTX,L,LABD,LAC,LAD,LADR,LAES,LAMR,LAR,LASR,LAUR,LAW,LAZ,LB,LBRT,LBRX,LBTYA,LCID,LCII,LDOS,LEA,LECO,LEGH,LEN,LEU,LEVI,LFST,LFUS,LGIH,LGN,LGND,LH,LHX,LIF,LIFE,LII,LILA,LIN,LINC,LIND,LINE,LION,LITE,LIVN,LKFN,LKQ,LLY,LLYVA,LMAT,LMB,LMND,LMT,LNC,LNG,LNN,LNT,LNTH,LOAR,LOB,LOCO,LOPE,LOW,LPG,LPLA,LPTH,LPX,LQD,LQDA,LQDT,LRCX,LRMR,LRN,LSCC,LSTR,LTC,LTH,LUCK,LULU,LUMN,LUNR,LUV,LVS,LVWR,LW,LWLG,LXEO,LXRX,LXU,LYB,LYEL,LYFT,LYTS,LYV,LZ,LZB,LZM,M,MA,MAA,MAAS,MAC,MAGN,MAIN,MAIR,MAMA,MAN,MANE,MANH,MANU,MAR,MARA,MARO,MAS,MASS,MAT,MATV,MATW,MATX,MAX,MAZE,MBB,MBC,MBGL,MBIN,MBLY,MBUU,MBWM,MBX,MC,MCB,MCBS,MCD,MCFT,MCHB,MCHI,MCHP,MCK,MCO,MCRI,MCS,MCY,MD,MDB,MDGL,MDLN,MDLZ,MDT,MDU,MDXG,MDY,MEC,MEDP,MEI,MELI,MET,META,METC,METU,MFA,MFI,MFIC,MG,MGEE,MGK,MGM,MGNI,MGRC,MGRT,MGTX,MGY,MH,MHD,MHK,MHO,MIAX,MIDD,MINT,MIR,MIRM,MITK,MKC,MKL,MKSI,MKTW,MKTX,MLAB,MLI,MLKN,MLM,MLR,MLTX,MLYS,MMED,MMI,MMIT,MMM,MMS,MMSI,MMYT,MNDY,MNKD,MNPR,MNR,MNST,MNTN,MO,MOD,MOG-A,MOH,MORN,MORT,MOS,MOV,MP,MPB,MPC,MPLT,MPLX,MPT,MPWR,MQ,MQY,MRAM,MRCY,MRK,MRNA,MRP,MRSH,MRTN,MRVI,MRVL,MRX,MS,MSA,MSCI,MSDL,MSEX,MSFD,MSFT,MSFU,MSGE,MSGK,MSI,MSIF,MSM,MSOS,MSTR,MSTX,MSTY,MTB,MTC,MTCH,MTD,MTDR,MTG,MTH,MTN,MTRN,MTSI,MTUS,MTW,MTX,MTZ,MU,MUB,MUC,MUD,MULL,MUNI,MUR,MUSA,MUU,MUX,MVBF,MWA,MWH,MXL,MYE,MYGN,MYI,MYRG,MZTI,NABL,NAC,NAD,NAMS,NAT,NATL,NAUT,NAVI,NAVN,NB,NBBK,NBHC,NBIS,NBIX,NBN,NBR,NBTB,NCDL,NCLH,NCNO,NDAQ,NDSN,NE,NEA,NECB,NEE,NEM,NEO,NEOG,NESR,NET,NEU,NEXA,NEXN,NEXT,NFG,NFLX,NFXL,NG,NGL,NGNE,NGS,NGVC,NGVT,NHC,NHI,NI,NIC,NIQ,NJR,NKE,NKTR,NL,NLY,NMAX,NMFC,NMIH,NMM,NMRK,NMZ,NN,NNBR,NNE,NNI,NNN,NNNN,NOC,NOG,NOMD,NOV,NOVT,NOW,NOWL,NP,NPB,NPCE,NPK,NPKI,NPO,NRC,NRDS,NRG,NRGV,NRIM,NRIX,NRP,NSC,NSIT,NSP,NSSC,NTAP,NTB,NTCT,NTGR,NTLA,NTNX,NTRA,NTRS,NTSK,NTST,NU,NUAI,NUE,NUGT,NUTX,NUV,NUVB,NVAX,NVCR,NVCT,NVD,NVDA,NVDL,NVDU,NVDY,NVEC,NVG,NVGS,NVMI,NVR,NVRI,NVST,NVT,NVTS,NWBI,NWFL,NWL,NWN,NWPX,NWS,NX,NXDR,NXPI,NXRT,NXST,NXT,NYT,NZF,O,OABI,OBDC,OBIO,OBK,OBT,OBX,OC,OCFC,OCGN,OCS,OCSL,OCTV,OCUL,ODC,ODD,ODFL,OFG,OFRM,OGE,OGN,OGS,OHI,OI,OII,OIS,OKE,OKLL,OKLO,OKTA,OLED,OLLI,OLMA,OLN,OLP,OMAH,OMC,OMCL,OMDA,OMER,OMF,ON,ONB,ONDS,ONON,ONT,ONTO,OOMA,OPCH,OPEN,OPFI,OPK,OPLN,OPRT,OPTX,OPY,ORA,ORC,ORCL,ORCU,ORCX,ORI,ORIC,ORKA,ORLY,ORRF,OSBC,OSCR,OSIS,OSK,OSPN,OSW,OTF,OTIS,OTTR,OUST,OUT,OVID,OVV,OWL,OXLC,OXM,OXY,OZK,P,PAA,PAAA,PACB,PACS,PAG,PAGP,PAGS,PAHC,PALL,PANL,PANW,PAR,PARR,PATH,PATK,PAX,PAY,PAYC,PAYO,PAYS,PAYX,PB,PBF,PBFS,PBH,PBI,PBLS,PBT,PBYI,PCAR,PCB,PCG,PCOR,PCT,PCTY,PCVX,PD,PDFS,PDI,PDM,PDO,PEB,PEBO,PECO,PEG,PEGA,PEN,PENG,PENN,PEP,PERI,PFBC,PFE,PFF,PFFA,PFFD,PFG,PFGC,PFIS,PFIX,PFLT,PFS,PFSI,PFXF,PG,PGC,PGEN,PGNY,PGR,PGX,PGY,PH,PHAT,PHIN,PHM,PHOE,PHR,PHVS,PHYS,PI,PII,PINE,PINS,PIPR,PJT,PK,PKBK,PKE,PKG,PKOH,PL,PLAB,PLBC,PLBL,PLD,PLGO,PLMR,PLNT,PLOW,PLPC,PLSE,PLTD,PLTK,PLTR,PLUG,PLUS,PLXS,PM,PMT,PMTS,PNC,PNFP,PNR,PNRG,PNTG,PNW,PODD,POET,POOL,POR,POST,POWI,POWL,POWW,PPC,PPG,PPH,PPL,PPLI,PPLT,PPTA,PR,PRAA,PRAX,PRCH,PRCT,PRDO,PREF,PRG,PRGO,PRGS,PRI,PRIM,PRK,PRKS,PRLB,PRLD,PRM,PRMB,PROK,PRSU,PRTA,PRTH,PRU,PRVA,PS,PSA,PSEC,PSIX,PSLV,PSMT,PSN,PSQ,PSTL,PSX,PTC,PTCT,PTEN,PTGX,PTIR,PTLO,PTON,PTRN,PTY,PUBM,PULS,PUMP,PURR,PUSA,PVAL,PVH,PVLA,PWP,PWR,PXED,PYLD,PYPL,PZA,PZZA,Q,QBTS,QCOM,QCRH,QDEL,QGEN,QID,QLD,QLTY,QLYS,QMCO,QNST,QQQ,QQQI,QQQM,QS,QSR,QTTB,QTUM,QTWO,QUAD,QUBT,QURE,QXO,QYLD,R,RAL,RAPP,RARE,RBB,RBC,RBCAA,RBLX,RBRK,RCAT,RCBC,RCEL,RCKY,RCL,RCUS,RDDT,RDN,RDNT,RDVT,RDVY,RDW,RDWR,REAL,REAX,REET,REG,REGN,RELY,REMX,REPL,REPX,RES,REX,REXR,REYN,REZI,RF,RGA,RGC,RGEN,RGLD,RGNX,RGR,RGTI,RGTX,RGTZ,RH,RHI,RHLD,RHP,RIG,RIGL,RIOT,RITM,RIVN,RJET,RJF,RKLB,RKLX,RKT,RL,RLAY,RLGT,RLI,RLJ,RLMD,RMBS,RMD,RMNI,RMR,RNG,RNR,RNST,RNW,ROAD,ROCK,ROG,ROIV,ROK,ROL,ROMA,ROOT,ROP,ROST,RPAY,RPC,RPD,RPM,RPRX,RRBI,RRC,RRR,RRX,RS,RSG,RSI,RSKD,RSP,RSPT,RSVR,RTAC,RTX,RUM,RUN,RUSHA,RVLV,RVMD,RVTY,RWM,RXO,RXRX,RXT,RYAM,RYAN,RYLD,RYN,RYTM,RYZ,RZLT,RZLV,S,SABR,SABS,SAFE,SAFT,SAH,SAIA,SAIC,SAIL,SAM,SANA,SANM,SARO,SATL,SB,SBAC,SBC,SBCF,SBET,SBGI,SBH,SBIT,SBLK,SBR,SBRA,SBSI,SBUX,SCCO,SCCR,SCHA,SCHB,SCHD,SCHE,SCHF,SCHG,SCHH,SCHI,SCHK,SCHL,SCHM,SCHO,SCHP,SCHR,SCHV,SCHW,SCHX,SCHZ,SCI,SCL,SCO,SCSC,SCTX,SD,SDGR,SDHC,SDOW,SDRL,SDVY,SEB,SECZ,SEDG,SEI,SEIC,SENEA,SENS,SEPN,SEZL,SF,SFBS,SFD,SFIX,SFL,SFM,SFNC,SFST,SG,SGHC,SGHT,SGI,SGML,SGMT,SGOL,SGOV,SGRY,SGU,SH,SHAK,SHAZ,SHBI,SHC,SHEN,SHLD,SHLS,SHO,SHOO,SHOP,SHV,SHW,SHY,SHYG,SI,SIBN,SIG,SIGI,SIL,SILJ,SIRI,SITE,SITM,SIVR,SJM,SJNK,SKT,SKWD,SKY,SKYD,SKYH,SKYW,SLAB,SLB,SLDB,SLDE,SLDP,SLG,SLGL,SLGN,SLM,SLRC,SLS,SLV,SLVM,SM,SMA,SMBC,SMBK,SMC,SMCI,SMCL,SMCX,SMCY,SMG,SMH,SMMT,SMP,SMPL,SMR,SMRT,SMTC,SMTH,SMTI,SMWB,SN,SNA,SNAP,SNDA,SNDK,SNDL,SNDR,SNDX,SNEX,SNOW,SNPE,SNPS,SNX,SO,SOFI,SOFX,SOLS,SOLT,SOLV,SOLZ,SON,SONO,SOPH,SOUN,SOXL,SOXQ,SOXS,SOXX,SPAB,SPB,SPCX,SPDN,SPDW,SPEM,SPFI,SPG,SPGI,SPGM,SPH,SPHD,SPHQ,SPHR,SPHY,SPIB,SPIP,SPIR,SPLB,SPLV,SPMB,SPMO,SPNT,SPOT,SPRY,SPSB,SPSC,SPSM,SPT,SPTI,SPTL,SPTS,SPXC,SPXL,SPXS,SPY,SPYD,SPYG,SPYM,SPYU,SPYV,SQQQ,SR,SRAD,SRCE,SRE,SRLN,SRPT,SRRK,SRTA,SRTY,SRZN,SSB,SSD,SSNC,SSO,SSP,SSRM,SSYS,ST,STAA,STAG,STBA,STC,STE,STEP,STGW,STIP,STLD,STLN,STNE,STNG,STOK,STRA,STRL,STRW,STRZ,STT,STTK,STUB,STVN,STWD,STX,STZ,SUB,SUI,SUN,SUNB,SUPN,SVC,SVRA,SVV,SW,SWBI,SWIM,SWK,SWKS,SWX,SXC,SXI,SXT,SYBT,SYF,SYK,SYM,SYNA,SYRE,SYY,T,TACO,TAFI,TAFM,TALO,TAP,TARS,TASK,TATT,TBBB,TBBK,TBI,TBIL,TBLA,TBN,TCAF,TCBK,TCBX,TCI,TCMD,TCPC,TDAY,TDC,TDG,TDOC,TDS,TDTF,TDTT,TDW,TDY,TE,TEAM,TECL,TECX,TEL,TEM,TEN,TENB,TER,TEX,TFC,TFI,TFIN,TFLO,TFSL,TFX,TGLS,TGT,TGTX,TH,THC,THFF,THG,THO,THRM,THRO,TIC,TIGO,TILE,TIP,TIPT,TITN,TJX,TK,TKNO,TKO,TKR,TLH,TLN,TLRY,TLS,TLT,TMC,TMDX,TMF,TMO,TMP,TMSL,TMUS,TMV,TNA,TNC,TNDM,TNET,TNGX,TNK,TNL,TOL,TOP,TOPT,TOST,TOTL,TOWN,TPB,TPC,TPG,TPL,TPR,TQQQ,TR,TRAX,TRC,TREE,TREX,TRGP,TRIN,TRIP,TRMB,TRMK,TRN,TRNO,TRNS,TRON,TROW,TROX,TRS,TRST,TRTX,TRU,TRUP,TRV,TRVI,TSAT,TSBK,TSCO,TSDD,TSEM,TSHA,TSLA,TSLL,TSLX,TSN,TT,TTAM,TTAN,TTC,TTD,TTEK,TTI,TTMI,TTWO,TVTX,TW,TWFG,TWI,TWIN,TWLO,TWST,TXG,TXN,TXNM,TXRH,TXT,TYL,TYRA,U,UA,UAL,UAMY,UAN,UBER,UBSI,UCB,UCTT,UDOW,UDR,UE,UEC,UFCS,UFPI,UFPT,UGI,UGL,UHAL,UHS,UHT,UI,ULCC,ULH,ULS,ULTA,UMAC,UMBF,UMH,UNF,UNFI,UNG,UNH,UNIT,UNM,UNP,UNTY,UPBD,UPRO,UPS,UPST,UPWK,URA,URBN,URGN,URI,URNM,UROY,USA,USAC,USAR,USAS,USB,USCB,USD,USFD,USFR,USIG,USLM,USO,USPH,USRT,USTB,UTHR,UTI,UTL,UUP,UVE,UVSP,UVV,UWMC,V,VAC,VALU,VBIL,VC,VCEL,VCIT,VCLT,VCRB,VCSH,VCTR,VCYT,VEA,VECO,VEEV,VEL,VERA,VERX,VEU,VFC,VFF,VFLO,VFS,VG,VGIT,VGK,VGLT,VGNT,VGSH,VGT,VGZ,VHI,VIA,VIAV,VICI,VICR,VIG,VIK,VINP,VIR,VIRT,VISN,VITL,VKTX,VLGEA,VLO,VLOS,VLTO,VLY,VMBS,VMC,VMD,VMI,VMRK,VNO,VNOM,VNQ,VNT,VO,VONG,VONV,VOO,VOOG,VOR,VOYA,VOYG,VPG,VPL,VRDN,VREX,VRNS,VRSK,VRSN,VRT,VRTS,VRTX,VSAT,VSEC,VSH,VSNT,VST,VSTM,VSTS,VSXY,VT,VTEB,VTEX,VTI,VTIP,VTOL,VTR,VTRS,VTS,VTV,VTWO,VUG,VVV,VVX,VWO,VWOB,VXUS,VYLR,VYM,VYX,VZ,W,WAB,WABC,WAFD,WAL,WASH,WAT,WAY,WBI,WBTN,WCC,WCMI,WD,WDAY,WDC,WDFC,WEC,WELL,WEN,WERN,WES,WEST,WEX,WEYS,WFC,WFRD,WGMI,WGO,WGS,WH,WHD,WHK,WHR,WINA,WING,WIX,WK,WKC,WLDN,WLFC,WLK,WLTH,WLY,WM,WMB,WMG,WMK,WMS,WMT,WNC,WNTR,WOLF,WOOF,WOR,WPC,WRB,WRBY,WRLD,WS,WSBC,WSBF,WSC,WSFS,WSM,WSO,WST,WT,WTBA,WTFC,WTI,WTM,WTRG,WTS,WTTR,WTW,WU,WULF,WVE,WWD,WWW,WY,WYFI,WYNN,XBCI,XBI,XE,XEL,XENE,XERS,XFOR,XHB,XHR,XLB,XLC,XLE,XLF,XLG,XLI,XLK,XLP,XLRE,XLU,XLV,XLY,XMAX,XME,XMTR,XNCR,XOM,XOP,XP,XPEL,XPO,XPRO,XRAY,XRN,XRP,XRPZ,XRT,XXI,XXRP,XYL,XYZ,YDES,YELP,YETI,YEXT,YINN,YMAG,YMAX,YORW,YOU,YSS,YUM,YUMC,Z,ZBH,ZBIO,ZBRA,ZCSH,ZD,ZETA,ZGN,ZIM,ZIP,ZM,ZS,ZSL,ZTS,ZVRA,ZWS,ZYME".split(","));
const CUR_SIGN={USD:"$",EUR:"€",GBP:"£",JPY:"¥",CHF:"Fr",RUB:"₽",CNY:"¥",SAR:"SR",AED:"Dh",KWD:"KD",QAR:"QR",AZN:"₼",CAD:"C$",AUD:"A$",DKK:"kr",SEK:"kr",NOK:"kr",PLN:"zł",INR:"₹",KRW:"₩"};
const FX_IMG=new Set("AED,AUD,AZN,BGN,CAD,CHF,CNY,DKK,EUR,GBP,GEL,INR,JPY,KRW,KWD,KZT,NOK,PLN,QAR,RON,RUB,SAR,SEK,USD".split(","));   // dövizler: para işaretli banknot çizimi (uygulamaya özel)
const FON_KURUM=[[/^AK PORTF/,"akbank"],[/^(TÜRKİYE )?İŞ PORTF|^IS PORTF/,"turkiye-is-bankasi"],[/^GARANT/,"garanti-bbva"],[/^YAPI KRED/,"yapi-ve-kredi-bankasi"],[/^QNB/,"qnb-bank"],[/^ZİRAAT|^ZIRAAT/,"ziraat-gayrimenkul-yatirim-ortakligi"],[/^HALK/,"turkiye-halk-bankasi"],[/^VAKIF/,"turkiye-vakiflar-bankasi"],[/^DENİZ|^DENIZ/,"deniz-faktoring"],[/^TEB/,"teb-faktoring"],[/^ŞEKER|^SEKER/,"sekerbank"],[/^TERA/,"tera-yatirim-menkul-degerler"],[/^GEDİK|^GEDIK/,"gedik-yatirim-menkul-degerler"],[/^OYAK/,"oyak-yatirim-menkul-degerler"],[/^ATA PORTF/,"ata-yatirim-menkul-kiymetler"],[/^ÜNLÜ|^UNLU/,"unlu-yatirim-holding"],[/^HEDEF/,"hedef-holding"],[/^İNFO|^INFO/,"info-yatirim-menkul-degerler"],[/^GLOBAL MD|^GLOBAL PORTF/,"global-menkul-degerler"],[/^FİBA|^FIBA/,"fibabanka"],[/^ALBARAKA/,"albaraka-turk-katilim-bankasi"],[/^OSMANLI/,"osmanli-yatirim-menkul-degerler"],[/^TACİRLER|^TACIRLER/,"tacirler-yatirim-menkul-degerler"],[/^ŞEKER/,"sekerbank"],[/^A1 CAP|^A1 PORTF/,"a1-capital-yatirim-menkul-degerler"],[/^BULLS/,"bulls-yatirim-menkul-degerler"],[/^MEKSA/,"meksa-yatirim-menkul-degerler"],[/^ANADOLU/,"anadolubank"],[/^AKTİF|^AKTIF/,"aktif-yatirim-bankasi"],[/^ICBC/,"icbc-turkey-bank"],[/^BURGAN/,"burgan-bank"],[/^PASHA/,"pasha-yatirim-bankasi"],[/^TRİVE|^TRIVE/,"trive-yatirim-menkul-degerler"],[/^ALNUS/,"alnus-yatirim-menkul-degerler"],[/^NUROL/,"nurol-yatirim-bankasi"],[/^EMLAK KATILIM/,"emlak-katilim-varlik-kiralama"]];
/* fonun kurucu kurumu: TEFAS'tan gelen tam ad (ör. "AK PORTFÖY …") ya da kullanıcının yazdığı ad; bulunamazsa harfli simge */
function fonKurum(h){const sy=(h.symbol||"").toUpperCase().trim(),q=market&&market.quotes&&market.quotes[h.kind+":"+sy];
  for(const n of [q&&q.n,h.name]){if(!n)continue;const u=String(n).toLocaleUpperCase("tr").replace(/^[A-Z0-9]{2,5}\s*[-–·:]\s*/,"").trim();const f=FON_KURUM.find(([r])=>r.test(u));if(f)return f[1]}return null}
/* logosu olmayan kurucular: kurum adının baş harfleri, kurum rengine yakın tonla (aynı kurumun fonları aynı rozet) */
const FON_RENK={"KUVEYT TÜRK":"#0E7C74","AZİMUT":"#163E73","TÜRKİYE FİNANS":"#1F8A4C","HSBC":"#C8102E","ING":"#E8590C","PUSULA":"#2E5AAC","İSTANBUL":"#7A3E9D","MARMARA":"#145DA0","ROTA":"#B5452B"};
function fonRozet(h){const sy=(h.symbol||"").toUpperCase().trim(),q=market&&market.quotes&&market.quotes[h.kind+":"+sy];
  for(const n of [q&&q.n,h.name]){if(!n)continue;const u=String(n).toLocaleUpperCase("tr").replace(/^[A-Z0-9]{2,5}\s*[-–·:]\s*/,"").trim();
    const m=u.match(/^(.+?)\s+(PORTFÖY|PYŞ|P\.Y\.Ş|ASSET)\b/);if(!m)continue;const f=m[1].replace(/\s+(YATIRIM|MENKUL|DEĞERLER|KATILIM)\b.*$/,"").trim();if(!f)continue;
    const w=f.split(/\s+/).filter(Boolean),t=w.length>1?(w[0][0]+w[1][0]):f.slice(0,2);const key=Object.keys(FON_RENK).find(k=>f.startsWith(k));
    return{t,c:key?FON_RENK[key]:`hsl(${avHue(f)} 50% 40%)`}}return null}
const GOLD_COIN=new Set(["CEYREK","ÇEYREK","YARIM","TAM","CUM","CUMHURIYET","RESAT","REŞAT","HAMIT","ATA","AZIZ"]);
const METAL_ETF={ALTIN:"g",GMSTR:"s"};   // borsada işlem gören altın/gümüş sertifikaları: logo yerine külçe
const CRYPTO_SIGN={BTC:"₿",ETH:"Ξ",USDT:"₮",XRP:"✕",SOL:"◎",DOGE:"Ð",LTC:"Ł"};
const avHue=t=>{let n=7;for(const c of t)n=(n*31+c.charCodeAt(0))%3600;return Math.round(n/10)};
function hAv(h){
  const sy=(h.symbol||"").toUpperCase().trim(),k=h.kind,col=`var(${KIND_COLOR[k]||"--c7"})`;
  const box=(inner,av,cls="")=>`<span class="hav${cls}" style="--av:${av}" aria-hidden="true">${inner}</span>`;
  const lg=k==="hisse"&&BIST_LOGO.has(sy)?"bist":k==="abd"&&ABD_LOGO.has(sy.replace(".","-"))?"abd":"";
  const fk=(k==="fon"||k==="ppf")&&fonKurum(h);
  if(fk)return `<span class="hav logo" aria-hidden="true" data-t="${esc(sy.slice(0,4))}" style="--av:hsl(${avHue(fk)} 50% 42%)"><img src="icons/fon/${fk}.webp" alt="" loading="lazy" decoding="async"></span>`;
  if(k==="fon"||k==="ppf"){const fr=fonRozet(h);if(fr)return box(esc(fr.t),fr.c," fr")}
  if(lg)return `<span class="hav logo" aria-hidden="true" data-t="${esc(sy.slice(0,4))}" style="--av:hsl(${avHue(sy)} 50% 42%)"><img src="icons/${lg}/${sy.replace(".","-")}.webp" alt="" loading="lazy" decoding="async"></span>`;
  if(k==="altin"||k==="gumus"||METAL_ETF[sy]){const m=k==="gumus"||METAL_ETF[sy]==="s"?"silver-bar":GOLD_COIN.has(sy)?"gold-coin":/22AYAR|BILEZIK/.test(sy)?"gold-bangle":"gold-bar";
    return `<span class="hav metal ${m.split("-")[0]}" aria-hidden="true"><img src="icons/metal/${m}.svg" alt=""></span>`}
  if(k==="doviz"){const c=CUR_SIGN[sy]?sy:h.cur!=="TRY"?h.cur:sy;
    if(FX_IMG.has(c))return `<span class="hav metal fx" aria-hidden="true" data-t="${esc(CUR_SIGN[c]||c)}"><img src="icons/fx/${c}.webp" alt=""></span>`;return box(esc(CUR_SIGN[c]||c.slice(0,3)),col,(CUR_SIGN[c]||"").length===1?" sign":"")}
  if(k==="kripto"&&CRYPTO_SIGN[sy])return box(CRYPTO_SIGN[sy],`hsl(${avHue(sy)} 55% 45%)`," sign");
  if(!sy||["nakit","mevduat","bes","emlak","diger"].includes(k))return box(ic(KIND_ICON[k]||I.dots,16),col," ic");
  const seed=k==="fon"||k==="ppf"?fold((h.name||"").replace(/^[A-ZÇĞİÖŞÜ0-9]{2,5}\s*[-–·:]\s*/,"").split(/\s+/)[0]||sy):sy;
  return box(esc(sy.slice(0,sy.length>4?3:4)),`hsl(${avHue(seed)} 50% 42%)`,sy.length>3?" long":"");
}
/* logo yüklenemezse (çevrimdışı ya da dosya yok) kodun harfleri görünür */
document.addEventListener("error",e=>{const t=e.target;if(t&&t.tagName==="IMG"&&t.parentNode&&(t.parentNode.classList.contains("logo")||t.parentNode.classList.contains("fx"))){const b=t.parentNode;b.classList.remove("logo","metal","fx");b.textContent=b.dataset.t||""}},true);
/* kategori adından ikon: kullanıcı eski ya da kendi kategori adını da taşıyor olabilir, bu yüzden anahtar kelimeyle eşleşir */
const CAT_ICONS=[[/birikim/i,"target"],[/acil durum/i,"umbrella"],[/^altın$/i,"ingot"],[/fon ve yatırım/i,"layers"],[/^döviz$/i,"coin"],[/^bes$/i,"umbrella"],[/maaş/i,"brief"],[/ek ödeme|ikramiye/i,"spark"],[/kira gelir/i,"key"],[/yatırım|temettü/i,"trend"],[/yan gelir|satış/i,"wallet"],[/kira|aidat/i,"home"],[/fatura/i,"bolt"],[/market|mutfak/i,"cart"],[/kart/i,"card"],[/kredi|taksit/i,"bank"],[/ulaşım|araç/i,"car"],[/eğitim/i,"book"],[/sağlık/i,"health"],[/çocuk/i,"child"],[/giyim/i,"shirt"],[/ev\b|eşya/i,"sofa"],[/yemek|eğlence/i,"food"],[/abone/i,"play"],[/hediye/i,"gift"],[/yardım|sadaka|bağış/i,"heart"]];
const catIconKey=c=>{const u=state&&state.settings&&state.settings.catIcons&&state.settings.catIcons[c];if(u&&I[u])return u;const m=CAT_ICONS.find(([re])=>re.test(c||""));return m?m[1]:"dots"};
const catIcon=c=>I[catIconKey(c)];
/* her kategoriye simgesine göre sabit bir renk: listeler tek renk görünmesin */
const ICON_COLOR={cart:"--c3",home:"--c9",bolt:"--c1",car:"--c2",book:"--c5",health:"--c4",child:"--c10",shirt:"--c4",sofa:"--c6",food:"--c9",play:"--c5",gift:"--c4",heart:"--c4",bank:"--c7",brief:"--c3",spark:"--c1",trend:"--c3",key:"--c8",card:"--c2",wallet:"--c3",target:"--c5",umbrella:"--c8",ingot:"--c1",coin:"--c9",layers:"--c5",globe:"--c8",building:"--c6",repeat:"--c10",bell:"--c1",dots:"--c7"};
const catColor=c=>ICON_COLOR[catIconKey(c)]||"--c7";
const kindBadge=k=>k==="altin"||k==="gumus"?`<span class="kbadge metal ${k==="gumus"?"silver":"gold"}" style="color:var(${KIND_COLOR[k]})"><img src="icons/metal/${k==="gumus"?"silver":"gold"}-bar.svg" alt=""></span>`:`<span class="kbadge" style="color:var(${KIND_COLOR[k]||"--c7"})">${KIND_ICON[k]||I.dots}</span>`;
const ICON_CHOICES=["cart","home","bolt","car","book","health","child","shirt","sofa","food","play","gift","heart","bank","brief","spark","trend","key","card","wallet","target","umbrella","ingot","coin","layers","globe","building","repeat","bell","dots"];
const TABS=[["ozet","Özet"],["portfoy","Portföy"],["akis","Bütçe"],["borc","Borç"],["zekat","Zekât"]];

/* ---------- render ---------- */
const wide=()=>window.matchMedia("(min-width:900px)").matches;
/* ---------- ortak liste satırı ----------
   [işaret] başlık + alt yazı | tutar + durum ya da tek bir eylem düğmesi.
   Satırın tamamı dokunulabilir (düzenleme/ayrıntı açar); sondaki düğme yalnızca kendi işini yapar. */
const mk=(inner,color)=>`<span class="mk" style="color:var(${color||"--muted"})">${inner}</span>`;
const mkIcon=(svg,color)=>mk(ic(svg,18),color);
/* Geniş ekranda iki sütun: "side" işaretli kartlar sağ sütuna, toplam kartından sonraki diğer her şey sola taşınır.
   Telefonda hiçbir şey taşınmaz; sıra, şablonda yazıldığı gibidir. */
const wide2=()=>window.matchMedia("(min-width:1160px)").matches;
function twoCol(m){
  const side=[...m.querySelectorAll(".side")],on=wide2()&&side.length>0;
  document.body.classList.toggle("has-cols",on);
  if(!on)return;
  const kids=[...m.children],first=kids.findIndex(k=>k.matches(".hero,.card"));
  if(first<0)return;
  const cols=document.createElement("div"),a=document.createElement("div"),b=document.createElement("div");
  cols.className="cols";a.className="col";b.className="col col-side";
  kids.slice(first).forEach(k=>{if(!k.classList.contains("side"))a.appendChild(k)});
  side.forEach(x=>b.appendChild(x));
  cols.append(a,b);m.appendChild(cols);
}
window.matchMedia("(min-width:1160px)").addEventListener("change",()=>{if(state)render()});
/* Boş durum: simge, başlık, kısa açıklama ve (varsa) tek bir eylem */
const emptyIc=svg=>`<span class="empty-ic" aria-hidden="true">${ic(svg,26)}</span>`;
const emptyBtn=(act,label)=>`<button class="btn primary sm" data-act="${act}">${ic(I.plus,16)}${label}</button>`;
function li(o){
  return `<div class="row li${o.rowCls?" "+o.rowCls:""}"${o.style?` style="${o.style}"`:""} title="${String(o.title||"").replace(/<[^>]+>/g,"").replace(/"/g,"&quot;")}" ${o.act?`role="button" tabindex="0" data-act="${o.act}" data-id="${o.id||""}"${o.pf?` data-pf="${o.pf}"`:""}`:""}>${o.mark||""}<div class="main"><div class="t">${o.title}</div>${o.sub?`<div class="s">${o.sub}</div>`:""}${o.extra||""}</div><div class="end">${o.amount!=null?`<div class="num am ${o.cls||""}">${o.amount}</div>`:""}${o.trail||""}</div></div>`;
}
const subTabs=()=>`<div class="seg full subtabs" role="group" aria-label="Bölüm">${(view.tab==="portfoy"||view.tab==="takip"?[["portfoy","Portföy"],["takip","Takip listesi"]]:[["akis","Bütçe"],["borc","Borç ve alacak"]]).map(([k,l])=>`<button data-tab="${k}" aria-pressed="${view.tab===k}">${l}</button>`).join("")}</div>`;
/* arka planda gelen veriler (endeks, haber, takvim) ekranı art arda yeniden çizmesin: aynı karede tek çizim */
let lastTab=null;
let rsq=0;function renderSoon(){if(!rsq)rsq=requestAnimationFrame(()=>{rsq=0;if(ready)render()})}
function render(){
  injectShared();queueMicrotask(trApply);
  /* telefonda 5 öğe: Özet, Portföy, +, Bütçe, Zekât. Borç, Bütçe ekranının içindeki sekmedir (geniş ekranda kenar çubuğunda da durur). */
  const cur=k=>view.tab===k||(k==="akis"&&(view.tab==="rapor"||(view.tab==="borc"&&!wide())))||(k==="portfoy"&&view.tab==="takip");
  const tabBtn=([k,l])=>`<button data-tab="${k}" ${k==="borc"?'class="only-wide"':""} ${cur(k)?'aria-current="page"':""}>${I[k]}<span>${l}</span></button>`;
  $("#nav").innerHTML=TABS.slice(0,2).map(tabBtn).join("")+`<button class="nav-add" id="navAdd" aria-label="Ekle">${I.plus}<span>Ekle</span></button>`+TABS.slice(2).map(tabBtn).join("")+`<button data-tab="ayarlar" class="only-wide nav-set" ${view.tab==="ayarlar"?'aria-current="page"':""}>${ic(I.sliders,20)}<span>Ayarlar</span></button>`;
  $("#screenTitle").textContent=view.tab==="ayarlar"?"Ayarlar":view.tab==="rapor"?"Rapor":view.tab==="takip"?"Takip":(TABS.find(t=>t[0]===view.tab)||["","Emanet"])[1];
  const m=$("#main"), fab=$("#fab");
  if(!ready&&!state){m.innerHTML='<div class="skel" aria-label="Verileriniz yükleniyor" role="status"><i class="sk-hero"></i><i></i><i></i></div>';fab.hidden=true;return}
  if(!state||(!state.updatedAt&&!state.portfolios.length&&!state.tx.length&&!state.debts.length)){
    if(!state)state=emptyState();
    if(view.tab!=="ayarlar"){m.innerHTML=onboarding();fab.hidden=true;return}
  }
  const R={ozet:rOzet,portfoy:rPortfoy,takip:rTakip,akis:rAkis,borc:rBorc,zekat:rZekat,ayarlar:rAyarlar,rapor:rRapor}[view.tab]||rOzet;
  const prevN=motionBefore(m),sameTab=view.tab===lastTab,pvMap=sameTab?priceMap():null;
  const nv0=$(".setnav"),nx=nv0?nv0.scrollLeft:null;
  // kayan şerit yeniden çizilince baştan başlamasın: animasyonun konumu korunur
  let psT=null;try{const a0=$(".ps-track");const an=a0&&a0.getAnimations&&a0.getAnimations()[0];if(an)psT=an.currentTime}catch(e){}
  m.innerHTML=(["akis","borc","portfoy","takip"].includes(view.tab)?subTabs():"")+R();
  if(psT!=null){try{const a1=$(".ps-track");const an=a1&&a1.getAnimations&&a1.getAnimations()[0];if(an)an.currentTime=psT}catch(e){}}
  if(view.tab==="ayarlar"){const nv=$(".setnav");if(nv){if(nx!=null)nv.scrollLeft=nx;else setNavFix(0)}}
  const F={portfoy:["Varlık ekle",()=>holdingSheet()],akis:["İşlem ekle",()=>txSheet()],borc:["Kayıt ekle",()=>debtSheet()],zekat:["Ödeme ekle",()=>zakatSheet()],ozet:["İşlem ekle",()=>txSheet()]}[view.tab];
  /* + her sekmede aynı menüyü açar (ayarlar ve rapor dışında) */
  const addOn=!!F||view.tab==="zekat";
  if(addOn){fab.hidden=false;fab.innerHTML=I.plus+"<span>Ekle</span>";fab.onclick=addMenu}else fab.hidden=true;
  const na=$("#navAdd");if(na){na.disabled=!addOn;na.setAttribute("aria-label","Ekle");na.title="Ekle";na.lastElementChild.textContent="Ekle";na.onclick=addOn?addMenu:null}
  twoCol(m);
  motionAfter(m,prevN);
  /* aynı ekranda kalındıysa değişen fiyat ve tutarlar bir an yeşil/kırmızı yanar; sekme değiştiyse içerik yumuşakça belirir */
  if(pvMap)flashDiff(pvMap);else if(lastTab&&!reduceMotion()){m.classList.remove("tab-in");void m.offsetWidth;m.classList.add("tab-in")}
  lastTab=view.tab;
  view.kJust=null;
}
/* Ölçülü hareket: değişen ana tutar kısa bir saymayla güncellenir, yeni eklenen kayıt bir an vurgulanır,
   açılan kategori ve kartın içeriği yumuşakça belirir. Hareket azaltma ayarı açıksa hiçbiri olmaz. */
const reduceMotion=()=>window.matchMedia&&window.matchMedia("(prefers-reduced-motion:reduce)").matches;
let knownIds=null;
const allIds=()=>{const o=[];state.tx.forEach(t=>o.push(t.id));state.portfolios.forEach(p=>p.holdings.forEach(h=>{o.push(h.id);(h.trades||[]).forEach(t=>o.push(t.id))}));
  ["debts","recurring","goals","alerts","zakatPaid","cards"].forEach(k=>(state[k]||[]).forEach(x=>o.push(x.id)));return new Set(o)};
function motionBefore(m){const n={};m.querySelectorAll("[data-cnt]").forEach(e=>n[e.dataset.cnt]=+e.dataset.v);return n}
function motionAfter(m,prevN){
  const ids=allIds(),fresh=knownIds?[...ids].filter(x=>!knownIds.has(x)):[];knownIds=ids;
  if(reduceMotion())return;
  if(fresh.length&&fresh.length<=3)fresh.forEach(id=>m.querySelectorAll(`[data-id="${id}"]`).forEach(el=>{el.classList.remove("flash");void el.offsetWidth;el.classList.add("flash")}));
  if(S().hide)return;
  m.querySelectorAll("[data-cnt]").forEach(el=>{const a=prevN[el.dataset.cnt],b=+el.dataset.v;if(a==null||!isFinite(a)||Math.abs(b-a)<1)return;
    el.innerHTML=money(a);const t0=performance.now(),D=550,step=now=>{const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);if(!document.body.contains(el))return;el.innerHTML=money(a+(b-a)*e);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)});
}

function onboarding(){
  return `<section class="card onb">
    <span class="label">Emanet'e hoş geldiniz</span>
    <h2>Varlıklarınızı, nakit akışınızı ve zekâtınızı tek yerde tutun.</h2>
    <ul><li>Birden fazla portföy, TL / USD / EUR varlıklar</li><li>Aylık gelir ve gider takibi</li><li>Verdiğiniz ve aldığınız borçlar, taksit ödemeleri</li><li>96 g altın nisabı ve hicri zekât günüyle zekât hesabı</li></ul>
    <div class="note">Verileriniz yalnızca size görünür. Altın, döviz, hisse ve fon fiyatları kendiliğinden güncellenir.</div>
    <div class="btns"><button class="btn primary" data-act="start-empty">Boş başla</button><button class="btn" data-act="start-sample">Örnek verilerle dene</button></div>
  </section>`;
}

/* Özet'te görüntülenen portföy: yalnızca bu cihazdaki görünümü değiştirir, ana portföyü değiştirmez.
   Gelir-gider, nakit bakiyesi, hedefler ve vadeler her zaman ana portföye bağlıdır. */
/* Özet ve Portföy aynı portföy seçimini paylaşır; seçim bu cihazda hatırlanır. Portföy'deki "Tümü" yalnızca o sayfaya özgüdür. */
/* Üst kartı sağa/sola kaydırarak portföy değiştirme; kartın altındaki noktalar sırayı gösterir */
function swipeList(withAll){return(withAll?["all"]:[]).concat(state.portfolios.map(p=>p.id))}
function pfDots(id,withAll){const L=swipeList(withAll);if(L.length<2)return"";return `<span class="hdots" aria-hidden="true">${L.map(x=>`<i class="${x===id?"on":""}${x==="all"?" all":""}"></i>`).join("")}</span>`}
function swipeTo(el,dir){
  const withAll=el.dataset.swipe==="portfoy"&&state.portfolios.length>1,L=swipeList(withAll),i=L.indexOf(el.dataset.pfid||(withAll?"all":L[0])),j=i+dir;
  if(j<0||j>=L.length){el.classList.remove("sw-edge");void el.offsetWidth;el.classList.add("sw-edge");return}
  const id=L[j];if(id==="all")view.pf="all";else setPf(id);
  view.swipe=dir>0?"l":"r";render();view.swipe=null;
  const ch=document.querySelector("main .chips [aria-pressed=true]");if(ch){const r=ch.parentElement;r.scrollTo({left:ch.offsetLeft-(r.clientWidth-ch.offsetWidth)/2,behavior:"smooth"})}
}
(()=>{let x0=null,y0=0,el=null,t0=0;
  document.addEventListener("touchstart",e=>{const h=e.target.closest(".hero[data-swipe]");if(!h||e.touches.length!==1||e.target.closest("button,a,input"))return;el=h;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now()},{passive:true});
  document.addEventListener("touchmove",e=>{if(x0==null||!el)return;const dx=e.touches[0].clientX-x0,dy=e.touches[0].clientY-y0;if(Math.abs(dx)>Math.abs(dy)*1.3)el.style.transform=`translateX(${Math.max(-60,Math.min(60,dx*.35))}px)`},{passive:true});
  document.addEventListener("touchend",e=>{if(x0==null||!el)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0,h=el;el.style.transform="";x0=null;el=null;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5&&Date.now()-t0<900)swipeTo(h,dx<0?1:-1)});
  document.addEventListener("touchcancel",()=>{if(el)el.style.transform="";x0=null;el=null});
})();
function setPf(id){view.pf=id;view.ozPf=id;}
const ozPf=()=>state.portfolios.find(p=>p.id===view.ozPf)||mainPf()||state.portfolios[0]||null;
/* ---------- Sade özet ----------
   Kart yok, kutu yok: büyük tek rakam, bugünkü değişim, döviz/altın karşılığı, tek ince dağılım şeridi ve kategori satırları.
   Ayarlar → "Özet görünümü" ile ya da sayfanın altındaki bağlantıyla ayrıntılı görünüme geçilir. */
/* son ~30 günün günlük değeri (günlük kapanışlardan; bugün canlı fiyatla) — sade özetteki ince grafik için */
function valSeries(ids,nDays){
  if(!tech||!tech.s)return null;const today=todayISO(),from=addDays(today,-(nDays||30));
  const at=(ser,d)=>{let lo=0,hi=ser.length-1,r=null;while(lo<=hi){const m=(lo+hi)>>1;if(ser[m][0]<=d){r=ser[m][1];lo=m+1}else hi=m-1}return r};
  const items=[],days=new Set();
  ids.forEach(id=>{const p=state.portfolios.find(x=>x.id===id);if(!p)return;p.holdings.forEach(h=>{if(!(+h.qty>0))return;
    const k=techKey(h),T=k&&tech.s[k],ep=effPrice(h),cur=+ep.p;if(!T||!Array.isArray(T.dd)||!(cur>0))return;
    const lastC=+T.dd[T.dd.length-1][1],sc=lastC>0?cur/lastC:1,c=h.cur||"TRY",fx=c==="TRY"?null:(tech.s["fx:"+c]&&tech.s["fx:"+c].dd);
    items.push({h,ser:T.dd,sc,fx,fxNow:c==="TRY"?1:rate(c)});T.dd.forEach(x=>{if(x[0]>=from)days.add(x[0])})})});
  if(!items.length)return null;const ds=[...days].sort().filter(d=>d<today);
  const rest=ids.flatMap(id=>{const p=state.portfolios.find(x=>x.id===id);return p?p.holdings.filter(h=>+h.qty>0&&!items.some(it=>it.h===h)):[]}).reduce((a,h)=>a+hVal(h),0)*rate(S().base);
  const pts=ds.map(d=>items.reduce((a,it)=>{const p=at(it.ser,d);if(p==null)return a;const f=it.fx?(at(it.fx,d)||it.fxNow):it.fxNow;return a+(+it.h.qty)*p*it.sc*f/it.fxNow*it.fxNow},0)+rest);
  pts.push(ids.reduce((a,id)=>{const p=state.portfolios.find(x=>x.id===id);return a+(p?pfTotals(p).v*rate(S().base):0)},0));
  return pts.length>4?pts:null;
}
/* ---------- Sade özet ----------
   Tek yüzey üzerinde: üstte büyük tutar, bugünkü değişim hapı ve son 30 günün ince grafiği; altında dağılım şeridi ve
   kategori satırları (yumuşak renkli simge, ad, pay ve varlık sayısı, tutar, bugünkü değişim); en altta iki küçük özet.
   Yazı ölçeği ve kalınlıklar ayrıntılı görünümle aynıdır. */
function rOzetSade(){
  const mp=ozPf();if(!mp)return null;const t=pfTotals(mp),hide=S().hide;
  const hs=mp.holdings.filter(h=>+h.qty>0),x=cellData(hs,t.v),d=x.day;
  const byK={},nK={};hs.forEach(h=>{const v=hVal(h);if(v>0){byK[h.kind]=(byK[h.kind]||0)+v;nK[h.kind]=(nK[h.kind]||0)+1}});
  const K=Object.entries(byK).sort((a,b)=>b[1]-a[1]),T=K.reduce((a,e)=>a+e[1],0)||1;
  const sg=v=>(v>=0?"+":"−")+fmt(Math.abs(v),x.cur,{dec:0}),kn=k=>(KINDS[k]||k).replace(/\s*\(.*\)/,"");
  const tone=p=>p==null||!isFinite(p)||Math.abs(p)<.05?"flat":p>0?"up":"dn";
  // ince grafik
  const vs=valSeries([mp.id],30);let spark="";
  if(vs){const W=340,H=64,mn=Math.min(...vs),mx=Math.max(...vs),r=mx-mn||1,X=i=>i/(vs.length-1)*W,Y=v=>H-6-(v-mn)/r*(H-14);
    const dl=vs.map((v,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(v).toFixed(1)).join(""),upS=vs[vs.length-1]>=vs[0],c=upS?"--pos":"--neg",ch=(vs[vs.length-1]/vs[0]-1)*100;
    spark=`<div class="mz-sp"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mzg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(${c})" stop-opacity=".18"/><stop offset="1" stop-color="var(${c})" stop-opacity="0"/></linearGradient></defs>
      <path d="${dl}L${W} ${H}L0 ${H}Z" fill="url(#mzg)"/><path d="${dl}" fill="none" stroke="var(${c})" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      <circle cx="${X(vs.length-1)}" cy="${Y(vs[vs.length-1])}" r="3.2" fill="var(${c})"/></svg><span class="mz-sp-l">30 gün <b class="num ${upS?"pos-t":"neg-t"}">${fmtPct(ch)}</b></span></div>`}
  const rows=K.map(([k,v])=>{const c=cellData(hs.filter(h=>h.kind===k),t.v),dd=c.day,tn=tone(dd&&dd.pct);
    const op=!!(view.mzOpen&&view.mzOpen[k]);
    const sub=op?`<div class="mz-sub">${hs.filter(h=>h.kind===k).sort((a,b)=>hVal(b)-hVal(a)).map(h=>{const c1=cellData([h],t.v),d1=c1.day,t1=tone(d1&&d1.pct);
      return `<button class="mz-h" data-act="edit-h" data-id="${h.id}" data-pf="${mp.id}">${hAv(h)}<span class="mz-n"><b>${esc((h.symbol||h.name||"").toUpperCase().slice(0,12))}</b><small>${esc(h.symbol?h.name:"")}${h.symbol&&h.name?" · ":""}<span class="num">${hide?"••":fmtN(+h.qty,+h.qty<10?3:0)}</span></small></span>
        <span class="mz-rv"><b class="num">${hide?"••••":fmt(hVal(h),null,{dec:0})}</b>${d1&&isFinite(d1.pct)?`<small class="num mz-ch ${t1}">${fmtPct(d1.pct)}</small>`:""}</span></button>`}).join("")}</div>`:"";
    return `<button class="mz-r${op?" open":""}" data-act="mzk" data-k="${k}" aria-expanded="${op}" style="--kc:var(${KIND_COLOR[k]||"--c7"})"><span class="mz-ic">${kindBadge(k)}</span>
      <span class="mz-n"><b>${esc(kn(k))}</b><small>${nK[k]} varlık · <span class="num">%${fmtN(v/T*100,v/T<.1?1:0)}</span></small></span>
      <span class="mz-rv"><b class="num">${hide?"••••":fmt(v,null,{dec:0})}</b>${dd&&isFinite(dd.pct)?`<small class="num mz-ch ${tn}">${fmtPct(dd.pct)}</small>`:""}</span><i class="mz-cv" aria-hidden="true">${ic(I.down||I.right,14)}</i></button>${sub}`}).join("");
  const dt=tone(d&&d.pct);
  return `<div class="mz">
    ${state.portfolios.length>1?`<div class="mz-tabs" role="group" aria-label="Görüntülenen portföy">${state.portfolios.map(p=>`<button data-act="ozpf" data-id="${p.id}" aria-pressed="${p.id===mp.id}">${esc(p.name)}</button>`).join("")}</div>`:""}
    <section class="mz-hero">
      <div class="mz-top"><span class="mz-l">${state.portfolios.length>1?"Toplam değer":esc(mp.name)}</span>${eyeBtn()}</div>
      <div class="mz-row"><div class="mz-v num" data-cnt="h:${mp.id}" data-v="${t.v}">${money(t.v)}</div>${spark}</div>
      <div class="mz-meta">${d&&isFinite(d.pct)?`<span class="mz-pill ${dt}"><span class="num">${hide?"":sg(d.pl)+" · "}${fmtPct(d.pct)}</span> bugün</span>`:""}<span class="mz-e">${eqvChips(t.v)}</span></div>
    </section>
    ${K.length?`<section class="mz-panel">
      <div class="mz-ph"><span>Dağılım</span><span class="num">${K.length} kategori</span></div>
      ${K.length>1?`<div class="mz-bar" role="img" aria-label="${K.map(([k,v])=>kn(k)+" %"+fmtN(v/T*100,0)).join(", ")}">${K.map(([k,v])=>`<i style="flex:${v};background:var(${KIND_COLOR[k]||"--c7"})"></i>`).join("")}</div>`:""}
      <div class="mz-list">${rows}</div></section>`:`<section class="mz-panel"><div class="sub">Bu portföyde varlık yok.</div></section>`}
    ${hs.length?`<div class="mz-stats"><div><span>Toplam kâr/zarar</span><b class="num ${x.tot.pl>=0?"pos-t":"neg-t"}">${hide?fmtPct(x.tot.pct):sg(x.tot.pl)}</b>${hide?"":`<small class="num">${fmtPct(x.tot.pct)}</small>`}</div><div><span>Varlık sayısı</span><b class="num">${hs.length}</b><small>${K.length} kategoride</small></div></div>`:""}
    <button class="mz-sw" data-act="ozstyle" data-k="klasik" type="button">Ayrıntılı görünüme geç</button>
  </div>`;
}
function rOzet(){
  if(S().ozStyle==="sade"){const h=rOzetSade();if(h!=null)return h}
  const mp=ozPf(),onMain=!mp||isMainPf(mp);
  const t=mp?pfTotals(mp):{v:0,c:0,pl:0,plp:0};
  const recv=debtSum("lent"),pay=debtSum("borrowed");
  const net=t.v+recv-pay;
  const cm=view.month=todayISO().slice(0,7); const ms=monthSum(cm);
  const upcoming=state.debts.filter(d=>d.due&&debtLeft(d)>0).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,3);
  const hs=mp?mp.holdings.filter(h=>+h.qty>0).sort((a,b)=>hVal(b)-hVal(a)):[];
  const byK={};hs.forEach(h=>byK[h.kind]=(byK[h.kind]||0)+hVal(h));
  const kinds=Object.entries(byK).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]);
  const others=state.portfolios.length-(mp?1:0);
  const P={};
  const top=`
  ${state.portfolios.length>1?`<div class="chips" role="group" aria-label="Görüntülenen portföy">${state.portfolios.map(p=>`<button class="chip" data-act="ozpf" data-id="${p.id}" aria-pressed="${!!mp&&p.id===mp.id}">${esc(p.name)}${owners().length>1?` <small>${esc(ownerOf(p))}</small>`:""}</button>`).join("")}${ownPfs().length>1?`<button class="chip add" data-act="pforder" aria-label="Portföylerin sırasını değiştir">${ic(I.sort,15)}</button>`:""}</div>`:""}
  <section class="hero net${view.swipe?" sw-"+view.swipe:""}" data-swipe="ozet" data-pfid="${mp?mp.id:""}"${heroTint(mp)}>
    <div class="hero-top"><div style="min-width:0">
      <span class="label">${mp?esc(mp.name)+(mp._shared?" · "+esc(mp._shared.from)+" paylaştı"+(canEdit(mp)?" · düzenleyebilirsin":""):state.portfolios.length>1&&isMainPf(mp)?" · ana portföy":""):"Net varlık"}</span>
    </div><div class="hero-acts">${mp&&hs.length?curSeg():""}${eyeBtn()}</div></div>
    <div class="bigrow"><div class="big amt" data-cnt="h:${mp?mp.id:"all"}" data-v="${t.v}">${money(t.v)}</div></div>
    ${mp?plChips(hs,t.v,t.c)+heroStats(hs,t.v,t.c):""}
    <div class="subrow">${eqvChips(t.v)}${pfDots(mp?mp.id:"",false)}</div>
  </section>
  `;
  P.attn=`${onMain?attnCard():""}`;
  // aracı kuruma göre süzme: yalnızca bu portföyde kurum yazılmış varlık varsa görünür
  const NB="Belirtilmemiş",bkOf=h=>(h.broker||"").trim()||NB,bks=mp?[...new Set(hs.map(bkOf))].sort((a,b)=>(a===NB)-(b===NB)||a.localeCompare(b,"tr")):[];
  let bk=mp&&view.brk&&view.brk[mp.id];if(bk&&!bks.includes(bk))bk="";
  const hsB=bk?hs.filter(h=>bkOf(h)===bk):hs,vB=hsB.reduce((a,h)=>a+hVal(h),0),cB=hsB.reduce((a,h)=>a+hCost(h),0);
  const bkBar=bks.length>1||(bks.length===1&&bks[0]!==NB)?`<div class="chips bk" role="group" aria-label="Aracı kuruma göre süz"><button class="chip" data-act="brk" data-k="" aria-pressed="${!bk}">Tüm kurumlar</button>${bks.map(b=>`<button class="chip" data-act="brk" data-k="${esc(b)}" aria-pressed="${bk===b}">${esc(b)}</button>`).join("")}</div>
    ${bk?`<div class="bk-sum"><div><b>${esc(bk)}</b><small>${hsB.length} varlık · portföydeki payı %${fmtN(t.v?vB/t.v*100:0,1)}</small></div><div class="r"><b class="num">${money(vB)}</b><small class="num ${vB>=cB?"pos-t":"neg-t"}">${S().hide?"••":fmt(vB-cB,null,{dec:0})} (${fmtPct(cB?(vB-cB)/cB*100:0)})</small></div></div>`:""}`:"";
  P.assets=`${mp?`<section class="card">
    ${vHead(hsB,"ozet")}${bkBar}${ringSum(hsB,bk?vB:t.v)}
    ${kinds.length||mp.holdings.length?assetTable(hsB,bk?vB:t.v,{ctx:"ozet",pf:mp.id,closed:[]})
    :`<div class="empty">${emptyIc(I.portfoy)}<b>Bu portföyde varlık yok</b>Hisse, fon, altın, döviz ya da nakit ekleyin.${emptyBtn("add-h","Varlık ekle")}</div>`}
  </section>`
  :`<section class="card"><div class="empty">${emptyIc(I.portfoy)}<b>Henüz portföy yok</b>Yatırımlarınızı gruplamak için bir portföy oluşturun.</div><div style="text-align:center"><button class="btn primary" data-act="new-pf">Portföy oluştur</button></div></section>`}`;
  P.note=`${onMain||!mainPf()?"":`<div class="note">Bütçe, birikim hedefleri ve vadeler ana portföye (${esc((mainPf()||{}).name||"")}) bağlıdır; bu portföyde gösterilmez. Bu portföyün zekâtını Zekât sekmesinden ayrıca hesaplayabilirsiniz.</div>`}`;
  P.flow=`${!onMain?"":`<section class="card side">
    <div class="sec" style="margin-bottom:10px"><h2>${MONTHS[+cm.slice(5)-1]} nakit akışı</h2><button class="btn ghost sm" data-tab="akis">Tümü${ic(I.right,14)}</button></div>
    <div class="flow">
      <dl class="flow-n">
        <div><dt><i class="dot" style="background:var(--pos)"></i>Gelir</dt><dd class="num">${fmt(ms.i)}</dd></div>
        <div><dt><i class="dot" style="background:var(--neg);opacity:.6"></i>Gider</dt><dd class="num">${fmt(ms.o)}</dd></div>
        ${ms.s?`<div><dt><i class="dot" style="background:var(--c5)"></i>Tasarruf</dt><dd class="num">${fmt(ms.s)}</dd></div>`:""}
        <div class="tot"><dt>Kalan</dt><dd class="num ${ms.i-ms.o-ms.s>=0?"pos-t":"neg-t"}">${fmt(ms.i-ms.o-ms.s)}</dd></div>
      </dl>
      ${flowChart(true)}
    </div>
  </section>`}`;
  P.goals=`${onMain?goalsCard().replace('<section class="card"','<section class="card side"'):""}`;
  P.due=`${onMain&&upcoming.length?`<section class="card side"><div class="sec" style="margin-bottom:6px"><h2>Yaklaşan vadeler</h2><button class="btn ghost sm" data-tab="borc">Tümü${ic(I.right,14)}</button></div><div class="list">${upcoming.map(debtRow).join("")}</div></section>`:""}`;
  P.fam=mp&&others>0?familyCard(mp):"";
  P.piyasa=piyasaStrip();
  const ord=ozOrder(),hide=new Set(S().ozHide||[]),vis=ord.filter(k=>!hide.has(k));
  // kısa görünüm (varsayılan): yalnızca "Bugün dikkat" ve "Varlıklar"; diğer kartlar tek dokunuşla açılır
  const short=S().ozShort!==false,rest=vis.filter(k=>!OZ_SHORT.includes(k)&&P[k]),open=!short||view.ozMore;
  const name=k=>(OZ_CARDS.find(c=>c[0]===k)||[])[1];
  return top+vis.filter(k=>open||OZ_SHORT.includes(k)).map(k=>P[k]+(k==="assets"?P.note:"")).join("")+
    (short&&rest.length?`<button class="card oz-more" data-act="ozmore" aria-expanded="${open}"><span><b>${open?"Kısa görünüme dön":"Diğer kartlar ("+rest.length+")"}</b><small>${open?"Yalnızca Bugün dikkat ve Varlıklar kalsın":rest.map(name).join(" · ")}</small></span>${ic(open?I.up:I.down,16)}</button>`:"")+
    `<div class="oz-edit"><button class="btn ghost sm" data-act="ozcards">${ic(I.sliders,14)}Özet kartlarını düzenle</button><button class="btn ghost sm" data-act="ozstyle" data-k="sade">Sade görünüm</button></div>`;
}

/* Portföylerin sırası: üstteki düğmeler, kaydırma ve Aile özeti bu sırayı izler */
function pfOrderSheet(){
  const own=ownPfs();
  openSheet(`<h3>Portföy sırası</h3><div class="sub" style="margin-bottom:10px">Okları kullanarak sırayı değiştirin. Üstteki düğmeler, kartı kaydırma sırası ve Aile özeti bu sırayı izler.</div>
    <div class="ozc">${own.map((p,i)=>`<div class="ozc-r"><span class="fam-av" style="color:var(${pfColor(p)});width:30px;height:30px;font-size:.85rem">${esc((p.name||"?").trim().slice(0,1).toLocaleUpperCase("tr"))}</span><b>${esc(p.name)}${isMainPf(p)?` <small class="sub">· ana</small>`:""}</b>
      <button type="button" class="icon-btn sm" data-mv="${p.id}" data-d="-1" aria-label="Yukarı taşı" ${i===0?"disabled":""}>${ic(I.up,16)}</button>
      <button type="button" class="icon-btn sm" data-mv="${p.id}" data-d="1" aria-label="Aşağı taşı" ${i===own.length-1?"disabled":""}>${ic(I.down,16)}</button></div>`).join("")}</div>
    <div class="actions"><button type="button" class="btn ghost" data-reset="1">Aile özetinde değere göre</button><button type="button" class="btn primary" data-done="1">Tamam</button></div>`,sh=>{
    sh.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>{ownPfs().forEach(p=>{if(!p.color)p.color=pfColor(p)});const o=ownPfs(),i=o.findIndex(p=>p.id===b.dataset.mv),j=i+ +b.dataset.d;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];
      state.portfolios=o.concat(state.portfolios.filter(p=>p._shared));S().pfManual=true;commit();pfOrderSheet()});
    sh.querySelector("[data-reset]").onclick=()=>{delete S().pfManual;commit("Aile özeti değere göre sıralanıyor");closeSheet()};
    sh.querySelector("[data-done]").onclick=closeSheet});
}
/* Varlıklar tablosunda kategori sırası: ayarlanmadıysa değere göre; ayarlandıysa seçilen sıra (Özet ve Portföy için ortak) */
function kindOrderSheet(present){
  const ko=(S().kindOrder||[]).filter(k=>KINDS[k]),order=[...ko.filter(k=>present.includes(k)),...present.filter(k=>!ko.includes(k))];
  openSheet(`<h3>Kategori sırası</h3><div class="sub" style="margin-bottom:10px">${S().kindOrder?"Okları kullanarak sırayı değiştirin.":"Şu an değere göre sıralı (en büyük üstte). Okları kullanınca bu sıra sabitlenir."}</div>
    <div class="ozc">${order.map((k,i)=>`<div class="ozc-r">${kindBadge(k)}<b>${esc((KINDS[k]||k).replace(/\s*\(.*\)/,""))}</b>
      <button type="button" class="icon-btn sm" data-mv="${k}" data-d="-1" aria-label="Yukarı taşı" ${i===0?"disabled":""}>${ic(I.up,16)}</button>
      <button type="button" class="icon-btn sm" data-mv="${k}" data-d="1" aria-label="Aşağı taşı" ${i===order.length-1?"disabled":""}>${ic(I.down,16)}</button></div>`).join("")}</div>
    <div class="actions"><button type="button" class="btn ghost" data-reset="1">Değere göre sırala</button><button type="button" class="btn primary" data-done="1">Tamam</button></div>`,sh=>{
    sh.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>{const o=order.slice(),i=o.indexOf(b.dataset.mv),j=i+ +b.dataset.d;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];
      S().kindOrder=[...o,...(S().kindOrder||[]).filter(k=>!o.includes(k))];commit();kindOrderSheet(present)});
    sh.querySelector("[data-reset]").onclick=()=>{delete S().kindOrder;commit("Kategoriler değere göre sıralanıyor");kindOrderSheet(present)};
    sh.querySelector("[data-done]").onclick=closeSheet});
}
/* Özet kartlarının sırası ve görünürlüğü (Ayarlar > Görünüm ya da Özet'in altındaki bağlantı) */
const OZ_SHORT=["attn","assets"];
const OZ_CARDS=[["attn","Bugün dikkat"],["piyasa","Piyasa şeridi"],["assets","Varlıklar"],["fam","Aile özeti"],["flow","Nakit akışı"],["goals","Birikim hedefleri"],["due","Yaklaşan vadeler"]];
/* kayan şerit: parmak üstündeyken dursun */
["pointerdown","pointerup","pointercancel","pointerleave"].forEach(ev=>document.addEventListener(ev,e=>{const st=e.target.closest&&e.target.closest(".pstrip.move");if(st)st.classList.toggle("hold",ev==="pointerdown")},{passive:true}));
function ozOrder(){const o=(S().ozOrder||[]).filter(k=>OZ_CARDS.some(c=>c[0]===k));OZ_CARDS.forEach(([k],i)=>{if(!o.includes(k)){const prev=i?OZ_CARDS[i-1][0]:null,j=prev?o.indexOf(prev):-1;if(j>=0)o.splice(j+1,0,k);else o.push(k)}});return o}
/* özetteki piyasa şeridi: takip listesindeki piyasa satırları ve takip edilen kodlar; dokununca takip listesi açılır */
function piyasaStrip(){if(!bench||Date.now()-(bench._at||0)>5*6e4)setTimeout(loadBench,0);
  const ids=S().mkt||MKT_DEF,items=[];
  ids.forEach(id=>{const m=MKT.find(x=>x.id===id);if(!m)return;const ch=mktChg(id,"1g");if(!ch)return;
    items.push({k:id,n:m.n,v:ch.v,c:ch.c,cur:id==="gram"||id==="usd"||id==="eur"?"₺":/^(xau|xag|brent|btc)$/.test(id)?"$":"",d:m.d})});
  (state.follow||[]).forEach(f=>{const ch=folChg(f,"1g");if(ch.v!=null)items.push({k:f.k+":"+f.s,n:f.s,v:ch.v,c:ch.c,cur:ch.cur==="TRY"?"₺":ch.cur==="USD"?"$":""})});
  if(!items.length)return"";
  const html=items.map(x=>{const up=x.c==null?null:x.c>=0;
    return `<span class="ps-i"><b>${esc(x.n)}</b><span class="num" data-pk="ps:${esc(x.k)}" data-pv="${+x.v}">${x.cur}${fmtN(x.v,x.v>=1000?(x.d&&x.d<2?x.d:2):x.d==null?2:x.d)}</span><em class="${up==null?"":up?"pos":"neg"}">${x.c==null?"—":(x.c>=0?"+":"−")+"%"+fmtN(Math.abs(x.c),2)}</em></span>`}).join("");
  // kayan bant (isteğe bağlı): içerik iki kez yazılır, yarısı kadar kayınca başa sarar; dokununca durur
  const mv=S().psMove===true;
  return `<section class="card pstrip${mv?" move":""}" data-tab="takip" role="link" tabindex="0" aria-label="Piyasa · takip listesini aç"><div class="ps-row">${mv?`<div class="ps-track" style="--dur:${Math.max(16,items.length*5)}s"><span class="ps-half">${html}</span><span class="ps-half" aria-hidden="true">${html}</span></div>`:html}</div><span class="ps-go" aria-hidden="true">${ic(I.right,16)}</span></section>`}
function ozCardsSheet(){
  const o=ozOrder(),hide=new Set(S().ozHide||[]);
  openSheet(`<h3>Özet kartları</h3>
    <div class="ozc" style="margin-bottom:12px"><div class="ozc-r"><b>Kısa görünüm<br><small class="sub" style="font-weight:400">Özet'te yalnızca Bugün dikkat ve Varlıklar görünür; diğerleri "Diğer kartlar" ile açılır.</small></b><label class="toggle"><input type="checkbox" data-short="1" ${S().ozShort!==false?"checked":""} aria-label="Kısa görünüm"><span></span></label></div></div>
    <div class="sub" style="margin-bottom:10px">Okları kullanarak sırayı değiştirin; anahtarla kartı gizleyin ya da gösterin.</div>
    <div class="ozc">${o.map((k,i)=>`<div class="ozc-r ${hide.has(k)?"off":""}"><b>${(OZ_CARDS.find(c=>c[0]===k)||[])[1]}</b>
      <button type="button" class="icon-btn sm" data-mv="${k}" data-d="-1" aria-label="Yukarı taşı" ${i===0?"disabled":""}>${ic(I.up,16)}</button>
      <button type="button" class="icon-btn sm" data-mv="${k}" data-d="1" aria-label="Aşağı taşı" ${i===o.length-1?"disabled":""}>${ic(I.down,16)}</button>
      <label class="toggle"><input type="checkbox" data-sh="${k}" ${hide.has(k)?"":"checked"} aria-label="Göster"><span></span></label></div>`).join("")}</div>
    <div class="actions"><button type="button" class="btn ghost" data-reset="1">Varsayılana dön</button><button type="button" class="btn primary" data-done="1">Tamam</button></div>`,sh=>{
    sh.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>{const o=ozOrder(),i=o.indexOf(b.dataset.mv),j=i+ +b.dataset.d;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];S().ozOrder=o;commit();ozCardsSheet()});
    sh.querySelectorAll("[data-sh]").forEach(c=>c.onchange=()=>{const h=new Set(S().ozHide||[]);c.checked?h.delete(c.dataset.sh):h.add(c.dataset.sh);S().ozHide=[...h];commit();c.closest(".ozc-r").classList.toggle("off",!c.checked)});
    sh.querySelector("[data-short]").onchange=e=>{S().ozShort=e.target.checked;view.ozMore=false;commit(e.target.checked?"Kısa görünüm açık":"Tüm kartlar gösteriliyor")};
    sh.querySelector("[data-reset]").onclick=()=>{delete S().ozOrder;delete S().ozHide;commit("Özet varsayılan düzene döndü");ozCardsSheet()};
    sh.querySelector("[data-done]").onclick=closeSheet});
}
/* Aile özeti: tüm portföylerin toplamı, her birinin değeri, payı ve günlük değişimi. Satıra dokunmak Özet'i o portföye geçirir. */
const PF_COLORS=["--c2","--c4","--c3","--c9","--c5","--c8","--c1","--c10"];
const PF_HEX={"--c1":"#c08a16","--c2":"#2e5fd0","--c3":"#15775a","--c4":"#c2476b","--c5":"#6f55c7","--c6":"#c8572d","--c7":"#59627a","--c8":"#0e8a9a","--c9":"#d9731a","--c10":"#2a86d6"};
/* birden çok portföy varsa üstteki kart, portföyün (kişinin) kendi renginde */
const heroTint=p=>{if(!p||state.portfolios.length<2||S().pfTint===false)return"";const h=PF_HEX[pfColor(p)];return h?` style="--acc-l:color-mix(in srgb,${h} 84%,#0a1024)"`:""};
const pfColor=p=>p.color||PF_COLORS[Math.max(0,state.portfolios.indexOf(p))%PF_COLORS.length];
function familyCard(cur){
  const rows=state.portfolios.map(p=>{const hs=p.holdings.filter(h=>+h.qty>0);return{p,hs,v:hs.reduce((a,h)=>a+hVal(h),0)}});if(!S().pfManual)rows.sort((a,b)=>b.v-a.v);
  const all=rows.flatMap(r=>r.hs),T=rows.reduce((a,r)=>a+r.v,0),xt=cellData(all,T),dt=xt.day;
  const ows=owners().length>1;
  return `<section class="card fam"><div class="sec" style="margin-bottom:6px"><h2>Aile özeti</h2><button class="btn ghost sm" data-act="pf-all">Tümü${ic(I.right,14)}</button></div>
    <div class="fam-tot"><div><span class="label">${state.portfolios.length} portföy toplamı</span><b class="num">${fmt(xt.v,xt.cur,{dec:0})}</b></div>${dt?`<span class="delta one ${dt.pl>=0?"up":"down"}"><small>Günlük</small><b>${dt.pl>=0?"▲":"▼"} ${S().hide?"••••":fmt(Math.abs(dt.pl),xt.cur,{dec:0})}</b><span>%${fmtN(Math.abs(dt.pct),2)}</span></span>`:""}</div>
    <div class="fam-list">${rows.map(({p,hs,v})=>{const x=cellData(hs,T),d=x.day,col=pfColor(p),on=cur&&cur.id===p.id;
      return `<button class="fam-r${on?" on":""}" data-act="ozpf" data-id="${p.id}" aria-pressed="${on}"><span class="fam-av" style="color:var(${col})">${esc((p.name||"?").trim().slice(0,1).toLocaleUpperCase("tr"))}</span>
        <span class="fam-m"><span class="fam-n"><b>${esc(p.name)}</b>${ows?`<small>${esc(ownerOf(p))}</small>`:""}<small class="num">%${fmtN(x.share,0)}</small></span><span class="kbar"><i style="width:${Math.max(2,x.share).toFixed(1)}%;background:var(${col})"></i></span></span>
        <span class="fam-v"><b class="num">${fmt(x.v,x.cur,{dec:0})}</b>${d?`<small class="num ${d.pct>=0?"pos-t":"neg-t"}">${fmtPct(d.pct)}</small>`:`<small class="sub">${hs.length} varlık</small>`}</span></button>`}).join("")}</div>
  </section>`;
}
/* Yatırım kategorileri: her türün değeri, payı, günlük ve toplam değişimi. Para birimi karttaki ₺/$ seçiciye uyar. */
function kindCard(hs,total){
  const usd=plCur()==="USD",cur=usd?"USD":S().base,ru=rate("USD"),rb=rate(S().base);
  const by={};hs.forEach(h=>(by[h.kind]=by[h.kind]||[]).push(h));
  const rows=Object.entries(by).map(([k,list])=>{
    const v=list.reduce((a,h)=>a+hVal(h),0),c=list.reduce((a,h)=>a+hCost(h),0),vU=ru?v*rb/ru:0,cU=list.reduce((a,h)=>a+costIn(h,"USD"),0),d=daySum(list);
    return{k,n:list.length,v,tot:usd?{pl:vU-cU,pct:cU?(vU-cU)/cU*100:0}:{pl:v-c,pct:c?(v-c)/c*100:0},day:d?(usd?{pl:d.plU,pct:d.pctU}:{pl:d.pl,pct:d.pct}):null,vShow:usd?vU:v};
  }).sort((a,b)=>b.v-a.v);
  const cell=(x,dec)=>x?`<span class="kc ${x.pl>=0?"pos-t":"neg-t"}"><b class="num">${fmtPct(x.pct)}</b><small class="num">${S().hide?"••••":(x.pl>=0?"+":"−")+fmt(Math.abs(x.pl),cur,{dec:0})}</small></span>`:`<span class="kc"><b class="sub">—</b><small>yarın</small></span>`;
  const dl=dayRef()&&dayLabel()!=="bugün"?"Son "+dayLabel().replace(/^son /,"").replace(/de$|da$/,""):"Günlük";
  return `<section class="card"><div class="sec" style="margin-bottom:10px"><h2>Kategoriler</h2><span class="sub">${usd?"dolar bazında":"günlük ve toplam değişim"}</span></div>
    <div class="stack" aria-hidden="true">${rows.map(r=>`<i style="flex:${r.v};background:var(${KIND_COLOR[r.k]||"--c7"})"></i>`).join("")}</div>
    <div class="ktbl" role="table" aria-label="Kategorilere göre değer ve değişim">
      <div class="kr kh" role="row"><span role="columnheader">Kategori</span><span role="columnheader">${dl}</span><span role="columnheader">Toplam</span><span role="columnheader">Değer</span></div>
      ${rows.map(r=>`<div class="kr" role="row"><span class="kn" role="cell"><i class="dot" style="background:var(${KIND_COLOR[r.k]||"--c7"})"></i><span title="${esc(KINDS[r.k]||r.k)} · ${r.n} varlık"><b>${esc((KINDS[r.k]||r.k).replace(/\s*\(.*\)/,""))}</b><small>%${fmtN(total?r.v/total*100:0,0)} · ${r.n} varlık</small></span></span>${cell(r.day)}${cell(r.tot)}<span class="kv2 num" role="cell">${fmt(r.vShow,cur,{dec:0})}</span></div>`).join("")}
    </div></section>`;
}

/* ---------- rapor: aylık ve yıllık özet, yazdırılabilir ---------- */
function monthAgg(ym){const tx=monthTx(ym);let i=0,o=0,s=0;const co={},ci={};tx.forEach(t=>{const v=toBase(t.amount,t.cur);if(t.type==="in"){i+=v;ci[t.cat]=(ci[t.cat]||0)+v}else if(t.type==="out"){o+=v;co[t.cat]=(co[t.cat]||0)+v}else if(t.type==="save")s+=v});return{ym,i,o,s,net:i-o,rate:i?(i-o)/i*100:null,co,ci,n:tx.filter(t=>t.type!=="card").length}}
const catBars=(obj,total,color,extra)=>{const arr=Object.entries(obj).sort((a,b)=>b[1]-a[1]),mx=Math.max(1,...arr.map(a=>a[1]));
  return arr.length?`<div class="rp-cats">${arr.slice(0,10).map(([c,v])=>`<div class="rp-cat">${mkIcon(catIcon(c),catColor(c))}<div class="main"><div class="t"><span>${esc(c)}</span><b class="num">${fmt(v,null,{dec:0})}</b></div><div class="share"><i style="width:${(v/mx*100).toFixed(1)}%;background:var(${catColor(c)})"></i></div><div class="s">%${fmtN(total?v/total*100:0,0)}${extra?extra(c,v):""}</div></div></div>`).join("")}${arr.length>10?`<div class="sub">ve ${arr.length-10} kategori daha · ${fmt(arr.slice(10).reduce((a,x)=>a+x[1],0),null,{dec:0})}</div>`:""}</div>`:`<div class="sub">Kayıt yok.</div>`};
/* ---------- vergi raporu: yurt dışı hisse satışları ve temettüler ----------
   Satışlar en eski alımdan düşülür (FIFO). Her parçanın TL maliyeti kendi alış günü kuruyla, satış tutarı satış günü kuruyla bulunur.
   Endeksleme: alış ayından önceki ayın Yİ-ÜFE'si ile satış ayından önceki ayın Yİ-ÜFE'si arasındaki artış %10'u bulursa maliyet bu oranla artırılır.
   Bu bir hesap yardımıdır; beyan için mali müşavir kontrolü gerekir. */
function taxCalc(h,Y){
  const fxD=(t)=>{const f=t.fx||fxLookup(t.date);const v=f&&+f[h.cur];if(v>0)return{v,ok:true};
    if(t.type==="buy"&&h.fxAt&&+h.fxAt[h.cur]>0)return{v:+h.fxAt[h.cur],ok:!h.fxAt.pending};return{v:rate(h.cur),ok:false}};
  const tr=(h.trades||[]).filter(t=>t.date&&(t.type==="buy"||t.type==="sell"||t.type==="div")).slice().sort((a,c)=>a.date.localeCompare(c.date)||(a.type==="buy"?-1:1));
  const lots=[],sells=[],divs=[];let pend=false;
  for(const t of tr){
    if(t.type==="buy"){const q=+t.qty||0;if(!(q>0))continue;const f=fxD(t);if(!f.ok)pend=true;lots.push({date:t.date,q,unit:((+t.price||0)*q+(+t.fee||0))*f.v/q})}
    else if(t.type==="sell"){
      let r=+t.qty||0;const parts=[];while(r>1e-9&&lots.length){const l=lots[0],x=Math.min(l.q,r);parts.push({date:l.date,q:x,cost:x*l.unit});l.q-=x;r-=x;if(l.q<=1e-9)lots.shift()}
      if(t.date.slice(0,4)!==String(Y))continue;
      const f=fxD(t);if(!f.ok)pend=true;
      const sale=((+t.qty||0)*(+t.price||0)-(+t.fee||0))*f.v;
      const endYm=prevMonth(t.date),ev=ufeAt(endYm)||(ufe&&ufe.latest&&ufeAt(ufe.latest))||0,prov=!ufeAt(endYm);
      let cost=0,idx=0,nIdx=0;parts.forEach(pt=>{cost+=pt.cost;const bv=ufeAt(prevMonth(pt.date)),k=bv&&ev?ev/bv:1;pt.k=k;if(k>=1.1){idx+=pt.cost*k;nIdx++}else idx+=pt.cost});
      sells.push({t,date:t.date,qty:+t.qty||0,sale,cost,idx,gain:sale-idx,parts,fx:f.v,fxOk:f.ok,prov,nIdx,unmatched:r>1e-9});
    }else if(t.date.slice(0,4)===String(Y)){const f=fxD(t);if(!f.ok)pend=true;const net=+t.amount||0,tax=+t.tax||0;divs.push({date:t.date,net,tax,gross:net+tax,fx:f.v,tl:(net+tax)*f.v,taxTL:tax*f.v})}
  }
  return{sells,divs,pend};
}
/* ---------- "şimdi satarsam ne kadar vergi öderim" (yurt dışı hisse/ETF) ----------
   Kaynak (2026): ücret dışı gelirler tarifesi 31.12.2025 tarihli Resmî Gazete; yıllık beyanname damga vergisi 1.189,50 TL.
   Yurt dışı menkul kıymet satış kazancında istisna ve beyan sınırı yok; Yİ-ÜFE artışı %10'u bulursa maliyet endekslenir.
   Varsayım: maaş tek işverenden ve beyan sınırının altında (beyana eklenmez). Tahmindir; kesin hesap mali müşavirindir. */
const TAX_Y={2026:{br:[[190000,.15],[400000,.20],[1000000,.27],[5300000,.35],[Infinity,.40]],stamp:1189.5}};
function taxYear(Y){return TAX_Y[Y]||TAX_Y[Math.max(...Object.keys(TAX_Y).map(Number).filter(y=>y<=Y))]||TAX_Y[2026]}
function incomeTax(m,Y){if(!(m>0))return 0;let t=0,lo=0;for(const[hi,r]of taxYear(Y).br){if(m<=lo)break;t+=(Math.min(m,hi)-lo)*r;lo=hi}return t}
function sellTaxSim(h,pf){
  if(h.kind!=="abd"||!(+h.qty>0))return null;const ep=effPrice(h);if(!(ep.p>0))return null;
  const Y=+todayISO().slice(0,4);let trades=(h.trades||[]).filter(t=>t.type!=="div");
  if(!buysOf(h).some(t=>t.date)){if(!h.buyDate||!(+h.cost>0))return{need:true};trades=[{id:"_b",type:"buy",date:h.buyDate,qty:+h.qty,price:+h.cost}]}
  const v={id:"_now",type:"sell",date:todayISO(),qty:+h.qty,price:ep.p,fx:{[h.cur]:rate(h.cur)}};
  const r=taxCalc({...h,trades:[...trades,v]},Y),x=r.sells.find(z=>z.t===v);if(!x)return null;
  // bu yıl bu portföyde gerçekleşmiş diğer yurt dışı satış kazançları (aynı beyannameye girer)
  const other=(pf?pf.holdings:[]).filter(o=>o.cur!=="TRY"&&(o.trades||[]).length).reduce((a,o)=>a+taxCalc(o,Y).sells.reduce((b,z)=>b+z.gain,0),0);
  const base=Math.max(0,other),tot=Math.max(0,other+x.gain),tax=Math.max(0,incomeTax(tot,Y)-incomeTax(base,Y));
  const stamp=x.gain>0&&base<=0?taxYear(Y).stamp:0;
  // anlaşılır özet için: Yİ-ÜFE'nin alıştan bu yana gerçek artışı (eşikten bağımsız, maliyet ağırlıklı), dolar getirisi, kur artışı
  const kAvg=x.cost?x.parts.reduce((a,pt)=>a+pt.cost*(pt.k||1),0)/x.cost:1;
  const usdBuy=(+h.cost||0)*x.qty,usdNow=ep.p*x.qty;
  const fxBuy=usdBuy>0?x.cost/usdBuy:0;
  // vergisiz satış üst fiyatı: bugünkü kurla satış tutarı vergide düşülecek maliyete (x.idx) eşit olduğu fiyat
  const limit=x.qty>0&&x.fx>0?x.idx/x.fx/x.qty:null;
  return{Y,x,other,tax,stamp,net:x.sale-tax-stamp,rate:x.gain>0?tax/x.gain*100:0,pend:r.pend,idxPct:x.cost?(x.idx/x.cost-1)*100:0,
    ufePct:(kAvg-1)*100,tlGain:x.sale-x.cost,tlPct:x.cost?(x.sale/x.cost-1)*100:0,usdGain:usdBuy>0?usdNow-usdBuy:null,usdPct:usdBuy>0?(usdNow/usdBuy-1)*100:null,
    fxPct:fxBuy>0?(x.fx/fxBuy-1)*100:null,limit,price:ep.p}}
function sellTaxBlock(h,pf){const s=sellTaxSim(h,pf);if(!s)return"";const tl=v=>fmt(v,"TRY",{dec:0}),tls=v=>(v>0?"+":v<0?"−":"")+fmt(Math.abs(v),"TRY",{dec:0});
  if(s.need)return `<div class="stx"><div class="label sh-sec" style="margin:0 0 4px">Şimdi satarsan vergi</div><p class="kr-sum">Hesaplamak için alım tarihini girmen gerekiyor (Düzenle → alış tarihi, ya da alımları tarihleriyle ekle).</p></div>`;
  const x=s.x,g=x.gain,idx=x.nIdx>0,cu=esc(h.cur),pr=v=>fmtN(v,2)+" "+cu;
  const tile=(l,v,sub,cls)=>`<div class="stx-t"><span class="l">${l}</span><b class="num ${cls||""}">${v}</b>${sub?`<span class="s">${sub}</span>`:""}</div>`;
  const pc=v=>v>=0?"pos-t":"neg-t";
  // düz dille açıklama
  const why=idx
    ?(g<=0?`TL olarak <b>${fmtPct(s.tlPct)}</b> kazançtasın, ama alıştan bu yana Yİ-ÜFE <b>${fmtPct(s.ufePct)}</b> arttı. Vergide maliyetin bu oranda artırıldığı için kazancın enflasyonun gerisinde kalıyor: Yİ-ÜFE'ye göre <b>${tl(-g)}</b> ${g<0?"zarardasın":"başabaşsın"}, bu yüzden vergi çıkmaz.`
      :`TL olarak <b>${fmtPct(s.tlPct)}</b> kazançtasın. Alıştan bu yana Yİ-ÜFE <b>${fmtPct(s.ufePct)}</b> arttığı için vergide maliyetin ${tl(x.idx)} sayılır; bunun üstünde kalan <b>${tl(g)}</b> kazanç vergilendirilir.`)
    :`Alıştan bu yana Yİ-ÜFE <b>${fmtPct(s.ufePct)}</b> arttı. Bu %10'u bulmadığı için maliyet enflasyona göre artırılmaz; TL kazancın olduğu gibi (${tls(g)}) ${g>0?"vergiye konu olur":"hesaba girer, vergi çıkmaz"}.`;
  const src=s.usdPct!=null&&s.fxPct!=null&&!s.pend?` Bu kazancın kaynağı: hissenin dolar olarak <b>${fmtPct(s.usdPct)}</b> ${s.usdPct>=0?"yükselmesi":"değişmesi"} ve doların TL karşısında <b>${fmtPct(s.fxPct)}</b> değişmesi.`:"";
  const lim=s.limit>0?`<div class="stx-lim"><span>Vergisiz satış için üst fiyat <small class="sub">(bugünkü kurla, yaklaşık)</small></span><b class="num">${pr(s.limit)}</b>
      <span class="s">${s.price<=s.limit?`Şu an ${pr(s.price)}. Fiyat bu sınırı geçmedikçe tüm adetleri satsan da vergi çıkmaz.`:`Şu an ${pr(s.price)}, yani sınırın üstünde; aradaki kazanç vergilendirilir.`} Kur yükselirse bu sınır düşer, kur düşerse yükselir.</span></div>`:"";
  return `<section class="stx stx2">
    <div class="stx-h"><span class="label sh-sec" style="margin:0">Şimdi satarsan</span><b class="num ${g>0?"neg-t":""}">${g>0?tl(s.tax+s.stamp)+" vergi":"Vergi yok"}</b></div>
    <div class="stx-g">
      ${tile("TL getirisi",tls(s.tlGain),fmtPct(s.tlPct),pc(s.tlGain))}
      ${s.usdGain!=null?tile("Dolar getirisi",(s.usdGain>=0?"+":"−")+fmtN(Math.abs(s.usdGain),2)+" "+cu,fmtPct(s.usdPct),pc(s.usdGain)):""}
      ${tile("Yİ-ÜFE artışı",fmtPct(s.ufePct),idx?"maliyet endekslendi":"%10'un altında, endeks yok")}
      ${tile(idx?"Yİ-ÜFE sonrası":"Vergiye konu",tls(g),g>0?"vergiye konu kazanç":g<0?"tahmini zarar":"başabaş",pc(g))}
    </div>
    <p class="stx-say">${why}${src}</p>
    ${lim}
    <details class="stx-more" ${view.stxOpen?"open":""}><summary>Hesabın ayrıntısı</summary>
    <div class="kv stx-kv">
      <div><span>Satış tutarı<br><small class="sub">${fmtN(x.qty,4)} adet × ${fmtN(x.t.price,2)} ${cu} · kur ${fmtN(x.fx,4)}</small></span><span class="num">${tl(x.sale)}</span></div>
      <div><span>Alış maliyeti (alış günü kurlarıyla)</span><span class="num">${tl(x.cost)}</span></div>
      <div><span>Vergide düşülecek maliyet<br><small class="sub">${idx?"Yİ-ÜFE ile endekslendi ("+fmtPct(s.idxPct)+")":"Yİ-ÜFE artışı %10'un altında, endekslenmedi"}${x.prov?" · son yayımlanan endeksle":""}</small></span><span class="num">${tl(x.idx)}</span></div>
      <div class="tot"><span>Vergiye konu kazanç</span><span class="num ${g>=0?"pos-t":"neg-t"}">${tl(g)}</span></div>
      ${g>0?`<div><span>Gelir vergisi (${s.Y} tarifesi)<br><small class="sub">bu satışa düşen ortalama oran %${fmtN(s.rate,1)}${s.other>0?" · bu yılki diğer satış kazançların ("+tl(s.other)+") ile birlikte":""}</small></span><span class="num neg-t">${tl(s.tax)}</span></div>
      <div><span>Damga vergisi (beyanname)<br><small class="sub">${s.stamp?"yıllık beyanname başına bir kez":"bu yıl zaten beyanname vereceğin için ek değil"}</small></span><span class="num neg-t">${s.stamp?fmt(s.stamp,"TRY",{dec:2}):"—"}</span></div>
      <div class="tot"><span>Toplam vergi</span><span class="num neg-t">${tl(s.tax+s.stamp)}</span></div>
      <div><span>Vergiden sonra eline geçen</span><span class="num">${tl(s.net)}</span></div>`
      :`<div><span>Vergi</span><span class="num">Yok</span></div>`}
    </div>
    ${g<0?`<p class="kr-sum">Zararda satış vergi doğurmaz; bu zarar aynı yılki diğer yurt dışı hisse kazançlarından düşülebilir.</p>`:""}
    </details>
    <p class="kr-sum stx-note">Tüm adetleri bugünkü fiyat ve kurla satsaydın. Ödeme ${s.Y+1} Mart'ta yıllık beyannameyle yapılır. Varsayımlar: maaşın tek işverenden ve beyan sınırının altında; komisyon dahil değil; resmi hesapta TCMB döviz alış kuru kullanılır, rakamlar biraz değişebilir.${s.pend?" Bazı alımların kuru henüz alınamadı, bugünkü kur kullanıldı.":""} Kesin tutar için mali müşavirine danış.</p>
  </section>`}
function taxReport(Y,opt){opt=opt||{};
  const pfs=state.portfolios,sel=pfs.find(p=>p.id===view.taxPf)||mainPf();
  if(!sel)return `<section class="card"><div class="empty"><b>Portföy yok</b></div></section>`;
  const hs=sel.holdings.filter(h=>h.cur!=="TRY"&&(h.trades||[]).length);
  const rows=hs.map(h=>({h,...taxCalc(h,Y)})).filter(r=>r.sells.length||r.divs.length);
  const S_=rows.flatMap(r=>r.sells.map(x=>({...x,h:r.h}))).sort((a,b)=>a.date.localeCompare(b.date));
  const D_=rows.flatMap(r=>r.divs.map(x=>({...x,h:r.h}))).sort((a,b)=>a.date.localeCompare(b.date));
  const sum=(a,k)=>a.reduce((s,x)=>s+x[k],0),pend=rows.some(r=>r.pend),tl=v=>fmt(v,"TRY",{dec:0});
  const gain=sum(S_,"gain"),pos=S_.filter(x=>x.gain>0).reduce((s,x)=>s+x.gain,0),neg=S_.filter(x=>x.gain<0).reduce((s,x)=>s+x.gain,0);
  const tile=(l,v,cls,sub)=>`<div><span class="label">${l}</span><b class="num ${cls||""}">${v}</b>${sub?`<small>${sub}</small>`:""}</div>`;
  const divTL=sum(D_,"tl"),base=Math.max(0,gain)+divTL,tax=incomeTax(base,Y),stamp=base>0?taxYear(Y).stamp:0,need=gain>0||D_.length>0;
  return `${pfs.length>1&&!opt.noChips?`<div class="chips noprint" role="group" aria-label="Kimin raporu">${pfs.map(p=>`<button class="chip" data-act="taxpf" data-id="${p.id}" aria-pressed="${p===sel}">${esc(p.name)}</button>`).join("")}</div>`:""}
  <section class="card"><div class="sec" style="margin-bottom:8px"><h2>${opt.noChips?"Beyanname · yurt dışı hisse ve temettü":esc(sel.name)+" · yabancı para cinsinden menkul kıymetler"}</h2></div>
    ${opt.noChips?`<div class="yr-verdict ${need?"warn":"ok"}"><b>${need?"Beyanname gerekebilir":"Beyanname gerekmiyor"}</b><span>${need?`Yurt dışı hisse satış kazancı ya da temettü var. Beyan ${Y+1} Mart ayında yapılır; tahmini vergi ${tl(tax+stamp)} (gelir vergisi ${tl(tax)}${stamp?" + damga "+fmt(stamp,"TRY",{dec:2}):""}). Yurt dışında kesilen stopaj (${tl(sum(D_,"taxTL"))}) bu vergiden düşülebilir.`:`${Y} yılında yurt dışı hisse satışında kazanç ya da yurt dışı temettü yok (zararlı satışlar beyan gerektirmez).`}</span></div>`:""}
    <div class="tiles rp-tiles">${tile("Satış kazancı (net)",tl(gain),gain>=0?"pos-t":"neg-t",S_.length+" satış")}${tile("Kârlı satışlar",tl(pos),"pos-t")}${tile("Zararlı satışlar",tl(neg),neg<0?"neg-t":"")}${tile("Temettü (brüt)",tl(sum(D_,"tl")),"",D_.length?D_.length+" ödeme · yurt dışı stopaj "+tl(sum(D_,"taxTL")):"yok")}</div>
    ${pend?`<div class="note">Bazı işlem günlerinin kuru henüz alınamadı; bu satırlarda bugünkü kur kullanıldı. İnternete bağlıyken rapor kendiliğinden düzelir.</div>`:""}
  </section>
  ${need?bynCard(Y,S_,D_,sel):""}
  ${bynCheck(Y,sel,S_,D_)}
  <section class="card"><h2 style="margin-bottom:8px">Satışlar</h2>
  ${S_.length?`<div class="tx-tbl">${S_.map(x=>`<div class="tx-r">
      <div class="tx-h"><b>${esc(x.h.symbol||x.h.name)}</b><span class="sub">${fmtDate(x.date)} · ${fmtN(x.qty,4)} adet · kur ${fmtN(x.fx,4)}${x.fxOk?"":" (geçici)"}</span><b class="num ${x.gain>=0?"pos-t":"neg-t"}">${tl(x.gain)}</b></div>
      <div class="tx-k"><span>Satış tutarı (komisyon düşülmüş)</span><span class="num">${tl(x.sale)}</span></div>
      <div class="tx-k"><span>Alış maliyeti (alış günü kuruyla)</span><span class="num">${tl(x.cost)}</span></div>
      <div class="tx-k"><span>Endekslenmiş maliyet${x.nIdx?"":" (artış %10'un altında, endekslenmedi)"}${x.prov?" · son yayımlanan endeksle":""}</span><span class="num">${tl(x.idx)}</span></div>
      ${x.parts.length>1||x.parts.some(pt=>pt.k)?`<div class="tx-p">${x.parts.map(pt=>`${fmtDate(pt.date)} alımından ${fmtN(pt.q,4)} adet · maliyet ${tl(pt.cost)} · Yİ-ÜFE ${fmtPct(((pt.k||1)-1)*100)}${pt.k>=1.1?" ✓":""}`).join("<br>")}</div>`:""}
      ${x.unmatched?`<div class="tx-p neg-t">Satılan adet kayıtlı alımlardan fazla; eksik alımları ekleyin.</div>`:""}
    </div>`).join("")}</div>`:`<div class="sub">${Y} yılında yabancı para cinsinden satış yok.</div>`}
  </section>
  <section class="card"><h2 style="margin-bottom:8px">Temettüler</h2>
  ${D_.length?`<div class="tx-tbl">${D_.map(x=>`<div class="tx-r"><div class="tx-h"><b>${esc(x.h.symbol||x.h.name)}</b><span class="sub">${fmtDate(x.date)} · brüt ${fmtN(x.gross,2)} ${esc(x.h.cur)} · stopaj ${fmtN(x.tax,2)} · kur ${fmtN(x.fx,4)}</span><b class="num">${tl(x.tl)}</b></div></div>`).join("")}
    <div class="tx-k tot"><span>Toplam brüt temettü</span><span class="num">${tl(sum(D_,"tl"))}</span></div><div class="tx-k"><span>Yurt dışında kesilen vergi</span><span class="num">${tl(sum(D_,"taxTL"))}</span></div></div>`:`<div class="sub">${Y} yılında temettü kaydı yok. Temettüleri varlığın ayrıntısındaki "Temettü ekle" ile girebilirsiniz.</div>`}
  </section>
  <div class="note">Nasıl hesaplandı: satışlar en eski alımdan düşülür (ilk giren ilk çıkar). Alış maliyeti alış günü kuruyla, satış tutarı satış günü kuruyla TL'ye çevrilir. Alış ayından önceki ay ile satış ayından önceki ay arasındaki Yİ-ÜFE artışı %10'u bulursa maliyet endekslenir. Kurlar Avrupa Merkez Bankası referans kurudur; beyanda TCMB döviz alış kuru kullanıldığı için küçük farklar olabilir. İstisna tutarları, zarar mahsubu ve beyan sınırı her yıl değişir; beyannameden önce mali müşavirinize kontrol ettirin.</div>`;
}
/* ---------- yıl sonu raporu: seçilen portföyün bir yılı ----------
   Alımlar, satışlar ve gerçekleşen kâr/zarar (ortalama maliyet, TL ve enflasyondan arındırılmış), temettüler (net, stopaj),
   ödenen komisyonlar; altta yurt dışı hisse ve temettüler için beyanname bölümü. Tutarlar işlem günü kuruyla TL'ye çevrilir. */
function yearData(p,Y){const y=String(Y),fxOn=(h,t)=>h.cur==="TRY"?1:((t.fx&&+t.fx[h.cur])||(fxhist[t.date]&&+fxhist[t.date][h.cur])||(t.type==="buy"&&h.fxAt&&+h.fxAt[h.cur])||rate(h.cur));
  const o={buy:0,sell:0,fee:0,pl:0,real:0,realOK:true,sales:[],divs:{},divN:0,divNet:0,divTax:0};
  p.holdings.forEach(h=>{(h.trades||[]).forEach(t=>{if(!t.date||t.date.slice(0,4)!==y)return;const f=fxOn(h,t);
      if(t.type==="buy"){o.buy+=((+t.price||0)*(+t.qty||0)+(+t.fee||0))*f;o.fee+=(+t.fee||0)*f}
      else if(t.type==="sell"){o.sell+=((+t.price||0)*(+t.qty||0)-(+t.fee||0)-(+t.tax||0))*f;o.fee+=(+t.fee||0)*f}
      else if(t.type==="div"){const n=(+t.amount||0)*f,tx=(+t.tax||0)*f;const d=o.divs[h.id]||(o.divs[h.id]={h,n:0,tax:0,c:0});d.n+=n;d.tax+=tx;d.c++;o.divN++;o.divNet+=n;o.divTax+=tx}});
    realizedReal(h).forEach(x=>{if(x.date.slice(0,4)!==y)return;o.pl+=x.plTL;if(x.re!=null){const inf=x.proc/(1+x.re/100);o.real+=x.proc-inf}else o.realOK=false;o.sales.push({...x,h})})});
  o.sales.sort((a,b)=>b.date.localeCompare(a.date));return o}
function yearReport(Y){
  const pfs=state.portfolios,sel=pfs.find(p=>p.id===view.taxPf)||mainPf();
  if(!sel)return `<section class="card"><div class="empty"><b>Portföy yok</b></div></section>`;
  const d=yearData(sel,Y),tl=v=>fmt(v,"TRY",{dec:0}),sg=v=>(v>0?"+":v<0?"−":"")+fmt(Math.abs(v),"TRY",{dec:0}),cl=v=>v>=0?"pos-t":"neg-t";
  const tile=(l,v,cls,sub)=>`<div><span class="label">${l}</span><b class="num ${cls||""}">${v}</b>${sub?`<small>${sub}</small>`:""}</div>`;
  const divs=Object.values(d.divs).sort((a,b)=>b.n-a.n),open=sel.holdings.filter(h=>+h.qty>0),tot=pfTotals(sel),cur=Y===+todayISO().slice(0,4);
  return `${pfs.length>1?`<div class="chips noprint" role="group" aria-label="Kimin raporu">${pfs.map(p=>`<button class="chip" data-act="taxpf" data-id="${p.id}" aria-pressed="${p===sel}">${esc(p.name)}</button>`).join("")}</div>`:""}
  <section class="card"><div class="sec" style="margin-bottom:8px"><h2>${esc(sel.name)} · ${Y} özeti</h2></div>
    <div class="tiles rp-tiles">
      ${tile("Gerçekleşen kâr/zarar",sg(d.pl),cl(d.pl),d.sales.length?d.sales.length+" satış":"satış yok")}
      ${tile("Enflasyondan arındırılmış",d.sales.length?(d.realOK?sg(d.real):"—"):"—",d.sales.length&&d.realOK?cl(d.real):"",d.sales.length?"TÜFE'ye göre gerçek sonuç":"")}
      ${tile("Temettü (net)",tl(d.divNet),d.divNet>0?"pos-t":"",d.divN?d.divN+" ödeme"+(d.divTax>0?" · stopaj "+tl(d.divTax):""):"yok")}
      ${tile("Ödenen komisyon",tl(d.fee),d.fee>0?"neg-t":"")}
    </div>
    <div class="kv yr-kv">
      <div><span>Yıl içinde alım</span><span class="num">${tl(d.buy)}</span></div>
      <div><span>Yıl içinde satış (eline geçen)</span><span class="num">${tl(d.sell)}</span></div>
      <div class="tot"><span>Gerçekleşen toplam getiri<br><small class="sub">satışlardaki kâr/zarar + net temettü</small></span><span class="num ${cl(d.pl+d.divNet)}">${sg(d.pl+d.divNet)}</span></div>
      ${cur?`<div><span>Bugün elde tutulanlar<br><small class="sub">${open.length} varlık · henüz satılmadı, kâğıt üzerinde</small></span><span class="num">${tl(tot.v)} <small class="${cl(tot.pl)}">${sg(tot.pl)}</small></span></div>`:""}
    </div>
  </section>
  <section class="card"><h2 style="margin-bottom:8px">Satışlar</h2>
    ${d.sales.length?`<div class="list">${d.sales.map(x=>li({act:"edit-h",id:x.h.id,pf:sel.id,mark:hAv(x.h),title:esc(x.h.symbol||x.h.name),
        sub:[fmtDate(x.date),fmtN(x.q,4)+" adet",x.days?Math.round(x.days)+" gün tutuldu":"",x.re!=null?"reel "+pctS(x.re):""].filter(Boolean).join(" · "),
        amount:sg(x.plTL),cls:cl(x.plTL),trail:`<small class="sub num">${pctS(x.nom)}</small>`})).join("")}</div>
      <p class="kr-sum">Kâr/zarar ortalama maliyetle hesaplanır (uygulamadaki K/Z ile aynı). "Reel", enflasyondan arındırılmış sonuçtur. Beyannamede yurt dışı hisseler için ilk giren ilk çıkar ve Yİ-ÜFE endekslemesi kullanılır; o rakamlar aşağıdaki beyanname bölümündedir.</p>`
      :`<div class="sub">${Y} yılında satış yok.</div>`}
  </section>
  <section class="card"><h2 style="margin-bottom:8px">Temettüler</h2>
    ${divs.length?`<div class="list">${divs.map(x=>li({act:"edit-h",id:x.h.id,pf:sel.id,mark:hAv(x.h),title:esc(x.h.symbol||x.h.name),sub:x.c+" ödeme"+(x.tax>0?" · stopaj "+tl(x.tax):"")+(x.h.cur!=="TRY"?" · "+esc(x.h.cur):""),amount:tl(x.n),cls:"pos-t"})).join("")}</div>
      <div class="kv yr-kv"><div class="tot"><span>Toplam net temettü</span><span class="num pos-t">${tl(d.divNet)}</span></div>${d.divTax>0?`<div><span>Kesilen stopaj</span><span class="num">${tl(d.divTax)}</span></div>`:""}</div>`
      :`<div class="sub">${Y} yılında temettü kaydı yok. Temettüleri varlığın sayfasındaki "Temettü ekle" ile girebilirsin; varlığın toplam kâr/zararına da eklenir.</div>`}
  </section>
  ${taxReport(Y,{noChips:true})}
  <div class="note">Yurt içi hisse (BIST) ve TL fonlarda vergi genellikle kaynağında kesilir; bu kazançlar için ayrıca beyan gerekmez. Yurt içi temettülerde de stopaj kesilir, ancak tutar yüksekse beyan gerekebilir. Bu rapor bir hesap yardımıdır; beyan için mali müşavirine danış.</div>`;
}
function rRapor(){
  const mode=view.rpMode==="ay"||view.rpMode==="vergi"?view.rpMode:"yil",today=todayISO();
  const Y=view.rpYear||+today.slice(0,4);view.rpYear=Y;
  const ym=view.rpMonth||today.slice(0,7);view.rpMonth=ym;
  const tile=(l,v,cls,sub)=>`<div><span class="label">${l}</span><b class="num ${cls||""}">${v}</b>${sub?`<small>${sub}</small>`:""}</div>`;
  const rateTxt=r=>r==null?"—":"%"+fmtN(r,1);
  const head=(title,prev,next)=>`<div class="rp-top noprint"><button class="btn sm" data-tab="akis">${ic(I.left,14)}Bütçe</button><div class="seg" role="group" aria-label="Rapor türü">${[["yil","Yıllık"],["ay","Aylık"],["vergi","Yıl sonu · portföy"]].map(([k,l])=>`<button ${k==="vergi"?'class="adv" ':""}data-act="rpmode" data-k="${k}" aria-pressed="${mode===k}">${l}</button>`).join("")}</div><button class="btn sm primary" data-act="print">Yazdır / PDF</button></div>
    <div class="sec"><div class="month-sw"><button class="icon-btn noprint" data-act="rpnav" data-d="-1" aria-label="${prev}">${I.left}</button><b>${title}</b><button class="icon-btn noprint" data-act="rpnav" data-d="1" aria-label="${next}">${I.right}</button></div><span class="sub printonly">Emanet · ${fmtDate(today)} tarihinde oluşturuldu</span></div>`;
  if(mode==="vergi")return head(Y+" yıl sonu raporu","Önceki yıl","Sonraki yıl")+yearReport(Y);
  if(mode==="ay"){
    const a=monthAgg(ym),[y,mo]=ym.split("-").map(Number),pm=prevMonth(ym+"-15"),b=monthAgg(pm);
    const chg=(x,y0)=>y0?` · geçen aya göre ${fmtPct((x-y0)/y0*100)}`:"";
    const big=monthTx(ym).filter(t=>t.type==="out").sort((p,q)=>toBase(q.amount,q.cur)-toBase(p.amount,p.cur)).slice(0,5);
    const bud=state.budgets||{};
    return head(MONTHS[mo-1]+" "+y,"Önceki ay","Sonraki ay")+`
    <section class="card"><div class="tiles rp-tiles">${tile("Gelir",fmt(a.i,null,{dec:0}),"pos-t",b.i?"geçen ay "+fmt(b.i,null,{dec:0}):"")}${tile("Gider",fmt(a.o,null,{dec:0}),"neg-t",b.o?"geçen ay "+fmt(b.o,null,{dec:0}):"")}${tile("Kalan",fmt(a.net,null,{dec:0}),a.net>=0?"":"neg-t",b.i||b.o?"geçen ay "+fmt(b.net,null,{dec:0}):"")}${tile("Birikim oranı",rateTxt(a.rate),"",b.rate!=null?"geçen ay "+rateTxt(b.rate):"")}${a.s||saveTarget(a)?tile("Tasarrufa ayrılan",fmt(a.s,null,{dec:0}),"",saveTarget(a)?"hedef "+fmt(saveTarget(a),null,{dec:0})+" · %"+fmtN(a.s/saveTarget(a)*100,0):(b.s?"geçen ay "+fmt(b.s,null,{dec:0}):"")):""}</div></section>
    <section class="card"><h2 style="margin-bottom:10px">Harcama kategorileri</h2>${catBars(a.co,a.o,"--accent",(c,v)=>(+bud[c]>0?` · bütçe ${fmt(+bud[c],null,{dec:0})}${v>+bud[c]?" (aşıldı)":""}`:"")+(b.co[c]?` · geçen ay ${fmt(b.co[c],null,{dec:0})}`:""))}</section>
    <section class="card side"><h2 style="margin-bottom:10px">Gelir kaynakları</h2>${catBars(a.ci,a.i,"--pos")}</section>
    <section class="card side"><h2 style="margin-bottom:6px">En büyük 5 harcama</h2>${big.length?`<div class="list">${big.map(t=>li({mark:mkIcon(catIcon(t.cat),catColor(t.cat)),title:esc(t.cat),sub:[fmtDate(t.date),esc(t.note||"")].filter(Boolean).join(" · "),amount:fmt(t.amount,t.cur)})).join("")}</div>`:`<div class="sub">Bu ay gider yok.</div>`}</section>`;
  }
  const months=Array.from({length:12},(_,i)=>monthAgg(Y+"-"+String(i+1).padStart(2,"0"))),act=months.filter(m=>m.i||m.o);
  const I_=months.reduce((a,m)=>a+m.i,0),O_=months.reduce((a,m)=>a+m.o,0),S_=months.reduce((a,m)=>a+m.s,0),co={},ci={};
  months.forEach(m=>{Object.entries(m.co).forEach(([c,v])=>co[c]=(co[c]||0)+v);Object.entries(m.ci).forEach(([c,v])=>ci[c]=(ci[c]||0)+v)});
  const nA=act.length||1,mx=Math.max(1,...months.map(m=>Math.max(m.i,m.o)));
  const best=act.slice().sort((a,b)=>b.net-a.net)[0],worst=act.slice().sort((a,b)=>b.o-a.o)[0];
  // yatırım özeti: yıl içindeki kayıtlardan
  const mp=mainPf(),ids=mp?[mp.id]:[],from=Y+"-01-01",to=Y+"-12-31";
  const hr=histRows(ids,"all").filter(r=>r.d>=from&&r.d<=to),bc=hr.length>=2?benchCalc(ids,{from,to}):null;
  const zk=state.zakatPaid.filter(z=>(z.date||"").slice(0,4)===String(Y)).reduce((a,z)=>a+toBase(z.amount,z.cur||"TRY"),0);
  return head(Y+" yılı","Önceki yıl","Sonraki yıl")+`
  <section class="card"><div class="tiles rp-tiles">${tile("Toplam gelir",fmt(I_,null,{dec:0}),"pos-t","aylık ortalama "+fmt(I_/nA,null,{dec:0}))}${tile("Toplam gider",fmt(O_,null,{dec:0}),"neg-t","aylık ortalama "+fmt(O_/nA,null,{dec:0}))}${tile("Birikim",fmt(I_-O_,null,{dec:0}),I_-O_>=0?"":"neg-t",act.length+" ay kayıt var")}${tile("Birikim oranı",rateTxt(I_?(I_-O_)/I_*100:null),"","gelirin kalan kısmı")}${S_?tile("Tasarrufa ayrılan",fmt(S_,null,{dec:0}),"","gelire oranı "+rateTxt(I_?S_/I_*100:null)+" · aylık ortalama "+fmt(S_/nA,null,{dec:0})):""}</div>
    ${best&&act.length>1?`<p class="bn-v" style="margin-bottom:0">En çok birikim <b>${MONTHS[+best.ym.slice(5)-1]}</b> ayında (${fmt(best.net,null,{dec:0})}); en çok harcama <b>${MONTHS[+worst.ym.slice(5)-1]}</b> ayında (${fmt(worst.o,null,{dec:0})}).</p>`:""}</section>
  <section class="card"><h2 style="margin-bottom:10px">Ay ay</h2>
    <div class="rp-tbl" role="table"><div class="rp-r rp-h" role="row"><span>Ay</span><span>Gelir</span><span>Gider</span><span>Kalan</span><span>Oran</span></div>
    ${months.map((m,i)=>!(m.i||m.o)?"":`<div class="rp-r" role="row"><span><b>${MONTHS[i]}</b><span class="rp-bars" aria-hidden="true"><i style="width:${(m.i/mx*100).toFixed(1)}%;background:var(--pos)"></i><i style="width:${(m.o/mx*100).toFixed(1)}%;background:var(--neg)"></i></span></span><span class="num">${fmt(m.i,null,{dec:0})}</span><span class="num">${fmt(m.o,null,{dec:0})}</span><span class="num ${m.net>=0?"pos-t":"neg-t"}">${fmt(m.net,null,{dec:0})}</span><span class="num">${rateTxt(m.rate)}</span></div>`).join("")||`<div class="sub" style="padding:10px 0">${Y} yılında gelir-gider kaydı yok.</div>`}
    ${act.length?`<div class="rp-r rp-f" role="row"><span><b>Toplam</b></span><span class="num">${fmt(I_,null,{dec:0})}</span><span class="num">${fmt(O_,null,{dec:0})}</span><span class="num ${I_-O_>=0?"pos-t":"neg-t"}">${fmt(I_-O_,null,{dec:0})}</span><span class="num">${rateTxt(I_?(I_-O_)/I_*100:null)}</span></div>`:""}</div></section>
  <section class="card"><h2 style="margin-bottom:10px">En çok harcanan kategoriler</h2>${catBars(co,O_,"--accent",(c,v)=>` · aylık ortalama ${fmt(v/nA,null,{dec:0})}`)}</section>
  <section class="card side"><h2 style="margin-bottom:10px">Gelir kaynakları</h2>${catBars(ci,I_,"--pos")}</section>
  ${mp?`<section class="card side"><h2 style="margin-bottom:10px">Yatırımlar · ${esc(mp.name)}</h2>${hr.length>=2?(()=>{const a=hr[0],z=hr[hr.length-1],pf=bc&&bc.items[0];
    return `<div class="tiles rp-tiles">${tile(fmtDate(a.d)+" değeri",fmt(a.v/rate(S().base),null,{dec:0}))}${tile(fmtDate(z.d)+" değeri",fmt(z.v/rate(S().base),null,{dec:0}))}${tile("Eklenen para (net)",fmt((z.c-a.c)/rate(S().base),null,{dec:0}))}${tile("Getiri",pf?fmtPct(pf.v):"—",pf&&pf.v<0?"neg-t":"pos-t","para girişi hariç")}</div>
      ${bc?`<div class="bn" style="margin-top:4px">${bc.items.slice().sort((x,y)=>y.v-x.v).map(i=>`<div class="bn-row ${i.k==="pf"?"me":""}"><span class="bn-n">${i.n}</span><span class="bn-bar"><i class="${i.v<0?"neg":""}" style="width:${Math.max(2,Math.abs(i.v)/Math.max(...bc.items.map(q=>Math.abs(q.v)),.01)*100).toFixed(1)}%"></i></span><b class="num ${i.v>=0?"pos-t":"neg-t"}">${fmtPct(i.v)}</b></div>`).join("")}</div>`:""}`})()
    :`<div class="sub">${Y} yılı için portföy değeri kaydı yok ya da tek günlük. Kayıtlar, uygulamayı açtığınız günlerde tutulur.</div>`}</section>`:""}
  ${zk?`<section class="card side"><div class="sec"><h2>Ödenen zekât</h2><b class="num">${fmt(zk,null,{dec:0})}</b></div></section>`:""}`;
}

/* Bugün dikkat: yalnızca yapılacak bir şey varken görünür. Sıra: gecikenler, bugünküler, yaklaşanlar. */
function attnItems(){
  const t=todayISO(),m=t.slice(0,7),out=[],dd=d=>daysBetween(t,d);
  const when=n=>n<0?(-n)+" gün gecikti":n===0?"bugün":n===1?"yarın":n+" gün sonra";
  state.recurring.forEach(r=>{if(recPaid(r,m))return;const n=dd(dayIn(m,r.day));if(n>2)return;
    out.push({n,ic:r.type==="in"?I.brief:r.type==="save"?I.target:I.repeat,c:n<0&&r.type!=="in"?"--neg":r.type==="in"?"--pos":r.type==="save"?"--c5":"--accent",t:esc(r.name)+" · "+when(n),s:(r.type==="in"?"Beklenen gelir · ":r.type==="save"?"Düzenli tasarruf · ":"Sabit ödeme · ")+fmt(r.amount,r.cur),act:"goto",id:"akis"})});
  state.cards.forEach(c=>{const b=cardBal(c).bal;if(!(b>0)||!c.dueDay)return;const n=dd(nextDue(c.dueDay));if(n>5)return;
    out.push({n,ic:I.card,c:"--c2",t:esc(c.name)+" son ödeme · "+when(n),s:"Kart borcu · "+fmt(b),act:"goto",id:"akis"})});
  state.debts.forEach(d=>{if(!d.due||!(debtLeft(d)>0))return;const n=dd(d.due);if(n>7)return;
    out.push({n,ic:I.borc,c:n<0?"--neg":"--c2",t:esc(d.name||"")+" · "+when(n),s:(d.dir==="lent"?"Alacağınız · ":"Borcunuz · ")+fmt(debtLeft(d),d.cur),act:"open-debt",id:d.id})});
  const mp=mainPf();
  if(mp){try{const z=zakat(mp.id);if(z.hawl&&z.reached&&z.left>0){const n=dd(z.hawl.next);if(n>=0&&n<=14)out.push({n,ic:I.zekat,c:"--pos",t:"Zekât günü · "+when(n),s:"Hesaplanan · "+fmt(z.left),act:"goto",id:"zekat"})}}catch(e){}}
  const ms=monthSum(m),tg=saveTarget(ms),[y,mo]=m.split("-").map(Number),left=dim(y,mo)-(+t.slice(8));
  if(tg>0&&ms.s<tg&&left<=7)out.push({n:left,ic:I.target,c:"--c5",t:"Tasarruf hedefine "+fmt(tg-ms.s,null,{dec:0})+" kaldı",s:"Ayın bitmesine "+(left===0?"son gün":left+" gün var"),act:"save-add",id:""});
  if(newsStale())setTimeout(loadNews,0);if(!bench)setTimeout(loadBench,0);
  {const sm=sharpMoves();if(sm.length){const dn=sm.filter(x=>x.c<0).length>=sm.length/2,su=news&&news.sum&&news.sum.i&&Date.now()-Date.parse(news.sum.at)<8*36e5?news.sum.i[0]:null;
    out.push({n:-.5,ic:dn?I.trendDn:I.trend,c:dn?"--neg":"--pos",t:sm.map(x=>`<span style="white-space:nowrap">${esc(x.n)} ${(x.c>=0?"+":"−")+"%"+fmtN(Math.abs(x.c),1)}</span>`).join(" · "),s:"Sert hareket · "+(su?esc(su.b):"haberlere bak"),act:"news",id:""})}}
  return out.sort((a,b)=>a.n-b.n);
}
function attnCard(){
  const it=attnItems();if(!it.length)return"";const N=4;
  return `<section class="card attn"><div class="sec" style="margin-bottom:4px"><h2>Bugün dikkat</h2><span class="pill ${it.some(x=>x.n<0)?"neg":"warn"}">${it.length}</span></div>
    <div class="list">${it.slice(0,N).map(x=>li({act:x.act,id:x.id,mark:mkIcon(x.ic,x.c),title:x.t,sub:x.s,trail:`<span class="chev">${ic(I.right,14)}</span>`})).join("")}</div>
    ${it.length>N?`<div class="sub" style="margin-top:6px">ve ${it.length-N} madde daha</div>`:""}</section>`;
}
function flowChart(compact){
  const months=[];const [y,mo]=todayISO().slice(0,7).split("-").map(Number);
  for(let k=5;k>=0;k--){const d=new Date(y,mo-1-k,1);months.push(d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"))}
  const data=months.map(m=>({m,...monthSum(m)}));
  const max=Math.max(1,...data.flatMap(d=>[d.i,d.o]));
  if(data.every(d=>!d.i&&!d.o))return `<div class="sub">Son 6 ayda kayıt yok.</div>`;
  if(compact){
    const W=168,H=78,pb=14,bw=7,gw=W/6;
    const bars=data.map((d,k)=>{const x=k*gw+gw/2,hi=(H-pb-4)*d.i/max,ho=(H-pb-4)*d.o/max,cur=k===5;
      return `<g class="fbar" data-fl="${MONTHS[+d.m.slice(5)-1]}: gelir ${fmt(d.i,null,{dec:0})} · gider ${fmt(d.o,null,{dec:0})}"><rect class="hit" x="${(k*gw).toFixed(1)}" y="0" width="${gw.toFixed(1)}" height="${H}" fill="transparent"/><rect x="${(x-bw-1).toFixed(1)}" y="${(H-pb-hi).toFixed(1)}" width="${bw}" height="${Math.max(hi,0).toFixed(1)}" rx="${Math.min(3.5,hi/2).toFixed(1)}" fill="var(--pos)" opacity="${cur?1:.45}"/><rect x="${(x+1).toFixed(1)}" y="${(H-pb-ho).toFixed(1)}" width="${bw}" height="${Math.max(ho,0).toFixed(1)}" rx="${Math.min(3.5,ho/2).toFixed(1)}" fill="var(--neg)" opacity="${cur?.75:.3}"/><text x="${x.toFixed(1)}" y="${H-2}" text-anchor="middle" font-size="9" font-weight="${cur?700:500}" fill="var(${cur?"--fg":"--muted"})">${MONTHS[+d.m.slice(5)-1].slice(0,3)}</text></g>`}).join("");
    return `<div class="flow-box"><svg class="flow-c" viewBox="0 0 ${W} ${H}" role="img" aria-label="Son altı ay gelir ve gider; bu ay vurgulu. Bir aya dokununca tutarlar görünür">${bars}</svg><div class="flow-tip" aria-live="polite"></div></div>`;
  }
  const W=320,H=130,pb=20,bw=9,gw=W/6;
  const bars=data.map((d,k)=>{const x=k*gw+gw/2;const hi=(H-pb-8)*d.i/max,ho=(H-pb-8)*d.o/max;
    return `<g class="fbar" data-fl="${MONTHS[+d.m.slice(5)-1]}: gelir ${fmt(d.i,null,{dec:0})} · gider ${fmt(d.o,null,{dec:0})}"><rect class="hit" x="${k*gw}" y="0" width="${gw}" height="${H}" fill="transparent"/><rect x="${x-bw-1.5}" y="${H-pb-hi}" width="${bw}" height="${Math.max(hi,0)}" rx="${Math.min(4.5,hi/2)}" fill="var(--pos)"/><rect x="${x+1.5}" y="${H-pb-ho}" width="${bw}" height="${Math.max(ho,0)}" rx="${Math.min(4.5,ho/2)}" fill="var(--neg)" opacity=".6"/><text x="${x}" y="${H-5}" text-anchor="middle" font-size="10" fill="var(--muted)">${MONTHS[+d.m.slice(5)-1].slice(0,3)}</text></g>`}).join("");
  return `<div class="chart-wrap flow-box"><svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:520px;display:block" role="img" aria-label="Son altı ay gelir ve gider">${[.33,.66].map(f=>`<line x1="0" x2="${W}" y1="${(8+(H-pb-8)*f).toFixed(1)}" y2="${(8+(H-pb-8)*f).toFixed(1)}" stroke="var(--line)" stroke-dasharray="2 4"/>`).join("")}<line x1="0" x2="${W}" y1="${H-pb}" y2="${H-pb}" stroke="var(--line)"/>${bars}</svg><div class="flow-tip" aria-live="polite"></div></div><div class="sub" style="display:flex;gap:14px"><span><span class="dot" style="display:inline-block;background:var(--pos)"></span> Gelir</span><span><span class="dot" style="display:inline-block;background:var(--neg)"></span> Gider</span></div>`;
}

/* Varlık bazında dağılım: aynı kod farklı portföylerde birleştirilir; ilk 9'dan sonrası "Diğer" */
/* aracı kuruma göre dağılım; aynı ad farklı portföylerde birleşir */
function brokerParts(hs){const by={};hs.forEach(h=>{const k=(h.broker||"").trim()||"Belirtilmemiş";by[k]=(by[k]||0)+hVal(h)});
  const C=["--c2","--c4","--c3","--c9","--c5","--c8","--c6","--c1","--c10"];let i=0;
  return Object.entries(by).filter(e=>e[1]>0).sort((a,b)=>(a[0]==="Belirtilmemiş")-(b[0]==="Belirtilmemiş")||b[1]-a[1]).map(([n,v])=>({n,v,c:n==="Belirtilmemiş"?"--c7":C[i++%C.length]}))}
function itemParts(hs){
  const pal=["--c2","--c4","--c3","--c9","--c5","--c8","--c1","--c10","--c6"],by=new Map();
  hs.forEach(h=>{const k=(h.symbol||h.name||"?").toUpperCase(),v=hVal(h);if(!(v>0))return;const o=by.get(k)||{n:h.symbol?h.symbol.toUpperCase():h.name,v:0};o.v+=v;by.set(k,o)});
  const L=[...by.values()].sort((a,b)=>b.v-a.v),top=L.slice(0,9).map((o,i)=>({...o,c:pal[i]})),rest=L.slice(9).reduce((a,o)=>a+o.v,0);
  return rest>0?top.concat([{n:"Diğer ("+(L.length-9)+")",v:rest,c:"--c7"}]):top;
}
/* küçük halka: dilimler + ortada en büyük payın yüzdesi. Özet'teki Varlıklar kartının başında durur */
function ringSvg(parts,o={}){
  const total=parts.reduce((a,p)=>a+p.v,0);if(!total)return"";
  const S0=o.size||88,R=S0/2-7,W=o.w||10,C=2*Math.PI*R,cx=S0/2,gap=parts.length>1?2:0;let off=0;
  const segs=parts.map(p=>{const len=p.v/total*C,vis=Math.max(.6,len-gap);const r=`<circle r="${R}" cx="${cx}" cy="${cx}" fill="none" stroke="var(${p.c})" stroke-width="${W}" stroke-dasharray="${vis.toFixed(2)} ${(C-vis).toFixed(2)}" stroke-dashoffset="${(-off-gap/2).toFixed(2)}" transform="rotate(-90 ${cx} ${cx})"${o.round?' stroke-linecap="round"':""}/>`;off+=len;return r}).join("");
  return `<svg class="ring" viewBox="0 0 ${S0} ${S0}" width="${S0}" height="${S0}" role="img" aria-label="${esc(o.label||parts.map(p=>p.n+" %"+fmtN(p.v/total*100,0)).join(", "))}"><circle r="${R}" cx="${cx}" cy="${cx}" fill="none" stroke="var(--surface-2)" stroke-width="${W}"/>${segs}
    ${o.c1?`<text x="${cx}" y="${cx+(o.c2?1:5)}" text-anchor="middle" class="ring-v">${esc(o.c1)}</text>`:""}${o.c2?`<text x="${cx}" y="${cx+15}" text-anchor="middle" class="ring-l">${esc(o.c2)}</text>`:""}</svg>`;
}
function ringSum(hs,total){
  const by={};hs.forEach(h=>{const v=hVal(h);if(v>0)by[h.kind]=(by[h.kind]||0)+v});
  let parts=Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({k,n:(KINDS[k]||k).replace(/\s*\(.*\)/,""),v,c:KIND_COLOR[k]||"--c7"}));
  if(parts.length<2)return"";const T=parts.reduce((a,p)=>a+p.v,0);
  if(parts.length>5){const rest=parts.slice(4);parts=parts.slice(0,4).concat([{k:"_",n:"Diğer",v:rest.reduce((a,p)=>a+p.v,0),c:"--faint"}])}
  return `<div class="rsum">${ringSvg(parts,{c1:"%"+fmtN(parts[0].v/T*100,0),c2:parts[0].n.length>9?parts[0].n.slice(0,8)+"…":parts[0].n})}
    <div class="rleg">${parts.map(p=>`<span><i style="background:var(${p.c})"></i><b>${esc(p.n)}</b><em class="num">%${fmtN(p.v/T*100,p.v/T<.1?1:0)}</em></span>`).join("")}</div></div>`;
}
function donut(parts){
  const total=parts.reduce((s,p)=>s+p.v,0);if(!total)return"";
  const R=56,W=16,C=2*Math.PI*R,gap=parts.length>1?2.2:0;let off=0;
  const segs=parts.map(p=>{const len=p.v/total*C;const vis=Math.max(.8,len-gap);
    const s=`<circle class="dseg" data-dn="${parts.indexOf(p)}" r="${R}" cx="80" cy="80" fill="none" stroke="var(${p.c})" stroke-width="${W}" stroke-dasharray="${vis} ${C-vis}" stroke-dashoffset="${-off-gap/2}" transform="rotate(-90 80 80)"><title>${esc(p.n)} %${fmtN(p.v/total*100,1)}</title></circle>`;off+=len;return s}).join("");
  const tv=S().hide?"••••":fmt(total,null,{dec:0});
  const info=JSON.stringify(parts.map(p=>[p.n,"%"+fmtN(p.v/total*100,1),S().hide?"••••":fmt(p.v,null,{dec:0})]).concat([["Toplam","",tv]])).replace(/'/g,"&#39;");
  return `<div class="donut-row" data-dinfo='${info}'><svg viewBox="0 0 160 160" role="img" aria-label="Varlık dağılımı"><circle r="${R}" cx="80" cy="80" fill="none" stroke="var(--surface-2)" stroke-width="${W}"/>${segs}
    <text x="80" y="74" text-anchor="middle" class="ctr-l">Toplam</text><text x="80" y="94" text-anchor="middle" class="ctr-v" ${tv.length>11?'textLength="100" lengthAdjust="spacingAndGlyphs"':""}>${esc(tv)}</text></svg>
    <div class="legend">${parts.map((p,i)=>`<div class="li" role="button" tabindex="0" data-dn="${i}"><span class="sw2" style="background:var(${p.c})"></span><span class="n">${esc(p.n)}</span><span class="p">%${fmtN(p.v/total*100,1)}</span><span class="a">${fmt(p.v)}</span></div>`).join("")}</div></div>`;
}

/* ---------- takip listesi: yalnızca fiyat ve değişim (portföye girmez) ----------
   Piyasa satırları bench.json'daki günlük serilerden (10 dakikada bir yenilenir), eklenen kodlar market.json'dan gelir. */
const MKT=[{id:"xu100",n:"BIST 100",u:"endeks"},{id:"xu030",n:"BIST 30",u:"endeks"},{id:"usd",n:"Dolar",u:"USD/TL",d:4},{id:"eur",n:"Euro",u:"EUR/TL",d:4},
  {id:"gram",n:"Gram altın",u:"TL"},{id:"xau",n:"Ons altın",u:"USD"},{id:"xag",n:"Ons gümüş",u:"USD",d:3},{id:"spx",n:"S&P 500",u:"ABD"},
  {id:"ndx",n:"Nasdaq",u:"ABD"},{id:"dji",n:"Dow Jones",u:"ABD"},{id:"brent",n:"Brent petrol",u:"USD/varil"},{id:"btc",n:"Bitcoin",u:"USD"}];
const MKT_DEF=["xu100","usd","eur","gram","xau","spx","ndx"];
const MKT_Y={xu100:"XU100.IS",xu030:"XU030.IS",usd:"USDTRY=X",eur:"EURTRY=X",xau:"GC=F",xag:"SI=F",spx:"^GSPC",ndx:"^IXIC",dji:"^DJI",brent:"BZ=F",btc:"BTC-USD"};
/* canlı akıştan gelen piyasa değeri (uygulama açıkken 30 sn'de bir); yoksa null */
function mktLive(id){const q=live&&live.quotes&&live.quotes["y:"+MKT_Y[id]];return q&&+q.p>0?{p:+q.p,pc:+q.pc||0}:null}
function mktChg(id,P){const ch=serChg(mktSeries(id),P);if(!ch)return null;
  if(id==="gram"){if(market&&market.gold&&+market.gold.gram>0)ch.v=+market.gold.gram;if(ch.v0)ch.c=(ch.v/ch.v0-1)*100;return ch}
  const L=mktLive(id);if(L){ch.v=L.p;if(P==="1g"&&L.pc)ch.c=(L.p/L.pc-1)*100;else if(ch.v0)ch.c=(L.p/ch.v0-1)*100}return ch}
const TK_P=[["1g","Gün"],["1h","Hafta"],["1a","Ay"],["1y","Yıl"]],TK_DAYS={"1g":1,"1h":7,"1a":30,"1y":365};
function mktSeries(id){if(!bench)return null;if(id!=="gram")return bench[id]||null;
  const a=bench.xau,b=bench.usd;if(!a||!b)return null;const o={};Object.keys(a).forEach(d=>{const u=b[d]||b[Object.keys(b).filter(x=>x<=d).pop()];if(u)o[d]=a[d]*u/31.1035});return o}
function serChg(o,P){const ks=Object.keys(o||{}).sort();if(ks.length<2)return null;const last=ks[ks.length-1],v=o[last];
  // piyasa henüz açılmadıysa bugünün satırı dünkü kapanışın aynısıdır: günlük değişim bir önceki günle
  let v0;if(P==="1g"){v0=o[ks[ks.length-2]];if(ks.length>2&&Math.abs(v/v0-1)<1e-5)v0=o[ks[ks.length-3]]}else{const lim=addDays(last,-TK_DAYS[P]);const k0=ks.filter(k=>k<=lim).pop();v0=k0?o[k0]:null}
  const sp=ks.filter(k=>k>=addDays(last,P==="1y"?-365:-30)).map(k=>o[k]);return{v,v0,c:v0?(v/v0-1)*100:null,d:last,sp}}
function sparkSvg(arr,up){if(!arr||arr.length<2)return`<span class="tk-sp" aria-hidden="true"></span>`; // grafik yoksa da yer tutar, fiyat sütunu kaymaz
const mn=Math.min(...arr),mx=Math.max(...arr),W=64,H=24,r=mx-mn||1;
  const pts=arr.map((v,i)=>(i/(arr.length-1)*W).toFixed(1)+","+(H-2-(v-mn)/r*(H-4)).toFixed(1)).join(" ");
  return `<svg class="tk-sp" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(${up==null?"--muted":up?"--pos":"--neg"})" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
function folChg(f,P){const q=market&&market.quotes&&market.quotes[f.k+":"+f.s],lq=live&&live.quotes&&live.quotes[f.k+":"+f.s],T=tech&&tech.s&&tech.s[f.k+":"+f.s];
  const v=(lq&&+lq.p)||(q&&+q.p)||(T&&+T.last)||null,pc=(lq&&+lq.pc)||(q&&+q.pc);
  let c=null;if(P==="1g")c=v&&pc?(v/pc-1)*100:null;else if(T&&T.sp&&T.sp.length>1){const lim=addDays(todayISO(),-TK_DAYS[P]),r=T.sp.filter(x=>x[0]<=lim).pop();c=r&&v?(v/r[1]-1)*100:P==="1a"?T.r1m:P==="1y"?T.r1y:null}
  const sp=T&&T.sp?T.sp.slice(P==="1y"?0:-7).map(x=>x[1]).concat(v?[v]:[]):null;return{v,c,sp,cur:(q&&q.cur)||f.c}}
function rTakip(){if(!bench||Date.now()-(bench._at||0)>5*6e4)setTimeout(loadBench,0);const P=view.tkP||"1g",ids=S().mkt||MKT_DEF,fol=state.follow||[],dn=S().tkView!=="rahat",lc="tk-list"+(dn?" dense":"");
  const row=(n,u,ch,dec,cur,pk)=>{const up=ch.c==null?null:ch.c>=0;
    return `<div class="tk-row"><div class="tk-n"><b>${esc(n)}</b><small>${esc(u)}</small></div>${sparkSvg(ch.sp,up)}
      <div class="tk-v"><b class="num" data-pk="tk:${esc(pk)}" data-pv="${ch.v!=null?+ch.v:""}">${ch.v!=null?(cur==="TRY"?"₺":cur==="USD"?"$":"")+fmtN(ch.v,ch.v>=1000?(dec==null?2:Math.min(dec,2)):dec==null?2:dec):"—"}</b><span class="tk-c ${up==null?"":up?"pos":"neg"}">${ch.c==null?"—":(ch.c>=0?"+":"−")+"%"+fmtN(Math.abs(ch.c),2)}</span></div></div>`};
  const mk=ids.map(id=>MKT.find(m=>m.id===id)).filter(Boolean).map(m=>{const ch=mktChg(m.id,P);if(!ch)return `<div class="tk-row wait"><div class="tk-n"><b>${esc(m.n)}</b><small>veri birkaç dakika içinde gelir</small></div></div>`;
    return row(m.n,m.u,ch,m.d,m.id==="gram"||m.id==="usd"||m.id==="eur"?"TRY":/^(xau|xag|brent|btc)$/.test(m.id)?"USD":"",m.id)}).join("");
  const fl=fol.map(f=>{const ch=folChg(f,P);return row(f.s,f.n||KINDS[f.k]||f.k,ch,null,ch.cur,f.k+":"+f.s)}).join("");
  const upd=live&&live.t&&Object.keys(live.quotes||{}).some(k=>k.startsWith("y:"))?new Date(live.t):bench&&bench.updatedAt?new Date(bench.updatedAt):null,isLive=upd&&live&&live.t&&+upd===+new Date(live.t);
  return `<section class="card"><div class="sec" style="margin-bottom:10px;flex-wrap:wrap"><h2>Piyasa</h2><div class="seg" role="group" aria-label="Değişim dönemi">${TK_P.map(([k,l])=>`<button data-act="tkp" data-k="${k}" aria-pressed="${P===k}">${l}</button>`).join("")}</div></div>
    <div class="${lc}">${mk||`<div class="empty">Piyasa satırı seçilmedi.</div>`}</div>
    <div class="card-foot"><span class="sub">${isLive?"Canlı · ":""}${upd?String(upd.getHours()).padStart(2,"0")+":"+String(upd.getMinutes()).padStart(2,"0")+(isLive?":"+String(upd.getSeconds()).padStart(2,"0"):"")+" · BIST 15 dk gecikmeli":"Yükleniyor…"}</span><span class="tk-tools"><button class="btn ghost sm" data-act="tkview" aria-label="Görünümü değiştir">${dn?"Rahat görünüm":"Sıkı görünüm"}</button><button class="btn ghost sm" data-act="tkedit">Satırları seç</button></span></div></section>
  ${newsCard()}
  <section class="card"><div class="sec" style="margin-bottom:6px"><h2>Takip ettiklerim</h2><button class="btn ghost sm" data-act="tkadd">${ic(I.plus,14)}Ekle</button></div>
    ${fol.length?`<div class="${lc}">${fl}</div><div class="card-foot"><span class="sub">Portföye girmez, yalnızca fiyatı izlenir.</span><span class="tk-tools"><button class="btn ghost sm" data-act="tkview">${dn?"Rahat görünüm":"Sıkı görünüm"}</button><button class="btn ghost sm" data-act="tkedit">Düzenle</button></span></div>`
      :`<div class="empty">${emptyIc(I.eye||I.trend)}<b>Henüz kod eklemedin</b>Almayı düşündüğün hisse, fon ya da kriptoyu ekle; fiyatını ve değişimini burada izle.</div>`}</section>`}
/* kod rehberi (data/symbols.json, günde bir yenilenir): {hisse:[[kod,ad]],abd:[...],fon:[...],kripto:[...]} */
let syms=null,symsBusy=null;
function loadSyms(){if(syms)return Promise.resolve(syms);if(symsBusy)return symsBusy;
  symsBusy=(async()=>{for(const u of marketUrls().map(x=>x.replace("market.json","symbols.json"))){try{const d=await getJSON(u);if(d&&(d.hisse||d.kripto)){syms=d;return d}}catch(e){}}return null})().finally(()=>{symsBusy=null});return symsBusy}
const SYM_K=[["","Tümü"],["hisse","BIST"],["abd","ABD"],["kripto","Kripto"],["fon","Fon"]];
const ppfName=n=>/para piyasas/i.test(trLow(n));
// Türkçe harfler sadeleştirilir: kaynaklar "Turk Hava Yollari" yazabiliyor, kullanıcı "türk hava" yazıyor
const fold=x=>trLow(x).replace(/[şŞ]/g,"s").replace(/[ıİ]/g,"i").replace(/[ğĞ]/g,"g").replace(/[üÜ]/g,"u").replace(/[öÖ]/g,"o").replace(/[çÇ]/g,"c").replace(/[âÂ]/g,"a");
function symSearch(q,kf){q=fold(q.trim());if(!q||!syms)return[];const res=[];
  for(const k of ["hisse","abd","fon","kripto"]){if(kf&&kf!==k)continue;for(const[c,n]of syms[k]||[]){const lc=fold(c),ln=fold(n);let sc=-1;
    if(lc===q)sc=0;else if(lc.startsWith(q))sc=1+lc.length/100;else if(ln.startsWith(q))sc=2;else if((" "+ln).includes(" "+q))sc=3;else if(q.length>=4&&ln.includes(q))sc=4;
    // eşit puanda sıra: BIST, kripto, ABD, fon (ETH yazınca önce Ethereum gelsin, ABD'deki ETH fonu sonra)
    if(sc>=0)res.push({sc:sc+{hisse:0,kripto:.01,abd:.02,fon:.03}[k],k:k==="fon"&&ppfName(n)?"ppf":k,c,n})}}
  return res.sort((a,b)=>a.sc-b.sc).slice(0,12)}
function tkAdd(){let kf="";
  openSheet(`<h3>Takibe ekle</h3>
    <input id="tkQ" class="tk-q" placeholder="Kod ya da ad: ETH, Ethereum, THYAO, Apple" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="search">
    <div class="chips tk-kf" role="group" aria-label="Tür">${SYM_K.map(([k,l])=>`<button class="chip" data-kf="${k}" aria-pressed="${!k}">${l}</button>`).join("")}</div>
    <div id="tkRes" class="tk-res" aria-live="polite"></div>`,sh=>{
    const qi=sh.querySelector("#tkQ"),box=sh.querySelector("#tkRes");
    const add=(k,c,n)=>{state.follow=state.follow||[];if(state.follow.some(f=>f.k===k&&f.s===c)){toast(c+" zaten listede");return}
      state.follow.push({k,s:c,n:n||undefined,c:k==="abd"||k==="kripto"?"USD":"TRY"});closeSheet();view.tab="takip";commit(c+" takibe eklendi"+(market&&market.quotes&&market.quotes[k+":"+c]?"":" · fiyatı birkaç dakika içinde gelir"))};
    const draw=()=>{const q=qi.value.trim(),r=symSearch(q,kf),code=q.toUpperCase().replace(/\.IS$/,"");
      if(!q){box.innerHTML=`<div class="sub tk-hint">${!syms?"Kod rehberi yükleniyor…":kf==="fon"?"Fon listesi yok: TEFAS fon kodunu (örn. TTE, AFT) yazıp “Fon” ile ekle.":"Yazdıkça eşleşen BIST ve ABD hisseleri ile kriptolar listelenir. Fonlar için kodu yazman yeterli."}</div>`;return}
      box.innerHTML=r.map(x=>`<button class="tk-hit" data-k="${x.k}" data-c="${esc(x.c)}" data-n="${esc(x.n)}"><b>${esc(x.c)}</b><span>${esc(x.n)}</span><em>${esc({hisse:"BIST",abd:"ABD",fon:"Fon",ppf:"PPF",kripto:"Kripto"}[x.k])}</em></button>`).join("")
        +(/^[A-Z0-9.\-]{1,12}$/.test(code)&&!r.some(x=>x.c===code)?`<div class="tk-man"><span class="sub">Listede yoksa “${esc(code)}” kodunu yine de ekle:</span><div class="chips">${[["hisse","BIST"],["abd","ABD"],["fon","Fon"],["kripto","Kripto"]].map(([k,l])=>`<button class="chip" data-mk="${k}">${l}</button>`).join("")}</div></div>`:"");
      box.querySelectorAll(".tk-hit").forEach(b=>b.onclick=()=>add(b.dataset.k,b.dataset.c,b.dataset.n));
      box.querySelectorAll("[data-mk]").forEach(b=>b.onclick=()=>add(b.dataset.mk,code,""))};
    qi.addEventListener("input",draw);
    sh.querySelectorAll("[data-kf]").forEach(b=>b.onclick=()=>{kf=b.dataset.kf;sh.querySelectorAll("[data-kf]").forEach(x=>x.setAttribute("aria-pressed",x===b));draw()});
    draw();setTimeout(()=>qi.focus(),80);loadSyms().then(draw)})}
function tkEdit(){const ids=S().mkt||MKT_DEF,fol=state.follow||[];
  openSheet(`<h3>Takip listesini düzenle</h3><div class="label" style="margin-top:4px">Piyasa satırları</div>
    <div class="tk-pick">${MKT.map(m=>`<label class="chk-row"><input type="checkbox" value="${m.id}" ${ids.includes(m.id)?"checked":""}><span>${esc(m.n)} <small class="sub">${esc(m.u)}</small></span></label>`).join("")}</div>
    ${fol.length?`<div class="label" style="margin-top:14px">Takip ettiklerim</div><div class="list">${fol.map((f,i)=>`<div class="tk-del"><span><b>${esc(f.s)}</b> <small class="sub">${esc(KINDS[f.k]||f.k)}</small></span><button class="icon-btn sm" data-i="${i}" aria-label="${esc(f.s)} kaldır">${ic(I.trash,16)}</button></div>`).join("")}</div>`:""}
    <div class="actions eq"><button class="btn primary" id="tkSave">Kaydet</button></div>`,sh=>{
      const rm=new Set();sh.querySelectorAll(".tk-del button").forEach(b=>b.onclick=()=>{rm.add(+b.dataset.i);b.closest(".tk-del").remove()});
      sh.querySelector("#tkSave").onclick=()=>{S().mkt=MKT.map(m=>m.id).filter(id=>sh.querySelector(`.tk-pick input[value="${id}"]`).checked);state.follow=fol.filter((_,i)=>!rm.has(i));closeSheet();commit("Takip listesi güncellendi")}})}
function rPortfoy(){
  const ows=owners();if(view.owner!=="all"&&!ows.includes(view.owner))view.owner="all";
  if(view.pf==null)view.pf=(ozPf()||{}).id||"all";
  const vis=state.portfolios.filter(p=>view.owner==="all"||ownerOf(p)===view.owner);
  if(view.pf!=="all"&&!vis.find(p=>p.id===view.pf))view.pf="all";
  const hsAll=allHoldings(view.pf,view.owner);
  const realized=hsAll.reduce((s,h)=>s+toBase(+h.realized||0,h.cur),0);
  const closed=hsAll.filter(h=>!(+h.qty>0));
  const hs=hsAll.filter(h=>+h.qty>0);
  const mpv=mainPf(),cashIn=false,cb=0;
  let v=cb,c=cb;hs.forEach(h=>{v+=hVal(h);c+=hCost(h)});const pl=v-c,plp=c?pl/c*100:0;
  const byK={};hs.forEach(h=>byK[h.kind]=(byK[h.kind]||0)+hVal(h));if(cb>0)byK.__cash=cb;
  const parts=Object.entries(byK).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]).map(([k,val])=>({n:k==="__cash"?CASH_LBL:(KINDS[k]||k),v:val,c:k==="__cash"?"--c3":(KIND_COLOR[k]||"--c7")}));
  const cur=state.portfolios.find(p=>p.id===view.pf);
  const multi=!cur&&vis.length>1;
  return `
  ${ows.length>1?`<div class="seg" role="group" aria-label="Kişi seçimi" style="align-self:flex-start">${[["all","Herkes"],...ows.map(o=>[o,o])].map(([k,l])=>`<button data-act="owner" data-k="${esc(k)}" aria-pressed="${view.owner===k}">${esc(l)}</button>`).join("")}</div>`:""}
  <div class="chips" role="group" aria-label="Portföy seçimi">
    <button class="chip" data-act="pf" data-id="all" aria-pressed="${view.pf==="all"}">Tümü</button>
    ${vis.map(p=>`<button class="chip" data-act="pf" data-id="${p.id}" aria-pressed="${view.pf===p.id}">${esc(p.name)}</button>`).join("")}
    ${cur?`<button class="chip add" data-act="edit-pf" data-id="${cur.id}" aria-label="${esc(cur.name)} portföyünü düzenle">${ic(I.edit,14)} Düzenle</button>`:""}
    <button class="chip add" data-act="new-pf">+ Yeni portföy</button>
  </div>
  <section class="hero net${view.swipe?" sw-"+view.swipe:""}" data-swipe="portfoy" data-pfid="${cur?cur.id:"all"}"${heroTint(cur)}>
    <div class="hero-top"><div style="min-width:0"><span class="label">${cur?esc(cur.name)+(cur._shared?" · "+esc(cur._shared.from)+" paylaştı"+(canEdit(cur)?" · düzenleyebilirsin":""):state.portfolios.length>1&&isMainPf(cur)?" · ana portföy":""):(view.owner==="all"?"Tüm portföyler":esc(view.owner)+" · tüm portföyler")}</span></div><div class="hero-acts">${hs.length?curSeg():""}${eyeBtn()}</div></div>
    <div class="bigrow"><div class="big amt" data-cnt="p:${view.pf}" data-v="${v}">${money(v)}</div></div>
    ${plChips(hs,v,c)}${heroStats(hs,v,c)}
    <div class="subrow">${eqvChips(v)}${pfDots(cur?cur.id:"all",state.portfolios.length>1)}</div>
  </section>
  ${(()=>{const u=ufeSum(hs);
    const parts=[u.c?`<div class="ufe-line"><div><span class="label">Yİ-ÜFE maliyeti</span><div class="v num">${fmt(u.c)}</div></div><div><span class="label">Reel kâr / zarar</span><div class="v num ${u.pl>=0?"pos-t":"neg-t"}">${fmt(u.pl)} <small>${fmtPct(u.plp)}</small></div></div></div><div class="sub">TL maliyet, alış ayından önceki aydan ${fmtYM(ufeEnd().ym)}'a kadar Yİ-ÜFE artışıyla güncellendi${u.n?`; alış tarihi olmayan ${u.n} varlık hariç`:""}.</div>`:"",
      cashIn?`<div class="sub">${esc(mpv.name)} içinde bütçe bakiyesi: <b class="num">${fmt(cb)}</b></div>`:"",
      realized?`<div class="sub">Gerçekleşen kâr/zarar (satışlar, komisyon düşülmüş): <b class="num ${realized>=0?"pos-t":"neg-t"}">${fmt(realized)}</b></div>`:""].filter(Boolean);
    if(!parts.length)return"";
    return `<section class="card pf-extra adv">${parts.join("")}</section>`})()}
  ${multi?pfListCard(vis,v):""}
  ${multi?vis.map(p=>{const ph=p.holdings.filter(h=>+h.qty>0).map(h=>({...h,_pf:p})).sort((a,b)=>hVal(b)-hVal(a)),pc=p.holdings.filter(h=>!(+h.qty>0)).map(h=>({...h,_pf:p})),pt=pfTotals(p);
    return `<section class="card pf-group"><div class="sec"><button class="btn ghost" data-act="pf" data-id="${p.id}" style="padding:0;color:var(--fg);display:flex;align-items:center;gap:8px;min-width:0"><span class="dot" style="background:var(${pfColor(p)})"></span><h2 style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</h2>${mainPf()===p?`<span class="pill">Ana</span>`:""}</button><div class="end" style="text-align:right"><div class="num">${fmt(pt.v)}</div><span class="pill ${pt.pl>=0?"pos":"neg"}">${fmtPct(pt.plp)}</span></div></div>
      ${ph.length||pc.length?assetTable(ph,pt.v,{group:false,closed:[]}):`<div class="sub" style="padding:8px 0">Bu portföyde varlık yok.</div>`}</section>`}).join("")
  :hs.length||closed.length?"":`<section class="card">
    ${`<div class="empty">${emptyIc(I.portfoy)}<b>${state.portfolios.length?"Bu portföyde varlık yok":"Önce bir portföy oluşturun"}</b>${state.portfolios.length?"Hisse, fon, altın, döviz veya nakit ekleyebilirsiniz.":""}</div><div style="text-align:center">${state.portfolios.length?`<button class="btn primary" data-act="add-h">Varlık ekle</button>`:`<button class="btn primary" data-act="new-pf">Portföy oluştur</button>`}</div>`}
  </section>`}
  ${cur&&hs.length?foldCard("hedef",targetCard(cur,hs),cur.target&&Object.keys(cur.target).length?(x=>`<span class="sub">sapma ${fmtN(x,1)} puan</span>`)(targetPlan(cur,hs,0).rows.reduce((a,r)=>a+Math.abs(r.cp-r.t),0)/2):""):""}
  ${parts.length?foldCard("dagilim",`<section class="card"><div class="sec" style="margin-bottom:12px"><h2>Dağılım</h2><div class="seg" role="group" aria-label="Dağılım türü">${[["kind","Kategori"],["item","Varlık"],...(hs.some(h=>h.broker)?[["broker","Kurum"]]:[])].map(([k,l])=>`<button data-act="dgmode" data-k="${k}" aria-pressed="${(view.dgMode||"kind")===k}">${l}</button>`).join("")}</div></div>${donut(view.dgMode==="item"?itemParts(hs):view.dgMode==="broker"&&hs.some(h=>h.broker)?brokerParts(hs):parts)}</section>`,`<span class="sub">${esc(parts[0].n.replace(/\s*\(.*\)/,""))} %${fmtN(parts[0].v/parts.reduce((a,q)=>a+q.v,0)*100,0)}</span>`):""}
  ${hs.length?histCard((cur?[cur]:vis).map(p=>p.id),"Değer geçmişi"):""}
  ${hs.length?(()=>{const R=realData((cur?[cur]:vis).map(p=>p.id));return R?foldCard("real",realCard((cur?[cur]:vis).map(p=>p.id)),`<span class="num ${R.real>=0?"pos-t":"neg-t"}">${fmtPct(R.real)} gerçek</span>`):""})():""}
  ${hs.length?foldCard("kzt",plCal((cur?[cur]:vis).map(p=>p.id)),(()=>{const D=plDays((cur?[cur]:vis).map(p=>p.id)),m=todayISO().slice(0,7),t=Object.keys(D).filter(k=>k.startsWith(m)).reduce((a,k)=>a+D[k].pl,0);return Object.keys(D).length?`<span class="num ${t>=0?"pos-t":"neg-t"}">${S().hide?"••":"bu ay "+(t>=0?"+":"−")+fmt(Math.abs(t),null,{dec:0})}</span>`:""})()):""}
  ${hs.length>1?foldCard("tmap",tmapCard(hs,v),`<span class="sub">${hs.length} varlık</span>`):""}
  ${hs.length?(()=>{const W=weekData(hs);return W?foldCard("hafta",weekCard(hs),`<span class="num ${W.pct>=0?"pos-t":"neg-t"}">${fmtPct(W.pct)}</span>`):""})():""}
  ${closed.length?foldCard("kapanan",closedCard(closed,multi),`<span class="sub">${closed.length} varlık</span>`):""}
  ${hs.length?foldCard("bench",benchCard((cur?[cur]:vis).map(p=>p.id)),(b=>b?`<span class="num ${b.items[0].v>=0?"pos-t":"neg-t"}">${fmtPct(b.items[0].v)}</span>`:"")(benchCalc((cur?[cur]:vis).map(p=>p.id),view.hRange||90))):""}
  ${(()=>{const all=[];(cur?[cur]:vis).forEach(p=>p.holdings.forEach(ph=>(ph.trades||[]).forEach(t=>all.push({h:ph,t,pf:p.id,pn:p.name}))));
    if(!all.length)return"";all.sort((a,b)=>(b.t.date||"").localeCompare(a.t.date||""));
    return foldCard("islemler",trCard(all,multi&&!cur),`<span class="sub">${all.length} kayıt</span>`)})()}
  ${hsAll.length||closed.length?`<button class="card yr-link" data-act="yearrep" data-id="${cur?cur.id:""}"><span>${mkIcon(I.doc||I.repeat,"--c5")}</span><span class="t"><b>${todayISO().slice(0,4)} yıl sonu raporu</b><small>Satışlar, gerçekleşen kâr/zarar, temettüler, komisyonlar ve beyanname</small></span>${ic(I.right,16)}</button>`:""}
  ${multi&&AUTO()?`<p class="sub" style="margin:0">Fiyatlar ${marketWhen()} (otomatik)</p>`:""}`;
}
/* bir varlığın TL ve dolar bazında kâr/zararı (liste satırı için) */
function hPL(h){const val=hVal(h),cs=hCost(h),pl=val-cs;
  const vU=rate("USD")?val*rate(S().base)/rate("USD"):0,cU=costIn(h,"USD"),plU=vU-cU;
  if(S().hide)return`<div class="hpl">••••</div>`;
  const sg=v=>v>0?"+":"";
  return `<div class="hpl"><span class="${pl>=0?"pos-t":"neg-t"}">${sg(pl)}${fmt(pl,null,{dec:0})}</span><span class="${plU>=0?"pos-t":"neg-t"}">${sg(plU)}${fmt(plU,"USD",{dec:0})}</span></div>`}
/* iki satırlık kompakt varlık satırı: ad · değer / alt bilgi · kâr-zarar */
/* otomatik fiyatı beklenen ama gelmeyen ya da bayatlamış varlıklar için uyarı etiketi */
function priceFlag(h){
  if(S().autoPrices===false||!market||!(+h.qty>0))return"";
  const wants=(PRICED.includes(h.kind)&&h.kind!=="diger"&&!!h.symbol)||h.kind==="altin"||h.kind==="gumus";
  if(!wants)return"";
  const ep=effPrice(h);
  if(!ep.auto)return h.cur==="TRY"||PRICED.includes(h.kind)?` <span class="flag" title="Otomatik fiyat henüz gelmedi; elle girilen fiyat kullanılıyor">fiyat elle</span>`:"";
  if(ep.t){const age=(Date.now()-new Date(ep.t).getTime())/864e5;if(age>5)return ` <span class="flag" title="Son fiyat ${esc(fmtDate(String(ep.t).slice(0,10)))} tarihli">fiyat eski</span>`}
  return"";
}
/* Varlık tablosu: tek satır = ad | değer | K/Z. K/Z sütunu başlığına dokununca %, ₺ ve $ arasında döner;
   toplam kartındaki Toplam/Günlük seçimi bu sütuna da uygulanır. Ayrıntılar satıra dokununca açılır. */
/* tablo sütunu: yüzde ya da tutar; tutarın para birimi karttaki ₺/$ seçimini izler */
const plCol=()=>S().plCol&&S().plCol!=="pct"?(S().plCur==="USD"?"usd":"tl"):"pct";
/* Açılır kapanır kart: hazır bir kartın başlığını düğmeye çevirir; kapalıyken yalnızca başlık ve kısa özet görünür.
   Telefonda kapalı, geniş ekranda açık başlar; kullanıcının seçimi bu cihazda saklanır. */
const CHV=`<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
let _fold=null;
const foldMap=()=>{if(!_fold){try{_fold=JSON.parse(localStorage.getItem("emanet-fold")||"{}")||{}}catch(e){_fold={}}}return _fold};
const FOLD_DEF={takvim:true};
let printAll=false;
window.addEventListener("beforeprint",()=>{if(!ready)return;printAll=true;try{render()}catch(e){}});window.addEventListener("afterprint",()=>{if(!printAll)return;printAll=false;if(ready)render()});
const foldOpen=k=>printAll?true:k in foldMap()?!!foldMap()[k]:(k in FOLD_DEF?FOLD_DEF[k]:wide());
function foldCard(key,html,sum){
  if(!html)return html;
  const m=html.match(/<h2([^>]*)>([\s\S]*?)<\/h2>/),cls=(html.match(/<section class="([^"]*)"/)||[])[1]||"card";if(!m)return html;
  const btn=(open,st)=>`<button class="foldh" data-act="fold" data-k="${key}" aria-expanded="${open}"${st?` style="${st}"`:""}><h2>${m[2]}</h2>${open?"":(sum||"")}${CHV}</button>`;
  if(!foldOpen(key))return `<section class="${cls} fold">${btn(false)}</section>`;
  const just=view.fJust===key;if(just)setTimeout(()=>{view.fJust=null},0);
  return html.replace(/<section class="([^"]*)"/,'<section class="$1 fold open'+(just?" fold-in":"")+'"').replace(m[0],btn(true,"width:auto"+(/margin-bottom/.test(m[1])?";margin-bottom:12px":"")));
}
/* ---------- hedef dağılım ----------
   Portföy başına "tür → yüzde" hedefi. Kart: şimdiki pay, hedef, fark ve dengelemek için alınacak/satılacak tutar.
   "Eklenecek para" girilirse yalnızca alımla dengeleme planı: para, hedefin altında kalan türlere açıkla orantılı dağıtılır. */
function targetPlan(p,hs,add){
  const tg=p.target||{},V=hs.reduce((a,h)=>a+hVal(h),0),T=V+(add||0),by={};hs.forEach(h=>by[h.kind]=(by[h.kind]||0)+hVal(h));
  const kinds=[...new Set([...Object.keys(tg),...Object.keys(by)])];
  const rows=kinds.map(k=>{const cur=by[k]||0,t=+tg[k]||0,want=T*t/100;return{k,cur,cp:V?cur/V*100:0,t,diff:want-cur}}).sort((a,b)=>b.t-a.t||b.cur-a.cur);
  if(add>0){const need=rows.map(r=>Math.max(0,r.diff)),sum=need.reduce((a,x)=>a+x,0);rows.forEach((r,i)=>r.buy=sum>0?add*need[i]/sum:0)}
  return{rows,V};
}
function targetCard(p,hs){
  if(!p||!hs.length)return"";
  const tg=p.target;
  if(!tg||!Object.keys(tg).length)return `<section class="card side adv"><div class="sec"><h2>Hedef dağılım</h2><button class="btn ghost sm" data-act="target" data-id="${p.id}">${ic(I.plus,14)}Hedef belirle</button></div><div class="sub">Örneğin “altın %50, fon %30, hisse %20” gibi bir hedef koyun; sapmayı ve dengelemek için ne alınması gerektiğini burada görün.</div></section>`;
  const add=parseNum(view.tgAdd||"")||0,{rows,V}=targetPlan(p,hs,add),thr=V*.01,off=rows.reduce((a,r)=>a+Math.abs(r.cp-r.t),0)/2;
  return `<section class="card side adv"><div class="sec"><h2>Hedef dağılım</h2><button class="btn ghost sm" data-act="target" data-id="${p.id}">Düzenle</button></div>
    <div class="sub" style="margin:-4px 0 10px">${off<2?"Portföy hedefe çok yakın.":"Hedeften toplam sapma: "+fmtN(off,1)+" puan."}</div>
    <div class="tg">${rows.map(r=>`<div class="tg-r"><div class="tg-h"><span class="tg-n"><i class="dot" style="background:var(${KIND_COLOR[r.k]||"--c7"})"></i>${esc((KINDS[r.k]||r.k).replace(/\s*\(.*\)/,""))}</span><span class="num tg-p">%${fmtN(r.cp,0)} <small>→ %${fmtN(r.t,0)}</small></span></div>
      <div class="tg-bar" aria-hidden="true"><i style="width:${Math.min(100,r.cp)}%;background:var(${KIND_COLOR[r.k]||"--c7"})"></i><b style="left:${Math.min(100,r.t)}%"></b></div>
      <div class="tg-a sub">${add>0?(r.buy>=thr/10?`<span class="pos-t">${fmt(r.buy,null,{dec:0})} al</span>`:"almaya gerek yok"):Math.abs(r.diff)<thr?"dengede":r.diff>0?`<span class="pos-t">${S().hide?"••••":fmt(r.diff,null,{dec:0})} al</span> · hedefe ulaşmak için`:`<span class="neg-t">${S().hide?"••••":fmt(-r.diff,null,{dec:0})} sat</span> · ya da diğerlerine ekleyin`}</div></div>`).join("")}</div>
    <label class="field tg-add" style="margin-top:12px"><span class="label">Yalnızca alımla dengele: eklenecek para (${esc(S().base)})</span><input class="inline-in" id="tgAdd" inputmode="decimal" placeholder="Örn. 20.000" value="${esc(view.tgAdd||"")}" autocomplete="off"></label>
    <div class="sub" style="margin-top:6px">${add>0?"Bu tutar, hedefin altında kalan türlere açıkla orantılı dağıtıldı; satış gerekmez.":"Tutar girerseniz satış yapmadan hangi türe ne kadar ekleyeceğiniz hesaplanır."}</div></section>`;
}
function targetSheet(p){
  const hs=p.holdings.filter(h=>+h.qty>0),V=hs.reduce((a,h)=>a+hVal(h),0),by={};hs.forEach(h=>by[h.kind]=(by[h.kind]||0)+hVal(h));
  const tg=p.target||{},kinds=[...new Set([...Object.keys(by),...Object.keys(tg)])].sort((a,b)=>(by[b]||0)-(by[a]||0));
  openSheet(`<h3>Hedef dağılım · ${esc(p.name)}</h3>
    <form class="form" id="tgF" novalidate>
      <div class="tg-in">${kinds.map(k=>`<label class="tg-ir"><span class="tg-n"><i class="dot" style="background:var(${KIND_COLOR[k]||"--c7"})"></i>${esc((KINDS[k]||k).replace(/\s*\(.*\)/,""))}<small>şimdi %${fmtN(V?(by[k]||0)/V*100:0,0)}</small></span><span class="tg-pc"><span>%</span><input class="inline-in" data-k="${k}" inputmode="decimal" value="${tg[k]!=null?String(tg[k]).replace(".",","):""}" placeholder="0" aria-label="${esc(KINDS[k]||k)} hedef yüzdesi"></span></label>`).join("")}</div>
      <div class="tg-sum" id="tgSum"></div>
      <button type="button" class="btn sm" id="tgCopy">Şimdiki dağılımı kopyala</button>
      <div class="err" id="tgErr" role="alert"></div>
      <div class="actions">${p.target?`<button type="button" class="btn danger" id="tgDel">${ic(I.trash,18)}<span>Kaldır</span></button>`:""}<button class="btn primary grow" type="submit">Kaydet</button></div>
    </form>`,sh=>{
    const f=sh.querySelector("#tgF"),ins=[...f.querySelectorAll("input[data-k]")];
    const sum=()=>{const t=ins.reduce((a,i)=>a+(parseNum(i.value)||0),0),el=sh.querySelector("#tgSum");el.textContent="Toplam %"+fmtN(t,1)+(Math.abs(t-100)<.05?" ✓":t<100?" · %"+fmtN(100-t,1)+" eksik":" · %"+fmtN(t-100,1)+" fazla");el.className="tg-sum "+(Math.abs(t-100)<.05?"pos-t":"neg-t");return t};
    f.addEventListener("input",sum);sum();
    sh.querySelector("#tgCopy").onclick=()=>{let acc=0;ins.forEach((i,n)=>{const v=n===ins.length-1?Math.max(0,100-acc):Math.round(V?(by[i.dataset.k]||0)/V*100:0);acc+=v;i.value=String(v)});sum()};
    const del=sh.querySelector("#tgDel");if(del)del.onclick=()=>{if(!del.dataset.c){del.dataset.c="1";del.lastElementChild.textContent="Emin misiniz?";return}delete p.target;closeSheet();commit("Hedef dağılım kaldırıldı")};
    f.onsubmit=e=>{e.preventDefault();const t=sum();if(Math.abs(t-100)>=.05){sh.querySelector("#tgErr").textContent="Yüzdelerin toplamı 100 olmalı.";return}
      const o={};ins.forEach(i=>{const v=parseNum(i.value)||0;if(v>0)o[i.dataset.k]=v});p.target=o;closeSheet();commit("Hedef dağılım kaydedildi")};
  });
}
/* ---------- varlık tablosu ----------
   Kategoriler açılır kapanır; her satırın sağındaki hücre seçili bilgiyi gösterir ve dokununca sıradakine geçer.
   ctx "ozet" ise kategoriler kapalı başlar, "pf" ise açık başlar; kullanıcının açıp kapattıkları bu cihazda saklanır. */
let _kOpen=null;
function kOpenSet(){if(!_kOpen){try{_kOpen=new Set(JSON.parse(localStorage.getItem("emanet-kopen")||"[]"))}catch(e){_kOpen=new Set()}}return _kOpen}
const kIsOpen=(ctx,k)=>ctx==="ozet"?kOpenSet().has(ctx+":"+k):!kOpenSet().has(ctx+":"+k);
function cellData(list,total){
  const usd=plCur()==="USD",ru=rate("USD"),rb=rate(S().base);
  const v=list.reduce((a,h)=>a+hVal(h),0),c=list.reduce((a,h)=>a+hCost(h),0),vU=ru?v*rb/ru:0,cU=list.reduce((a,h)=>a+costIn(h,"USD"),0),d=daySum(list),dv=divOf(list),dvU=ru?dv*rb/ru:0;
  return{usd,cur:usd?"USD":S().base,v:usd?vU:v,share:total?v/total*100:0,tot:usd?{pl:vU-cU+dvU,pct:cU?(vU-cU+dvU)/cU*100:0}:{pl:v-c+dv,pct:c?(v-c+dv)/c*100:0},day:d?(usd?{pl:d.plU,pct:d.pctU}:{pl:d.pl,pct:d.pct}):null};
}
/* Günlük ya da toplam görünümde satır, değişimin yönüne ve büyüklüğüne göre hafif yeşil/kırmızı zemin alır (ısı haritası) */
function heat(x){
  const m=colMode(),p=m==="day"?x.day:m==="total"?x.tot:null;
  if(!p||!isFinite(p.pct)||Math.abs(p.pct)<(m==="day"?.05:.5))return"";
  const a=Math.round(4+Math.min(1,Math.abs(p.pct)/(m==="day"?3:40))*16);
  return ` style="--heat:color-mix(in srgb,var(${p.pct>=0?"--pos":"--neg"}) ${a}%,transparent)" data-heat="1"`;
}
function vcell(x,h,n){
  const m=colMode(),hide=S().hide;
  const pl=p=>p?`<small class="num ${p.pl>=0?"pos-t":"neg-t"}">${hide?"••••":(p.pl>=0?"+":"−")+fmt(Math.abs(p.pl),x.cur,{dec:0})} (${fmtPct(p.pct)})</small>`:`<small>—</small>`;
  let b;
  if(m==="day")b=pl(x.day);
  else if(m==="total")b=pl(x.tot);
  else{const sh="%"+fmtN(x.share,x.share<10?1:0);b=h?`<small class="num">${hide?"••••":fmtN(+h.qty,4)} adet · ${sh}</small>`:`<small class="num">${n} varlık · ${sh}</small>`}
  return `<button class="vcell" data-act="colnext" aria-label="${COLS.find(c=>c[0]===m)[1]} gösteriliyor. Sıradaki bilgiye geçmek için dokunun"><b class="num"${h?` data-pk="v:${h.id}:${x.cur}" data-pv="${+x.v}"`:""}>${fmt(x.v,x.cur,{dec:0})}</b>${b}</button>`;
}
/* Özet için kısa liste: yalnızca kategoriler, değer ve günlük değişim. Ayrıntı Portföy sayfasındadır. */
function kindList(hs,total,pfId){
  const by={};hs.forEach(h=>(by[h.kind]=by[h.kind]||[]).push(h));
  const cats=Object.entries(by).map(([k,list])=>({k,x:cellData(list,total),v:list.reduce((a,h)=>a+hVal(h),0)})).sort((a,b)=>b.v-a.v);
  return `<div class="stack" aria-hidden="true">${cats.map(c=>`<i style="flex:${c.v};background:var(${KIND_COLOR[c.k]||"--c7"})"></i>`).join("")}</div>
  <div class="atbl compact">${cats.map(c=>`<div class="arow cat kl" role="button" tabindex="0" data-act="open-pf" data-id="${pfId}"><span class="an">${kindBadge(c.k)}<span class="kmain"><span class="kt"><span class="t">${esc((KINDS[c.k]||c.k).replace(/\s*\(.*\)/,""))}</span><small class="kshare num">%${fmtN(c.x.share,0)}</small></span><span class="kbar"><i style="width:${Math.max(2,c.x.share).toFixed(1)}%;background:var(${KIND_COLOR[c.k]||"--c7"})"></i></span></span></span><span class="vcell static">${c.x.day?`<small class="num ${c.x.day.pct>=0?"pos-t":"neg-t"}">${fmtPct(c.x.day.pct)}</small>`:""}<b class="num">${fmt(c.x.v,c.x.cur,{dec:0})}</b></span></div>`).join("")}</div>`;
}
/* Varlıklar kartının başlığı: fiyat saati, tabloda gösterilen bilgiyi değiştiren düğme, tümünü aç/kapat */
function vHead(hs,ctx){
  const ks=[...new Set(hs.map(h=>h.kind))],allOpen=ks.every(k=>kIsOpen(ctx,k)),cm=COLS.find(c=>c[0]===colMode());
  return `<div class="sec vhead"><div class="vh-t"><h2>Varlıklar</h2><small class="sub">${priceLabel()}</small></div>
    <div class="vh-a">${hs.length?`<button class="colchip" data-act="colnext" aria-label="${cm[1]} gösteriliyor. Sıradaki bilgiye geçmek için dokunun"><span>${cm[1]}</span>${ic(I.akis,13)}</button>`:""}${ks.length>1?`<button class="icon-btn sm" data-act="korder" data-ks="${esc(ks.join(","))}" aria-label="Kategorilerin sırasını değiştir" title="Sırala">${ic(I.sort,16)}</button>`:""}${ks.length>1?`<button class="icon-btn sm" data-act="kall" data-ctx="${ctx}" data-ks="${esc(ks.join(","))}" data-o="${allOpen?0:1}" aria-label="${allOpen?"Tüm kategorileri daralt":"Tüm kategorileri genişlet"}" title="${allOpen?"Tümünü daralt":"Tümünü genişlet"}">${ic(allOpen?I.collapse:I.expand,16)}</button>`:""}</div></div>`;
}
function assetTable(hs,total,o){
  o=o||{};const ctx=o.ctx||"pf",m=colMode();
  const hrow=(h,sub,x=cellData([h],total))=>`<div class="arow ${sub?"sub":""}"${heat(x)} title="${esc(h.name)}" role="button" tabindex="0" data-act="edit-h" data-pf="${h._pf?h._pf.id:o.pf}" data-id="${h.id}"><span class="an">${hAv(h)}<span class="t">${esc(h.symbol?h.symbol.toUpperCase():h.name)}<small class="num" data-pk="h:${h.id}" data-pv="${+effPrice(h).p}">${(()=>{const ep=effPrice(h);return S().hide?"••":fmtN(ep.p,ep.p<10?4:2)+" "+(h.cur==="TRY"?"₺":esc(h.cur))})()}${h.broker?` · ${esc(h.broker)}`:""}</small></span>${priceFlag(h)}</span>${vcell(x,h)}</div>`;
  const head="";
  const sorted=hs.slice().sort((a,b)=>hVal(b)-hVal(a));
  if(o.group===false)return `<div class="atbl compact">${head}${sorted.map(h=>hrow(h,false)).join("")}${(o.closed||[]).map(closedRow).join("")}</div>`;
  const by={};sorted.forEach(h=>(by[h.kind]=by[h.kind]||[]).push(h));
  const ko=S().kindOrder||[],ki=k=>{const i=ko.indexOf(k);return i<0?999:i};
  const cats=Object.entries(by).map(([k,list])=>({k,list,v:list.reduce((a,h)=>a+hVal(h),0)})).sort((a,b)=>ki(a.k)-ki(b.k)||b.v-a.v);
  return `<div class="atbl compact">${cats.map(c=>{const open=kIsOpen(ctx,c.k),x=cellData(c.list,total);
    return `<div class="arow cat"${heat(x)} role="button" tabindex="0" data-act="kopen" data-k="${ctx}:${c.k}" aria-expanded="${open}"><span class="an">${kindBadge(c.k)}<span class="t">${esc((KINDS[c.k]||c.k).replace(/\s*\(.*\)/,""))}<small>%${fmtN(x.share,0)} · ${c.list.length} varlık</small></span><span class="chev ${open?"open":""}">${ic(I.right,14)}</span></span>${vcell(x,null,c.list.length)}</div>${open?c.list.map(h=>hrow(h,true).replace('class="arow sub"',view.kJust===ctx+":"+c.k?'class="arow sub enter"':'class="arow sub"')).join(""):""}`}).join("")}${(o.closed||[]).map(closedRow).join("")}</div>`;
}
/* kapanan pozisyonlar (tamamı satılmış): Portföy sayfasında ayrı kart; her satırda son satış tarihi, gerçekleşen K/Z ve enflasyondan arındırılmış sonuç */
function closedCard(list,multi){const rows=list.map(h=>{const ph=h._pf.holdings.find(x=>x.id===h.id)||h,rr=realizedReal(ph),last=(ph.trades||[]).filter(t=>t.type==="sell").map(t=>t.date).sort().pop();
    const P=rr.reduce((a,x)=>a+x.proc,0),C=rr.reduce((a,x)=>a+x.cost,0),inf=rr.every(x=>x.re!=null)&&rr.length?rr.reduce((a,x)=>a+x.cost*(1+x.nom/100)/(1+x.re/100),0):0;
    // elde tutsaydın: satılan adetlerin bugünkü değeri − satışta eline geçen (yalnızca otomatik fiyat varsa)
    const sq=(ph.trades||[]).filter(t=>t.type==="sell").reduce((a,t)=>a+(+t.qty||0),0),ep=effPrice(ph),held=ep.auto&&sq>0&&P>0?sq*ep.p*rate(ph.cur):null;
    return{h,ph,last:last||"",pl:toBase(+ph.realized||0,ph.cur),re:inf>0?(P/inf-1)*100:null,held,P}}).sort((a,b)=>b.last.localeCompare(a.last));
  const tot=rows.reduce((a,r)=>a+r.pl,0),hr=rows.filter(r=>r.held!=null),hd=hr.reduce((a,r)=>a+r.held-r.P,0);
  const hsub=r=>{if(r.held==null)return"";const df=r.held-r.P;return `tutsaydın bugün ${fmt(r.held,"TRY",{dec:0})} <span class="${df>0?"neg-t":"pos-t"}">(${df>0?"+":"−"}${fmt(Math.abs(df),"TRY",{dec:0})})</span>`};
  return `<section class="card"><div class="sec" style="margin-bottom:6px"><h2>Kapanan pozisyonlar</h2><span class="num ${tot>=0?"pos-t":"neg-t"}" style="font-weight:800">${S().hide?"••":(tot>=0?"+":"")+fmt(tot)}</span></div>
    <div class="list">${rows.map(r=>li({act:"edit-h",id:r.h.id,pf:r.h._pf.id,mark:hAv(r.h),title:esc(r.h.name),sub:[r.last?fmtDate(r.last)+" satıldı":"satıldı",multi?esc(r.h._pf.name):"",r.re!=null?"reel "+pctS(r.re):"",S().hide?"":hsub(r)].filter(Boolean).join(" · "),amount:(r.pl>=0?"+":"")+fmt(r.pl),cls:r.pl>=0?"pos-t":"neg-t"})).join("")}</div>
    ${hr.length&&!S().hide?`<div class="held-sum ${hd>0?"neg":"pos"}"><b>${hd>0?"Satmasaydın bugün "+fmt(hd,"TRY",{dec:0})+" daha fazlan olurdu":"Satman iyi olmuş: bugün "+fmt(-hd,"TRY",{dec:0})+" daha az değerde olurdu"}</b><span>${hr.length} varlığın satılan adetlerinin bugünkü fiyatla değeri, satışta eline geçen tutarla karşılaştırıldı. Satıştan sonra o parayla ne yaptığın hesaba katılmaz.</span></div>`:""}
    <p class="kr-sum">Tamamı satılan varlıklar burada durur. “Reel”, enflasyondan arındırılmış sonuçtur. “Tutsaydın”, sattığın adetlerin bugünkü değeridir. Dokununca satışların ayrıntısı açılır.</p></section>`}
const closedRow=h=>`<div class="arow closed" role="button" tabindex="0" data-act="edit-h" data-pf="${h._pf.id}" data-id="${h.id}"><span class="an"><i class="dot" style="background:var(--faint)"></i><span class="t">${esc(h.name)}<small>satıldı</small></span></span><span class="vcell static"><b class="num ${(+h.realized||0)>=0?"pos-t":"neg-t"}">${S().hide?"••••":fmt(+h.realized||0,h.cur,{dec:0})}</b><small>gerçekleşen</small></span></div>`;
function pfListCard(vis,total){
  const tots=vis.map(p=>({p,t:pfTotals(p)})).sort((a,b)=>b.t.v-a.t.v);
  return `<section class="card"><div class="sec" style="margin-bottom:6px"><h2>Portföyler</h2><button class="btn ghost sm" data-act="new-pf">${ic(I.plus,14)}Yeni portföy</button></div><div class="list">${tots.map(({p,t})=>{const sh=total?t.v/total*100:0;return `<button class="row" data-act="pf" data-id="${p.id}"><span class="dot" style="background:var(${pfColor(p)})"></span><div class="main"><div class="t">${esc(p.name)}${mainPf()===p?` <span class="pill">Ana</span>`:""}</div><div class="s">${owners().length>1?esc(ownerOf(p))+" · ":""}${p.holdings.filter(h=>+h.qty>0).length} varlık · %${fmtN(sh,0)}</div><div class="share"><i style="width:${sh}%;background:var(${pfColor(p)})"></i></div></div><div class="end"><div class="num">${fmt(t.v)}</div><span class="pill ${t.pl>=0?"pos":"neg"}">${fmtPct(t.plp)}</span></div></button>`}).join("")}</div></section>`;
}

function eqvCard(v,hs){
  const e=eqv(v);
  const cU=hs.reduce((s,h)=>s+costIn(h,"USD"),0),cE=hs.reduce((s,h)=>s+costIn(h,"EUR"),0);
  const pU=cU?(e.USD-cU)/cU*100:0,pE=cE?(e.EUR-cE)/cE*100:0;
  const missing=hs.filter(h=>!h.fxAt||h.fxAt.pending).length;
  const tile=(l,val,sub,cls)=>`<div><span class="label">${l}</span><div class="v num" style="font-size:1.05rem">${val}</div>${sub?`<div class="sub ${cls||""}">${sub}</div>`:""}</div>`;
  return `<section class="card"><div class="sec" style="margin-bottom:10px"><h2>Döviz ve altın karşılığı</h2><span class="sub" style="white-space:nowrap">${AUTO()?marketWhen():"elle girilen kur"}</span></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:14px">
      ${tile("Dolar",fmt(e.USD,"USD",{dec:0}),"Maliyet "+fmt(cU,"USD",{dec:0})+" · "+fmtPct(pU),pU>=0?"pos-t":"neg-t")}
      ${tile("Euro",fmt(e.EUR,"EUR",{dec:0}),"Maliyet "+fmt(cE,"EUR",{dec:0})+" · "+fmtPct(pE),pE>=0?"pos-t":"neg-t")}
      ${tile("Gram altın",e.g?(S().hide?"••••":fmtN(e.g,2)+" g"):"—",gramPrice()?"Gram "+fmt(gramPrice(),"TRY",{dec:0,show:true}):"")}
    </div>
    <div class="sub" style="margin-top:10px">Dolar ve euro maliyeti, her alımın TL tutarının o günkü kura bölünmesiyle bulunur.${missing?` ${missing} varlığın alış günü kuru henüz yok; bunlarda geçici olarak güncel kur kullanıldı.`:""}</div>
  </section>`;
}
/* ---------- harcama takvimi: ayın her günü, harcamanın yoğunluğuna göre renkli; güne dokununca o günün işlemleri ---------- */
const WDAYS=["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"],WDAYS_L=["Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi","Pazar"];
const kfmt=v=>v>=1e6?fmtN(v/1e6,1)+"M":v>=1e4?fmtN(Math.round(v/1e3),0)+"b":v>=1e3?fmtN(v/1e3,1)+"b":fmtN(Math.round(v),0);
function calCard(m){const[y,mo]=m.split("-").map(Number),dim=new Date(y,mo,0).getDate(),first=(new Date(y,mo-1,1).getDay()+6)%7,today=todayISO();
  const out={},inc={},cnt={};monthTx(m).forEach(t=>{if(t.type==="out"){out[t.date]=(out[t.date]||0)+toBase(t.amount,t.cur);cnt[t.date]=(cnt[t.date]||0)+1}else if(t.type==="in")inc[t.date]=(inc[t.date]||0)+toBase(t.amount,t.cur)});
  const vals=Object.values(out).filter(v=>v>0).sort((a,b)=>a-b);if(!vals.length&&!Object.keys(inc).length)return"";
  // renk, o günün ayın harcama günleri içindeki sırasına göre (5 kademe); tek büyük gün (kira gibi) diğerlerini soldurmasın diye
  const lv=v=>{if(!(v>0))return 0;const r=vals.filter(x=>x<=v).length;return Math.max(1,Math.ceil(r/vals.length*5))};
  const hide=S().hide,cells=[];for(let i=0;i<first;i++)cells.push(`<span class="cd pad" aria-hidden="true"></span>`);
  for(let d=1;d<=dim;d++){const ds=m+"-"+String(d).padStart(2,"0"),v=out[ds]||0,l=lv(v),fut=ds>today;
    cells.push(`<button class="cd l${l}${ds===today?" today":""}${fut?" fut":""}" data-act="calday" data-d="${ds}" aria-label="${d} ${MONTHS[mo-1]}: ${v?fmt(v,null,{dec:0})+" harcama":"harcama yok"}${inc[ds]?", gelir var":""}"><b>${d}</b>${v&&!hide?`<small class="num">${kfmt(v*rate(S().base))}</small>`:""}${inc[ds]?`<i class="in" aria-hidden="true"></i>`:""}</button>`)}
  const tot=vals.reduce((a,v)=>a+v,0),busy=Object.entries(out).sort((a,b)=>b[1]-a[1])[0],days=Object.keys(out).length;
  const wk=[0,0,0,0,0,0,0];Object.entries(out).forEach(([d,v])=>{wk[(new Date(d+"T12:00:00").getDay()+6)%7]+=v});const wmax=wk.indexOf(Math.max(...wk));
  const sum=busy?`<span class="sub">en yoğun ${+busy[0].slice(8)} ${MONTHS[mo-1].slice(0,3)}</span>`:"";
  return foldCard("takvim",`<section class="card"><div class="sec" style="margin-bottom:10px"><h2>Harcama takvimi</h2><span class="sub">${days} günde harcama</span></div>
    <div class="cal" role="group" aria-label="${MONTHS[mo-1]} ${y} harcama takvimi">${WDAYS.map(w=>`<span class="cw">${w}</span>`).join("")}${cells.join("")}</div>
    <div class="cal-leg"><span>Az</span>${[1,2,3,4,5].map(i=>`<i class="cd l${i}"></i>`).join("")}<span>Çok</span><span class="cl-in"><i class="in"></i>gelir</span></div>
    ${busy?`<div class="cal-note">En yoğun gün <b>${+busy[0].slice(8)} ${MONTHS[mo-1]} ${WDAYS_L[(new Date(busy[0]+"T12:00:00").getDay()+6)%7]}</b>${hide?"":` · <b class="num">${fmt(busy[1],null,{dec:0})}</b>`}. En çok harcadığın gün <b>${WDAYS_L[wmax]}</b>${days>1&&!hide?` · harcama yapılan günlerde ortalama <b class="num">${fmt(tot/days,null,{dec:0})}</b>`:""}.</div>`:""}
  </section>`,sum)}
function calDay(ds){const ls=state.tx.filter(t=>t.date===ds).sort((a,b)=>(a.type==="in")-(b.type==="in"));
  const o=ls.filter(t=>t.type==="out").reduce((a,t)=>a+toBase(t.amount,t.cur),0),i=ls.filter(t=>t.type==="in").reduce((a,t)=>a+toBase(t.amount,t.cur),0);
  const d=new Date(ds+"T12:00:00");
  openSheet(`<h3>${d.getDate()} ${MONTHS[d.getMonth()]} ${WDAYS_L[(d.getDay()+6)%7]}</h3>
    <div class="tiles"><div><span class="label">Harcama</span><b class="num neg-t">${fmt(o,null,{dec:o%1?2:0})}</b></div>${i?`<div><span class="label">Gelir</span><b class="num pos-t">${fmt(i,null,{dec:0})}</b></div>`:`<div><span class="label">İşlem</span><b class="num">${ls.length}</b></div>`}</div>
    ${ls.length?`<div class="list" style="margin-top:12px">${ls.map(txRow).join("")}</div>`:`<div class="empty" style="margin-top:12px">${emptyIc(I.calendar||I.repeat)}<b>Bu gün kayıt yok</b></div>`}
    <div class="actions eq"><button class="btn primary" id="calAdd">${ic(I.plus)}Bu güne harcama ekle</button></div>`,sh=>{
      sh.querySelector("#calAdd").onclick=()=>{txSheet(null,{type:"out"});const f=document.querySelector("#sheet form");if(f&&f.elements.date)f.elements.date.value=ds}})}
function rAkis(){
  const m=view.month;const [y,mo]=m.split("-").map(Number);
  let list=monthTx(m).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const ms=monthSum(m);
  const cats={};list.filter(t=>t.type==="out").forEach(t=>cats[t.cat]=(cats[t.cat]||0)+toBase(t.amount,t.cur));
  const prevCats={};monthTx(prevMonth(m+"-15")).forEach(t=>{if(t.type==="out")prevCats[t.cat]=(prevCats[t.cat]||0)+toBase(t.amount,t.cur)});
  const bud=state.budgets||{};Object.keys(bud).forEach(c=>{if(+bud[c]>0&&!(c in cats))cats[c]=0});
  const catArr=Object.entries(cats).sort((a,b)=>b[1]-a[1]);const cmax=Math.max(1,...catArr.map(([c,v])=>Math.max(v,+bud[c]||0)));
  const budTot=Object.values(bud).reduce((a,v)=>a+(+v||0),0);
  if(view.txType!=="all")list=list.filter(t=>view.txType==="out"?(t.type==="out"||t.type==="card"):t.type===view.txType);
  const groups={};list.forEach(t=>(groups[t.date]=groups[t.date]||[]).push(t));
  const left=ms.i-ms.o-ms.s,savings=ms.i?(left/ms.i*100):0;
  const recs=state.recurring.slice().sort((a,b)=>(+a.day||1)-(+b.day||1));
  const recOut=recs.filter(r=>r.type==="out"),recIn=recs.filter(r=>r.type==="in"),recSave=recs.filter(r=>r.type==="save");
  const recPend=recs.filter(r=>!recPaid(r,m));
  const pendOut=recPend.filter(r=>r.type==="out"||r.type==="save").reduce((a,r)=>a+toBase(r.amount,r.cur),0);
  const curM=m===todayISO().slice(0,7);
  /* Günlük harcama limiti: (gelir − gider − bekleyen sabit ödemeler) ÷ ayın kalan günleri (bugün dahil).
     Bugünkü harcama limite geri eklenir ki limit gün içinde harcadıkça küçülmesin; "bugün kalan" ayrıca gösterilir. */
  const dLeft=curM?dim(y,mo)-(+todayISO().slice(8))+1:0;
  const todayOut=curM?monthTx(m).filter(t=>t.type==="out"&&t.date===todayISO()).reduce((a,t)=>a+toBase(t.amount,t.cur),0):0;
  const spendable=left-pendOut, dayLimit=dLeft?(spendable+todayOut)/dLeft:0, todayLeft=dayLimit-todayOut;
  const dayRow=!curM||!(ms.i>0||ms.o>0)?"":dayLimit>0
    ?`<div class="dayrow"><div><span class="label">Günlük harcama limiti</span><div class="v num">${fmt(dayLimit,null,{dec:0})}</div></div><div class="dr-r"><b class="num ${todayLeft>=0?"pos-t":"neg-t"}">${S().hide?"••••":todayLeft>=0?"bugün "+fmt(todayLeft,null,{dec:0})+" kaldı":"bugün "+fmt(-todayLeft,null,{dec:0})+" aşıldı"}</b><small>${dLeft} gün kaldı · harcanabilir ${fmt(spendable,null,{dec:0})}</small></div>
      <div class="bar" aria-hidden="true"><i style="width:${Math.min(100,dayLimit?todayOut/dayLimit*100:0)}%;background:var(${todayLeft<0?"--neg":todayOut>dayLimit*.8?"--warn":"--pos"})"></i></div></div>`
    :`<div class="dayrow"><div><span class="label">Günlük harcama limiti</span><div class="v num neg-t">${fmt(0)}</div></div><div class="dr-r"><b class="neg-t">Bu ay harcanabilir tutar kalmadı</b><small>${dLeft} gün kaldı · açık ${fmt(-spendable,null,{dec:0})}</small></div></div>`;
  // ay sonu tahmini: şu anki kalan + bekleyen sabit gelir − bekleyen sabit ödeme/tasarruf − (sabit olmayan harcama hızı × kalan gün)
  const dayNo=+todayISO().slice(8),pendIn=recPend.filter(r=>r.type==="in").reduce((a,r)=>a+toBase(r.amount,r.cur),0);
  /* harcama hızı: sabit kalemler (Öde ile girilen ya da sabit kaleme denk gelen) ortalamaya katılmaz; onlar ayrıca "bekleyen" olarak düşülür */
  const recTx=new Set(recs.map(r=>recPaid(r,m)).filter(Boolean));
  const vars=curM?monthTx(m).filter(t=>t.type==="out"&&!t.rid&&!recTx.has(t)).map(t=>toBase(t.amount,t.cur)):[];
  const varOut=vars.reduce((a,v)=>a+v,0),pace=dayNo?varOut/dayNo:0,endEst=left+pendIn-pendOut-pace*(dim(y,mo)-dayNo);
  const forecast=curM&&dayNo>=3&&(ms.i||ms.o)?`<div class="fc"><span class="label">Bu hızla ay sonunda</span><b class="num ${endEst>=0?"pos-t":"neg-t"}">${endEst>=0?"+":"−"}${fmt(Math.abs(endEst),null,{dec:0})}</b><small>Günde ortalama ${fmt(pace,null,{dec:0})} harcıyorsun (sabit ödemeler hariç).${dayLimit>0?(pace>dayLimit?` Günlük limitin ${fmt(dayLimit,null,{dec:0})}; ayı eksiye düşmeden bitirmek için kalan ${dLeft} günde günde en fazla bu kadar harca.`:` Günlük limitin ${fmt(dayLimit,null,{dec:0})}, yani limitin altındasın.`):""}${pendOut||pendIn?" Henüz "+[pendOut?"ödenmemiş sabit kalemler ("+fmt(pendOut,null,{dec:0})+")":"",pendIn?"gelmemiş gelir ("+fmt(pendIn,null,{dec:0})+")":""].filter(Boolean).join(" ve ")+" hesaba katıldı.":""}</small></div>`:"";
  const recRow=r=>{const pd=recPaid(r,m),late=!pd&&curM&&dayIn(m,r.day)<todayISO(),c=r.method&&cardById(r.method);
    return li({act:"rec-edit",id:r.id,mark:mk(String(r.day||1).padStart(2,"0"),r.type==="in"?"--pos":r.type==="save"?"--c5":"--muted"),title:esc(r.name),sub:esc(r.cat)+(c?" · "+esc(c.name):""),amount:fmt(r.amount,r.cur),
      trail:pd?`<span class="pill pos">${r.type==="in"?"Alındı":r.type==="save"?"Ayrıldı":"Ödendi"}</span>`:`<button class="btn sm ${late?"primary":""}" data-act="rec-pay" data-id="${r.id}">${r.type==="in"?"Alındı":r.type==="save"?"Ayır":"Öde"}</button>`})};
  const tgt=saveTarget(ms),st=S().saveTarget,yS=state.tx.filter(t=>t.type==="save"&&(t.date||"").slice(0,4)===String(y)).reduce((a,t)=>a+toBase(t.amount,t.cur),0);
  const saveCard=`<section class="card side"><div class="sec" style="margin-bottom:8px"><h2>Tasarruf</h2><button class="btn ghost sm" data-act="save-target">${tgt?"Hedefi düzenle":"Hedef belirle"}</button></div>
    <div class="dsum" style="margin-bottom:8px"><div><span class="label">${MONTHS[mo-1]} ayında ayrılan</span><div class="dv num">${fmt(ms.s,null,{dec:0})}</div></div>${tgt?`<span class="chg ${ms.s>=tgt?"up":""}"><b class="num">%${fmtN(Math.min(999,ms.s/tgt*100),0)}</b><span>${ms.s>=tgt?"hedef tamam":"hedefin"}</span></span>`:""}</div>
    ${tgt?`<div class="bar" aria-hidden="true"><i style="width:${Math.min(100,ms.s/tgt*100)}%;background:var(${ms.s>=tgt?"--pos":"--c5"})"></i></div>
    <div class="sub" style="margin-top:8px">Aylık hedef ${fmt(tgt,null,{dec:0})}${st.mode==="pct"?` (gelirin %${fmtN(+st.v,1)} kadarı)`:""}${ms.s<tgt?` · kalan ${fmt(tgt-ms.s,null,{dec:0})}`:""}${ms.i?` · gelire oranı %${fmtN(ms.s/ms.i*100,1)}`:""}</div>`
    :`<div class="sub">Her ay ne kadar ayırmak istediğinizi belirleyin; ilerlemeyi burada görün. Ayırdığınız parayı “İşlem ekle” içindeki <b>Tasarruf</b> türüyle kaydedin.</div>`}
    <div class="sub" style="margin-top:6px">${y} yılında toplam <b class="num">${fmt(yS,null,{dec:0})}</b> ayrıldı.</div>
    <div style="margin-top:10px"><button class="btn sm primary" data-act="save-add">${ic(I.plus,14)}Tasarruf ekle</button></div></section>`;
  return `
  <div class="sec"><div class="month-sw"><button class="icon-btn" data-act="month" data-d="-1" aria-label="Önceki ay">${I.left}</button><b>${MONTHS[mo-1]} ${y}</b><button class="icon-btn" data-act="month" data-d="1" aria-label="Sonraki ay">${I.right}</button></div><button class="btn sm" data-act="rapor">${ic(I.trend,16)}Rapor</button></div>
  <section class="hero flat">
    <div class="hero-top"><div><span class="label">Bu ay kalan</span><div class="big ${left>=0?"":"neg-t"}">${money(left)}</div>${ms.i?`<div class="sub">Gelirin %${fmtN(savings,1)} kadarı kaldı${pendOut?` · bekleyen sabit kalemler ${fmt(pendOut)}`:""}</div>`:pendOut?`<div class="sub">Bekleyen sabit ödemeler ${fmt(pendOut)}</div>`:""}</div>${eyeBtn()}</div>
    <div class="trio tint"><div class="t-in"><span class="label">Gelir</span><div class="v pos-t">${fmt(ms.i)}</div></div><div class="t-out"><span class="label">Gider</span><div class="v neg-t">${fmt(ms.o)}</div></div><div class="t-save"><span class="label">Tasarruf</span><div class="v" style="color:var(--c5)">${fmt(ms.s)}</div></div></div>
    ${budTot?`<div class="sub" style="margin-bottom:-6px">Bütçeden kalan <b class="num ${budTot-ms.o<0?"neg-t":""}">${fmt(budTot-ms.o)}</b></div><div class="bar" aria-label="Bütçe kullanımı"><i style="width:${Math.min(100,ms.o/budTot*100)}%;background:var(${ms.o>budTot?"--neg":ms.o>budTot*.9?"--warn":"--accent"})"></i></div>`:""}
    ${dayRow}
    ${forecast}
  </section>
  ${saveCard}
  ${mainPf()?`<section class="card side"><div class="sec"><div style="min-width:0"><h2>Nakit bakiyesi</h2><div class="sub">${cashOn()?`${esc(mainPf().name)} portföyünün zekâtına dahil · özet ve portföyde gösterilmez${S().cashStartDate?" · "+fmtDate(S().cashStartDate)+" tarihinden beri":""}`:"Portföye bağlı değil"}</div></div><div class="end" style="text-align:right"><div class="num" style="font-size:var(--fs-h2);font-weight:600">${cashOn()?`<span class="${cashBal()<0?"neg-t":""}">${fmt(cashBal())}</span>`:"—"}</div><button class="btn ghost sm" data-act="cash-set">Ayarla</button></div></div></section>`:""}
  <section class="card side">
    <div class="sec" style="margin-bottom:6px"><h2>Sabit ödemeler</h2><button class="btn ghost sm" data-act="rec-new">${ic(I.plus,14)}Kalem ekle</button></div>
    ${recs.length?`${recOut.length?`<div class="list">${recOut.map(recRow).join("")}</div>`:""}${recSave.length?`<div class="label" style="margin-top:10px">Düzenli tasarruf</div><div class="list">${recSave.map(recRow).join("")}</div>`:""}${recIn.length?`<div class="label" style="margin-top:10px">Düzenli gelirler</div><div class="list">${recIn.map(recRow).join("")}</div>`:""}`
      :`<div class="empty">${emptyIc(I.repeat)}<b>Sabit kalem yok</b>Kira, fatura, abonelik ve maaş gibi her ay tekrar edenleri ekleyin; her ay tek dokunuşla işaretlersiniz.</div>`}
  </section>
  <section class="card side">
    <div class="sec" style="margin-bottom:6px"><h2>Kredi kartları</h2><button class="btn ghost sm" data-act="card-new">${ic(I.plus,14)}Kart ekle</button></div>
    ${state.cards.length?`<div class="list">${state.cards.map(c=>{const b=cardBal(c),nd=nextDue(c.dueDay),n=daysBetween(todayISO(),nd);
      return li({act:"card-edit",id:c.id,mark:mkIcon(I.card,cardColor(c)),title:esc(c.name),sub:`Son ödeme ${fmtDate(nd)} · ${n} gün${c.limit?` · limit ${fmt(+c.limit,"TRY",{dec:0})}`:""}`,
        extra:c.limit?`<div class="share"><i style="width:${Math.min(100,b.bal/c.limit*100)}%;background:var(${b.bal>c.limit*.9?"--neg":cardColor(c)})"></i></div>`:"",amount:fmt(b.bal),cls:b.bal>0?"neg-t":"",
        trail:b.bal>0?`<button class="btn sm ${n<=3?"primary":""}" data-act="card-pay" data-id="${c.id}">Öde</button>`:`<span class="pill pos">Borç yok</span>`})}).join("")}</div>
      <div class="sub" style="margin-top:8px">Kartla yapılan harcamalar gider olarak o aya yazılır; kart ödemesi tekrar gider sayılmaz, yalnızca kart borcunu düşürür.</div>`
      :`<div class="empty">${emptyIc(I.card)}<b>Kart eklenmedi</b>Kart ekleyince harcamaları karta bağlayabilir, taksitleri aylara bölebilir ve kart borcunu izleyebilirsiniz.</div>`}
  </section>
  ${calCard(m)}
  <section class="card">
    <div class="sec" style="margin-bottom:10px;flex-wrap:wrap"><h2>Kategoriler ve bütçe</h2><span><button class="btn ghost sm" data-act="budget">${budTot?"Bütçeyi düzenle":"Bütçe belirle"}</button></span></div>
    ${catArr.length?`<div style="display:flex;flex-direction:column;gap:12px">${catArr.map(([c,v])=>{const lim=+bud[c]||0;const over=lim&&v>lim,near=lim&&v>lim*.9,pv=prevCats[c]||0,dp=pv?(v-pv)/pv*100:null;
      return `<div class="budrow">${mkIcon(catIcon(c),catColor(c))}<div class="main"><div style="display:flex;justify-content:space-between;gap:8px;font-size:.88rem;margin-bottom:4px"><span>${esc(c)}${dp!=null&&Math.abs(dp)>=1?` <small class="${dp>0?"neg-t":"pos-t"}" title="Geçen ay ${fmt(pv,null,{dec:0})}">${dp>0?"▲":"▼"} %${fmtN(Math.min(999,Math.abs(dp)),0)}</small>`:pv?"":` <small class="sub">yeni</small>`}</span><span class="num ${over?"neg-t":""}">${fmt(v)}${lim?` <span class="sub">/ ${fmt(lim)}</span>`:""}</span></div><div class="bar" style="position:relative"><i style="width:${(lim?Math.min(100,v/lim*100):v/cmax*100)}%;background:var(${over?"--neg":near?"--warn":catColor(c)})"></i></div>${subSplit(c,m)}</div></div>`}).join("")}</div>`
      :`<div class="sub">Bu ay gider yok.</div>`}
    <div class="card-foot"><button class="btn ghost sm" data-act="cats">Kategorileri düzenle${ic(I.right,14)}</button></div>
  </section>
  <section class="card">
    <div class="sec" style="margin-bottom:8px;flex-wrap:wrap"><h2>İşlemler</h2><div class="seg" role="group">${[["all","Tümü"],["in","Gelir"],["out","Gider"],["save","Tasarruf"]].map(([k,l])=>`<button data-act="txtype" data-k="${k}" aria-pressed="${view.txType===k}">${l}</button>`).join("")}</div></div>
    ${txFilterBar()}<div id="txList">${txList()}</div>
  </section>`;
}

/* ---------- gün sonu bildirimi ----------
   Sunucu yalnızca içi boş bir "uyandırma" bildirimi yollar. Günlük kâr/zararı servis çalışanı hesaplar;
   bunun için gereken en küçük veri (miktarlar, fiyatın nereden okunacağı, önceki günün birim değerleri)
   bu cihazın önbelleğine yazılır. Açma/kapama cihaz başınadır. */
const NK="emanet-notif";
const notifOnLocal=()=>{try{return localStorage.getItem(NK)==="1"}catch(e){return false}};
const notifKey=()=>new URL("__notif/snap",location.href).href;
/* zekât hatırlatması için: ana portföyün bir sonraki zekât günü ve hesaplanan tutar (tutar yalnızca cihazda kalır) */
function zakatNote(){try{const mp=mainPf();if(!mp)return null;const z=zakat(mp.id);if(!z.hawl||!z.hawl.next)return null;return{d:z.hawl.next,left:Math.round(z.left*rate(S().base)),reached:!!z.reached}}catch(e){return null}}
/* bütçe: kategorinin bu ayki harcaması bütçeye oranla (%). 80 ve 100 eşikleri bildirim ve uyarı için */
function budLevel(cat,ym){const b=+(state.budgets||{})[cat];if(!(b>0))return null;const s=monthAgg(ym).co[cat]||0;return{s,b,p:s/b*100}}
const budStep=p=>p>=100?100:p>=80?80:0;
function budNote(cat,ym,b0){const b1=budLevel(cat,ym);if(!b1)return"";const a=budStep(b0?b0.p:0),c=budStep(b1.p);if(c<=a)return"";
  return c>=100?" · "+cat+" bütçesi aşıldı (%"+fmtN(b1.p,0)+")":" · "+cat+" bütçesi %"+fmtN(b1.p,0)+" doldu"}
function budOut(){const ym=todayISO().slice(0,7);return Object.keys(state.budgets||{}).map(c=>{const l=budLevel(c,ym);return l&&l.p>=80?{c,p:Math.round(l.p),s:Math.round(l.s*rate(S().base)),b:Math.round(l.b*rate(S().base))}:null}).filter(Boolean)}
/* vade hatırlatması: kalan tutarı olan ve vadesi önümüzdeki 30 gün içindeki borç ve alacaklar */
function duesOut(){const t=todayISO();return state.debts.filter(d=>d.due&&d.due>=t&&daysBetween(t,d.due)<=30&&debtLeft(d)>0).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,8).map(d=>({d:d.due,n:d.person,dir:d.dir,a:fmt(debtLeft(d),d.cur)}))}
/* bütçe eşiği bugün yeni geçildiyse sunucuya o günün tarihi bildirilir (tutar gitmez); günlük özet kapalı olsa da o akşam uyandırır */
function budWake(){try{const ym=todayISO().slice(0,7),cur={};budOut().forEach(x=>cur[x.c]=budStep(x.p));
  let o={};try{o=JSON.parse(localStorage.getItem("emanet-bud-lv")||"{}")||{}}catch(e){}
  if(o.ym!==ym)o={ym,lv:{},d:o.d};const up=Object.keys(cur).some(c=>cur[c]>(o.lv[c]||0));o.lv=cur;if(up)o.d=todayISO();
  localStorage.setItem("emanet-bud-lv",JSON.stringify(o));return o.d||undefined}catch(e){return undefined}}
async function notifSnap(){
  if(!notifOnLocal()||!state||!("caches" in window))return;
  try{
    const D=state.day,t=todayISO(),mp=mainPf();
    const ref=D?(D.d===t?D.ref:(D.cur&&Object.keys(D.cur).length?{d:D.d,h:D.cur}:D.ref)):null;
    const per=n=>{try{const b=mp&&benchCalc([mp.id],n);return b&&b.days>=Math.min(n,3)?{from:b.from,pct:+b.items[0].v.toFixed(2)}:null}catch(e){return null}};
    const ma=monthAgg(t.slice(0,7));
    const snap={zk:zakatNote(),bud:budOut(),dues:duesOut(),alerts:alertsOut(),prefs:notifPrefs(),per:{w:per(7),m:per(31)},mon:{ym:t.slice(0,7),n:MONTHS[+t.slice(5,7)-1],i:Math.round(ma.i*rate(S().base)),o:Math.round(ma.o*rate(S().base))},at:Date.now(),hide:!!S().hide,auto:S().autoPrices!==false,rates:S().rates,urls:marketUrls().map(u=>new URL(u,location.href).href),open:location.href.split("#")[0],
      ref:ref&&ref.h?{d:ref.d,u:Object.fromEntries(Object.entries(ref.h).map(([k,v])=>[k,v.u]))}:null,
      pfs:state.portfolios.map(p=>({n:p.name,main:!!mp&&p.id===mp.id,hs:p.holdings.filter(h=>+h.qty>0&&h.kind!=="bes").map(h=>{
        const sy=(h.symbol||"").toUpperCase().trim(),gk=h.cur==="TRY"?(h.kind==="altin"?goldKey(h):h.kind==="gumus"?"gumus":null):null;
        return{id:h.id,n:sy||h.name,q:+h.qty,cur:h.cur,last:effPrice(h).p,g:gk||undefined,k:!gk&&sy?[h.kind+":"+sy].concat(h.kind==="abd"?["hisse:"+sy]:[]):undefined,buy:h.buyDate||undefined,cu:costIn(h,"TRY")/+h.qty}}),
        // BES: günlük değişime ve en çok yükselen/düşene girmez, yalnızca toplam değere eklenir (TL)
        bes:Math.round(p.holdings.filter(h=>+h.qty>0&&h.kind==="bes").reduce((a,h)=>a+hVal(h)*rate(S().base),0))||undefined})).filter(p=>p.hs.length||p.bes)};
    await(await caches.open(NK)).put(notifKey(),new Response(JSON.stringify(snap),{headers:{"content-type":"application/json"}}));
  }catch(e){}
  notifSync();
}
/* cihazın bildirim ayarları (yalnızca bu cihazda): d günlük özet, t saat, we hafta sonu, w haftalık, m aylık, bm büyük hareket eşiği (%) */
const NP="emanet-notif-prefs";
function notifPrefs(){let p={};try{p=JSON.parse(localStorage.getItem(NP)||"{}")||{}}catch(e){}
  return{d:p.d!==false,t:/^\d\d:\d\d$/.test(p.t)?p.t:"18:30",we:!!p.we,w:!!p.w,m:!!p.m,bm:+p.bm>0?+p.bm:0,zk:p.zk!==false,dv:p.dv!==false,bu:p.bu!==false,ps:!!p.ps,ts:Array.isArray(p.ts)?[...new Set(p.ts.filter(x=>/^\d\d:\d\d$/.test(x)))].sort().slice(0,TS_MAX):[]}}
const TS_MAX=24,TS_BORSA=["10:30","11:30","12:30","13:30","14:30","15:30","16:30","17:30"];
function notifPrefSet(k,v){const p=notifPrefs();p[k]=v;try{localStorage.setItem(NP,JSON.stringify(p))}catch(e){}notifSnap();notifSync(true);render()}
/* büyük hareket uyarısı için: ana portföyün hangi fiyata yüzde kaç bağlı olduğu (tutar yok) */
function notifWeights(){
  const mp=mainPf(),w={};if(!mp||!market)return w;
  const hs=mp.holdings.filter(h=>+h.qty>0&&h.kind!=="bes"),V=hs.reduce((a,h)=>a+hVal(h),0);if(!(V>0))return w;
  const add=(k,x)=>{w[k]=+((w[k]||0)+x).toFixed(3)};
  hs.forEach(h=>{const sh=hVal(h)/V,sy=(h.symbol||"").toUpperCase().trim();
    const gk=h.cur==="TRY"?(h.kind==="altin"?goldKey(h):h.kind==="gumus"?"gumus":null):null;
    if(gk&&market.gold&&+market.gold[gk]>0)add("gold:"+gk,sh);
    else if(sy&&market.quotes){const k=[h.kind+":"+sy].concat(h.kind==="abd"?["hisse:"+sy]:[]).find(x=>market.quotes[x]&&+market.quotes[x].p>0);if(k)add("q:"+k,sh)}
    if(h.cur!=="TRY")add("fx:"+h.cur,sh)});
  return w;
}
let nsT=null;
function notifSync(now){
  if(!notifOnLocal()||!cloudOn())return;
  clearTimeout(nsT);nsT=setTimeout(async()=>{try{
    const reg=await swReady(),sub=await reg.pushManager.getSubscription();if(!sub)return;
    const pr=notifPrefs(),row={endpoint:sub.endpoint,user_id:sbUser.id,prefs:{...pr,zd:pr.zk?((zakatNote()||{}).d||undefined):undefined,dd:pr.dv?[...new Set(duesOut().map(x=>x.d))].slice(0,6):undefined,bw:pr.bu?budWake():undefined,off:-new Date().getTimezoneOffset(),al:alertsOut().map(a=>({id:a.id,k:a.k,op:a.op,v:a.v}))},weights:pr.bm?notifWeights():{}};
    const sig=JSON.stringify(row);if(sig===localStorage.getItem("emanet-notif-sent"))return;
    const {error}=await sb.from("emanet_push").upsert(row,{onConflict:"endpoint"});
    if(!error)localStorage.setItem("emanet-notif-sent",sig);
    else if(now)toast(/column|prefs|weights|schema cache/i.test(error.message||"")?"Ayar kaydedilemedi: Supabase'de bildirim kurulum SQL'inin yeni hâlini çalıştırmanız gerekiyor.":"Bildirim ayarı kaydedilemedi: "+(error.message||""));
  }catch(e){}},now?300:8000);
}
const b64uBytes=x=>{x=x.replace(/-/g,"+").replace(/_/g,"/");const b=atob(x+"=".repeat((4-x.length%4)%4));return Uint8Array.from(b,c=>c.charCodeAt(0))};
const notifSupport=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
const swReady=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,r)=>setTimeout(()=>r(new Error("Uygulama dosyaları henüz hazır değil; sayfayı yenileyip yeniden deneyin.")),8000))]);
async function notifSet(on){
  try{
    const reg=await swReady();let sub=await reg.pushManager.getSubscription();
    if(on){
      if(await Notification.requestPermission()!=="granted")throw new Error("Bildirim izni verilmedi.");
      if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uBytes(CFG.vapidPublicKey)});
      const pr=notifPrefs(),row={endpoint:sub.endpoint,user_id:sbUser.id,prefs:{...pr,off:-new Date().getTimezoneOffset()},weights:{}};
      const {error}=await sb.from("emanet_push").upsert(row,{onConflict:"endpoint"});
      if(error)throw new Error(/emanet_push|relation|schema cache|not find|column/i.test(error.message||"")?"Bildirim tablosu kurulmamış ya da eski; Supabase'de kurulum SQL'inin son hâlini bir kez çalıştırmak gerekiyor.":"Cihaz kaydedilemedi: "+(error.message||"bilinmeyen hata"));
      localStorage.setItem(NK,"1");localStorage.removeItem("emanet-notif-sent");await notifSnap();toast("Gün sonu bildirimi bu cihazda açıldı");
    }else{
      if(sub){try{if(sb)await sb.from("emanet_push").delete().eq("endpoint",sub.endpoint)}catch(e){}await sub.unsubscribe()}
      localStorage.removeItem(NK);localStorage.removeItem("emanet-notif-sent");try{await caches.delete(NK)}catch(e){}
      toast("Gün sonu bildirimi bu cihazda kapatıldı");
    }
  }catch(e){toast(e.message||"Bildirim ayarlanamadı")}
  render();
}
async function notifTest(kind){
  try{await notifSnap();const reg=await swReady();if(!reg.active)throw new Error("Uygulama dosyaları henüz hazır değil.");reg.active.postMessage({type:"gun-sonu",test:true,kind:kind||"daily"});toast("Deneme bildirimi gönderildi")}
  catch(e){toast(e.message||"Deneme bildirimi gönderilemedi")}
}
/* Fiyat alarmı: bir fiyat belirlenen sınırın üstüne çıkınca ya da altına inince bildirim. Sınır yeniden aşılınca yeniden haber verir. */
function alertInstruments(){
  const out=[],seen={},add=(k,n,cur,p)=>{if(!seen[k]&&p>0){seen[k]=1;out.push({k,n,cur,p})}};
  if(market){const g=market.gold||{};[["gram","Gram altın"],["ceyrek","Çeyrek altın"],["yarim","Yarım altın"],["tam","Tam altın"],["cumhuriyet","Cumhuriyet altını"],["ata","Ata altın"],["resat","Reşat altın"],["gumus","Gümüş (gram)"]].forEach(([k,n])=>add("gold:"+k,n,"TRY",+g[k]));
    const f=market.fx||{};add("fx:USD","Dolar","TRY",+f.USD);add("fx:EUR","Euro","TRY",+f.EUR);
    state.portfolios.forEach(p=>p.holdings.forEach(h=>{const sy=(h.symbol||"").toUpperCase().trim();if(!sy||!market.quotes)return;const k=[h.kind+":"+sy].concat(h.kind==="abd"?["hisse:"+sy]:[]).find(x=>market.quotes[x]&&+market.quotes[x].p>0);if(k)add("q:"+k,h.name+" ("+sy+")",market.quotes[k].cur||h.cur,+market.quotes[k].p)}))}
  return out;
}
const alertPrice=k=>{if(!market)return 0;const[a,...r]=k.split(":"),x=r.join(":");return a==="gold"?+(market.gold||{})[x]||0:a==="fx"?+(market.fx||{})[x]||0:+((market.quotes||{})[x]||{}).p||0};
const pnum=v=>fmtN(v,v<10?4:2);
function alertSheet(a){
  const ins=alertInstruments();if(a&&!ins.some(i=>i.k===a.k))ins.unshift({k:a.k,n:a.n,cur:a.cur,p:alertPrice(a.k)});
  if(!ins.length){toast("Fiyatlar henüz gelmedi; biraz sonra yeniden deneyin");return}
  formSheet({title:a?"Alarmı düzenle":"Fiyat alarmı ekle",fields:[
    {id:"k",label:"Hangi fiyat",type:"select",value:a?a.k:ins[0].k,options:ins.map(i=>[i.k,i.n])},
    {id:"op",label:"Ne zaman haber verilsin",type:"seg",value:a?a.op:"gte",options:[["gte","Üstüne çıkınca"],["lte","Altına inince"]]},
    {id:"v",label:"Sınır fiyat",type:"number",big:true,value:a?String(a.v).replace(".",","):"",ph:"0"}],
    extra:`<div class="note" id="alHint"></div>`,
    onOpen:(form,sh)=>{const u=()=>{const i=ins.find(x=>x.k===form.elements.k.value),h=sh.querySelector("#alHint");if(i&&h)h.textContent="Şu anki fiyat: "+pnum(i.p)+" "+i.cur+". Fiyatlar 10 dakikada bir denetlenir; bildirim 08:00–23:00 arasında gelir."};form.addEventListener("change",u);u()},
    onSave:v=>{const x=parseNum(v.v),i=ins.find(q=>q.k===v.k);if(!i)return"Bir fiyat seçin.";if(!(x>0))return"Sınır fiyatı girin.";
      if(v.op==="gte"&&i.p>=x)return"Fiyat zaten bu sınırın üstünde ("+pnum(i.p)+"). Daha yüksek bir sınır girin.";
      if(v.op==="lte"&&i.p<=x)return"Fiyat zaten bu sınırın altında ("+pnum(i.p)+"). Daha düşük bir sınır girin.";
      const d={k:i.k,n:i.n,cur:i.cur,op:v.op,v:x,on:true};if(a)Object.assign(a,d);else state.alerts.push({id:uid(),...d});commit(a?"Alarm güncellendi":"Alarm kuruldu");notifSync(true)},
    onDelete:a?()=>{state.alerts=state.alerts.filter(x=>x!==a);commit("Alarm silindi");notifSync(true)}:null});
}
const alertsOut=()=>(state.alerts||[]).filter(a=>a.on!==false).map(a=>({id:a.id,k:a.k,n:a.n,cur:a.cur,op:a.op,v:a.v}));
function alertsCard(on){
  const al=state.alerts||[];
  return `<section class="card"><div class="sec" style="margin-bottom:4px"><h2>Fiyat alarmları</h2><button class="btn ghost sm" data-act="alert-new">${ic(I.plus,14)}Alarm ekle</button></div>
    ${al.length?`<div class="list">${al.map(a=>{const p=alertPrice(a.k);return li({act:"alert-edit",id:a.id,mark:mkIcon(a.op==="gte"?I.trend:I.sell,a.op==="gte"?"--pos":"--neg"),title:esc(a.n),sub:(a.op==="gte"?"Üstüne çıkınca: ":"Altına inince: ")+pnum(a.v)+" "+esc(a.cur)+(p?" · şimdi "+pnum(p):""),trail:`<span class="chev">${ic(I.right,14)}</span>`})}).join("")}</div>`
      :`<div class="sub">Örneğin “gram altın 7.000’in üstüne çıkınca” ya da “bir fon şu fiyatın altına inince” haber verir.</div>`}
    ${al.length&&!on?`<div class="note warn" style="margin-top:8px">Alarmların gelmesi için bu cihazda bildirimleri açın.</div>`:""}</section>`;
}
function notifCard(){
  const on=notifOnLocal();
  const why=!notifSupport()?"Bu tarayıcı bildirimi desteklemiyor. iPhone ve iPad'de önce Safari'de Paylaş → Ana Ekrana Ekle ile uygulamayı kurun, sonra uygulamanın içinden burayı açın."
    :!cloudOn()?"Bildirim için e-posta ile giriş yapmış olmanız gerekir."
    :!CFG.vapidPublicKey?"Bildirim anahtarı tanımlı değil."
    :Notification.permission==="denied"?"Bu site için bildirim izni kapalı. Telefonun ya da tarayıcının ayarlarından Emanet için bildirime izin verin.":"";
  const p=notifPrefs();
  const tg=(k,label,small)=>`<div class="set-row"><div class="lbl"><b>${label}</b>${small?`<small>${small}</small>`:""}</div><label class="toggle"><input type="checkbox" data-np="${k}" ${p[k]?"checked":""}><span></span></label></div>`;
  const times=[];for(let h=0;h<24;h++)for(const m of ["00","30"])times.push(String(h).padStart(2,"0")+":"+m);
  const sel=(k,opts,val)=>`<select class="inline-in" style="width:auto;font-family:var(--f-body);text-align:left" data-np="${k}" aria-label="${k==="t"?"Bildirim saati":"Eşik"}">${opts.map(([v,l])=>`<option value="${v}" ${String(val)===String(v)?"selected":""}>${l}</option>`).join("")}</select>`;
  return `<section class="card"><div class="set-group">
    <div class="set-row"><div class="lbl"><b>Bildirimler</b><small>Bu cihaza bildirim gönderilsin. Aşağıdaki seçenekler her cihazda ayrı tutulur.</small></div><label class="toggle"><input type="checkbox" id="notifTog" ${on?"checked":""} ${why&&!on?"disabled":""}><span></span></label></div>
    ${why?`<div class="note warn">${why}</div>`:""}
  </div></section>
  ${on?`<section class="card"><h2 style="margin-bottom:4px">Özetler</h2><div class="set-group">
    ${tg("d","Gün sonu özeti","Ana portföyün günlük kâr/zararı; diğer portföyler altında")}
    <div class="set-row"><div class="lbl"><b>Saat</b><small>Özetler bu saatte, fiyatlar güncellendikten hemen sonra gelir</small></div>${sel("t",times.map(x=>[x,x]),p.t)}</div>
    <div class="set-row col"><div class="lbl"><b>Gün içi özetler</b><small>Seçtiğin her saatte portföyün o anki durumu: toplam, günlük değişim, en çok yükselen ve en çok düşen varlık. En çok ${TS_MAX} saat; hafta içi gelir (hafta sonu ayarı açıksa her gün).</small></div>
      <div class="ts-list">${p.ts.map(x=>`<span class="ts-chip">${x}<button type="button" data-tsdel="${x}" aria-label="${x} saatini kaldır">×</button></span>`).join("")}${p.ts.length<TS_MAX?`${sel("tsAdd",[["","+ Saat ekle"],...times.filter(x=>!p.ts.includes(x)&&x!==p.t).map(x=>[x,x])],"")}`:""}</div>
      <div class="ts-quick">${TS_BORSA.every(x=>p.ts.includes(x))?"":`<button type="button" class="btn sm" data-tsset="borsa">${ic(I.clock||I.bell,14)}Borsa açıkken saat başı</button>`}${p.ts.length?`<button type="button" class="btn ghost sm" data-tsset="none">Tümünü kaldır</button>`:""}</div>
      ${TS_BORSA.every(x=>p.ts.includes(x))?`<small class="sub">Borsa saatleri ekli: 10:30–17:30 arası her saat. Fiyatlar 15 dakika gecikmeli geldiği için buçuklarda; kapanışı gün sonu bildirimi anlatır.</small>`:""}</div>
    ${tg("we","Hafta sonu da gönder","Altın, döviz ve kripto hafta sonu da oynar")}
    ${state.portfolios.filter(p=>p.holdings.some(h=>h.kind!=="bes"&&+h.qty>0)).length>1?tg("ps","Portföyler özeti","Gün sonunda ayrı bir bildirim: her portföyün günlük değişimi bir satırda, toplamla birlikte. Açıkken gün sonu bildirimi yalnızca ana portföyü anlatır."):""}
    ${tg("w","Haftalık özet","Her cuma, haftanın değişimi")}
    ${tg("m","Aylık özet","Ayın son günü: gelir, gider, birikim oranı ve portföyün aylık değişimi")}
  </div></section>
  <section class="card"><h2 style="margin-bottom:4px">Uyarılar</h2><div class="set-group">
    <div class="set-row"><div class="lbl"><b>Büyük hareket uyarısı</b><small>Ana portföy gün içinde bu oranda yükselir ya da düşerse akşamı beklemeden haber verir (günde en çok bir kez, 08:00–23:00 arası)</small></div>${sel("bm",[[0,"Kapalı"],[1,"%1"],[1.5,"%1,5"],[2,"%2"],[3,"%3"],[5,"%5"]],p.bm)}</div>
    ${p.bm?`<div class="note">Bu uyarı için portföyünüzün yalnızca yüzde dağılımı (örneğin “%57 gram altın”) hesabınızda saklanır; tutarlar saklanmaz.</div>`:""}
    ${tg("zk","Zekât hatırlatması","Zekât gününden 7 gün ve 1 gün önce, bir de gününde, özet saatinde haber verir. Sunucuya yalnızca tarih gider, tutar gitmez.")}
    ${tg("dv","Borç ve alacak vadesi","Vadeye 3 gün ve 1 gün kala, bir de vade günü, özet saatinde haber verir. Sunucuya yalnızca tarih gider.")}
    ${tg("bu","Bütçe uyarısı","Bir kategoride harcama bütçenin %80’ine ulaşınca ve bütçeyi aşınca, özet saatinde haber verir (ayda her eşik için bir kez).")}
  </div></section>
  ${alertsCard(true)}
  <section class="card"><h2 style="margin-bottom:4px">Deneme</h2><div class="set-group">
    <div class="set-row"><div class="lbl"><small>Bildirimin bu cihazda nasıl görüneceğini şimdi gösterir</small></div><div style="display:flex;gap:6px;flex-wrap:wrap">${[["pulse","Gün içi"],["daily","Gün sonu"],["pfs","Portföyler"],["weekly","Haftalık"],["monthly","Aylık"],["big","Büyük hareket"],["alert","Fiyat alarmı"],["zakat","Zekât"],["vade","Vade"],["butce","Bütçe"]].map(([k,l])=>`<button class="btn sm" data-act="notif-test" data-k="${k}">${l}</button>`).join("")}</div></div>
    <div class="note">Tutarlarınız sunucuya gönderilmez; bildirimin metni bu cihazda hesaplanır. “Tutarları gizle” açıksa yalnızca yüzdeler yazar. Telefon pil tasarrufundaysa bildirim gecikebilir.</div>
  </div></section>`:alertsCard(false)}`;
}

/* ---------- getiri karşılaştırması ----------
   Portföy getirisi "zaman ağırlıklı" hesaplanır: para ekleyip çekmek getiriyi değiştirmez, yalnızca fiyat hareketi ölçülür.
   Günler arası para girişi = maliyet değişimi; satışta elde edilen para maliyet + kâr olduğundan satış kârı ayrıca düşülür.
   Altın ve dolar, her günün kaydındaki gram fiyatı ve kurdan; BIST 100, fiyat görevinin tuttuğu günlük kapanışlardan gelir. */
function histRows(ids,range){
  const by={};
  ids.forEach(id=>histOf(id).forEach(r=>{const o=by[r[0]]=by[r[0]]||{v:0,c:0,usd:r[3],g:r[4]};o.v+=r[1];o.c+=r[2]}));
  let rows=Object.keys(by).sort().map(d=>({d,...by[d]}));
  if(range&&typeof range==="object")rows=rows.filter(r=>r.d>=range.from&&r.d<=range.to);
  else if(range&&range!=="all"){const from=addDays(todayISO(),-range);rows=rows.filter(r=>r.d>=from)}
  return rows;
}
function benchAt(d){const x=bench&&bench.xu100;if(!x)return 0;for(let i=0;i<8;i++){const v=+x[addDays(d,-i)];if(v>0)return v}return 0}
function ufeLevel(d){
  if(!ufe||!ufe.idx)return null;
  const L=ufe.latest||Object.keys(ufe.idx).sort().pop(),gl=ufeAt(L)/(ufeAt(prevMonth(L+"-15"))||ufeAt(L));
  const mdiff=(a,b)=>(+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7));
  const at=ym=>ufeAt(ym)||(ym>L?ufeAt(L)*Math.pow(gl,mdiff(L,ym)):0);
  const ym=d.slice(0,7),v0=at(prevMonth(d)),v1=at(ym);if(!v0||!v1)return null;
  return{v:v0*Math.pow(v1/v0,(+d.slice(8))/dim(+ym.slice(0,4),+ym.slice(5,7))),est:ym>L};
}
/* TÜFE düzeyi: aylık değişimler zincirlenir; ay içinde gün oranında ilerler. Açıklanmamış aylar son ayın hızıyla tahmin edilir. */
function tufeLevel(d){
  if(!tufe||!tufe.m)return null;
  const ks=Object.keys(tufe.m).sort(),L=tufe.latest||ks[ks.length-1],first=ks[0];
  const ym=d.slice(0,7);if(ym<first)return null;
  const rate=k=>k<=L?(tufe.m[k]!=null?+tufe.m[k]:null):+tufe.m[L];
  let lv=100,k=first;while(k<ym){const r=rate(k);if(r==null)return null;lv*=1+r/100;k=nextMonth(k)}
  const r=rate(ym);if(r==null)return null;
  return{v:lv*Math.pow(1+r/100,(+d.slice(8))/dim(+ym.slice(0,4),+ym.slice(5,7))),est:ym>L};
}
const nextMonth=ym=>{let y=+ym.slice(0,4),m=+ym.slice(5,7)+1;if(m>12){m=1;y++}return y+"-"+String(m).padStart(2,"0")};
function bAt(key,d){const x=bench&&bench[key];if(!x)return 0;for(let i=0;i<8;i++){const v=+x[addDays(d,-i)];if(v>0)return v}return 0}
/* Karşılaştırılan her seçeneğin bir gündeki TL değeri */
const BENCH=[
  {k:"g",n:"Gram altın",c:"--c1",at:(d,r)=>{const o=bAt("xau",d),u=bAt("usd",d);return o&&u?o*u/31.1035:(r&&r.g)||0}},
  {k:"usd",n:"Dolar",c:"--c3",at:(d,r)=>bAt("usd",d)||(r&&r.usd)||0},
  {k:"eur",n:"Euro",c:"--c10",at:d=>bAt("eur",d)},
  {k:"xag",n:"Gram gümüş",c:"--c7",at:d=>{const o=bAt("xag",d),u=bAt("usd",d);return o&&u?o*u/31.1035:0}},
  {k:"xu",n:"BIST 100",c:"--c2",at:d=>bAt("xu100",d)},
  {k:"spx",n:"S&P 500 (TL)",c:"--c8",at:d=>{const o=bAt("spx",d),u=bAt("usd",d);return o&&u?o*u:0}},
  {k:"tufe",n:"Enflasyon",c:"--c4",at:d=>{const t=tufeLevel(d);return t?t.v:0},infl:true}
];
function benchCalc(ids,range){
  const rows=histRows(ids,range);if(rows.length<2)return null;
  const a=rows[0],z=rows[rows.length-1];
  const sellPL={};state.portfolios.filter(p=>ids.includes(p.id)).forEach(p=>p.holdings.forEach(h=>(h.trades||[]).forEach(t=>{if(t.type==="sell"&&t.date&&t.pl!=null)sellPL[t.date]=(sellPL[t.date]||0)+(+t.pl||0)*rate(h.cur)})));
  const sd=Object.keys(sellPL);
  let idx=1;const pfLine=[{d:a.d,v:0}];
  for(let i=1;i<rows.length;i++){const p=rows[i-1],r=rows[i];if(p.v>0){
    let F=r.c-p.c;sd.forEach(d=>{if(d>p.d&&d<=r.d)F-=sellPL[d]});
    const g=(r.v-F)/p.v;if(g>0&&isFinite(g))idx*=g}
    pfLine.push({d:r.d,v:(idx-1)*100})}
  const items=[{k:"pf",n:"Portföy",c:"--accent",v:(idx-1)*100,line:pfLine}];
  BENCH.forEach(B=>{const x0=B.at(a.d,a),x1=B.at(z.d,z);if(!(x0>0&&x1>0))return;
    items.push({k:B.k,n:B.n,c:B.c,infl:B.infl,v:(x1/x0-1)*100,line:rows.map(r=>{const x=B.at(r.d,r);return{d:r.d,v:x>0?(x/x0-1)*100:null}})})});
  const t0=tufeLevel(a.d),t1=tufeLevel(z.d);
  return{from:a.d,to:z.d,days:daysBetween(a.d,z.d),items,est:!!((t0&&t0.est)||(t1&&t1.est)),start:a.v};
}
/* Çizgi grafik: her seçeneğin dönem başından bu yana % değişimi; seçili olan öne çıkar */
function benchChart(b,sel){
  const W=320,H=130,P=6,all=b.items.flatMap(i=>i.line.map(p=>p.v).filter(v=>v!=null));
  let lo=Math.min(0,...all),hi=Math.max(0,...all);if(hi-lo<1){hi+=.5;lo-=.5}
  const n=b.items[0].line.length,x=i=>P+(W-2*P)*(n>1?i/(n-1):0),y=v=>P+(H-2*P)*(1-(v-lo)/(hi-lo));
  const path=it=>{let d="",pen=false;it.line.forEach((p,i)=>{if(p.v==null){pen=false;return}d+=(pen?"L":"M")+x(i).toFixed(1)+" "+y(p.v).toFixed(1);pen=true});return d};
  const order=b.items.slice().sort((p,q)=>(p.k===sel)-(q.k===sel)||(p.k==="pf")-(q.k==="pf"));
  return `<svg class="bn-ch" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Dönem boyunca getiri çizgileri">
    <line x1="0" x2="${W}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}" class="bn-0"/>
    ${order.map(it=>`<path d="${path(it)}" fill="none" stroke="var(${it.c})" class="${it.k==="pf"?"pf ":""}${sel&&it.k===sel?"on":sel&&it.k!=="pf"?"dim":""}" vector-effect="non-scaling-stroke"/>`).join("")}
  </svg><div class="bn-ax"><span>${fmtDate(b.from)}</span><span>${fmtDate(b.to)}</span></div>`;
}
function benchCard(ids){
  const range=view.hRange||90,b=benchCalc(ids,range);
  const segR=`<div class="seg" role="group" aria-label="Dönem">${[[30,"1A"],[90,"3A"],[365,"1Y"],["all","Tümü"]].map(([k,l])=>`<button data-act="hrange" data-k="${k}" aria-pressed="${String(range)===String(k)}">${l}</button>`).join("")}</div>`;
  if(!b)return `<section class="card side adv"><div class="sec"><h2>Getiri karşılaştırması</h2></div><div class="sub" style="margin-top:6px">Karşılaştırma için en az iki ayrı günün kaydı gerekir. Uygulamayı açtığınız her gün portföy değeri kaydedilir; ${histRows(ids,"all").length>=2?"daha uzun bir dönem seçerseniz görünür.":"yarından itibaren burada görünür."}</div>${histRows(ids,"all").length>=2?`<div style="margin-top:10px">${segR}</div>`:""}</section>`;
  const sel=b.items.some(i=>i.k===view.bnSel)?view.bnSel:null;
  const it=b.items.slice().sort((x,y)=>y.v-x.v),mx=Math.max(...it.map(i=>Math.abs(i.v)),.01);
  const pf=b.items[0],inf=b.items.find(i=>i.infl),alt=it.filter(i=>i.k!=="pf"&&!i.infl),best=alt[0],S0=b.start;
  const pts=v=>fmtN(Math.abs(v),1)+" puan",amt=v=>S().hide?"••••":fmt(S0*(1+v/100),null,{dec:0});
  let verdict="";
  if(best)verdict=pf.v>=best.v?`Portföyünüz bu dönemde karşılaştırılan seçeneklerin hepsinden iyi getirdi; en yakını ${best.n} (${pts(pf.v-best.v)} geride).`:`Bu dönemin en iyisi ${best.n} oldu; portföyünüz ondan ${pts(best.v-pf.v)} geride kaldı. Dönem başındaki ${amt(0)} ${best.n} olarak dursaydı bugün ${amt(best.v)} olurdu, portföyde ${amt(pf.v)} oldu.`;
  const real=inf?((1+pf.v/100)/(1+inf.v/100)-1)*100:null;
  return `<section class="card side adv"><div class="sec" style="margin-bottom:10px;flex-wrap:wrap"><h2>Getiri karşılaştırması</h2>${segR}</div>
    ${b.items[0].line.length>=3?benchChart(b,sel):""}
    <div class="bn" role="list">${it.map(i=>`<button class="bn-row ${i.k==="pf"?"me":""} ${sel===i.k?"on":""}" role="listitem" data-act="bnsel" data-k="${i.k}" style="--bc:var(${i.c})" aria-pressed="${sel===i.k}"><span class="bn-n"><i class="bn-dot"></i>${i.n}</span><span class="bn-bar" aria-hidden="true"><i class="${i.v<0?"neg":""}" style="width:${Math.max(2,Math.abs(i.v)/mx*100).toFixed(1)}%"></i></span><b class="num ${i.v>=0?"pos-t":"neg-t"}">${fmtPct(i.v)}</b><small class="bn-a num">${amt(i.v)}</small></button>`).join("")}</div>
    ${verdict?`<p class="bn-v">${verdict}${real!=null?` Enflasyondan (TÜFE) arındırılmış getiriniz <b class="${real>=0?"pos-t":"neg-t"}">${fmtPct(real)}</b>.`:""}</p>`:""}
    <div class="sub">${fmtDate(b.from)} – ${fmtDate(b.to)} · ${b.days} gün. Sağdaki tutarlar, dönem başındaki ${amt(0)} o seçenekte dursaydı bugün ne olacağını gösterir. Para ekleyip çekmeniz getiriyi değiştirmez; yalnızca fiyat hareketi ölçülür.${b.est?" Son ayların enflasyonu henüz açıklanmadığı için tahminidir.":""} Bir satıra dokunarak çizgisini öne çıkarın.</div></section>`;
}

/* ---------- gelir-gider: arama ve süzme ---------- */
/* bir kategorinin bu ayki alt kategori dağılımı: "Elektrik ₺850 · Su ₺320 · Diğer ₺200" (alt kategorili kayıt yoksa boş) */
function subSplit(c,m){const by={};let any=false;monthTx(m).forEach(t=>{if(t.type!=="out"||t.cat!==c)return;const k=t.sub||"";if(k)any=true;by[k]=(by[k]||0)+toBase(t.amount,t.cur)});
  if(!any)return"";const l=Object.entries(by).sort((a,b)=>(!a[0])-(!b[0])||b[1]-a[1]);
  return `<div class="subsplit">${l.map(([k,v])=>`<span>${esc(k||"Diğer")} <b class="num">${fmt(v,null,{dec:0})}</b></span>`).join("")}</div>`}
function txRow(t){const card=t.type==="card"?cardById(t.card):null,mc=t.method&&cardById(t.method),inc=t.type==="in",cp=t.type==="card",sv=t.type==="save",g=sv&&t.goal&&(state.goals||[]).find(x=>x.id===t.goal);
  return li({act:"edit-tx",id:t.id,mark:mkIcon(cp?I.card:catIcon(t.cat),cp?"--c2":catColor(t.cat)),title:cp?"Kart ödemesi":esc(t.cat)+(t.sub?` <span class="sub-cat">· ${esc(t.sub)}</span>`:""),
    sub:[sv?"Tasarruf"+(g?" · "+esc(g.name):"")+(t.buy?" · portföye alındı":""):"",cp?(card?cardTag(card):"kart"):"",mc?cardTag(mc):"",t.inst?"Taksit "+t.inst:"",t.rid?"Sabit":"",esc(t.note||"")].filter(Boolean).join(" · "),
    amount:(inc?"+":cp||sv?"":"−")+fmt(t.amount,t.cur),cls:inc?"pos-t":""})}
function txMatch(){
  const q=trLow((view.txQ||"").trim()),cat=view.txCat||"",ty=view.txType||"all",pay=state.cards.length?view.txPay||"":"";
  const dq=q.replace(/[.\s₺]/g,"").replace(",","."),isNum=/^\d+(\.\d+)?$/.test(dq);
  const list=(q?state.tx:monthTx(view.month)).filter(t=>{
    if(ty!=="all"&&!(ty==="out"?(t.type==="out"||t.type==="card"):t.type===ty))return false;
    if(cat&&t.cat!==cat)return false;
    // ödeme şekli: nakit = kartsız gider; kart = o kartla yapılan gider ve o kartın borç ödemesi
    if(pay==="cash"&&!(t.type==="out"&&!t.method))return false;
    if(pay==="cards"&&!((t.type==="out"&&t.method)||t.type==="card"))return false;
    if(pay&&pay!=="cash"&&pay!=="cards"&&!(t.method===pay||(t.type==="card"&&t.card===pay)))return false;
    if(!q)return true;
    const c=cardById(t.card)||cardById(t.method);
    if(trLow([t.cat,t.sub,t.note,c&&c.name,fmtDate(t.date),t.type==="card"?"kart ödemesi":t.type==="save"?"tasarruf":""].filter(Boolean).join(" ")).includes(q))return true;
    return isNum&&String(+t.amount).startsWith(String(+dq));
  }).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  return{list,q,active:!!(q||cat||pay)};
}
function txList(){
  const {list,q,active}=txMatch();
  if(!list.length)return `<div class="empty">${emptyIc(active?I.search:I.akis)}<b>${active?"Eşleşen işlem yok":"Bu ay kayıt yok"}</b>${active?"Aramayı, kategori ya da ödeme seçimini değiştirin.":"Gelir, gider ya da tasarruf ekleyin; fişin fotoğrafından da doldurabilirsiniz."}${active?"":emptyBtn("tx-add","İşlem ekle")}</div>`;
  let i=0,o=0,sv=0;list.forEach(t=>{const v=toBase(t.amount,t.cur);if(t.type==="in")i+=v;else if(t.type==="out")o+=v;else if(t.type==="save")sv+=v});
  const N=200,groups={};list.slice(0,N).forEach(t=>(groups[t.date]=groups[t.date]||[]).push(t));
  return (active?`<div class="tx-sum"><span>${q?"Tüm aylarda ":""}<b>${list.length}</b> işlem</span>${o?`<span>Gider <b class="num">${fmt(o)}</b></span>`:""}${i?`<span>Gelir <b class="num pos-t">${fmt(i)}</b></span>`:""}${sv?`<span>Tasarruf <b class="num">${fmt(sv)}</b></span>`:""}<button class="btn ghost sm" data-act="txclear">Temizle</button></div>`:"")
    +Object.entries(groups).map(([d,ts])=>`<div class="label" style="margin-top:10px">${fmtDate(d)}</div><div class="list">${ts.map(txRow).join("")}</div>`).join("")
    +(list.length>N?`<div class="sub" style="margin-top:8px">İlk ${N} işlem gösteriliyor; aramayı daraltın.</div>`:"");
}
function txFilterBar(){
  const cats=[...new Set([...CATS.out,...CATS.in,...CATS.save,...state.tx.map(t=>t.cat).filter(Boolean)])];
  return `<div class="txf"><label class="search">${ic(I.search,18)}<span class="sr">İşlemlerde ara</span><input id="txQ" type="search" enterkeyhint="search" placeholder="Not, kategori ya da tutar ara" value="${esc(view.txQ||"")}" autocomplete="off"></label>
    <select id="txCat" aria-label="Kategoriye göre süz"><option value="">Tüm kategoriler</option>${cats.map(c=>`<option value="${esc(c)}" ${view.txCat===c?"selected":""}>${esc(c)}</option>`).join("")}</select>
    ${state.cards.length?`<select id="txPay" aria-label="Ödeme şekline göre süz"><option value="">Tüm ödemeler</option>${[["cash","Nakit / banka kartı"],["cards","Tüm kredi kartları"],...state.cards.map(c=>[c.id,"Kart · "+c.name])].map(([k,l])=>`<option value="${k}" ${view.txPay===k?"selected":""}>${esc(l)}</option>`).join("")}</select>`:""}</div>`;
}
/* grafik etkileşimleri: yeniden çizim olmadan, yalnızca ilgili öğeler güncellenir */
function histScrub(e){
  const w=e.target.closest&&e.target.closest(".hist-wrap");if(!w)return;
  const pts=JSON.parse(w.dataset.pts||"[]");if(!pts.length)return;
  const r=w.getBoundingClientRect(),fx=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
  let b=pts[0];for(const p of pts)if(Math.abs(p[0]-fx)<Math.abs(b[0]-fx))b=p;
  const c=w.querySelector(".hcur");c.hidden=false;c.style.left=(b[0]*100)+"%";c.querySelector(".hd").style.top=(b[1]*100)+"%";
  const t=c.querySelector(".ht");t.textContent=b[2]+" · "+b[3];t.classList.toggle("left",b[0]>.6);
}
document.addEventListener("pointermove",histScrub);
document.addEventListener("pointerdown",histScrub);
document.addEventListener("pointerout",e=>{const w=e.target.closest&&e.target.closest(".hist-wrap");if(w&&!w.contains(e.relatedTarget)){const c=w.querySelector(".hcur");if(c)c.hidden=true}});
document.addEventListener("click",e=>{const q=e.target.closest("[data-tsset]");if(!q)return;const p=notifPrefs();
  notifPrefSet("ts",q.dataset.tsset==="none"?[]:[...new Set([...p.ts,...TS_BORSA.filter(x=>x!==p.t)])].sort().slice(0,TS_MAX))});
document.addEventListener("click",e=>{const b=e.target.closest("[data-tsdel]");if(!b)return;const p=notifPrefs();notifPrefSet("ts",p.ts.filter(x=>x!==b.dataset.tsdel))});
document.addEventListener("click",e=>{const b=e.target.closest("[data-taxrep]");if(!b)return;closeSheet();view.taxPf=b.dataset.taxrep;view.rpMode="vergi";view.rpYear=+todayISO().slice(0,4);view.tab="rapor";render();window.scrollTo(0,0)});
document.addEventListener("click",e=>{
  const dn=e.target.closest&&e.target.closest("[data-dn]");
  if(dn){const row=dn.closest(".donut-row");if(!row)return;const info=JSON.parse(row.dataset.dinfo),i=+dn.dataset.dn,on=row.dataset.sel!==String(i);
    row.dataset.sel=on?String(i):"";row.classList.toggle("sel",on);
    row.querySelectorAll("[data-dn]").forEach(x=>x.classList.toggle("on",on&&x.dataset.dn===String(i)));
    const d=on?info[i]:info[info.length-1],l=row.querySelector(".ctr-l"),v=row.querySelector(".ctr-v");
    l.textContent=on?d[0].replace(/\s*\(.*\)/,"").slice(0,14)+" "+d[1]:"Toplam";v.textContent=d[2];return}
  const fb=e.target.closest&&e.target.closest(".fbar");
  if(fb){const box=fb.closest(".flow-box"),on=!fb.classList.contains("on");box.querySelectorAll(".fbar").forEach(x=>x.classList.toggle("on",on&&x===fb));box.classList.toggle("sel",on);
    const tip=box.querySelector(".flow-tip");if(tip)tip.textContent=on?fb.dataset.fl:"";return}
});
document.addEventListener("change",e=>{if(e.target.id==="tgAdd"){view.tgAdd=e.target.value;render()}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="tgAdd"){e.preventDefault();view.tgAdd=e.target.value;render()}});
document.addEventListener("input",e=>{if(e.target.id==="txQ"){view.txQ=e.target.value;const l=$("#txList");if(l)l.innerHTML=txList()}});
document.addEventListener("change",e=>{
  if(e.target.id==="txCat"){view.txCat=e.target.value;render()}
  if(e.target.id==="txPay"){view.txPay=e.target.value;render()}
  if(e.target.dataset&&e.target.dataset.np==="tsAdd"){const v=e.target.value;if(v){const p=notifPrefs();notifPrefSet("ts",[...p.ts,v].sort())}return}
  if(e.target.dataset&&e.target.dataset.np){const k=e.target.dataset.np;notifPrefSet(k,e.target.type==="checkbox"?e.target.checked:k==="bm"?+e.target.value:e.target.value)}
  if(e.target.id==="useLimit"){const v=+e.target.value;S().useLimit=v||undefined;commit(v?"Günlük sınır "+v+" dakika":"Kullanım sınırı kapatıldı");usageCheck();return}
  if(e.target.id==="lockDelay"){const c=lockCfg();if(c){c.delay=+e.target.value;lockSave(c);toast("Kaydedildi")}return}
  if(e.target.id==="lockBio"){lockBio(e.target.checked);return}
  if(e.target.id==="psMove"){S().psMove=e.target.checked;commit(e.target.checked?"Piyasa şeridi kayacak":"Piyasa şeridi sabit");return}
  if(e.target.id==="pfTint"){S().pfTint=e.target.checked;commit(e.target.checked?"Kart rengi kişiye göre":"Kart rengi tek renk");return}
  if(e.target.id==="simpleView"){S().simple=e.target.checked;commit(e.target.checked?"Sade görünüm açıldı":"Ayrıntılı görünüm açıldı");return}
  if(e.target.id==="autoDark"){S().theme=e.target.checked?"system":"light";commit()}
  if(e.target.id==="notifTog"){e.target.disabled=true;notifSet(e.target.checked)}
});

function debtRow(d){
  const left=debtLeft(d),tot=+d.amount||0,pct=tot?(tot-left)/tot*100:0,lent=d.dir==="lent";
  let st="";
  if(left<=0)st=`<span class="pill pos">Kapandı</span>`;
  else if(d.due){const n=daysBetween(todayISO(),d.due);st=n<0?`<span class="pill neg">${-n} gün gecikti</span>`:n<=14?`<span class="pill warn">${n} gün kaldı</span>`:`<span class="pill">${fmtDate(d.due)}</span>`}
  const po=state.portfolios.length>1&&d.pf?state.portfolios.find(p=>p.id===d.pf):null,pf=po?po.name:"",pc=po?pfColor(po):null;
  return li({act:"open-debt",id:d.id,rowCls:"d-row "+(lent?"d-lent":"d-owe"),style:pc?`--pc:var(${pc})`:"",mark:mk(esc((d.person||"?").trim().slice(0,1).toUpperCase()),pc||(lent?"--pos":"--neg")),title:esc(d.person),
    sub:`<span class="dtag">${lent?"Alacak":"Borç"}</span>`+(pf?` <span class="ptag">${esc(pf)}</span>`:"")+" · "+fmt(tot-left,d.cur)+" / "+fmt(tot,d.cur)+" ödendi"+(isG(d.cur)&&left>0&&rate(d.cur)?" · ≈ "+fmt(toBase(left,d.cur),null,{dec:0}):""),
    extra:`<div class="share"><i style="width:${pct}%;background:var(${lent?"--pos":"--neg"})"></i></div>`,amount:fmt(left,d.cur),trail:st});
}
function rBorc(){
  const bp=view.debtPf&&view.debtPf!=="all"&&state.portfolios.some(p=>p.id===view.debtPf)?view.debtPf:null;
  const inPf=d=>!bp||(d.pf||(mainPf()||{}).id)===bp;
  const list=state.debts.filter(d=>d.dir===view.debtDir&&inPf(d)).sort((a,b)=>(debtLeft(b)>0)-(debtLeft(a)>0)||(a.due||"9").localeCompare(b.due||"9"));
  const recv=debtSum("lent",bp),pay=debtSum("borrowed",bp);
  return `
  ${state.portfolios.length>1?`<div class="chips" role="group" aria-label="Portföy filtresi"><button class="chip" data-act="dpf" data-k="all" aria-pressed="${!bp}">Tümü</button>${state.portfolios.map(p=>`<button class="chip" data-act="dpf" data-k="${p.id}" aria-pressed="${bp===p.id}">${esc(p.name)}</button>`).join("")}</div>`:""}
  <section class="hero flat"><div class="trio" style="border:0;padding:0;grid-template-columns:1fr 1fr 1fr">
    <div><span class="label">Alacaklarım</span><div class="v pos-t">${fmt(recv)}</div></div>
    <div><span class="label">Borçlarım</span><div class="v neg-t">${fmt(pay)}</div></div>
    <div><span class="label">Fark</span><div class="v">${fmt(recv-pay)}</div></div>
  </div></section>
  <div class="seg full" role="group">${[["lent","Verdiğim borçlar"],["borrowed","Aldığım borçlar"]].map(([k,l])=>`<button data-act="ddir" data-k="${k}" aria-pressed="${view.debtDir===k}">${l}</button>`).join("")}</div>
  <section class="card">${list.length?`<div class="list">${list.map(debtRow).join("")}</div>`:`<div class="empty">${emptyIc(I.borc)}<b>${view.debtDir==="lent"?"Verdiğiniz bir borç yok":"Aldığınız bir borç yok"}</b>Kişiyi, tutarı ve vadeyi girin; ödemeleri parça parça işleyin.</div>`}</section>`;
}

/* zekât · tümü: her portföy ayrı satırda (toplanmaz): altın karşılığı, nisaba göre ilerleme, zekât ve havl */
function zAllCard(){const s=S(),gT=v=>s.hide?"••":fmtN(v,2)+" g",ows=owners();
  const rows=state.portfolios.map(p=>({p,z:zakat(p.id)}));
  return `<section class="card"><div class="sec" style="margin-bottom:6px"><h2>Portföylerin zekât durumu</h2><span class="sub">nisap ${fmtN(s.nisabGram)} g</span></div>
    <div class="zall">${rows.map(({p,z})=>{const pc=s.nisabGram>0?z.netGram/s.nisabGram*100:0,st=!z.gold.gram?"Fiyat bekleniyor":z.reached?(z.left>0?"Zekât "+money(z.left):"Bu dönem ödendi"):"Nisaba "+gT(Math.max(0,s.nisabGram-z.netGram))+" kaldı";
      return `<button class="zall-r${z.reached?" on":""}" data-act="zowner" data-k="${p.id}">
        <span class="zall-h"><b>${esc(p.name)}${ows.length>1?` <small>${esc(ownerOf(p))}</small>`:""}</b><span class="num">${z.gold.gram?gT(z.netGram):"—"}</span></span>
        <span class="bar" aria-hidden="true"><i style="width:${Math.min(100,Math.max(0,pc))}%"></i></span>
        <span class="zall-s"><span>%${fmtN(pc,0)}${z.reached?" · nisaba ulaştı":""} · ${s.hide?"••":fmt(z.net)}</span><span class="${z.reached&&z.left>0?"neg-t":""}">${st}${z.hawl?" · "+z.hawl.left+" gün":""}</span></span></button>`}).join("")}</div>
    <p class="kr-sum">Her portföyün zekâtı ayrı hesaplanır; burada toplanmaz. Ayrıntısı için bir portföye dokun.</p></section>`}
function rZekat(){
  const z=zakat(),s=S(),g=z.gold,ows=owners();
  const autoFresh=AUTO()&&market.updatedAt&&(Date.now()-new Date(market.updatedAt))<4*864e5;
  const stale=!autoFresh&&(!s.ratesUpdated||daysBetween(s.ratesUpdated,todayISO())>7);
  const gTxt=v=>s.hide?"••":fmtN(v,2)+" g";
  return `
  ${state.portfolios.length>1?`<div class="chips" role="group" aria-label="Hangi portföyün zekâtı"><button class="chip" data-act="zowner" data-k="__all" aria-pressed="${view.zOwner==="__all"}">Tümü</button>${state.portfolios.map(p=>`<button class="chip" data-act="zowner" data-k="${p.id}" aria-pressed="${view.zOwner!=="__all"&&z.owner===p.id}">${esc(p.name)}${ows.length>1?" · "+esc(ownerOf(p)):""}</button>`).join("")}</div>
  <div class="sub" style="margin-top:-6px">Her portföyün zekâtı, nisabı ve zekât günü ayrı hesaplanır.${s.zakatRecv||s.zakatDebt?" Borç ve alacaklar, kaydederken seçtiğiniz portföyün hesabına girer.":""}</div>`:""}
  ${!g.gram?`<div class="note warn">Nisabı hesaplamak için altın lira fiyatlarını girin. <button class="btn ghost sm" data-act="rates" style="padding:0;color:inherit;text-decoration:underline">Fiyatları gir</button></div>`
    :stale?`<div class="note warn">Altın ve kur fiyatları ${s.ratesUpdated?fmtDate(s.ratesUpdated)+" tarihinden beri":"bir süredir"} güncellenmedi. <button class="btn ghost sm" data-act="rates" style="padding:0;color:inherit;text-decoration:underline">Güncelle</button></div>`:""}
  ${view.zOwner==="__all"&&state.portfolios.length>1?zAllCard():`
  <section class="hero flat zhero">
    <div class="zh-top"><div class="zh-t"><span class="label">${z.reached?(z.hawl?"Bu dönem ödenecek zekât":"Nisaba ulaşıldı · tahmini zekât"):"Zekât durumu"}</span>
      <div class="big"${g.gram&&z.reached?` data-cnt="z:${z.owner}" data-v="${z.left}"`:""}>${!g.gram?"Fiyat bekleniyor":z.reached?money(z.left):"Nisap altında"}</div>
      <div class="sub">${!g.gram?"":z.reached?`Toplam ${fmt(z.due)} · ödenen ${fmt(z.paid)}`:`Nisaba ${gTxt(Math.max(0,s.nisabGram-z.netGram))} altın karşılığı kaldı`}</div></div>
      ${!g.gram?"":z.reached&&z.due>0?(()=>{const pc=Math.min(100,z.paid/z.due*100);return ringSvg([{v:Math.min(z.paid,z.due),c:z.left>0?"--accent":"--pos"},{v:Math.max(0,z.due-z.paid),c:"--surface-2"}],{size:92,w:9,round:true,c1:"%"+fmtN(pc,0),c2:z.left>0?"verildi":"tamam",label:"Zekâtın yüzde "+fmtN(pc,0)+" kadarı verildi"})})()
        :(()=>{const pc=Math.min(100,z.netGram/s.nisabGram*100);return ringSvg([{v:pc,c:"--accent"},{v:100-pc,c:"--surface-2"}],{size:92,w:9,round:true,c1:"%"+fmtN(pc,0),c2:"nisap",label:"Nisabın yüzde "+fmtN(pc,0)+" kadarı"})})()}</div>
    <div class="trio"><div><span class="label">Tabi varlık</span><div class="v">${gTxt(z.netGram)}</div></div><div><span class="label">Nisap</span><div class="v">${fmtN(s.nisabGram)} g</div></div><div><span class="label">Havl</span><div class="v">${z.hawl?z.hawl.left+" gün":"—"}</div></div></div>
  </section>
  ${(()=>{const c=g.coin;if(!c||!(c.v>0))return"";const f=c.v/15/100;
    return foldCard("zfels",`<section class="card fels"><div class="sec" style="margin-bottom:6px"><h2>Bir fels</h2><span class="sub">${esc(c.n)}</span></div>
      <div class="fels-v"><b class="num">${fmt(f,"TRY",{dec:2,show:true})}</b><span class="sub">Bu tutardan aşağı alışveriş caiz olmaz.</span></div>
      <p class="sub" style="margin:8px 0 0;line-height:1.5">Bir felsin kıymeti, en ucuz altın liranın kıymetinin on beşte biri kadar kuruştur. Bugün altın lira ${fmt(c.v,"TRY",{show:true})} → ${fmtN(c.v/15,0)} kuruş = <b>${fmt(f,"TRY",{dec:2,show:true})}</b>. Daha ucuz bir şey alınacaksa, birkaç tane alıp ya da yanına başka bir şey ekleyip toplamı bu tutarın üstüne çıkarmak gerekir. <i>(Se'âdet-i Ebediyye)</i></p></section>`,`<span class="sub num">${fmt(f,"TRY",{dec:2,show:true})}</span>`)})()}
  <div class="grid2">
  ${foldCard("zdokum",`<section class="card"><h2 style="margin-bottom:8px">Hesap dökümü</h2><div class="kv">
    ${Object.entries(z.byKind).map(([k,v])=>`<div><span>${esc(k==="__cash"?CASH_LBL:(KINDS[k]||k))}</span><span>${fmt(v)}</span></div>`).join("")||(z.cash?"":`<div><span>Zekâta tabi varlık</span><span>${fmt(0)}</span></div>`)}
    ${z.cash?`<div><span>Nakit (bütçe bakiyesi)</span><span class="${z.cash<0?"neg-t":""}">${fmt(z.cash)}</span></div>`:""}
    ${s.zakatRecv?`<div><span>Tahsili umulan alacaklar</span><span class="pos-t">+${fmt(z.recv)}</span></div>`:""}
    ${s.zakatDebt?`<div><span>Borçlar</span><span class="neg-t">−${fmt(z.debt)}</span></div>`:""}
    <div class="total"><span>Net (TL karşılığı)</span><span>${fmt(z.net)}</span></div>
    <div><span>Gram altın fiyatı${g.coin?` (${esc(g.coin.n)} ÷ 7,2${AUTO()&&market.gold&&+market.gold[g.coin.k]>0?", "+marketWhen():""})`:""}</span><span>${g.gram?fmt(g.gram,"TRY",{dec:2,show:true}):"—"}</span></div>
    <div class="total"><span>Altın karşılığı</span><span>${g.gram?gTxt(z.netGram):"—"}</span></div>
    <div><span>Nisap (${fmtN(s.nisabGram)} g)</span><span>${g.gram?fmt(z.nisab):"—"}</span></div>
    <div class="total"><span>Zekât (%2,5)</span><span>${fmt(z.due)}</span></div>
  </div></section>`,`<span class="sub num">net ${S().hide?"••":fmt(z.net,null,{dec:0})}</span>`)}
  <section class="card side" style="display:flex;flex-direction:column;gap:10px"><h2>Hicri yıl (havl)</h2>
    ${z.hawl?`<div class="kv"><div><span>Dönem başı</span><span style="font-family:var(--f-body)">${fmtH(z.hawl.start)}<br><small class="sub">${fmtDate(z.hawl.start)}</small></span></div><div><span>Zekât günü</span><span style="font-family:var(--f-body)">${fmtH(z.hawl.next)}<br><small class="sub">${fmtDate(z.hawl.next)}</small></span></div><div><span>Kalan</span><span>${z.hawl.left} gün</span></div></div>
    <div class="bar"><i style="width:${Math.min(100,Math.max(0,(z.hawl.total-z.hawl.left)/z.hawl.total*100))}%"></i></div>
    <div class="sub">Bugün ${fmtH(todayISO())}. Zekât günü her yıl aynı hicri tarihte döner.</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-act="zset">Tarihi değiştir</button><button class="btn sm danger" data-act="hawl-clear">Tarihi kaldır</button></div>`
    :`<div class="sub">${z.reached?"Varlığınız nisabı aştı ama zekât günü belirlenmedi. Nisaba ulaştığınız hicri tarihi girin; bir hicri yıl dolunca zekât vacip olur.":"Nisaba ulaşmadığınız için zekât günü yok. Nisaba ulaştığınızda buradan başlatın."}</div>
    <div class="sub">Bugün ${fmtH(todayISO())}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${z.reached?`<button class="btn sm primary" data-act="hawl-today">Bugünü zekât günü yap</button>`:""}<button class="btn sm" data-act="zset">Tarih gir</button></div>`}
  </section>
  </div>
  <section class="card side"><div class="sec" style="margin-bottom:6px"><h2>Ödenen zekâtlar</h2><button class="btn ghost sm noprint" data-act="zakat-pay">${ic(I.plus,14)}Ödeme ekle</button></div>
    ${z.reached&&z.due>0?(()=>{const pc=Math.min(100,z.paid/z.due*100),per=z.hawl?state.zakatPaid.filter(p=>p.pf===z.owner&&p.date>=z.hawl.start&&p.date<z.hawl.next):[],by={};
      per.forEach(p=>{const k=(p.note||"").trim()||"Not yok";by[k]=(by[k]||0)+toBase(p.amount,p.cur)});const L=Object.entries(by).sort((a,b)=>b[1]-a[1]);
      return `<div class="zpay"><div class="zpay-h"><span>Bu dönem verilen <b class="num">${money(z.paid)}</b> / ${money(z.due)}</span><span class="${z.left>0?"":"pos-t"}">${z.left>0?"kalan "+money(z.left):"tamamlandı"}</span></div>
        ${L.length?`<div class="zpay-to">${L.map(([k,v])=>`<span>${esc(k)} <b class="num">${money(v)}</b></span>`).join("")}</div>`:""}</div>`})():""}
    ${state.zakatPaid.some(p=>p.pf===z.owner)?`<div class="list">${state.zakatPaid.filter(p=>p.pf===z.owner).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(p=>li({act:"edit-zp",id:p.id,mark:mkIcon(I.zekat,"--accent"),title:esc(p.note||"Zekât ödemesi"),sub:fmtH(p.date)+" · "+fmtDate(p.date),amount:fmt(p.amount,p.cur)})).join("")}</div>`:`<div class="empty"><b>Henüz ödeme kaydı yok</b>Verdiğiniz zekâtı kaydederek kalan tutarı izleyin.</div>`}
  </section>`}
  <div class="noprint" style="display:flex;justify-content:center"><button class="btn ghost sm" data-act="print">${ic(I.printer,14)}Zekât dökümünü yazdır / PDF</button></div>
  <p class="sub" style="margin:0">Gram fiyatı, Reşat altının alış fiyatı 7,2'ye bölünerek bulunur. Hesap bilgilendirme amaçlıdır; fıkhi ayrıntılar için bir hocaya danışın.<span class="printonly"> · ${esc(pfName(z.owner))} · ${fmtDate(todayISO())} (${fmtH(todayISO())}) · Emanet</span></p>`;
}

/* vurgu renkleri: [anahtar, ad, açık tema rengi, koyu tema rengi]; tonlar: [anahtar, ad, açık (zemin, kart, dolgu, çizgi), koyu (…)] — theme.css ile aynı değerler */
const ACCENTS=[["kobalt","Kobalt","#2443b6","#93a9ff"],["lacivert","Lacivert","#1f3a68","#9fbbe8"],["turkuaz","Turkuaz","#0c8a93","#63d6dc"],["zumrut","Zümrüt","#15775a","#62d3ab"],["kehribar","Kehribar","#a45a06","#f3bd6a"],["mercan","Mercan","#c7452c","#ff9c87"],["gul","Gül","#bf2f6b","#ff9ec2"],["mor","Mor","#6a3fc0","#b7a3ff"]];
const TONES=[["gri","Porselen",["#f2f4f9","#ffffff","#e9edf5","#dce2ed"],["#0b1020","#131a2e","#1b2440","#263050"]],["duman","Gri",["#e3e5e9","#f6f7f9","#d8dbe1","#c9ced7"],["#121315","#1b1d20","#25282c","#33373d"]],["mavi","Açık mavi",["#dbe8f8","#f6faff","#c9dcf3","#b6cdea"],["#081326","#0f1d36","#172949","#22365c"]],["adacayi","Açık yeşil",["#dfeee3","#f6fbf7","#cde3d3","#bad5c2"],["#0d1511","#141e19","#1c2922","#29382f"]],["krem","Krem",["#f6f1e8","#fffdf9","#eee6d8","#e2d9c8"],["#15120d","#1e1a14","#28231b","#393226"]],["lavanta","Lavanta",["#eeebf7","#fefdff","#e2ddf1","#d3cce6"],["#100d1c","#181429","#221d38","#30294c"]],["gul","Gül kurusu",["#f7ecee","#fffdfd","#f0dde1","#e5cdd2"],["#190e11","#22151a","#2e1d23","#402a32"]]];
/* tema galerisi: açık temalar bir ton seçer; koyu temalar koyu görünümü sabitler */
/* koyu temalar: [anahtar, ad, önizleme renkleri]. İlk ikisi açık tonların koyu hâlidir; diğerleri yalnızca koyu temada vardır */
const DARKS=[["gri","Gece",["#0b1020","#131a2e","#1b2440","#263050"]],["duman","Kömür",["#121315","#1b1d20","#25282c","#33373d"]],["antrasit","Antrasit",["#1d1f23","#272a2f","#31353b","#3f444c"]],["kursun","Kurşun gri",["#2a2d32","#353940","#40454d","#50565f"]],["sicakgri","Sıcak gri",["#24221f","#2f2c28","#3a3632","#4a4540"]],["lacivert","Gece mavisi",["#151d30","#1e2840","#28344f","#364462"]],["fume","Füme",["#383b41","#44484f","#4f545b","#60656d"]]];
const DARK_ONLY=["antrasit","kursun","sicakgri","lacivert","fume"];
function rAyarlar(){
  const s=S(), zo=zOwner(), hh=getHawl(zo);
  const seg=(key,opts)=>`<div class="seg" role="group">${opts.map(([v,l])=>`<button data-act="set" data-k="${key}" data-v="${v}" aria-pressed="${s[key]===v}">${l}</button>`).join("")}</div>`;
  const tog=(key,label,small,path)=>{const val=path?s[path][key]:s[key];return `<div class="set-row"><div class="lbl"><b>${label}</b>${small?`<small>${small}</small>`:""}</div><label class="toggle"><input type="checkbox" id="t-${path||"s"}-${key}" data-act="tog" data-k="${key}" ${path?`data-p="${path}"`:""} ${val?"checked":""}><span></span></label></div>`};
  const num=(id,label,val,small)=>`<div class="set-row"><div class="lbl"><b>${label}</b>${small?`<small>${small}</small>`:""}</div><input class="inline-in" id="${id}" inputmode="decimal" data-act="num" data-k="${id}" value="${esc(String(val).replace(".",","))}"></div>`;
  const dark=s.theme==="dark"||(s.theme!=="light"&&window.matchMedia("(prefers-color-scheme:dark)").matches);
  const acc=ACCENTS.some(x=>x[0]===s.accent)?s.accent:"kobalt",tone=TONES.some(x=>x[0]===s.tone)||DARK_ONLY.includes(s.tone)?s.tone:"gri",fixedDark=s.theme==="dark";
  const accHex=(ACCENTS.find(x=>x[0]===acc)||ACCENTS[0]);
  const tile=(k,l,c,th,on)=>`<button class="tone" data-act="theme" data-th="${th}" data-v="${k}" aria-pressed="${on}" aria-label="${l}"><span class="tone-p" style="background:${c[0]};border-color:${c[3]}" aria-hidden="true"><span style="background:${c[1]};border-color:${c[3]}"><i style="background:${accHex[th==="dark"?3:2]}"></i><i style="background:${c[2]}"></i><i style="background:${c[2]}"></i></span></span><span class="tone-n">${on?ic(I.check,14):""}${l}</span></button>`;
  const G={};
  G.gorunum=`<section class="card"><div class="set-group">
    <div class="set-row col"><div class="lbl"><b>Vurgu rengi</b><small>${(ACCENTS.find(x=>x[0]===acc)||ACCENTS[0])[1]}</small></div><div class="swatches">${ACCENTS.map(([k,l,c,d])=>`<button class="sw" data-act="set" data-k="accent" data-v="${k}" aria-pressed="${acc===k}" aria-label="${l}" title="${l}" style="--sw:${dark?d:c};color:${dark?"#0b1020":"#fff"}">${acc===k?ic(I.check,18):""}</button>`).join("")}</div></div>
    <div class="set-row col"><div class="lbl"><b>Tema</b><small>${fixedDark?(DARKS.find(d=>d[0]===tone)||DARKS[0])[1]:(TONES.find(x=>x[0]===tone)||[0,"Gri"])[1]}${s.theme==="system"&&dark?" · şu an koyu hâli":""}</small></div>
      <div class="tones">${TONES.map(([k,l,lt])=>tile(k,l,lt,"light",!fixedDark&&tone===k)).join("")}</div>
      <div class="label" style="margin-top:4px">Koyu temalar</div>
      <div class="tones">${DARKS.map(([k,l,c])=>tile(k,l,c,"dark",fixedDark&&(tone===k||(k==="gri"&&!DARKS.some(d=>d[0]===tone))))).join("")}</div></div>
    <div class="set-row"><div class="lbl"><b>Gece otomatik koyulaş</b><small>Telefon ya da bilgisayar koyu moddayken seçtiğiniz temanın koyu hâli kullanılır</small></div><label class="toggle"><input type="checkbox" id="autoDark" ${s.theme==="system"?"checked":""} ${fixedDark?"disabled":""}><span></span></label></div>
    <div class="set-row"><div class="lbl"><b>Özet kartları</b><small>Özet sayfasındaki kartların sırası ve hangilerinin görüneceği</small></div><button class="btn sm" data-act="ozcards">Düzenle</button></div>
    <div class="set-row"><div class="lbl"><b>Günlük kullanım sınırı</b><small>Süre dolunca uygulama ertesi güne kadar kilitlenir; bildirimler gelmeye devam eder. Süre her cihazda ayrı sayılır.${+s.useLimit?` Bugün bu cihazda ${Math.floor(usageToday()/60)} dk kullandın.`:""}</small></div><select class="inline-in" style="width:auto;font-family:var(--f-body)" id="useLimit" aria-label="Günlük kullanım sınırı">${[[0,"Kapalı"],[5,"5 dk"],[10,"10 dk"],[15,"15 dk"],[20,"20 dk"],[30,"30 dk"],[45,"45 dk"],[60,"1 saat"]].map(([v,l])=>`<option value="${v}" ${(+s.useLimit||0)===v?"selected":""}>${l}</option>`).join("")}</select></div>
    ${state.portfolios.length>1?`<div class="set-row"><div class="lbl"><b>Kart rengi kişiye göre</b><small>Üstteki büyük kart, seçili portföyün renginde olur (Aile özetindeki renk)</small></div><label class="toggle"><input type="checkbox" id="pfTint" ${s.pfTint!==false?"checked":""}><span></span></label></div>`:""}
    <div class="set-row"><div class="lbl"><b>Piyasa şeridi kaysın</b><small>Özetteki piyasa şeridi televizyondaki gibi yavaşça kayar; parmağını üstüne koyunca durur</small></div><label class="toggle"><input type="checkbox" id="psMove" ${s.psMove===true?"checked":""}><span></span></label></div>
    <div class="set-row"><div class="lbl"><b>Sade görünüm</b><small>Yİ-ÜFE, getiri karşılaştırması, hedef dağılım ve vergi raporu gizlenir; tutarlar, varlıklar ve bütçe kalır</small></div><label class="toggle"><input type="checkbox" id="simpleView" ${s.simple?"checked":""}><span></span></label></div>
    <div class="set-row"><div class="lbl"><b>Yazı boyutu</b></div>${seg("fontSize",[["xs","Çok küçük",11],["s","Küçük",13],["m","Normal",15],["l","Büyük",17],["xl","Çok büyük",19]].map(([v,l,px])=>[v,`<span class="fsA" style="font-size:${px}px" aria-hidden="true">A</span><span class="vh">${l}</span>`]))}<div class="sub fs-cur">${{xs:"Çok küçük",s:"Küçük",m:"Normal",l:"Büyük",xl:"Çok büyük"}[s.fontSize||"m"]}</div></div>
    <div class="set-row"><div class="lbl"><b>Özet görünümü</b><span>Sade: tek rakam ve kategoriler, kart yok</span></div><div class="seg" role="group">${[["klasik","Ayrıntılı"],["sade","Sade"]].map(([v,l])=>`<button data-act="ozstyle" data-k="${v}" aria-pressed="${(s.ozStyle||"klasik")===v}">${l}</button>`).join("")}</div></div>
    ${tog("compact","Sıkı yerleşim","Kartlar arası boşluğu ve satır yüksekliğini azaltır")}
    ${"vibrate" in navigator?tog("haptic","Dokunuşta titreşim","Düğmelere basınca ve kayıtta çok kısa bir titreşim (Android)"):""}
    ${tog("hide","Tutarları gizle","Başkalarının yanında açarken")}
    <div class="set-row"><div class="lbl"><b>Açılış ekranı</b></div><select class="inline-in" style="text-align:left;font-family:var(--f-body);width:auto" id="startSel" data-act="startsel">${TABS.map(([k,l])=>`<option value="${k}" ${s.start===k?"selected":""}>${l}</option>`).join("")}</select></div>
  </div></section>`;
  G.islem=`<section class="card"><div class="set-group">
    <div class="set-row"><div class="lbl"><b>Varsayılan komisyon oranı</b><small>Alım ve satışta komisyon boş bırakılırsa tutarın bu yüzdesi kullanılır (ör. 0,2)</small></div><div style="display:flex;align-items:center;gap:6px"><span>%</span><input class="inline-in" style="width:5.5em" id="feeRateIn" inputmode="decimal" data-act="feerate" value="${esc(String(s.feeRate||0).replace(".",","))}"></div></div>
    <div class="set-row"><div class="lbl"><b>Varsayılan stopaj oranları</b><small>Satış ekranına önceden yazılır; her satışta değiştirebilirsiniz. Oranlar dönemsel değişir, aracı kurumunuzdan kontrol edin.</small></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">${[["fon","Fon"],["ppf","Para piyasası"],["hisse","BIST hisse"],["abd","ABD hisse"]].map(([k,l])=>`<label style="display:flex;align-items:center;gap:4px;font-size:.82rem">${l} %<input class="inline-in" style="width:4.2em" id="wht_${k}" data-act="wht" data-k="${k}" inputmode="decimal" placeholder="0" value="${(s.whtRates||{})[k]!=null&&(s.whtRates||{})[k]!==""?esc(String(s.whtRates[k]).replace(".",",")):""}"></label>`).join("")}</div></div>
  </div></section>`;
  G.fiyat=`<section class="card" id="ratesCard"><div class="set-group">
    ${tog("autoPrices","Fiyatları otomatik al","Döviz, altın, hisse, fon ve kripto fiyatları yaklaşık 10 dakikada bir kendiliğinden yenilenir")}
    <div class="set-row"><div class="lbl"><b>Son güncelleme</b><small>${market?marketWhen()+(market.source?" · "+esc(market.source):""):"Henüz otomatik fiyat yok"}${(e=>e.length?"<br>Alınamayanlar: "+esc(e.join("; ")):"")(myMarketErrors())}</small></div><button class="btn sm" data-act="refresh">Şimdi denetle</button></div>
    ${AUTO()?`<div class="note">Otomatik fiyat bulunan kalemlerde aşağıdaki elle girilen değerler kullanılmaz; bulunamayanlarda yedek olarak kullanılır. Hisse ve fonlarda varlığa kod girmeniz yeterli (ör. THYAO, AAPL, TTE).</div>`:""}
    <div class="set-row"><div class="lbl"><b>Gösterim para birimi</b><small>Toplamlar bu birimde gösterilir</small></div>${seg("base",CURS_BASE.map(c=>[c,c]))}</div>
    ${AUTO()&&market.fx&&+market.fx.USD>0?`<div class="set-row"><div class="lbl"><b>USD / TRY</b><small>Otomatik</small></div><span class="num">${fmtN(rate("USD"),4)}</span></div><div class="set-row"><div class="lbl"><b>EUR / TRY</b><small>Otomatik</small></div><span class="num">${fmtN(rate("EUR"),4)}</span></div>`
      :num("rUSD","USD / TRY",s.rates.USD)+num("rEUR","EUR / TRY",s.rates.EUR)}
    ${(()=>{const use=fxInUse().filter(c=>c!=="USD"&&c!=="EUR");if(!use.length)return"";const man=use.filter(c=>!(AUTO()&&market.fx&&+market.fx[c]>0));
      return use.map(c=>AUTO()&&market.fx&&+market.fx[c]>0?`<div class="set-row"><div class="lbl"><b>${c} / TRY</b><small>${esc(FX_NAMES[c]||c)} · otomatik</small></div><span class="num">${fmtN(rate(c),c==="JPY"||c==="RUB"?4:4)}</span></div>`
        :num("r"+c,c+" / TRY · "+(FX_NAMES[c]||c),s.rates[c]||"")).join("")+(man.length?`<div class="set-row"><div class="lbl"><small>${man.join(", ")} için otomatik kur bulunamadı; elle girdiğin kur kullanılır.</small></div><button class="btn sm" data-act="save-fx">Kurları kaydet</button></div>`:"")})()}
    ${AUTO()&&market.gold&&+market.gold.resatAlis>0?`<div class="set-row"><div class="lbl"><b>Reşat altın alış</b><small>Otomatik · nisap için 7,2'ye bölünür</small></div><span class="num">${fmtN(market.gold.resatAlis,2)}</span></div>`:`<div class="label" style="margin-top:12px">Damgalı altın lira fiyatları (TL), otomatik fiyat yokken kullanılır</div>
    ${COINS.map(([k,n])=>num("coin_"+k,n+(AUTO()&&market.gold&&+market.gold[k]>0?" · oto "+fmtN(market.gold[k],0):""),s.coins[k]||"")).join("")}`}
    <div class="set-row"><div class="lbl"><b>Zekât için gram fiyatı</b><small>${goldInfo().coin?esc(goldInfo().coin.n)+" ÷ 7,2":"En az bir lira fiyatı girin"}</small></div><span class="num">${goldInfo().gram?fmt(goldInfo().gram,"TRY",{dec:2,show:true}):"—"}</span></div>
    ${AUTO()&&market.fx&&+market.fx.USD>0&&market.gold&&+market.gold.resatAlis>0?"":`<div class="set-row"><div class="lbl"><small>Elle güncelleme: ${s.ratesUpdated?fmtDate(s.ratesUpdated):"hiç"}</small></div><button class="btn primary sm" data-act="save-rates">Fiyatları kaydet</button></div>`}
  </div></section>`;
  G.zekat=`<section class="card" id="zakatCard"><div class="set-group">
    <div class="set-row"><div class="lbl"><b>Nisap</b><small>Gram cinsinden altın miktarı</small></div><div style="display:flex;align-items:center;gap:6px"><input class="inline-in" style="width:5em" id="nisabIn" inputmode="decimal" data-act="nisabin" value="${esc(String(s.nisabGram).replace(".",","))}"><span>g</span></div></div>
    <div class="set-row"><div class="lbl"><b>Zekât günü (hicri)${state.portfolios.length>1?" · "+esc(pfName(zo)):""}</b><small>${state.portfolios.length>1?`<select class="inline-in" style="width:auto;font-family:var(--f-body);text-align:left;margin:4px 0" id="zoSel" data-act="zosel" aria-label="Portföy">${state.portfolios.map(p=>`<option value="${p.id}" ${p.id===zo?"selected":""}>${esc(pfName(p.id))}</option>`).join("")}</select><br>`:""}${hh?"Nisaba ilk ulaşılan hicri tarih. Miladi karşılığı: "+fmtDate(fromH(hh.y,hh.m,hh.d)):"Belirlenmedi. Nisaba ulaşmadıysanız boş bırakın."}</small></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <select class="inline-in" style="width:auto;font-family:var(--f-body);text-align:left" id="hD" data-act="hijri" aria-label="Gün"><option value="" ${!hh?"selected":""}>Gün</option>${Array.from({length:30},(_,i)=>`<option value="${i+1}" ${hh&&hh.d===i+1?"selected":""}>${i+1}</option>`).join("")}</select>
        <select class="inline-in" style="width:auto;font-family:var(--f-body);text-align:left" id="hM" data-act="hijri" aria-label="Ay"><option value="" ${!hh?"selected":""}>Ay</option>${HM.map((n,i)=>`<option value="${i+1}" ${hh&&hh.m===i+1?"selected":""}>${n}</option>`).join("")}</select>
        <input class="inline-in" style="width:5.5em" id="hY" data-act="hijri" inputmode="numeric" aria-label="Yıl" placeholder="${toH(todayISO()).y}" value="${hh?hh.y:""}">
        ${hh?`<button class="btn sm danger" data-act="hawl-clear">Kaldır</button>`:""}
      </div></div>
    ${tog("zakatRecv","Alacakları dahil et","Tahsili umulan alacaklar")}
    ${tog("zakatDebt","Borçları düş")}
    <div class="label" style="margin-top:12px">Dahil edilen varlık türleri</div>
    ${Object.keys(KINDS).map(k=>tog(k,KINDS[k],"","zakatKinds")).join("")}
  </div></section>`;
  G.veri=`<section class="card"><div class="set-group">
    ${cloudOn()?`<div class="set-row"><div class="lbl"><b>Hesap</b><small>${esc(sbUser.email||"")} · veriler hesabınızda saklanır, diğer cihazlarınızda da açılır</small></div><button class="btn sm" data-act="signout">Çıkış yap</button></div>`
      :`<div class="set-row"><div class="lbl"><b>Kayıt yeri</b><small>Yalnızca bu cihazda. ${sb?"Giriş yaparsanız verileriniz hesabınıza taşınır ve diğer cihazlarınızda da açılır.":"Bulut eşitleme henüz kurulmadı; yedek almayı unutmayın."}</small></div>${sb?`<button class="btn sm primary" data-act="signin">Giriş yap</button>`:""}</div>`}
    ${(()=>{const c=lockCfg();return `<div class="set-row"><div class="lbl"><b>Uygulama kilidi</b><small>${c?"Açık · "+(c.len||4)+" haneli PIN"+(c.bio?" ve parmak izi / yüz tanıma":"")+". Yalnızca bu cihazda geçerli; bildirimler etkilenmez.":"Açılışta PIN ya da parmak izi sorar. Yalnızca bu cihazda geçerli."}</small></div>${c?`<button class="btn sm" data-act="lockoff">Kapat</button>`:`<button class="btn sm primary" data-act="lockset">Aç</button>`}</div>
      ${c?`<div class="set-row"><div class="lbl"><b>Ne zaman kilitlensin</b><small>Uygulamadan çıkınca</small></div><select id="lockDelay" aria-label="Kilitlenme süresi">${[[0,"Hemen"],[60,"1 dakika sonra"],[300,"5 dakika sonra"],[900,"15 dakika sonra"]].map(([k,l])=>`<option value="${k}" ${(c.delay||0)===k?"selected":""}>${l}</option>`).join("")}</select></div>
      <div class="set-row"><div class="lbl"><b>Parmak izi / yüz tanıma</b><small>${c.bio?"Açık":"PIN yerine telefonun kendi doğrulamasıyla aç"}</small></div><label class="toggle"><input type="checkbox" id="lockBio" ${c.bio?"checked":""}><span></span></label></div>
      <div class="set-row"><div class="lbl"><b>PIN'i değiştir</b></div><button class="btn sm" data-act="lockset">Değiştir</button></div>`:""}`})()}
    ${cloudOn()?`<div class="set-row"><div class="lbl"><b>Otomatik yedek</b><small>Her günün son hâli hesabınızda saklanır (35 gün). Yanlışlıkla silinen bir şeyi buradan geri getirebilirsiniz.</small></div><button class="btn sm" data-act="backups">Yedekleri göster</button></div>`:""}
    <div class="set-row"><div class="lbl"><b>Yedek</b><small>Tüm veriler JSON dosyası olarak</small></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-act="export">Yedeği indir</button><label class="btn sm" for="importIn" style="cursor:pointer">Yedek yükle</label><input type="file" id="importIn" accept="application/json,.json" hidden></div></div>
    <div class="set-row"><div class="lbl"><b>Excel'e aktar</b><small>Excel ve Google E-Tablolar'da açılan CSV dosyaları</small></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-act="csv-h">Varlıklar</button><button class="btn sm" data-act="csv-t">Gelir-gider</button></div></div>
    <div class="set-row"><div class="lbl"><b>Tüm verileri sil</b><small>Portföyler, işlemler, borçlar ve zekât kayıtları silinir; ayarlar kalır</small></div><button class="btn sm danger" data-act="wipe">Sil</button></div>
  </div></section>`;
  G.bildirim=notifCard();
  const GN=[["gorunum","Görünüm",I.brush],["fiyat","Fiyat ve kur",I.trend],["islem","Alım-satım",I.buy],["zekat","Zekât",I.zekat],["bildirim","Bildirim",I.bell],["veri","Hesap ve veri",I.user]];
  const g=G[view.setG]?view.setG:"gorunum";
  return `
  <div class="chips setnav" role="group" aria-label="Ayar grubu">${GN.map(([k,l,icn])=>`<button class="chip" data-act="setg" data-k="${k}" aria-pressed="${g===k}">${ic(icn,16)}${l}</button>`).join("")}</div>
  ${G[g]}
  <button class="btn" data-tab="${s.start||"ozet"}" style="align-self:flex-start">Geri dön</button>
  <p class="sub" style="margin:0;text-align:center">Emanet ${APP_VERSION} · <a href="https://github.com/omerfarukcetin/emanet" target="_blank" rel="noopener">kaynak kod</a></p>`;
}

/* ---------- sheet ---------- */
let sheetOnClose=null;
function openSheet(html,bind){const w=$("#sheetWrap"),sh=$("#sheet");sh.innerHTML=html.replace(/<h3>([\s\S]*?)<\/h3>/,(_,t)=>`<div class="sh-head"><div class="grip"></div><div class="sh-title"><h3>${t}</h3><button type="button" class="icon-btn sh-x" aria-label="Kapat">${I.x}</button></div></div>`);const xb=sh.querySelector(".sh-x");if(xb)xb.onclick=closeSheet;sh.scrollTop=0;w.hidden=false;document.body.style.overflow="hidden";bind&&bind(sh);const f=sh.querySelector(".field.big input")||sh.querySelector("input:not([type=hidden]),select,button:not(.btn.ghost):not(.sh-x)");f&&setTimeout(()=>f.focus({preventScroll:true}),50)}
/* kapanırken: gerçek pencere hemen kapanır (kodun akışı değişmez), yerine konan görüntü kopyası aşağı kayarak kaybolur */
function closeSheet(){const w=$("#sheetWrap");
  if(!w.hidden&&!reduceMotion()){try{const g=w.cloneNode(true);g.removeAttribute("id");g.querySelectorAll("[id]").forEach(e=>e.removeAttribute("id"));g.classList.add("sh-ghost");g.setAttribute("aria-hidden","true");g.inert=true;
    const sc=$("#sheet").scrollTop;document.body.appendChild(g);const gs=g.querySelector(".sheet");if(gs)gs.scrollTop=sc;setTimeout(()=>g.remove(),260)}catch(e){}}
  w.hidden=true;$("#sheet").innerHTML="";document.body.style.overflow=""}
$("#scrim").onclick=closeSheet;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#sheetWrap").hidden)closeSheet()});

const parseNum=v=>{if(v==null)return NaN;v=String(v).trim().replace(/\s/g,"");if(/,\d+$/.test(v)||(v.includes(",")&&!v.includes(".")))v=v.replace(/\./g,"").replace(",",".");return parseFloat(v)};
function field(f){
  const id="f_"+f.id;
  if(f.type==="select")return `<div class="field" id="w_${f.id}" ${f.hidden?"hidden":""}><label for="${id}">${f.label}</label><select id="${id}" name="${f.id}">${f.options.map(o=>{const[v,l]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${String(f.value)===String(v)?"selected":""}>${esc(l)}</option>`}).join("")}</select></div>`;
  if(f.type==="seg")return `<div class="field"><label>${f.label}</label><div class="seg full" role="group" data-seg="${f.id}">${f.options.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${f.value===v}">${l}</button>`).join("")}</div><input type="hidden" name="${f.id}" value="${esc(f.value)}"></div>`;
  const dl=f.list?`<datalist id="${id}_dl">${f.list.map(o=>`<option value="${esc(o)}">`).join("")}</datalist>`:"";
  const dq=f.type==="date"?`<span class="dq"><button type="button" data-dq="0">Bugün</button><button type="button" data-dq="-1">Dün</button></span>`:"";
  return `<div class="field${f.big?" big":""}${f.type==="date"?" has-dq":""}" id="w_${f.id}"><label for="${id}">${f.label}</label>${dq}${dl}<input ${f.list?`list="${id}_dl"`:""} id="${id}" name="${f.id}" type="${f.type==="number"?"text":f.type||"text"}" ${f.type==="number"?'inputmode="decimal" data-calc="1"':""} value="${esc(f.type==="number"&&f.value!==""&&f.value!=null?String(f.value).replace(".",","):f.value??"")}" ${f.ph?`placeholder="${esc(f.ph)}"`:""} autocomplete="off"></div>`;
}
/* Tutar kutularında basit hesap: "450+120+85", "3x250", "1.200/4". Kutudan çıkınca ya da kaydederken sonuç yazılır. */
function calcEval(str){
  const s=String(str||"").replace(/\s/g,"").replace(/[x×]/gi,"*").replace(/÷/g,"/").replace(/−/g,"-");
  if(!/[+\-*/]/.test(s.replace(/^-/,""))||!/^[-+*/().,\d]+$/.test(s))return null;
  const tk=s.match(/\d[\d.,]*|[-+*/()]/g);if(!tk||tk.join("")!==s)return null;let i=0;
  const num=()=>{const t=tk[i];if(t==="("){i++;const v=add();if(tk[i]!==")")throw 0;i++;return v}if(t==="-"){i++;return -num()}if(t==="+"){i++;return num()}const v=/^\d{1,3}(\.\d{3})+$/.test(t)?+t.replace(/\./g,""):parseNum(t);if(isNaN(v))throw 0;i++;return v};
  const mul=()=>{let v=num();while(tk[i]==="*"||tk[i]==="/"){const o=tk[i++],r=num();v=o==="*"?v*r:v/r}return v};
  const add=()=>{let v=mul();while(tk[i]==="+"||tk[i]==="-"){const o=tk[i++],r=mul();v=o==="+"?v+r:v-r}return v};
  try{const v=add();return i===tk.length&&isFinite(v)?Math.round(v*100)/100:null}catch(e){return null}
}
const calcOut=v=>String(v).replace(".",",");
function calcAll(form){form.querySelectorAll("[data-calc]").forEach(inp=>{const v=calcEval(inp.value);if(v!=null)inp.value=calcOut(v)})}
function calcBind(form){
  form.querySelectorAll("[data-calc]").forEach(inp=>{
    const fld=inp.closest(".field");let pv=null;
    const upd=()=>{const v=calcEval(inp.value);if(v==null){if(pv){pv.remove();pv=null}return}if(!pv){pv=document.createElement("div");pv.className="calc-pv";fld.appendChild(pv)}pv.textContent="= "+fmtN(v,2)};
    inp.addEventListener("input",upd);
    inp.addEventListener("blur",()=>{const v=calcEval(inp.value);if(v!=null){inp.value=calcOut(v);if(pv){pv.remove();pv=null}inp.dispatchEvent(new Event("change",{bubbles:true}))}});
    if(fld.classList.contains("big")){const k=document.createElement("div");k.className="calc-keys";k.innerHTML=["+","−","×","÷"].map(o=>`<button type="button" tabindex="-1" aria-label="${o}">${o}</button>`).join("");
      k.addEventListener("pointerdown",e=>e.preventDefault());
      k.onclick=e=>{const b=e.target.closest("button");if(!b)return;const o=b.textContent,p=inp.selectionStart??inp.value.length;inp.value=inp.value.slice(0,p)+o+inp.value.slice(inp.selectionEnd??p);inp.focus();inp.setSelectionRange(p+1,p+1);upd()};
      fld.appendChild(k)}
  });
}
/* yazdıkça öneri: kod başlangıcına veya adın içine göre eşleşir */
function attachSugg(inp,getList,onPick){
  const wrap=inp.closest(".field");let box=null,items=[],ix=-1;
  const close=()=>{if(box){box.remove();box=null}ix=-1};
  const show=()=>{
    const q=trLow(inp.value.trim());const L=getList();
    if(!q||!L.length){close();return}
    items=L.filter(([c,n])=>trLow(c).startsWith(q)||trLow(n).includes(q)).sort((a,b)=>(trLow(b[0]).startsWith(q))-(trLow(a[0]).startsWith(q))).slice(0,8);
    if(!items.length||(items.length===1&&(trLow(items[0][0])===q||trLow(items[0][1])===q))){close();return}
    if(!box){box=document.createElement("div");box.className="sugg";box.setAttribute("role","listbox");wrap.appendChild(box)}
    box.innerHTML=items.map(([c,n],i)=>`<button type="button" role="option" data-i="${i}" class="${i===ix?"on":""}"><b>${esc(c)}</b><span>${esc(n)}</span></button>`).join("");
  };
  inp.setAttribute("autocomplete","off");
  inp.addEventListener("input",()=>{ix=-1;show()});
  inp.addEventListener("focus",show);
  inp.addEventListener("keydown",e=>{if(!box)return;
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();ix=(ix+(e.key==="ArrowDown"?1:-1)+items.length)%items.length;show()}
    else if(e.key==="Enter"&&ix>=0){e.preventDefault();const it=items[ix];onPick(it[0],it[1]);close()}
    else if(e.key==="Escape"){e.stopPropagation();close()}});
  inp.addEventListener("blur",()=>setTimeout(close,150));
  inp.addEventListener("sugg-close",close);
  wrap.addEventListener("mousedown",e=>{const b=e.target.closest(".sugg button");if(!b)return;e.preventDefault();const it=items[+b.dataset.i];onPick(it[0],it[1]);close()});
}
function formSheet({title,fields,onSave,onDelete,extra="",onChange,onOpen}){
  const rows=fields.map(f=>Array.isArray(f)?`<div class="frow">${f.map(field).join("")}</div>`:field(f)).join("");
  openSheet(`<h3>${title}</h3><form class="form" id="sf" novalidate>${rows}${extra}<div class="err" id="sfErr"></div><div class="actions">${onDelete?`<button type="button" class="btn danger" id="sfDel">${ic(I.trash,18)}<span>Sil</span></button>`:""}<button type="submit" class="btn primary grow">Kaydet</button></div></form>`,sh=>{
    const form=sh.querySelector("#sf");
    calcBind(form);
    form.querySelectorAll("[data-dq]").forEach(b=>b.onclick=()=>{const inp=b.closest(".field").querySelector("input");inp.value=addDays(todayISO(),+b.dataset.dq);inp.dispatchEvent(new Event("input",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}))});
    sh.querySelectorAll("[data-seg]").forEach(g=>g.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;g.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));form.elements[g.dataset.seg].value=b.dataset.v;onChange&&onChange(form,g.dataset.seg)}));
    form.addEventListener("change",e=>onChange&&onChange(form,e.target.name));
    form.addEventListener("submit",e=>{e.preventDefault();calcAll(form);const vals={};[...form.elements].forEach(el=>{if(el.name)vals[el.name]=el.value});const fin=err=>{if(err){sh.querySelector("#sfErr").textContent=err}else closeSheet()};const r=onSave(vals);if(r&&typeof r.then==="function")r.then(fin,e=>fin(String(e&&e.message||e)));else fin(r)});
    if(onDelete){const d=sh.querySelector("#sfDel");d.onclick=()=>{if(d.dataset.c){withUndo(onDelete);closeSheet()}else{d.dataset.c="1";d.textContent="Evet, sil";d.classList.add("solid")}}}
    onOpen&&onOpen(form,sh);
  });
}

function pfSheet(p){
  const colors=["--c1","--c2","--c3","--c4","--c5","--c6"],CN=[["--c2","Mavi"],["--c10","Gök mavisi"],["--c8","Turkuaz"],["--c3","Yeşil"],["--c1","Altın sarısı"],["--c9","Turuncu"],["--c6","Kiremit"],["--c4","Gül"],["--c5","Mor"],["--c7","Arduvaz"]];
  formSheet({title:p?"Portföyü düzenle":"Yeni portföy",fields:[{id:"name",label:"Portföy adı",value:p?p.name:"",ph:"Örn. Uzun vade, Çocuk için, BES"},
    {id:"owner",label:"Kimin portföyü",value:p?ownerOf(p):(view.owner!=="all"?view.owner:MAIN()),list:[...new Set([...owners(),"Eşim","Oğlum","Kızım"])],ph:"Örn. Ben, Eşim"},
    {id:"isMain",label:"Ana portföy (bütçe ve nakit bakiyesi buna bağlanır)",type:"seg",value:p&&state.portfolios.length&&mainPf()===p?"1":(!state.portfolios.length?"1":"0"),options:[["1","Evet"],["0","Hayır"]]},
    {id:"brokers",label:"Aracı kurumlar (virgülle ayırın)",value:p?(p.brokers||pfBrokers(p)).join(", "):"",ph:"Örn. Midas, Garanti, Enpara, Foneria"},
    {id:"color",label:"Renk",type:"select",value:p?pfColor(p):colors[state.portfolios.length%6],options:CN}],
    onSave:v=>{if(!v.name.trim())return"Portföy adı girin.";const ow=v.owner.trim()||MAIN(),mk=v.isMain==="1",brs=[...new Set(v.brokers.split(/[,;\n]/).map(x=>x.trim()).filter(Boolean))];if(p){p.name=v.name.trim();p.color=v.color;p.owner=ow;p.brokers=brs;if(mk)S().mainPf=p.id;else if(mainPf()===p&&state.portfolios.length>1)S().mainPf=(state.portfolios.find(x=>x!==p)||{}).id}else{const n={id:uid(),name:v.name.trim(),color:v.color,owner:ow,brokers:brs,holdings:[]};state.portfolios.push(n);if(mk)S().mainPf=n.id;view.pf=n.id;if(view.tab!=="portfoy")view.tab="portfoy"}commit(p?"Portföy güncellendi":"Portföy oluşturuldu")},
    extra:p?shareBlock(p):"",onOpen:(form,sh)=>{
      // renk: açılır liste yerine renk düğmeleri; seçim gizli listeye yazılır
      const sel=form.elements.color,box=sel.closest(".field");sel.hidden=true;
      sel.insertAdjacentHTML("afterend",`<div class="swr" role="radiogroup" aria-label="Portföy rengi">${CN.map(([k,n])=>`<button type="button" class="swb" role="radio" data-c="${k}" aria-checked="${sel.value===k}" aria-label="${n}" title="${n}" style="--x:var(${k})"></button>`).join("")}</div><small class="sub swn">${(CN.find(c=>c[0]===sel.value)||["",""])[1]}</small>`);
      box.querySelectorAll(".swb").forEach(b=>b.onclick=()=>{sel.value=b.dataset.c;box.querySelectorAll(".swb").forEach(x=>x.setAttribute("aria-checked",x===b));box.querySelector(".swn").textContent=b.getAttribute("aria-label")});
      if(p)bindShare(sh,p)},
    onDelete:p?()=>{state.portfolios=state.portfolios.filter(x=>x!==p);view.pf="all";commit("Portföy silindi")}:null});
}
/* ---------- BES: ana para dışındaki her şey (fon getirisi + devlet katkısı + DK getirisi) kâr sayılır ---------- */
const besTot=b=>(+b.principal||0)+(+b.gain||0)+(+b.state||0)+(+b.stateGain||0);
function besApply(h){const b=h.bes;h.kind="bes";h.cur="TRY";h.qty=1;h.cost=+b.principal||0;h.price=besTot(b);h.trades=[];h.realized=0}
function besSheet(pfId,h){
  const b=h&&h.bes||{};const pid=pfId||(h?null:(view.pf&&view.pf!=="all"?view.pf:(mainPf()||state.portfolios[0]).id));
  formSheet({title:h?"BES sözleşmesini düzenle":"BES ekle",fields:[
    {id:"pf",label:"Portföy",type:"select",value:pid||(state.portfolios.find(p=>p.holdings.includes(h))||{}).id,options:editPfs().map(p=>[p.id,pfName(p.id)])},
    [{id:"name",label:"Sözleşme / şirket",value:h?h.name:"",ph:"Örn. Anadolu Hayat BES"},{id:"buyDate",label:"Başlangıç tarihi",type:"date",value:h?(h.buyDate||""):""}],
    [{id:"principal",label:"Ana para (yatırdığınız toplam)",type:"number",value:h?b.principal:"",ph:"0"},{id:"gain",label:"Fon getirisi (kâr)",type:"number",value:h?b.gain:"",ph:"0"}],
    [{id:"state",label:"Devlet katkısı",type:"number",value:h?b.state:"",ph:"0"},{id:"stateGain",label:"Devlet katkısı getirisi",type:"number",value:h?(b.stateGain||""):"",ph:"0"}]],
    extra:`<div class="note" id="besNote">Değerleri BES şirketinizin uygulamasındaki son ekstreden girin. Ana para dışındaki tutarlar (fon getirisi, devlet katkısı ve getirisi) kâr olarak hesaplanır. Birden fazla sözleşme ekleyebilirsiniz; hepsi "BES" kategorisinde toplanır.</div>`,
    onOpen:(form,sh)=>{const E=form.elements,upd=()=>{const v=k=>{const x=parseNum(E[k].value);return isNaN(x)?0:x};const pr=v("principal"),tot=pr+v("gain")+v("state")+v("stateGain");sh.querySelector("#besNote").innerHTML=`Toplam birikim: <b class="num">${fmt(tot,"TRY",{show:true})}</b> · Kâr: <b class="num">${fmt(tot-pr,"TRY",{show:true})}</b>${pr?" ("+fmtPct((tot-pr)/pr*100)+")":""}<br>Ana para dışındaki tutarlar kâr sayılır. Birden fazla sözleşme ekleyebilirsiniz; hepsi "BES" kategorisinde toplanır.`};form.addEventListener("input",upd);upd()},
    onSave:v=>{const n=k=>{const x=v[k].trim()?parseNum(v[k]):0;return x};const nb={principal:n("principal"),gain:n("gain"),state:n("state"),stateGain:n("stateGain")};
      if(!v.name.trim())return"Sözleşme adını girin.";if(Object.values(nb).some(x=>isNaN(x)))return"Tutarları kontrol edin.";if(!(nb.principal>0))return"Ana parayı girin.";if(nb.state<0||nb.stateGain<0)return"Devlet katkısı eksi olamaz.";
      if(v.buyDate&&v.buyDate>todayISO())return"Tarih ileri olamaz.";
      const target=state.portfolios.find(p=>p.id===v.pf);
      if(h){const from=state.portfolios.find(p=>p.holdings.includes(h));Object.assign(h,{name:v.name.trim(),buyDate:v.buyDate||"",bes:nb});if(h.buyDate!==v.buyDate)h.fxAt=null;besApply(h);recalcFx(h);if(from!==target){from.holdings=from.holdings.filter(x=>x!==h);target.holdings.push(h)}commit("BES güncellendi");return}
      const nh={id:uid(),name:v.name.trim(),symbol:"",buyDate:v.buyDate||"",fxAt:null,bes:nb};besApply(nh);recalcFx(nh);target.holdings.push(nh);commit("BES eklendi")},
    onDelete:h?()=>{state.portfolios.forEach(p=>p.holdings=p.holdings.filter(x=>x!==h));commit("BES silindi")}:null});
}
function brokerOpts(pid,cur){const p=state.portfolios.find(x=>x.id===pid),b=pfBrokers(p);if(cur&&!b.includes(cur))b.push(cur);return [["","Belirtilmemiş"],...b.map(x=>[x,x]),["__new","+ Yeni kurum ekle"]]}
function holdingSheet(pfId,h){
  if(h&&h.kind==="bes")return besSheet(pfId,h);
  if(!state.portfolios.length){pfSheet();return}
  const pid=pfId||(view.pf&&view.pf!=="all"?view.pf:state.portfolios[0].id);
  const k0=h?h.kind:"hisse";
  const presetOpts=k=>[...(PRESETS[k]||[]).map(([c,n])=>[c,n]),["","Diğer (elle yazın)"]];
  const curPreset=h&&PRESETS[h.kind]?((PRESETS[h.kind].find(([c])=>c===(h.symbol||"").toUpperCase().trim())||[""])[0]):(PRESETS[k0]?PRESETS[k0][0][0]:"");
  const multiT=!!(h&&(h.trades||[]).length>1);
  const PH={hisse:["Örn. Türk Hava Yolları","THYAO"],abd:["Örn. Apple","AAPL"],fon:["Fon adı","TEFAS kodu, örn. TTE"],ppf:["Örn. ... Para Piyasası Fonu","TEFAS kodu"],kripto:["Örn. Bitcoin","BTC"]};
  formSheet({title:h?"Varlığı düzenle":"Varlık ekle",fields:[
    {id:"pf",label:"Portföy",type:"select",value:pid,options:editPfs().map(p=>[p.id,p.name+(p._shared?" · "+p._shared.from:owners().length>1?" ("+ownerOf(p)+")":"")])},
    [{id:"kind",label:"Tür",type:"select",value:k0,options:Object.entries(KINDS)},{id:"cur",label:"Para birimi",type:"select",value:h?h.cur:"TRY",options:CUR_OPTS}],
    {id:"preset",label:"Ürün",type:"select",value:curPreset,options:presetOpts(k0),hidden:!PRESETS[k0]},
    [{id:"broker",label:"Aracı kurum",type:"select",value:h?(h.broker||""):(view.lastBroker&&view.lastBroker[pid])||"",options:brokerOpts(pid,h&&h.broker)},{id:"brokerNew",label:"Yeni kurum adı",value:"",ph:"Örn. Midas",list:BROKER_HINT,hidden:true}],
    {id:"name",label:"Varlık adı",value:h?h.name:"",ph:"Adını veya kodunu yazmaya başlayın"},
    ...(multiT?[{id:"symbol",label:"Kod",value:h.symbol||"",ph:"Örn. THYAO"},{id:"price",label:"Güncel fiyat (otomatik yoksa)",type:"number",value:h.price,ph:"0"}]
    :[[{id:"symbol",label:"Kod",value:h?h.symbol:"",ph:"Örn. THYAO"},{id:"buyDate",label:"Alış tarihi",type:"date",value:h?(h.buyDate||""):todayISO()}]]),
    ...(multiT?[]:h?[[{id:"qty",label:"Adet / miktar",type:"number",value:h.qty,ph:"0"},{id:"cost",label:"Ortalama maliyet (komisyon dahil)",type:"number",value:h.cost,ph:"0"}],{id:"price",label:"Güncel fiyat (otomatik yoksa)",type:"number",value:h.price,ph:"0"}]
      :[[{id:"qty",label:"Adet / miktar",type:"number",value:"",ph:"0"},{id:"bp",label:"Alış fiyatı (birim)",type:"number",value:"",ph:"0"}],[{id:"fee",label:"Komisyon (toplam)",type:"number",value:"",ph:S().feeRate?"Otomatik %"+fmtN(S().feeRate,3):"0"},{id:"price",label:"Güncel fiyat (otomatik yoksa)",type:"number",value:"",ph:"Boşsa alış fiyatı"}],
        {id:"cashFrom",label:"Alımın parası",type:"select",value:"none",options:[["none","Nakitten düşme"]],hidden:true}])],
    extra:`<div class="note" id="hNote"></div>${h&&h.fxAt?`<div class="note">Alış kuru: USD ${fmtN(h.fxAt.USD,4)} · EUR ${fmtN(h.fxAt.EUR,4)} (${esc(h.fxAt.src||"")})<br>Dolar maliyeti: ${fmt(costIn(h,"USD"),"USD",{show:true})}</div>`:""}`,
    onOpen:(form,sh)=>{
      const E=form.elements;
      const note=()=>{const k=E.kind.value;sh.querySelector("#hNote").textContent=
        (PRESETS[k]&&E.preset.value?"Fiyat otomatik takip edilir; alış fiyatı güncel satış fiyatıyla dolduruldu, değiştirebilirsiniz.":
        k==="abd"?"ABD borsasındaki hisseler dolar cinsinden izlenir. Kodu girin (ör. AAPL); fiyat birkaç dakika içinde gelir.":
        k==="hisse"?"Borsa İstanbul hisseleri. Adını veya kodunu yazdıkça öneriler çıkar.":
        k==="fon"?"TEFAS fon kodunu girin (ör. TTE); birim pay fiyatı birkaç dakika içinde gelir. Satışta stopaj kesintisini girebilirsiniz.":
        k==="ppf"?"Para piyasası fonları da TEFAS'tan fiyatlanır. Fon kodunu girin; fiyat birkaç dakika içinde gelir. Satışta stopaj kesintisini girebilirsiniz.":
        "Otomatik fiyat yoksa güncel fiyatı kendiniz girebilirsiniz.")+(multiT?" Bu varlıkta birden fazla işlem var; miktar ve maliyet işlemlerden hesaplanır. Değiştirmek için işlem geçmişinden ilgili alımı veya satışı düzenleyin.":" Geçmiş tarihli alımda o günün dolar ve euro kuru maliyete işlenir."+(h?"":" Aynı ürünü daha önce eklediyseniz bu alım o satıra eklenir; komisyon maliyete eklenir."))};
      const applyPreset=fill=>{const k=E.kind.value,c=E.preset.value;if(!PRESETS[k]||!c)return;const p=PRESETS[k].find(x=>x[0]===c);if(!p)return;
        E.name.value=p[1];E.symbol.value=p[0];
        if(k==="doviz"){E.cur.value=c;if(E.bp&&fill)E.bp.value="1"}
        else{E.cur.value="TRY";const mv=p[2]&&market&&market.gold&&+market.gold[p[2]];if(E.bp&&fill&&mv>0)E.bp.value=String(Math.round(mv*100)/100).replace(".",",")}};
      const setKind=first=>{const k=E.kind.value,pr=!!PRESETS[k];
        if(k==="bes"&&!h){closeSheet();setTimeout(()=>besSheet(E.pf.value),0);return}
        [E.name,E.symbol].forEach(i=>i.dispatchEvent(new Event("sugg-close")));
        sh.querySelector("#w_preset").hidden=!pr;
        if(!first){E.preset.innerHTML=presetOpts(k).map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join("");
          if(pr){E.preset.value=PRESETS[k][0][0];applyPreset(true)}
          else{if(PRESETS[form.dataset.lastKind||""]){E.name.value="";E.symbol.value=""}
            E.cur.value=k==="abd"?"USD":(["hisse","fon","ppf"].includes(k)?"TRY":E.cur.value)}}
        const ph=PH[k];E.name.placeholder=ph?ph[0]:"Örn. Katılım hesabı";E.symbol.placeholder=ph?ph[1]:"İsteğe bağlı";
        form.dataset.lastKind=k;note()};
      const cfFill=()=>{if(h||!E.cashFrom)return;const k=E.kind.value,ok=!CASH_KINDS.includes(k)&&k!=="doviz"&&k!=="bes",o=ok?cashFromOpts(E.pf.value,E.cur.value):[["none",""]];
        const w=sh.querySelector("#w_cashFrom");w.hidden=o.length<2;E.cashFrom.closest(".field").querySelector("label").textContent="Alımın parası ("+E.cur.value+")";
        const keep=E.cashFrom.value;E.cashFrom.innerHTML=o.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join("");
        E.cashFrom.value=o.some(x=>x[0]===keep)&&keep!=="none"?keep:(S().buyCash==="pf"&&o.length>1?o[0][0]:"none");
        cashFromPreview(form,sh,E.cur.value,()=>{const q=parseNum(E.qty.value),b=parseNum(E.bp.value);return q>0&&b>0?q*b+(E.fee.value.trim()?parseNum(E.fee.value)||0:q*b*(+S().feeRate||0)/100):0},()=>E.cur.value)};
      const brk=()=>{const nw=E.broker.value==="__new";sh.querySelector("#w_brokerNew").hidden=!nw;if(nw)E.brokerNew.focus()};
      const brkFill=()=>{const keep=E.broker.value;E.broker.innerHTML=brokerOpts(E.pf.value,h&&h.broker).map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join("");E.broker.value=[...E.broker.options].some(o=>o.value===keep)&&keep!=="__new"?keep:"";brk()};
      form.addEventListener("change",e=>{if(e.target.name==="kind")setKind(false);if(e.target.name==="preset"){applyPreset(!h);note()}if(e.target.name==="broker")brk();if(e.target.name==="pf")brkFill();if(["kind","cur","pf","preset"].includes(e.target.name))cfFill()});
      brk();
      setKind(true);if(!h&&PRESETS[k0])applyPreset(true);cfFill();
      /* yazdıkça öneri */
      const pick=(c,n)=>{E.symbol.value=c;E.name.value=n};
      [E.name,E.symbol].forEach(inp=>attachSugg(inp,()=>SUGG[E.kind.value]||[],pick));
    },
    onSave:v=>{if(v.kind==="hisse"&&/^[A-Za-z0-9]{3}$/.test((v.symbol||"").trim()))v.kind="fon";   // 3 karakterli kod TEFAS fonudur
      const qty=multiT?+h.qty:parseNum(v.qty);if(multiT)v.buyDate=h.buyDate||"";
      let cost,fee=0,bp=NaN;
      if(h)cost=multiT?+h.cost:parseNum(v.cost);else{bp=parseNum(v.bp);fee=v.fee.trim()?parseNum(v.fee):(qty*bp*(+S().feeRate||0)/100);if(isNaN(fee)||fee<0)return"Komisyonu kontrol edin.";cost=qty>0?(qty*bp+fee)/qty:NaN}
      const price=isNaN(parseNum(v.price))?(h?cost:bp):parseNum(v.price);
      if(!v.name.trim())return"Varlık adını girin.";if(!(qty>0)&&!h)return"Miktar sıfırdan büyük olmalı.";if(isNaN(cost)||(!h&&isNaN(bp)))return h?"Ortalama maliyeti girin.":"Alış fiyatını girin.";
      if(v.buyDate&&v.buyDate>todayISO())return"Alış tarihi ileri bir tarih olamaz.";
      const broker=v.broker==="__new"?v.brokerNew.trim():v.broker;if(v.broker==="__new"&&!broker)return"Yeni aracı kurumun adını yazın.";
      const data={name:v.name.trim(),symbol:v.symbol.trim(),kind:v.kind,cur:v.cur,qty,cost,price:isNaN(price)?cost:price,buyDate:v.buyDate||"",broker};
      if(data.kind==="abd"&&data.cur==="TRY")return"ABD hisseleri için para birimi USD olmalı.";
      const target=state.portfolios.find(p=>p.id===v.pf);
      if(broker){target.brokers=target.brokers||pfBrokers(target);if(!target.brokers.includes(broker))target.brokers.push(broker);view.lastBroker={...(view.lastBroker||{}),[target.id]:broker}}
      if(h){
        const from=state.portfolios.find(p=>p.holdings.includes(h));const dateChanged=h.buyDate!==data.buyDate;
        Object.assign(h,data);
        const tr=h.trades||[];
        if(tr.length<=1){/* tek alım: işlem kaydını formla eşitle */
          if(tr[0]&&tr[0].type==="buy"){if(dateChanged){tr[0].date=data.buyDate||tr[0].date;delete tr[0].fx}tr[0].qty=qty;tr[0].price=cost;tr[0].fee=0;if(tr[0].cash)cashLinkSync(tr[0],h)}
          if(dateChanged)h.fxAt=null;
        }
        recalcFx(h);
        if(from!==target){from.holdings=from.holdings.filter(x=>x!==h);target.holdings.push(h)}
        const m=mergeDuplicates();commit(m?"Varlık güncellendi ve aynı ürünle birleştirildi":"Varlık güncellendi");return}
      const d0=data.buyDate||todayISO();const nh={id:uid(),...data,fxAt:null,realized:0,trades:[{id:uid(),type:"buy",date:d0,qty,price:bp,fee,fx:fxLookup(d0)||undefined}]};recalcFx(nh);
      let cashMsg="";const useCash=v.cashFrom&&v.cashFrom!=="none"&&!CASH_KINDS.includes(data.kind)&&data.kind!=="doviz";
      if(useCash){const src=state.portfolios.find(p=>"pf:"+p.id===v.cashFrom);const n=src?cashLinkSet(nh.trades[0],nh,src):0;if(typeof n==="string")return n;if(n)cashMsg=" · "+fmt(n,data.cur)+" nakitten düşüldü"}
      if(v.cashFrom!==undefined&&!CASH_KINDS.includes(data.kind))S().buyCash=useCash?"pf":"none";
      const ex=target.holdings.find(x=>hKey(x)===hKey(nh));
      if(ex){if(!mergeInto(ex,nh)){if(nh.trades[0].cash)cashLinkDrop(nh.trades[0]);return"Bu alım mevcut kayıtla birleştirilemedi; tarihleri kontrol edin."}if(!isNaN(parseNum(v.price)))ex.price=parseNum(v.price);commit("Mevcut "+ex.name+" satırına alım olarak eklendi"+cashMsg);return}
      target.holdings.push(nh);commit("Varlık eklendi"+cashMsg)},
    onDelete:h?()=>{state.portfolios.forEach(p=>p.holdings=p.holdings.filter(x=>x!==h));commit("Varlık silindi")}:null});
}
function fxForDate(d){if(!d||d===todayISO())return{USD:rate("USD"),EUR:rate("EUR"),approx:false};const f=fxhist[d];if(f&&+f.USD>0)return{USD:+f.USD,EUR:+f.EUR||rate("EUR"),approx:false};return{USD:rate("USD"),EUR:rate("EUR"),approx:true}}
/* ---------- varlık karnesi: son bir yılın fiyat hareketinden sade bir özet (tavsiye değildir) ---------- */
/* satırdaki küçük trend çizgisi: tech.json'daki haftalık kapanışların son 3 ayı + bugünkü fiyat. Veri yoksa boş yer tutar. */
function hSpark(h){
  const k=techKey(h),T=k&&tech&&tech.s&&tech.s[k];if(!T||!T.sp||T.sp.length<3)return `<span class="hsp" aria-hidden="true"></span>`;
  const lim=addDays(todayISO(),-92),arr=T.sp.filter(x=>x[0]>=lim).map(x=>+x[1]);const ep=effPrice(h),cur=+ep.p;
  if(ep.auto&&cur>0&&k.indexOf("gold:")!==0&&k.indexOf("fx:")!==0)arr.push(cur);else if(T.last)arr.push(+T.last);
  if(arr.length<3)return `<span class="hsp" aria-hidden="true"></span>`;
  const mn=Math.min(...arr),mx=Math.max(...arr),W=52,H=22,r=mx-mn||1,up=arr[arr.length-1]>=arr[0];
  const pts=arr.map((v,i)=>[i/(arr.length-1)*W,H-3-(v-mn)/r*(H-6)]);
  const d=pts.map((q,i)=>(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)).join(""),L=pts[pts.length-1];
  const c=up?"--pos":"--neg",ch=(arr[arr.length-1]/arr[0]-1)*100;
  return `<svg class="hsp" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Son 3 ay ${fmtPct(ch)}"><title>Son 3 ay ${fmtPct(ch)}</title><path d="${d}L${W} ${H}L0 ${H}Z" fill="var(${c})" opacity=".09"/><path d="${d}" fill="none" stroke="var(${c})" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${L[0].toFixed(1)}" cy="${L[1].toFixed(1)}" r="1.9" fill="var(${c})"/></svg>`;
}
function techKey(h){
  const sy=(h.symbol||"").toUpperCase().trim();
  if(["hisse","abd","fon","ppf","kripto"].includes(h.kind))return sy?h.kind+":"+sy:null;
  if(h.kind==="altin")return"gold:gram";
  if(h.kind==="gumus")return"gold:gumus";
  if(h.kind==="doviz"){const c=h.cur!=="TRY"?h.cur:sy;return c==="USD"||c==="EUR"?"fx:"+c:null}
  return null;
}
/* ---------- karne ekleri: kıyaslama, gerçek kazanç, alım alım durum ---------- */
const pctS=v=>(v>=0?"+":"−")+"%"+fmtN(Math.abs(v),Math.abs(v)<10?1:0);
/* elde kalan alımlar (satış, ortalama maliyet yöntemine uygun olarak her alımdan oranında düşer); birim maliyet TL ve kendi para biriminde */
function lotsFifo(h){const tr=(h.trades||[]).filter(t=>(t.type==="buy"||t.type==="sell")&&t.date).slice().sort((a,c)=>a.date.localeCompare(c.date));const lots=[];
  for(const t of tr){if(t.type==="buy"){const q=+t.qty||0;if(!(q>0))continue;const fx=h.cur==="TRY"?1:((t.fx&&+t.fx[h.cur])||(fxhist[t.date]&&+fxhist[t.date][h.cur])||fxOf(h,h.cur));
      lots.push({date:t.date,q,px:+t.price||0,unitTL:((+t.price||0)*q+(+t.fee||0))*fx/q})}
    else{const tot=lots.reduce((a2,l)=>a2+l.q,0),f=tot>0?Math.min(1,(+t.qty||0)/tot):0;lots.forEach(l=>l.q-=l.q*f);for(let i=lots.length-1;i>=0;i--)if(lots[i].q<=1e-9)lots.splice(i,1)}}
  const rem=lots.filter(l=>l.q>1e-9),q=rem.reduce((a,l)=>a+l.q,0);return q>0&&Math.abs(q-(+h.qty||0))<=Math.max(1e-6,(+h.qty||0)*.02)?rem:null}
const usdAt=d=>bAt("usd",d)||(fxhist[d]&&+fxhist[d].USD)||0;
/* 1) kıyaslama: varlığın 1 ay / 3 ay / 1 yıl getirisi, uygun ölçütlerle yan yana */
function benchRet(key,days){if(key==="tufe"){const a=tufeLevel(addDays(todayISO(),-days)),b=tufeLevel(todayISO());return a&&b?(b.v/a.v-1)*100:null}
  const o=key==="gram"?mktSeries("gram"):bench&&bench[key];if(!o)return null;const ks=Object.keys(o).sort();if(ks.length<2)return null;
  const last=ks[ks.length-1],k0=ks.filter(k=>k<=addDays(last,-days)).pop();if(!k0)return null;let v=+o[last];
  const L=key!=="gram"&&MKT_Y[key]&&mktLive(key);if(L)v=L.p;return(v/ +o[k0]-1)*100}
function karneBench(h,t){if(!t)return"";const sy=(h.symbol||"").toUpperCase();
  const C=h.kind==="hisse"?[["xu100","BIST 100"],["tufe","Enflasyon"]]:h.kind==="abd"?[["spx","S&P 500"],["ndx","Nasdaq"]]:h.kind==="kripto"?(sy==="BTC"?[["spx","S&P 500"]]:[["btc","Bitcoin"]])
    :h.kind==="altin"?[["usd","Dolar"],["tufe","Enflasyon"]]:h.kind==="doviz"?[["gram","Gram altın"],["tufe","Enflasyon"]]:[["tufe","Enflasyon"],["usd","Dolar"],["gram","Gram altın"]];
  const R=[["1 ay",t.r1m,30],["3 ay",t.r3m,91],["1 yıl",t.r1y,365]].filter(r=>r[1]!=null).map(([l,v,d])=>[l,v,C.map(([k])=>benchRet(k,d))]);
  if(!R.length||!R.some(r=>r[2].some(x=>x!=null)))return"";
  const cl=v=>v==null?"":v>=0?"pos-t":"neg-t",cell=v=>v==null?"—":pctS(v);
  const y=R[R.length-1],b=y[2][0],gap=b!=null?y[1]-b:null;
  const sum=gap==null?"":`Son ${y[0]}da bu varlık ${pctS(y[1])}, ${C[0][1]} ${pctS(b)}: <b class="${gap>=0?"pos-t":"neg-t"}">${Math.abs(gap)<1?"aşağı yukarı aynı":fmtN(Math.abs(gap),0)+" puan "+(gap>=0?"önde":"geride")}</b>.`;
  return `<div class="label sh-sec" style="margin:12px 0 6px">Kıyaslama</div>
    <table class="kr-cmp"><thead><tr><th></th><th>Bu varlık</th>${C.map(c=>`<th>${c[1]}</th>`).join("")}</tr></thead>
    <tbody>${R.map(([l,v,bs])=>`<tr><th>${l}</th><td class="num ${cl(v)}"><b>${cell(v)}</b></td>${bs.map(x=>`<td class="num ${cl(x)}">${cell(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>
    ${sum?`<p class="kr-sum">${sum}</p>`:""}`}
/* 2) gerçek kazanç: alım tarihlerine göre enflasyondan arındırılmış ve dolar bazında; 3) alım alım durum */
function karnePos(h){const lots=lotsFifo(h);if(!lots||!lots.length)return"";const ep=effPrice(h),valTL=hVal(h)*rate(S().base);if(!(valTL>0))return"";
  const cost=lots.reduce((a,l)=>a+l.unitTL*l.q,0),now=tufeLevel(todayISO()),uNow=rate("USD");
  let inf=0,infOK=!!now,usd=0,usdOK=uNow>0;lots.forEach(l=>{const a=tufeLevel(l.date);if(a&&now)inf+=l.unitTL*l.q*now.v/a.v;else infOK=false;const u=usdAt(l.date);if(u>0)usd+=l.unitTL*l.q/u;else usdOK=false});
  const nom=(valTL/cost-1)*100,re=infOK?(valTL/inf-1)*100:null,du=usdOK?(valTL/uNow/usd-1)*100:null,first=lots[0].date;
  const tile=(l,v,n)=>v==null?"":`<div><small>${l}</small><b class="num ${v>=0?"pos-t":"neg-t"}">${pctS(v)}</b>${n?`<em>${n}</em>`:""}</div>`;
  const msg=re==null?"":re>=0?"Enflasyonun üstünde kazandırmış: alım gücün arttı.":"Enflasyonun gerisinde kalmış: kâğıt üstünde "+(nom>=0?"kâr görünse de":"zarar var ve")+" alım gücün azaldı.";
  let out=`<div class="label sh-sec" style="margin:12px 0 6px">Senin gerçek kazancın</div>
    <div class="kr-rets kr-real">${tile("TL olarak",nom,"maliyetine göre")}${tile("Enflasyondan arındırılmış",re,"reel")}${tile("Dolar bazında",du,"")}</div>
    <p class="kr-sum">İlk alım ${fmtDate(first)}. Her alım kendi tarihindeki enflasyon ve dolarla hesaplandı.${msg?" "+msg:""}</p>`;
  if(lots.length>=2){const sh=lots.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8),cur=h.cur==="TRY"?"₺":esc(h.cur);
    out+=`<div class="label sh-sec" style="margin:12px 0 6px">Alım alım durum</div><div class="kr-lots">${sh.map(l=>{const d=l.px>0?(ep.p/l.px-1)*100:null;
      return `<div><span>${fmtDate(l.date)}</span><span class="num">${fmtN(l.q,l.q%1?2:0)} adet · ${fmtN(l.px,l.px<10?4:2)} ${cur}</span><b class="num ${d==null?"":d>=0?"pos-t":"neg-t"}">${d==null?"—":pctS(d)}</b></div>`}).join("")}</div>
      ${lots.length>8?`<p class="kr-sum">Son 8 alım gösteriliyor (toplam ${lots.length}).</p>`:""}`}
  return out}
/* gerçekleşen satışlar: her satış ortalama maliyetle (eldeki alımlardan oranında); nominal TL, enflasyondan arındırılmış ve dolar bazında */
function realizedReal(h){const tr=(h.trades||[]).filter(t=>(t.type==="buy"||t.type==="sell")&&t.date).slice().sort((a,c)=>a.date.localeCompare(c.date)||(a.type==="buy"?-1:1));
  const fxOn=(t)=>h.cur==="TRY"?1:((t.fx&&+t.fx[h.cur])||(fxhist[t.date]&&+fxhist[t.date][h.cur])||(t.type==="buy"&&h.fxAt&&+h.fxAt[h.cur])||rate(h.cur));
  const lots=[],out=[];
  for(const t of tr){const q=+t.qty||0;if(!(q>0))continue;
    if(t.type==="buy"){lots.push({date:t.date,q,unitTL:((+t.price||0)*q+(+t.fee||0))*fxOn(t)/q});continue}
    let r=q,cost=0,inf=0,usd=0,infOK=true,usdOK=true,first=null;const sNow=tufeLevel(t.date),uS=usdAt(t.date)||(h.cur==="USD"?fxOn(t):0);
    // ortalama maliyet yöntemi (uygulamadaki K/Z ile aynı): satış, eldeki her alımdan payı oranında düşer
    const tot=lots.reduce((a2,l)=>a2+l.q,0);if(!(tot>0))continue;const f=Math.min(1,q/tot);
    for(const l of lots){const x=l.q*f,c=l.unitTL*x;if(!(x>0))continue;cost+=c;first=first&&first<l.date?first:l.date;
      const a=tufeLevel(l.date);if(a&&sNow)inf+=c*sNow.v/a.v;else infOK=false;const u=usdAt(l.date);if(u>0)usd+=c/u;else usdOK=false;l.q-=x}
    for(let i=lots.length-1;i>=0;i--)if(lots[i].q<=1e-9)lots.splice(i,1);
    if(!(cost>0))continue;const fx=fxOn(t),proc=((+t.price||0)*q-(+t.fee||0)-(+t.tax||0))*fx;
    out.push({t,date:t.date,q,first,days:first?daysBetween(first,t.date):0,proc,cost,plTL:proc-cost,nom:(proc/cost-1)*100,re:infOK&&sNow?(proc/inf-1)*100:null,du:usdOK&&uS>0?(proc/uS/usd-1)*100:null,cur:h.cur})}
  return out}
function realizedBlock(h){const r=realizedReal(h);if(!r.length)return"";const tl=v=>fmt(v,"TRY",{dec:0}),cl=v=>v==null?"":v>=0?"pos-t":"neg-t",pc=v=>v==null?"—":pctS(v);
  const T=r.reduce((a,x)=>({p:a.p+x.proc,c:a.c+x.cost}),{p:0,c:0});
  return `<details class="stx rz" ${view.rzOpen!==false?"open":""}><summary><span class="label sh-sec" style="margin:0">Satışların gerçek kârı</span><b class="num ${cl(T.p-T.c)}">${S().hide?"••":(T.p>=T.c?"+":"−")+tl(Math.abs(T.p-T.c))}</b></summary>
    <div class="rz-list">${r.slice().reverse().map(x=>`<div class="rz-i"><div class="rz-h"><b>${fmtDate(x.date)}</b><span class="sub">${fmtN(x.q,x.q%1?4:0)} adet · ilk alımdan ${x.days} gün sonra</span><b class="num ${cl(x.plTL)}">${S().hide?"••":(x.plTL>=0?"+":"−")+tl(Math.abs(x.plTL))}</b></div>
      <div class="kr-rets kr-real"><div><small>TL olarak</small><b class="num ${cl(x.nom)}">${pc(x.nom)}</b></div><div><small>Enflasyondan arındırılmış</small><b class="num ${cl(x.re)}">${pc(x.re)}</b></div><div><small>Dolar bazında</small><b class="num ${cl(x.du)}">${pc(x.du)}</b></div></div></div>`).join("")}</div>
    <p class="kr-sum">Satış tutarı komisyon ve stopaj düşülerek, maliyet ortalama maliyetle (işlem geçmişindeki K/Z ile aynı yöntem) hesaplandı. Her alım kendi tarihindeki enflasyon ve dolarla karşılaştırıldı.${r.some(x=>x.re==null)?" Enflasyon verisi henüz yayımlanmamış aylar için “—” görünür.":""}</p></details>`}
function karne(h,pf){
  const k=techKey(h),t=k&&tech&&tech.s&&tech.s[k];
  if(!t){const ex=karnePos(h);return ex?`<details class="karne" ${view.karneOpen!==false?"open":""}><summary><span class="label sh-sec" style="margin:0">Varlık karnesi</span></summary>${ex}<p class="kr-note">Geçmişin özetidir; gelecekteki getiriyi göstermez ve yatırım tavsiyesi değildir.</p></details>`:""}
  const P=v=>(v>=0?"+":"−")+"%"+fmtN(Math.abs(v),Math.abs(v)<10?1:0),A=v=>"%"+fmtN(Math.abs(v),Math.abs(v)<10?1:0),F=[];   // [yön, metin]: 1 olumlu, -1 olumsuz, 0 nötr
  const last=t.last,calm=h.kind==="ppf"||(t.vol!=null&&t.vol<5);   // para piyasası fonu, dolar gibi düzenli ilerleyenlerde kısa vadeli göstergeler yanıltır
  if(t.ma200){const d=(last/t.ma200-1)*100;F.push([d>=0?1:-1,`Uzun vadeli eğilim ${d>=0?"yukarı":"aşağı"}: fiyat 200 günlük ortalamanın ${A(d)} ${d>=0?"üstünde":"altında"}.`])}
  else if(t.ma50){const d=(last/t.ma50-1)*100;F.push([d>=0?1:-1,`Orta vadeli eğilim ${d>=0?"yukarı":"aşağı"}: fiyat 50 günlük ortalamanın ${A(d)} ${d>=0?"üstünde":"altında"}.`])}
  if(t.ma50&&t.ma200)F.push(t.ma50>=t.ma200?[1,"50 günlük ortalama 200 günlüğün üstünde; son aylardaki hareket uzun vadeli eğilimi destekliyor."]:[-1,"50 günlük ortalama 200 günlüğün altında; son aylarda zayıflama var."]);
  if(calm)F.push([0,"Fiyat her gün az ve düzenli ilerliyor; RSI ve zirveye uzaklık gibi kısa vadeli göstergeler bu varlıkta anlam taşımıyor."]);
  if(t.rsi!=null&&!calm)F.push(t.rsi>=70?[0,`Kısa vadede aşırı alım bölgesinde (RSI ${fmtN(t.rsi,0)}): son günlerde hızlı yükseldi, geri çekilme görülebilir.`]:t.rsi<=30?[0,`Kısa vadede aşırı satım bölgesinde (RSI ${fmtN(t.rsi,0)}): son günlerde sert düştü, tepki yükselişi görülebilir.`]:[0,`Kısa vadeli ivme dengeli (RSI ${fmtN(t.rsi,0)}).`]);
  if(t.hi&&t.lo&&!calm){const fh=(last/t.hi-1)*100,fl=(last/t.lo-1)*100;F.push([fh>-5?1:fh<-25?-1:0,fh>-1?"Son bir yılın en yüksek seviyesinde.":`Son bir yılın en yükseğinin %${fmtN(-fh,0)} altında, en düşüğünün %${fmtN(fl,0)} üstünde.`])}
  if(t.vol!=null)F.push([0,t.vol<15?`Oynaklık düşük (yıllık %${fmtN(t.vol,0)}): fiyat genelde sakin hareket ediyor.`:t.vol<35?`Oynaklık orta (yıllık %${fmtN(t.vol,0)}).`:`Oynaklık yüksek (yıllık %${fmtN(t.vol,0)}): fiyat kısa sürede sert değişebilir.`]);
  if(t.mdd!=null&&t.mdd<-5&&!calm)F.push([0,`Son bir yılda zirveden en fazla %${fmtN(-t.mdd,0)} düştü.`]);
  const rets=[["1 ay",t.r1m],["3 ay",t.r3m],["1 yıl",t.r1y]].filter(x=>x[1]!=null);
  /* senin pozisyonun */
  const M=[],val=hVal(h),tot=pf?pf.holdings.reduce((a,x)=>a+hVal(x),0):0,share=tot?val/tot*100:0;
  if(share>=25)M.push([-1,`Portföydeki payı %${fmtN(share,0)}; tek bir varlığa bağlılık yüksek.`]);else if(share>0)M.push([0,`Portföydeki payı %${fmtN(share,0)}.`]);
  const ep=effPrice(h);if(+h.cost>0&&ep.p>0){const d=(ep.p/ +h.cost-1)*100;M.push([d>=0?1:-1,`Ortalama maliyetin ${fmtN(+h.cost,4)} ${esc(h.cur)}; şu anki fiyat bunun ${A(d)} ${d>=0?"üstünde":"altında"}.`])}
  const b0=buysOf(h).map(x=>x.date).filter(Boolean).sort()[0]||h.buyDate;
  if(b0){const g=daysBetween(b0,todayISO());M.push([0,g<31?`${g} gündür elinde.`:g<365?`Yaklaşık ${Math.round(g/30)} aydır elinde.`:`Yaklaşık ${fmtN(g/365,1)} yıldır elinde.`])}
  const sc=F.filter(f=>f[0]>0).length-F.filter(f=>f[0]<0).length,lab=calm?["Sakin","mid"]:sc>=2?["Güçlü","pos"]:sc<=-2?["Zayıf","neg"]:["Karışık","mid"];
  /* bir yıllık çizgi, ortalama maliyet ve alım noktalarıyla */
  const sp=t.sp||[],W=300,H=70,vs=sp.map(x=>x[1]);
  const unit=k.startsWith("gold:")||k.startsWith("fx:")?null:+h.cost;   // altın ve dövizde maliyet birimi farklı olabilir; çizgiye yalnızca hisse/fonda konur
  let lo=Math.min(...vs),hi=Math.max(...vs);if(unit>0){lo=Math.min(lo,unit);hi=Math.max(hi,unit)}const pad=(hi-lo)*.08||1;lo-=pad;hi+=pad;
  const d0=Date.parse(sp[0][0]),d1=Date.parse(sp[sp.length-1][0]),X=d=>(Date.parse(d)-d0)/(d1-d0||1)*W,Y=v=>H-(v-lo)/(hi-lo)*H;
  const line=sp.map((p,i)=>(i?"L":"M")+X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join("");
  const buys=buysOf(h).filter(x=>x.date&&x.date>=sp[0][0]&&+x.price>0);
  const chart=sp.length>2?`<svg class="kr-ch" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Son bir yılın fiyat çizgisi">
    <path d="${line}L${W} ${H}L0 ${H}Z" class="kr-fill"/><path d="${line}" class="kr-line" vector-effect="non-scaling-stroke"/>
    ${unit>0?`<line x1="0" x2="${W}" y1="${Y(unit).toFixed(1)}" y2="${Y(unit).toFixed(1)}" class="kr-cost" vector-effect="non-scaling-stroke"/>`:""}
    ${unit>0?buys.map(b=>`<circle cx="${X(b.date).toFixed(1)}" cy="${Y(+b.price).toFixed(1)}" r="3.2" class="kr-buy"/>`).join(""):""}</svg>
    <div class="kr-ax"><span>${fmtDate(sp[0][0])}</span>${unit>0?`<span><i class="kr-k cost"></i>ortalama maliyet${buys.length?` · <i class="kr-k buy"></i>alımların`:""}</span>`:""}<span>${fmtDate(sp[sp.length-1][0])}</span></div>`:"";
  const row=([d,tx])=>`<li class="${d>0?"up":d<0?"down":""}"><span class="kr-i">${d>0?"▲":d<0?"▼":"•"}</span><span>${tx}</span></li>`;
  return `<details class="karne" ${view.karneOpen!==false?"open":""}><summary><span class="label sh-sec" style="margin:0">Varlık karnesi</span><span class="kr-lab ${lab[1]}">Teknik görünüm: ${lab[0]}</span></summary>
    ${chart}
    ${rets.length?`<div class="kr-rets">${rets.map(([l,v])=>`<div><small>${l}</small><b class="num ${v>=0?"pos-t":"neg-t"}">${P(v)}</b></div>`).join("")}</div>`:""}
    <ul class="kr-list">${F.map(row).join("")}</ul>
    ${karneBench(h,t)}
    ${M.length?`<div class="label sh-sec" style="margin:10px 0 4px">Senin pozisyonun</div><ul class="kr-list">${M.map(row).join("")}</ul>`:""}
    ${karnePos(h)}
    <p class="kr-note">${k.startsWith("fon:")||k.startsWith("ppf:")?"TEFAS":k.startsWith("gold:")||k.startsWith("fx:")?"Piyasa":"Yahoo Finance"} verisi, son ${t.n} işlem günü · ${fmtDate(t.d)} itibarıyla. Bu karne geçmiş fiyat hareketinin özetidir; gelecekteki getiriyi göstermez ve yatırım tavsiyesi değildir.</p>
  </details>`;
}
function holdingDetail(pfId,h){
  const pf=state.portfolios.find(p=>p.id===pfId);const ep=effPrice(h);const val=hVal(h),cs=hCost(h);
  const tr=(h.trades||[]).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const dvb=hDiv(h),pl=val-cs+dvb,plp=cs?pl/cs*100:0;
  const rest=`      ${(()=>{const u=ufeInfo(h);if(!u)return ufe&&!h.buyDate?`<div><span>Yİ-ÜFE'ye göre</span><span class="sub" style="font-family:var(--f-body)">alış tarihi gerekli</span></div>`:"";const inc=(u.ratio-1)*100;
        const lotRows=u.lots.map(l=>`<div class="ufe-l"><span>${fmtDate(l.date)} · ${fmtN(l.q,4)} adet<small>TL maliyet ${fmt(toBase(l.cost,"TRY"),null,{dec:0})} · endeks ${fmtPct((l.k-1)*100)}${l.k>=1.1?" · vergide endekslenir":" · %10'un altında, vergide endekslenmez"}${l.fxPending?" · alış günü kuru bekleniyor":""}</small></span><b class="num">${fmt(toBase(l.real,"TRY"),null,{dec:0})}</b></div>`).join("");
        return `<div class="adv"><span>Yİ-ÜFE ile güncel TL maliyet<br><small class="sub">${u.multi?u.lots.length+" alım ayrı ayrı · ortalama artış ":"endeks artışı "}${fmtPct(inc)} · ${fmtYM(u.to)} endeksine göre</small></span><span>${fmt(u.cost)}</span></div>
        <div class="adv"><span>Reel kâr/zarar (Yİ-ÜFE)</span><span class="${val>=u.cost?"pos-t":"neg-t"}">${fmt(val-u.cost)} (${fmtPct(u.cost?(val-u.cost)/u.cost*100:0)})</span></div>
        ${Math.abs(u.taxCost-u.cost)>1||u.lots.some(l=>l.k>=1.1)?`<div class="adv"><span>Vergi için endekslenmiş maliyet<br><small class="sub">yalnızca artışı %10'u bulan alımlar</small></span><span>${fmt(u.taxCost)}</span></div>`:""}
        ${u.multi?`<details class="ufe-d adv"><summary>Alımlar tek tek</summary>${lotRows}</details>`:""}
        <div class="kv-note adv">Satışlarda en eski alımdan düşülür (ilk giren ilk çıkar). Endeksleme, alış ayından önceki ayın Yİ-ÜFE'sinden ${fmtYM(u.to)} ayına göre yapılır ve yalnızca artış %10'u bulursa vergide uygulanabilir. Kesin vergi hesabı için mali müşavirinize danışın.</div>${h.cur!=="TRY"?`<div class="kv-note adv"><button type="button" class="btn sm" data-taxrep="${pf.id}">${ic(I.trend,14)}Yıllık vergi raporunu aç</button></div>`:""}`})()}
      ${+h.realized?`<div><span>Gerçekleşen kâr/zarar</span><span class="${h.realized>=0?"pos-t":"neg-t"}">${fmt(+h.realized,h.cur)}</span></div>`:""}
      ${h.fxAt?`<div><span>Alış günü kuru${h.fxAt.multi?" (ağırlıklı)":""}<br><small class="sub">${esc(h.fxAt.src||"")}${h.fxAt.pending?" · bazı alımların kuru bekleniyor":""}</small></span><span>USD ${fmtN(h.fxAt.USD,4)}${+h.fxAt.EUR?"<br>EUR "+fmtN(h.fxAt.EUR,4):""}</span></div>
      <div><span>${h.cur==="USD"?"TL maliyeti":"Dolar maliyeti"}</span><span>${h.cur==="USD"?fmt(costIn(h,"TRY"),"TRY"):fmt(costIn(h,"USD"),"USD")}</span></div>
      ${h.cur==="USD"?"":`<div><span>Dolar bazında kâr/zarar</span><span class="${(val*rate(S().base)/rate("USD"))>=costIn(h,"USD")?"pos-t":"neg-t"}">${fmt(val*rate(S().base)/rate("USD")-costIn(h,"USD"),"USD")}</span></div>`}`:fxWaiting(h)?`<div><span>Alış günü kuru</span><span style="font-family:var(--f-body)" class="sub">bekleniyor</span></div>`:""}`.trim();
  openSheet(`<h3>${hAv(h).replace('class="hav','class="hav lg')}<span class="h3-t">${esc(h.name)}<small>${[h.symbol,KINDS[h.kind],h.broker].filter(Boolean).map(esc).join(" · ")}</small></span></h3>
    <div class="dsum"><div><span class="label">Değer</span><div class="dv num">${fmt(val)}</div></div><span class="chg ${pl>=0?"up":"down"}"><b class="num">${pl>=0?"▲":"▼"} ${fmt(Math.abs(pl))}</b><span class="num">%${fmtN(Math.abs(plp),1)}</span></span></div>
    ${(()=>{const tb=view.hTab||"ozet";return `<div class="seg full htabs noprint" role="tablist">${[["ozet","Özet"],["islem","İşlemler"+(tr.length?" ("+tr.length+")":"")],["analiz","Analiz"]].map(([k,l])=>`<button type="button" role="tab" data-htab="${k}" aria-pressed="${tb===k}" aria-selected="${tb===k}">${l}</button>`).join("")}</div>`})()}
    <div class="hpanel" data-hp="ozet" ${(view.hTab||"ozet")!=="ozet"?"hidden":""}>
    <div class="tiles">
      <div><span class="label">Miktar</span><b class="num">${fmtN(h.qty,4)}</b></div>
      <div><span class="label">Toplam maliyet</span><b class="num">${fmt(cs)}</b></div>
      <div><span class="label">Ortalama maliyet</span><b class="num">${S().hide?"••":fmtN(h.cost,4)+" "+esc(h.cur)}</b></div>
      <div><span class="label">Güncel fiyat${ep.auto?" · otomatik":""}</span><b class="num">${S().hide?"••":fmtN(ep.p,4)+" "+esc(h.cur)}</b></div>
      ${dvb?`<div class="w2"><span class="label">Alınan temettü / kâr payı · toplam K/Z'ye dahil</span><b class="num pos-t">+${fmt(+h.divs,h.cur)}</b></div>`:""}
    </div>
    ${rest?`<div class="kv">${rest}</div>`:""}
    </div>
    <div class="hpanel" data-hp="analiz" ${view.hTab!=="analiz"?"hidden":""}>
    ${karne(h,pf)}
    ${realizedBlock(h)}
    ${sellTaxBlock(h,pf)}
    </div>
    <div class="hpanel" data-hp="islem" ${view.hTab!=="islem"?"hidden":""}>
    <div class="sec sh-sec2"><div class="label sh-sec" style="margin:0">İşlem geçmişi</div>${h.kind!=="bes"&&!CASH_KINDS.includes(h.kind)?`<button class="btn ghost sm" id="hDiv">${ic(I.plus,14)}Temettü ekle</button>`:""}</div>
    ${tr.length?`<div class="list">${tr.map(t=>tradeRow(h,t,false,pfId)).join("")}</div><div class="sub" style="margin-top:6px">Düzenlemek veya silmek için bir işleme dokunun.</div>`:`<div class="sub" style="padding:4px 0 8px">Bu varlık için işlem kaydı yok. Yeni alım ve satışlar burada listelenir.</div>`}
    </div>
    ${pf&&pf._shared&&!canEdit(pf)?`<div class="note">${esc(pf._shared.from)} bu portföyü sizinle paylaştı; yalnızca görüntüleyebilirsiniz.</div>`:`<div class="actions eq"><button class="btn primary" id="hBuy">${ic(I.buy)}Alım ekle</button>${+h.qty>0?`<button class="btn" id="hSell">${ic(I.sell)}Satış yap</button>`:""}<button class="btn" id="hEdit">${ic(I.edit)}Düzenle</button></div>`}`,sh=>{
      // sekmeler: sayfayı yeniden açmadan panel değiştirir; seçim uygulama açıkken hatırlanır
      sh.querySelectorAll("[data-htab]").forEach(b=>b.onclick=()=>{view.hTab=b.dataset.htab;sh.querySelectorAll("[data-htab]").forEach(x=>{const on=x===b;x.setAttribute("aria-pressed",on);x.setAttribute("aria-selected",on)});
        sh.querySelectorAll(".hpanel").forEach(p=>p.hidden=p.dataset.hp!==view.hTab);const sc=sh.querySelector(".sheet-body")||sh;sc.scrollTop=0});
      if(pf&&pf._shared&&!canEdit(pf)){sh.querySelectorAll('#hDiv').forEach(x=>x.remove());sh.querySelectorAll('[data-act="edit-tr"]').forEach(x=>{x.removeAttribute('data-act');x.removeAttribute('role');x.removeAttribute('tabindex')});return}
      sh.querySelector("#hEdit").onclick=()=>{closeSheet();holdingSheet(pfId,h)};
      sh.querySelector("#hBuy").onclick=()=>{closeSheet();tradeSheet(pfId,h,"buy")};
      const sb=sh.querySelector("#hSell");if(sb)sb.onclick=()=>{closeSheet();tradeSheet(pfId,h,"sell")};
      const db=sh.querySelector("#hDiv");if(db)db.onclick=()=>{closeSheet();divSheet(pfId,h)};
      sh.querySelectorAll('[data-act="edit-tr"]').forEach(b=>b.onclick=()=>{const t=(h.trades||[]).find(x=>x.id===b.dataset.id);if(t){closeSheet();t.type==="div"?divSheet(pfId,h,t):tradeSheet(pfId,h,t.type,t)}});
    });
}
const defTax=h=>{const r=(S().whtRates||{})[h.kind];return r!=null&&r!==""?r:""};
function divSheet(pfId,h,tr){
  const isMain=mainPf()&&mainPf().id===pfId,linked=tr&&tr.txId&&state.tx.find(x=>x.id===tr.txId);
  // gelen para: portföyün aynı para birimindeki Nakit satırına (satıştaki gibi); yeni kayıtta sorulur, son seçim hatırlanır
  const cashOpts=!tr&&!CASH_KINDS.includes(h.kind)?[...cashPfs(pfId).slice().sort((a,b)=>(b.id===pfId)-(a.id===pfId)).map(p=>["pf:"+p.id,p.id===pfId?"Bu portföyün nakdine ekle":p.name+" portföyünün nakdine ekle"]),["none","Nakde ekleme"]]:[];
  const cashDef=S().divCash==="none"?"none":"pf:"+pfId;
  formSheet({title:(tr?"Temettüyü düzenle":"Temettü / kâr payı ekle")+" · "+esc(h.name),fields:[
    [{id:"amount",label:"Hesaba geçen net tutar ("+h.cur+")",type:"number",big:true,value:tr?tr.amount:"",ph:"0"},{id:"date",label:"Ödeme tarihi",type:"date",value:tr?(tr.date||""):todayISO()}],
    {id:"tax",label:"Kesilen stopaj (isteğe bağlı)",type:"number",value:tr&&tr.tax?tr.tax:"",ph:"0"},
    ...(cashOpts.length?[{id:"cashTo",label:"Gelen para ("+h.cur+" nakit)",type:"select",value:cashDef,options:cashOpts}]:[]),
    ...(isMain&&!tr?[{id:"toTx",label:"Bütçe'ye de gelir olarak yazılsın mı",type:"seg",value:"no",options:[["no","Hayır"],["yes","Evet"]]}]:[]),
    {id:"note",label:"Not",value:tr?(tr.note||""):"",ph:"İsteğe bağlı"}],
    extra:`<div class="note">Temettü varlığın toplam kâr/zararına eklenir; adedi ve ortalama maliyeti değiştirmez. Para aracı kurumda kaldıysa portföyün nakdine ekle; bankana geçtiyse Bütçe'ye gelir olarak yaz, böylece nakit bakiyen doğru kalır.${linked?" Bu kayıt Bütçe'deki bir gelirle bağlı; tutarı ve tarihi orada da güncellenir.":""}${tr&&tr.cash?" Bu temettü portföy nakdine eklendi; tutarı ve tarihi orada da güncellenir.":""}</div>`,
    onSave:v=>{const a=parseNum(v.amount);if(!(a>0))return"Tutar sıfırdan büyük olmalı.";if(!v.date)return"Tarih seçin.";if(v.date>todayISO())return"Tarih ileri olamaz.";
      const tx_=v.tax.trim()?parseNum(v.tax):0;if(isNaN(tx_)||tx_<0)return"Stopajı kontrol edin.";
      ensureTrades(h);let t=tr&&h.trades.find(x=>x.id===tr.id);if(!t){t={id:uid(),type:"div"};h.trades.push(t)}
      if(t.date!==v.date)delete t.fx;
      Object.assign(t,{date:v.date,amount:a,tax:tx_||undefined,note:v.note.trim()||undefined});if(h.cur!=="TRY"&&!t.fx){const f=fxLookup(v.date);if(f)t.fx=f}
      if(!tr&&v.toTx==="yes"){const cat=CATS.in.find(c=>/yatırım|temettü/i.test(c))||CATS.in[0],id=uid();state.tx.push({id,type:"in",amount:a,cur:h.cur,cat,date:v.date,note:h.name+" temettüsü",method:""});t.txId=id}
      if(linked){linked.amount=a;linked.date=v.date}
      let cm="";if(tr&&t.cash)cashLinkSync(t,h);
      else if(!tr&&v.cashTo){S().divCash=v.cashTo==="none"?"none":"pf";const dest=state.portfolios.find(p=>"pf:"+p.id===v.cashTo);if(dest){const n=cashLinkSet(t,h,dest);if(typeof n==="number"&&n)cm=" · "+fmt(n,h.cur)+" nakde eklendi"}}
      rebuild(h);commit(tr?"Temettü güncellendi":"Temettü eklendi · "+fmt(a,h.cur)+(t.txId&&!tr?" · gelire de yazıldı":"")+cm)},
    onDelete:tr?()=>{if(tr.cash)cashLinkDrop(tr);h.trades=h.trades.filter(x=>x.id!==tr.id);if(linked)state.tx=state.tx.filter(x=>x!==linked);rebuild(h);commit("Temettü silindi"+(linked?" · bağlı gelir kaydı da silindi":""))}:null});
}
/* satıştan gelen para / alımda ödenen para: seçilen portföyün aynı para birimindeki "Nakit" satırına
   satışta alım olarak eklenir, alımda satış olarak düşülür; işlem düzenlenir/silinirse o da güncellenir */
function cashHolding(pf,cur,make){let c=pf.holdings.find(x=>x.kind==="nakit"&&x.cur===cur);
  if(!c&&make){c={id:uid(),name:cur==="TRY"?"Nakit":"Nakit ("+cur+")",symbol:"",kind:"nakit",cur,qty:0,cost:1,price:1,trades:[]};pf.holdings.push(c)}return c}
function cashLinkFind(L){const pf=L&&state.portfolios.find(p=>p.id===L.pf),c=pf&&pf.holdings.find(x=>x.id===L.h),t=c&&(c.trades||[]).find(x=>x.id===L.t);return t?{pf,c,t}:null}
const cashAmt=t=>Math.round((t.type==="div"?+t.amount||0:t.type==="buy"?(+t.qty||0)*(+t.price||0)+(+t.fee||0):(+t.qty||0)*(+t.price||0)-(+t.fee||0)-(+t.tax||0))*100)/100;
/* alımda kullanılabilecek nakit satırları: [değer, etiket] */
const cashPfs=pfId=>{const p=state.portfolios.find(x=>x.id===pfId);return p&&p._shared?[p]:ownPfs()};
function cashFromOpts(pfId,cur){const own=cashPfs(pfId),o=[];
  own.slice().sort((a,b)=>(b.id===pfId)-(a.id===pfId)).forEach(p=>{const c=cashHolding(p,cur,false);if(c&&+c.qty>0)o.push(["pf:"+p.id,(p.id===pfId?"Bu portföydeki nakitten düş":p.name+" portföyündeki nakitten düş")+" ("+fmt(+c.qty,cur,{show:true})+")"])});
  return [...o,["none","Nakitten düşme"]]}
/* bağlantıyı kurar; tutar (sayı) ya da hata metni döndürür */
function cashLinkSet(t,h,pfDest){const amt=cashAmt(t);if(!(amt>0))return 0;const buy=t.type==="buy";
  const c=cashHolding(pfDest,h.cur,!buy);if(!c)return pfDest.name+" portföyünde "+h.cur+" nakit yok.";
  ensureTrades(c);const ct={id:uid(),type:buy?"sell":"buy",date:t.date,qty:amt,price:1,fee:0,note:(h.symbol||h.name)+(buy?" alımı":t.type==="div"?" temettüsü":" satışı")};if(buy)ct.taxRate=0;
  c.trades.push(ct);const err=rebuild(c);
  if(err){c.trades=c.trades.filter(x=>x!==ct);rebuild(c);return "Nakit yetmiyor: "+pfDest.name+" portföyünde "+(t.date?fmtDate(t.date)+" tarihinde ":"")+fmt(+c.qty,h.cur,{show:true})+" var, alım "+fmt(amt,h.cur,{show:true})+" tutuyor."}
  t.cash={pf:pfDest.id,h:c.id,t:ct.id};return amt}
/* tutar/tarih değişince nakdi eşitler; alımda nakit yetmezse eski hâli korur ve uyarı döndürür */
function cashLinkSync(t,h){const x=cashLinkFind(t.cash);if(!x)return"";const old={qty:x.t.qty,date:x.t.date};x.t.qty=Math.max(0,cashAmt(t));x.t.date=t.date;
  if(rebuild(x.c)){Object.assign(x.t,old);rebuild(x.c);return" · nakit yetmediği için nakit güncellenmedi"}return""}
function cashLinkDrop(t){const x=cashLinkFind(t.cash);if(!x)return;x.c.trades=x.c.trades.filter(y=>y!==x.t);if(!x.c.trades.length){x.pf.holdings=x.pf.holdings.filter(y=>y!==x.c)}else rebuild(x.c)}
/* alım formunda: seçilen nakitten ne kadar düşülecek, ne kalacak */
function cashFromPreview(form,sh,cur,total,curOf){const sel=form.elements.cashFrom;if(!sel)return;
  if(!sh.querySelector("#buyCash"))sel.closest(".field").insertAdjacentHTML("beforeend",`<div class="sub" id="buyCash" style="margin-top:6px"></div>`);
  const upd=()=>{const o=sh.querySelector("#buyCash"),el=form.elements.cashFrom;if(!o||!el)return;const cu=curOf?curOf():cur,a=total();
    const pf=state.portfolios.find(p=>"pf:"+p.id===el.value),c=pf&&cashHolding(pf,cu,false);
    if(!c||!(a>0)){o.textContent="";return}const left=(+c.qty||0)-a;
    o.innerHTML=left>=-0.005?`Nakitten düşülecek: <b class="num">${fmt(a,cu,{show:true})}</b> · kalan <span class="num">${fmt(left,cu,{show:true})}</span>`:`<span class="neg-t">Nakit yetmiyor: ${fmt(+c.qty,cu,{show:true})} var, alım ${fmt(a,cu,{show:true})} tutuyor.</span>`};
  if(!form.dataset.cfBound){form.addEventListener("input",upd);form.addEventListener("change",upd);form.dataset.cfBound="1"}upd()}
function tradeSheet(pfId,h,type,tr){
  const buy=(tr?tr.type:type)==="buy",sellNew=!buy&&!tr&&!CASH_KINDS.includes(h.kind),own=cashPfs(pfId);
  const buyNew=buy&&!tr&&!CASH_KINDS.includes(h.kind)&&h.kind!=="doviz",fromOpts=buyNew?cashFromOpts(pfId,h.cur):[];
  const fromDef=S().buyCash==="pf"&&fromOpts.length>1?fromOpts[0][0]:"none";
  const cashOpts=[["pf:"+pfId,"Bu portföydeki nakde ekle"],...own.filter(p=>p.id!==pfId).map(p=>["pf:"+p.id,p.name+" portföyündeki nakde ekle"]),["none","Hiçbir yere ekleme"]];
  const cashDef=(()=>{const k=S().sellCash;return k==="none"?"none":"pf:"+pfId})();
  formSheet({title:(tr?(buy?"Alımı düzenle":"Satışı düzenle"):(buy?"Alım ekle":"Satış yap"))+" · "+esc(h.name),fields:[
    [{id:"qty",label:buy?"Alınan miktar":"Satılan miktar"+(tr?"":" (en çok "+fmtN(h.qty,4)+")"),type:"number",value:tr?tr.qty:"",ph:"0"},{id:"date",label:"Tarih",type:"date",value:tr?(tr.date||""):todayISO()}],
    [{id:"price",label:(buy?"Alış":"Satış")+" fiyatı (birim, "+h.cur+")",type:"number",value:tr?tr.price:(buy?"":effPrice(h).p),ph:"0"},{id:"fee",label:"Komisyon (toplam)",type:"number",value:tr?(tr.fee||0):"",ph:S().feeRate?"Otomatik %"+fmtN(S().feeRate,3):"0"}],
    ...(buy?[]:[[{id:"taxRate",label:"Stopaj oranı (%)",type:"number",value:tr?(tr.taxRate??""):defTax(h),ph:"0"},{id:"taxAmt",label:"Stopaj tutarı (boşsa orandan)",type:"number",value:tr&&tr.taxAmt!=null?tr.taxAmt:"",ph:"Otomatik"}]]),
    ...(buyNew&&fromOpts.length>1?[{id:"cashFrom",label:"Alımın parası ("+h.cur+")",type:"select",value:fromDef,options:fromOpts}]:[]),
    ...(sellNew?[{id:"cashTo",label:"Satıştan gelen para ("+h.cur+")",type:"select",value:cashDef,options:cashOpts}]:[]),
    {id:"note",label:"Not",value:tr?(tr.note||""):"",ph:"İsteğe bağlı, örn. kuyumcu, aracı kurum"}],
    onOpen:buy?(buyNew&&fromOpts.length>1?(form,sh)=>cashFromPreview(form,sh,h.cur,()=>{const E=form.elements,q=parseNum(E.qty.value),p=parseNum(E.price.value);return q>0&&p>0?q*p+(E.fee.value.trim()?parseNum(E.fee.value)||0:q*p*(+S().feeRate||0)/100):0}):undefined):(form,sh)=>{const el=form.elements;
      if(!tr){const max=+h.qty||0,whole=Number.isInteger(max)&&["hisse","fon","ppf","bes"].includes(h.kind);
        el.qty.closest(".field").insertAdjacentHTML("beforeend",`<div class="qchips" role="group" aria-label="Hızlı miktar">${[25,50,75,100].map(p=>`<button type="button" data-qp="${p}">${p===100?"Tümü":"%"+p}</button>`).join("")}</div>`);
        sh.querySelectorAll("[data-qp]").forEach(b=>b.onclick=()=>{const p=+b.dataset.qp;let q=p===100?max:max*p/100;if(p!==100)q=whole?Math.floor(q):Math.floor(q*1e4)/1e4;el.qty.value=String(q).replace(".",",");
          sh.querySelectorAll("[data-qp]").forEach(x=>x.setAttribute("aria-pressed",x===b));el.qty.dispatchEvent(new Event("input",{bubbles:true}))})}
      if(sellNew){el.cashTo.closest(".field").insertAdjacentHTML("beforeend",`<div class="sub" id="sellNet" style="margin-top:6px"></div>`);
        const upd=()=>{const q=parseNum(el.qty.value),p=parseNum(el.price.value);const o=sh.querySelector("#sellNet");if(!(q>0&&p>0)){o.textContent="";return}
          const fee=el.fee.value.trim()?parseNum(el.fee.value)||0:q*p*(+S().feeRate||0)/100,gain=q*(p-(+h.cost||0))-fee,tr_=parseNum(el.taxRate.value)||0,ta=el.taxAmt.value.trim()?parseNum(el.taxAmt.value)||0:Math.max(0,gain)*tr_/100;
          const net=q*p-fee-ta;o.innerHTML=`Eline geçecek: <b class="num">${fmt(net,h.cur)}</b>${el.cashTo.value==="none"?" · hiçbir yere eklenmeyecek":""}`};
        form.addEventListener("input",upd);form.addEventListener("change",upd);upd()}},
    extra:`<div class="note">${buy?"Alımlar aynı satırda toplanır; ortalama maliyet komisyonla birlikte yeniden hesaplanır. Alış günü kuru ayrıca kaydedilir.":"Gerçekleşen kâr/zarar = satış tutarı − komisyon − ortalama maliyet − stopaj. Stopaj yalnızca kazanca uygulanır; oran fon türüne ve alış tarihine göre değişir, aracı kurum ekstrenizden veya fonun izahnamesinden kontrol edin. Kesilen tutarı biliyorsanız doğrudan girin."}${tr&&tr.legacy?" Bu kayıt, işlem geçmişi tutulmadan önce girilen pozisyondan oluşturuldu.":""}</div>`,
    onSave:v=>{let q=parseNum(v.qty);const p=parseNum(v.price);if(!(q>0))return"Miktar sıfırdan büyük olmalı.";
      if(!buy&&!tr){const rest=(+h.qty||0)-q;if(rest>0&&rest<q*1e-3&&rest<0.01)q=+h.qty}   // 8,7826 yazıldı ama elde 8,78264 var: artık kalmasınif(!(p>=0)||(!tr&&!(p>0)))return"Fiyat girin.";
      if(v.date&&v.date>todayISO())return"Tarih ileri olamaz.";
      const fee=v.fee.trim()?parseNum(v.fee):q*p*(+S().feeRate||0)/100;if(isNaN(fee)||fee<0)return"Komisyonu kontrol edin.";
      const d=v.date||(tr?"":todayISO());
      const snap=JSON.stringify(h);
      ensureTrades(h);
      let t=tr&&h.trades.find(x=>x.id===tr.id);
      if(!t){t={id:uid(),type:buy?"buy":"sell"};h.trades.push(t)}
      if(t.date!==d){delete t.fx}
      Object.assign(t,{date:d,qty:q,price:p,fee,note:v.note.trim()||undefined});delete t.legacy;
      if(!buy){const tr_=v.taxRate.trim()?parseNum(v.taxRate):0,ta=v.taxAmt.trim()?parseNum(v.taxAmt):null;
        if(isNaN(tr_)||tr_<0||tr_>100||(ta!=null&&(isNaN(ta)||ta<0))){Object.keys(h).forEach(k=>delete h[k]);Object.assign(h,JSON.parse(snap));return"Stopaj oranını veya tutarını kontrol edin."}
        t.taxRate=tr_;if(ta!=null)t.taxAmt=ta;else delete t.taxAmt}
      if(!t.fx){const f=fxLookup(d);if(f)t.fx=f}
      const err=rebuild(h);if(err){Object.keys(h).forEach(k=>delete h[k]);Object.assign(h,JSON.parse(snap));return err}
      let cashMsg="";
      if(tr&&t.cash)cashMsg=cashLinkSync(t,h);
      if(buyNew&&v.cashFrom){if(v.cashFrom!=="none"){const src=state.portfolios.find(p=>"pf:"+p.id===v.cashFrom);const n=src?cashLinkSet(t,h,src):0;
          if(typeof n==="string"){Object.keys(h).forEach(k=>delete h[k]);Object.assign(h,JSON.parse(snap));return n}if(n)cashMsg=" · "+fmt(n,h.cur)+" nakitten düşüldü"}
        S().buyCash=v.cashFrom==="none"?"none":"pf"}
      if(!buy){if(!t.cash&&sellNew&&v.cashTo&&v.cashTo!=="none"){const dest=state.portfolios.find(p=>"pf:"+p.id===v.cashTo);if(dest){const n=cashLinkSet(t,h,dest);if(typeof n==="number"&&n)cashMsg=" · "+fmt(n,h.cur)+" nakde eklendi"}}
        if(sellNew)S().sellCash=v.cashTo==="none"?"none":"pf"}
      commit(tr?"İşlem güncellendi"+(t.cash?cashMsg||" · nakit de güncellendi":""):buy?"Alım eklendi"+(h.fxAt&&h.fxAt.pending?" · alış günü kuru birazdan gelecek":"")+cashMsg:(h.qty>0?"Satış kaydedildi":"Pozisyon kapandı")+(+t.tax?" · stopaj "+fmt(t.tax,h.cur):"")+" · net K/Z "+fmt(t.pl||0,h.cur)+(()=>{if(tr)return"";const x=realizedReal(h).find(z=>z.t.id===t.id);return x&&x.re!=null?" · enflasyondan arındırınca "+pctS(x.re):""})()+cashMsg);
    },
    onDelete:tr?()=>{const snap=JSON.stringify(h);const tt=(h.trades||[]).find(x=>x.id===tr.id);if(tt&&tt.cash)cashLinkDrop(tt);h.trades=(h.trades||[]).filter(x=>x.id!==tr.id);
      if(!h.trades.length){state.portfolios.forEach(p=>p.holdings=p.holdings.filter(x=>x!==h));commit("Son işlem silindi, varlık kaldırıldı");return}
      const err=rebuild(h);if(err){Object.keys(h).forEach(k=>delete h[k]);Object.assign(h,JSON.parse(snap));toast(err);return}commit("İşlem silindi")}:null});
}
/* ---------- tüm işlemler: arama ve filtre (tür, yıl, kurum) ----------
   Satırlar bir kez çizilir; filtre ekranı yeniden çizmeden satırları gizler/gösterir (yazarken klavye kapanmasın diye). */
function trCard(all,multi){const years=[...new Set(all.map(x=>(x.t.date||"").slice(0,4)).filter(Boolean))].sort().reverse(),brokers=[...new Set(all.map(x=>x.h.broker).filter(Boolean))];
  const f=view.trF||(view.trF={q:"",t:"all",y:"",b:""});
  const amtTL=x=>{const t=x.t,h=x.h,fx=h.cur==="TRY"?1:((t.fx&&+t.fx[h.cur])||rate(h.cur));return t.type==="div"?(+t.amount||0)*fx:(+t.qty||0)*(+t.price||0)*fx};
  const chip=(k,v,l)=>`<button type="button" class="chip" data-trf="${k}" data-v="${esc(v)}" aria-pressed="${f[k]===v}">${l}</button>`;
  return `<section class="card trc"><div class="sec" style="margin-bottom:8px"><h2>İşlemler</h2><span class="sub" id="trCount">${all.length} kayıt</span></div>
    <div class="trf"><input type="search" id="trQ" placeholder="Ara: varlık, kod, not…" value="${esc(f.q)}" autocomplete="off" aria-label="İşlemlerde ara">
      <div class="chips">${chip("t","all","Tümü")}${chip("t","buy","Alım")}${chip("t","sell","Satış")}${chip("t","div","Temettü")}</div>
      <div class="chips">${chip("y","","Tüm yıllar")}${years.map(y=>chip("y",y,y)).join("")}</div>
      ${brokers.length>1?`<div class="chips">${chip("b","","Tüm kurumlar")}${brokers.map(b=>chip("b",b,esc(b))).join("")}</div>`:""}</div>
    <div class="trsum sub" id="trSum"></div>
    <div class="list" id="trList">${all.map(x=>tradeRow(x.h,x.t,true,x.pf).replace('<button class="row"',`<button class="row" data-k="${esc(fold([x.h.name,x.h.symbol,x.h.broker,x.t.note,multi?x.pn:""].filter(Boolean).join(" ")))}" data-ty="${x.t.type}" data-y="${(x.t.date||"").slice(0,4)}" data-b="${esc(x.h.broker||"")}" data-amt="${amtTL(x)}"`)).join("")}</div>
    <div style="text-align:center;margin-top:8px"><button class="btn sm" id="trMore" hidden>Daha fazla göster</button></div></section>`}
function trApply(){const L=document.getElementById("trList");if(!L)return;const f=view.trF||{q:"",t:"all",y:"",b:""},q=fold(f.q||"").trim(),N=view.trN||15;
  let n=0,shown=0,b=0,s=0,d=0;
  L.querySelectorAll(".row").forEach(r=>{const ok=(f.t==="all"||r.dataset.ty===f.t)&&(!f.y||r.dataset.y===f.y)&&(!f.b||r.dataset.b===f.b)&&(!q||r.dataset.k.includes(q));
    if(ok){n++;const a=+r.dataset.amt||0;if(r.dataset.ty==="buy")b+=a;else if(r.dataset.ty==="sell")s+=a;else d+=a}r.hidden=!ok||n>N;if(ok&&n<=N)shown++});
  const c=document.getElementById("trCount");if(c)c.textContent=n+" kayıt";
  const m=document.getElementById("trMore");if(m)m.hidden=n<=N;
  const sm=document.getElementById("trSum");if(sm)sm.innerHTML=S().hide?"":[b?"Alım "+fmt(b,"TRY",{dec:0}):"",s?"Satış "+fmt(s,"TRY",{dec:0}):"",d?"Temettü "+fmt(d,"TRY",{dec:0}):""].filter(Boolean).join(" · ")+(f.q||f.t!=="all"||f.y||f.b?" (filtreye göre)":"")}
document.addEventListener("input",e=>{if(e.target&&e.target.id==="trQ"){(view.trF=view.trF||{q:"",t:"all",y:"",b:""}).q=e.target.value;view.trN=15;trApply()}});
document.addEventListener("click",e=>{const c=e.target.closest&&e.target.closest("[data-trf]");if(c){const f=view.trF=view.trF||{q:"",t:"all",y:"",b:""};f[c.dataset.trf]=c.dataset.v;view.trN=15;
    c.parentElement.querySelectorAll("[data-trf]").forEach(x=>x.setAttribute("aria-pressed",x===c));trApply();return}
  if(e.target&&e.target.id==="trMore"){view.trN=(view.trN||15)+30;trApply()}});
function tradeRow(h,t,showName,pfId){
  if(t.type==="div")return `<button class="row" type="button" data-act="edit-tr" data-pf="${pfId}" data-h="${h.id}" data-id="${t.id}">${mkIcon(I.coin,"--c5")}<div class="main"><div class="t">${showName?esc(h.name):"Temettü / kâr payı"}</div><div class="s">${showName?"Temettü · ":""}${t.date?fmtDate(t.date):"tarih yok"}${+t.tax?" · stopaj "+(S().hide?"••":fmtN(t.tax,2)):""}${t.txId?" · gelire yazıldı":""}${t.note?" · "+esc(t.note):""}</div></div><div class="end"><div class="num pos-t">+${S().hide?"••••":fmt(+t.amount||0,h.cur)}</div></div></button>`;
  const tot=(+t.qty||0)*(+t.price||0),buy=t.type==="buy";
  return `<button class="row" type="button" data-act="edit-tr" data-pf="${pfId}" data-h="${h.id}" data-id="${t.id}">${mkIcon(buy?I.buy:I.sell,buy?"--pos":"--neg")}<span class="sr">${buy?"Alım":"Satış"}</span><div class="main"><div class="t">${showName?esc(h.name):`<span class="num">${fmtN(t.qty,4)} × ${S().hide?"••":fmtN(t.price,4)} ${esc(h.cur)}</span>`}</div><div class="s">${showName?`<span class="num">${fmtN(t.qty,4)} × ${S().hide?"••":fmtN(t.price,4)}</span> · `:""}${t.date?fmtDate(t.date):"tarih yok"}${+t.fee?" · komisyon "+(S().hide?"••":fmtN(t.fee,2)):""}${buy&&t.fx&&h.cur!=="USD"?" · USD "+fmtN(t.fx.USD,2):""}${buy&&t.fx&&h.cur==="USD"?" · kur "+fmtN(t.fx.USD,2):""}${!buy&&+t.tax?" · stopaj "+(S().hide?"••":fmtN(t.tax,2)):""}${t.legacy?" · açılış kaydı":""}${t.note?" · "+esc(t.note):""}</div></div><div class="end"><div class="num">${buy?"":"+"}${fmt(tot,h.cur)}</div>${!buy&&t.pl!=null?`<span class="pill ${t.pl>=0?"pos":"neg"}">K/Z ${fmt(t.pl,h.cur)}</span>`:""}</div></button>`;
}
/* ---------- fişten okuma ----------
   Fotoğraf cihazdan çıkmaz: yazı, uygulamayla birlikte gelen Tesseract (Apache 2.0) ile telefonda okunur.
   Okuma ilk kullanımda yaklaşık 6 MB dosya indirir. Sonuç doğrudan kaydedilmez; pencereyi doldurur, kullanıcı onaylar. */
/*<fis>*/
function parseReceipt(text,cats){
  const up=x=>x.toLocaleUpperCase("tr");
  const lines=text.split(/\r?\n/).map(l=>l.replace(/\s+/g," ").trim()).filter(Boolean),U=lines.map(up);
  const nums=l=>{const out=[],re=/(\d{1,3}(?:[. ]\d{3})+|\d+)\s?[.,]\s?(\d{2})(?!\d)/g;let m;while((m=re.exec(l)))out.push(parseFloat(m[1].replace(/[. ]/g,"")+"."+m[2]));return out};
  // tutar: önce "TOPLAM / TUTAR / ÖDENECEK" satırı (KDV ve ara toplam hariç), yoksa en büyük tutar
  let amount=null,how="";
  const key=/(GENEL\s*T[O0]PLAM|[ÖO]DENECEK|T[O0]PLAM|T[O0]P\b|TUTAR|TOTAL)/,skip=/(KDV|ARA\s*T[O0]PLAM|T[O0]PKDV|PARA\s*[ÜU]ST[ÜU]|N[AK]K[İI]T|[İI]ND[İI]R[İI]M|PUAN)/;
  const cand=[];U.forEach((l,i)=>{if(key.test(l)&&!skip.test(l)){let n=nums(lines[i]);if(!n.length&&U[i+1]&&!key.test(U[i+1]))n=nums(lines[i+1]);if(n.length)cand.push({v:Math.max(...n),g:/GENEL|[ÖO]DENECEK/.test(l)?2:/T[O0]PLAM/.test(l)?1:0,i})}});
  if(cand.length){cand.sort((a,b)=>b.g-a.g||b.i-a.i);amount=cand[0].v;how="toplam satırı"}
  else{const all=[];U.forEach((l,i)=>{if(!skip.test(l))all.push(...nums(lines[i]))});const ok=all.filter(v=>v>0&&v<1e6);if(ok.length){amount=Math.max(...ok);how="en büyük tutar"}}
  // tarih: gg.aa.yyyy, gg/aa/yyyy, gg-aa-yy
  let date=null;const today=new Date();
  for(const l of lines){const m=l.match(/(?<!\d)(\d{1,2})\s?[./-]\s?(\d{1,2})\s?[./-]\s?(\d{4}|\d{2})(?!\d)/);if(!m)continue;
    let d=+m[1],mo=+m[2],y=+m[3];if(y<100)y+=2000;if(d<1||d>31||mo<1||mo>12||y<2015)continue;
    const dt=new Date(y,mo-1,d);if(dt.getMonth()!==mo-1||dt>new Date(today.getTime()+864e5))continue;
    date=y+"-"+String(mo).padStart(2,"0")+"-"+String(d).padStart(2,"0");break}
  // satıcı: baştaki ilk anlamlı satır
  let shop="";for(const l of lines.slice(0,6)){const letters=(l.match(/[A-Za-zÇĞİÖŞÜçğıöşü]/g)||[]).length;if(letters>=4&&letters>=l.length*.6&&!/(F[İI]Ş|TAR[İI]H|SAAT|VKN|VERG[İI]|TEL|MERS[İI]S|TEŞEKK)/.test(up(l))){shop=l.replace(/[^0-9A-Za-zÇĞİÖŞÜçğıöşü&.\- ]/g,"").trim().slice(0,32);break}}
  // kategori: fişteki anahtar kelimelerden, kullanıcının kendi kategori adlarıyla eşleşen ilki
  const T=U.join(" "),rules=[[/(M[İI]GROS|B[İI]M\b|A101|A-101|ŞOK\b|CARREFOUR|MARKET|GIDA|MANAV|KASAP|FIRIN|EKMEK)/,/market|mutfak|gıda/i],[/(PETROL|OPET|SHELL|\bBP\b|AYGAZ|AKARYAKIT|BENZ[İI]N|MOTOR[İI]N|OTOPARK|HGS|OGS)/,/ulaşım|araç|yakıt/i],[/(ECZANE|HASTANE|KL[İI]N[İI]K|OPT[İI]K|SA[ĞG]LIK)/,/sağlık/i],[/(RESTORAN|RESTAURANT|LOKANTA|CAFE|KAFE|KAHVE|BURGER|P[İI]ZZA|D[ÖO]NER|KEBAP|PASTANE)/,/yemek|eğlence|restoran/i],[/(G[İI]Y[İI]M|TEKST[İI]L|AYAKKABI|LC ?WA[İI]K[İI]K[İI]|DEFACTO|KOTON)/,/giyim/i],[/(KIRTAS[İI]YE|K[İI]TAP|OKUL|KURS)/,/eğitim/i],[/(ELEKTR[İI]K|DO[ĞG]ALGAZ|SU FATURA|TELEKOM|TURKCELL|VODAFONE|[İI]NTERNET)/,/fatura/i],[/(MOB[İI]LYA|YAPI MARKET|KOÇTAŞ|BAUHAUS|[İI]KEA|HIRDAVAT|Z[ÜU]CC[İI]YE)/,/ev|eşya/i]];
  let cat="";for(const[re,cr]of rules){if(re.test(T)){const c=(cats||[]).find(x=>cr.test(x));if(c){cat=c;break}}}
  return{amount,how,date,shop,cat};
}
/*</fis>*/
const loadScript=src=>new Promise((res,rej)=>{const e=document.createElement("script");e.src=src;e.onload=res;e.onerror=()=>rej(new Error("Okuma dosyaları indirilemedi; internet bağlantınızı kontrol edin."));document.head.appendChild(e)});
async function receiptCanvas(file){
  let bmp;try{bmp=await createImageBitmap(file,{imageOrientation:"from-image"})}catch(e){bmp=await createImageBitmap(file)}
  const sc=Math.min(1,2000/Math.max(bmp.width,bmp.height)),c=document.createElement("canvas");c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);
  const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(bmp,0,0,c.width,c.height);
  // gri ton + kontrast: ısıl kâğıttaki soluk yazıyı belirginleştirir
  const im=x.getImageData(0,0,c.width,c.height),d=im.data;let lo=255,hi=0;const g=new Uint8Array(d.length/4);
  for(let i=0,j=0;i<d.length;i+=4,j++){const v=(d[i]*299+d[i+1]*587+d[i+2]*114)/1000|0;g[j]=v;if(v<lo)lo=v;if(v>hi)hi=v}
  const k=255/Math.max(1,hi-lo);for(let i=0,j=0;i<d.length;i+=4,j++){const v=Math.max(0,Math.min(255,(g[j]-lo)*k));d[i]=d[i+1]=d[i+2]=v}
  x.putImageData(im,0,0);return c;
}
async function readReceipt(file,onProg,psm){
  if(!window.Tesseract)await loadScript("js/vendor/tesseract/tesseract.min.js");
  const base=new URL("js/vendor/tesseract/",location.href).href,canvas=await receiptCanvas(file);
  const w=await window.Tesseract.createWorker("tur",1,{workerPath:base+"worker.min.js",corePath:base,langPath:base,gzip:true,logger:m=>{if(onProg&&m.status==="recognizing text")onProg(m.progress)}});
  try{await w.setParameters({tessedit_pageseg_mode:psm||"4",preserve_interword_spaces:"1"});const r=await w.recognize(canvas);return r.data.text||""}finally{w.terminate()}
}
function methodOpts(){return [["cash","Nakit / banka kartı"],...state.cards.map(c=>[c.id,"Kart · "+c.name])]}
/* İşlem eklerken hazır düğmeler: son 120 günde en az iki kez girilen aynı kategori+tutar, sonra en son girilenler */
function quickTx(){
  const from=new Date(Date.now()-120*864e5).toISOString().slice(0,10),by=new Map();
  state.tx.filter(x=>(x.type==="out"||x.type==="in"||x.type==="save")&&x.date>=from&&+x.amount>0&&x.cat).forEach(x=>{
    const k=[x.type,x.cat,+x.amount,x.cur||"TRY"].join("|"),o=by.get(k)||{type:x.type,cat:x.cat,amount:+x.amount,cur:x.cur||"TRY",n:0,last:""};
    o.n++;if((x.date||"")>=o.last){o.last=x.date||"";o.method=x.method||"";o.note=x.note||""}by.set(k,o)});
  const all=[...by.values()],freq=all.filter(o=>o.n>=2).sort((a,b)=>b.n-a.n||b.last.localeCompare(a.last));
  const seen=new Set(freq.map(o=>o.cat+"|"+o.amount)),rec=all.filter(o=>!seen.has(o.cat+"|"+o.amount)).sort((a,b)=>b.last.localeCompare(a.last));
  return freq.concat(rec).slice(0,6);
}
/* ---------- tek satırla ekleme: "market 450 garanti", "benzin 1.200 dün", "maaş 85000", "kahve dünyası 245 kuveyt 3 taksit" ----------
   Tutar: ilk sayı ("2 bin" = 2000). Tür: gelir/maaş → gelir, birikim/tasarruf → tasarruf, yoksa gider.
   Kart: kart adı geçerse o kart; "nakit" → nakit. Tarih: dün / evvelsi gün / bugün.
   Kategori sırası: kategori adı yazılmışsa o; yoksa aynı notla daha önce girilmiş işlemin kategorisi (ve kartı); yoksa anahtar kelime; yoksa "Diğer". */
const QK=[[/^(market|migros|bim|a101|şok|carrefour|bakkal|manav|kasap|fırın|ekmek|süt|yumurta|meyve|sebze|et|tavuk|happy)/,/market|mutfak|gıda/i],
  [/^(benzin|mazot|motorin|akaryakıt|yakıt|opet|shell|petrol|lpg|otopark|hgs|ogs|köprü|otoyol|taksi|dolmuş|otobüs|metro|akbil|istanbulkart|araba|lastik|servis|muayene|kasko|sigorta)/,/ulaşım|araç|yakıt/i],
  [/^(eczane|ilaç|doktor|hastane|muayene|diş|gözlük|vitamin)/,/sağlık/i],
  [/^(kahve|çay|cafe|kafe|restoran|lokanta|yemek|döner|kebap|pide|pizza|burger|tatlı|pasta|dondurma|sinema|simit|börek)/,/yemek|eğlence/i],
  [/^(elektrik|su|doğalgaz|gaz|internet|fatura|turkcell|vodafone|telekom|superonline|türknet)/,/fatura/i],
  [/^(aidat)/,/aidat|kira/i],
  [/^(netflix|spotify|youtube|disney|exxen|blutv|prime|icloud|tv\+|abonelik|gain|tabii)/,/abonelik/i],
  [/^(kırtasiye|kitap|defter|okul|kurs|servis ücreti|harçlık)/,/eğitim/i],
  [/^(mama|bez|oyuncak|çocuk|bebek)/,/çocuk/i],
  [/^(giyim|ayakkabı|mont|pantolon|gömlek|elbise|lcw|defacto|koton)/,/giyim/i],
  [/^(sadaka|bağış|yardım|zekat|fitre)/,/yardım|sadaka/i],
  [/^(hediye)/,/hediye/i],[/^(kira)/,/kira/i]];
function quickParse(raw){
  const src=String(raw||"").trim();if(!src)return null;
  const T=src.split(/\s+/),L=T.map(trLow),used=new Set();const r={type:"out",cur:"TRY",date:todayISO(),method:"",note:"",inst:1,why:{}};
  // tutar
  for(let i=0;i<T.length&&r.amount==null;i++){let t=T[i].replace(/^₺|₺$|tl$/gi,"");if(!/^\d+([.,]\d+)*$/.test(t))continue;
    if(/^\d{1,3}(\.\d{3})+$/.test(t))t=t.replace(/\./g,"");let a=parseNum(t);if(!(a>0))continue;
    if(L[i+1]==="taksit"&&a<=36&&Number.isInteger(a)){r.inst=a;used.add(i);used.add(i+1);continue}
    if(L[i+1]==="bin"){a*=1000;used.add(i+1)}r.amount=a;used.add(i)}
  for(let i=0;i<T.length;i++){if(used.has(i))continue;const t=T[i].replace(/[.,]$/,"");if(/^\d+$/.test(t)&&L[i+1]==="taksit"){r.inst=Math.min(36,+t);used.add(i);used.add(i+1)}}
  // tarih
  L.forEach((w,i)=>{if(used.has(i))return;if(w==="dün"||w==="dun"){r.date=addDays(todayISO(),-1);used.add(i)}else if(w==="bugün"||w==="bugun")used.add(i);else if((w==="evvelsi"||w==="önceki")&&(L[i+1]==="gün"||L[i+1]==="gun")){r.date=addDays(todayISO(),-2);used.add(i);used.add(i+1)}});
  // tür
  L.forEach((w,i)=>{if(used.has(i))return;if(/^(gelir|maaş|maas|ikramiye|prim)$/.test(w)){r.type="in";if(w==="gelir")used.add(i)}else if(/^(tasarruf|birikim)$/.test(w)){r.type="save";if(w==="tasarruf")used.add(i)}});
  // kart / nakit
  L.forEach((w,i)=>{if(used.has(i)||w.length<3)return;if(w==="nakit"){r.method="";r.why.m="nakit";used.add(i);return}
    const c=state.cards.find(c=>{const n=trLow(c.name);return n===w||n.split(/\s+/)[0]===w||(w.length>=4&&n.startsWith(w))});if(c){r.method=c.id;r.why.m="yazdın";used.add(i)}
    else if((w==="kart"||w==="kredi")&&state.cards.length===1){r.method=state.cards[0].id;used.add(i)}});
  const cats=r.type==="in"?CATS.in:r.type==="save"?CATS.save:CATS.out;
  // alt kategori adı yazılmışsa (elektrik, netflix, claude…): kategorisi de belli olur
  if(r.type==="out")for(let i=0;i<T.length&&!r.sub;i++){if(used.has(i)||L[i].length<2)continue;const w=L[i];
    for(const c of cats){const sb=subList(c).find(x=>{const k=trLow(x);return k===w||(w.length>=4&&k.startsWith(w))||(k.length>=4&&w.startsWith(k))});if(sb){r.cat=c;r.sub=sb;r.why.c="yazdın";used.add(i);break}}}
  // kategori adı yazılmışsa
  const words=c=>trLow(c).split(/[^a-zçğıöşü]+/).filter(x=>x.length>=4);
  for(let i=0;i<T.length&&!r.cat;i++){if(used.has(i)||L[i].length<4)continue;const w=L[i];
    const c=cats.find(c=>words(c).some(x=>x.startsWith(w)||w.startsWith(x)));if(c){r.cat=c;r.why.c="yazdın";if(cats.some(k=>trLow(k).split(/[^a-zçğıöşü]+/)[0]===w))used.add(i)}}
  const rest=T.filter((_,i)=>!used.has(i)).join(" ").replace(/\s+/g," ").trim();
  // aynı notla daha önce girilmiş işlem
  const rl=trLow(rest);
  if(rl.length>=3){const prev=state.tx.filter(x=>(x.type==="out"||x.type==="in"||x.type==="save")&&x.note&&(trLow(x.note)===rl||trLow(x.note).startsWith(rl)||rl.startsWith(trLow(x.note)))).sort((a,b)=>(b.date||"").localeCompare(a.date||""))[0];
    if(prev){if(!r.cat){r.type=prev.type;r.cat=prev.cat;r.why.c="önceki kayıt"}if(!r.why.m&&prev.method&&r.type==="out"&&cardById(prev.method)){r.method=prev.method;r.why.m="önceki kayıt"}if(trLow(prev.note)===rl||prev.note.length>rest.length)r.note=prev.note}}
  if(!r.cat){const tk=rl.split(" ");for(const[re,cr]of QK){if(tk.some(w=>re.test(w))||re.test(rl)){const c=cats.find(x=>cr.test(x));if(c){r.cat=c;r.why.c="tahmin";break}}}}
  if(!r.cat){r.cat=cats.find(c=>/diğer/i.test(c))||cats[cats.length-1];r.why.c="bulunamadı"}
  if(!r.note&&rest)r.note=rest.charAt(0).toLocaleUpperCase("tr")+rest.slice(1);
  if(r.type!=="out"){r.method="";r.inst=1}if(!r.method)r.inst=1;
  return r}
function quickSave(r){const a=r.amount,ym=r.date.slice(0,7),b0=r.type==="out"?budLevel(r.cat,ym):null;
  withUndo(()=>{if(r.inst>1){const g=uid(),per=Math.round(a/r.inst*100)/100;
      for(let k=0;k<r.inst;k++){const[y,m]=ym.split("-").map(Number);const dt=new Date(y,m-1+k,1);const mm=dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0");
        state.tx.push({id:uid(),type:"out",amount:k===r.inst-1?Math.round((a-per*(r.inst-1))*100)/100:per,cur:"TRY",cat:r.cat,...(r.sub?{sub:r.sub}:{}),date:dayIn(mm,+r.date.slice(8)),note:r.note,method:r.method,inst:(k+1)+"/"+r.inst,grp:g})}}
    else state.tx.push({id:uid(),type:r.type,amount:a,cur:"TRY",cat:r.cat,...(r.sub?{sub:r.sub}:{}),date:r.date,note:r.note,method:r.type==="out"?r.method:""});
    view.month=ym;commit((r.type==="in"?"Gelir":r.type==="save"?"Tasarruf":"Gider")+" eklendi · "+r.cat+(r.sub?" · "+r.sub:"")+" "+fmt(a,"TRY",{dec:a%1?2:0,show:true})+(r.method?" · "+(cardById(r.method)||{}).name:"")+(r.type==="out"?budNote(r.cat,ym,b0):""))})}
function quickPrev(r){if(!r)return `<span class="sub">Yaz ve Enter'a bas. Örnek: <b>market 450 garanti</b> · <b>benzin 1.200 dün</b> · <b>maaş 85000</b></span>`;
  if(!(r.amount>0))return `<span class="sub">Tutarı da yaz, örneğin <b>${esc(r.note||"market")} 450</b></span>`;
  const c=r.method&&cardById(r.method),tag=(l,cls)=>`<span class="qp ${cls||""}">${l}</span>`;
  return [tag(r.type==="in"?"Gelir":r.type==="save"?"Tasarruf":"Gider",r.type==="in"?"in":r.type==="save"?"sv":"out"),tag(`<b class="num">${fmt(r.amount,"TRY",{dec:r.amount%1?2:0,show:true})}</b>`),
    tag(esc(r.cat)+(r.sub?" · "+esc(r.sub):"")+(r.why.c==="bulunamadı"?" ?":""),r.why.c==="bulunamadı"?"warn":""),r.type==="out"?(c?cardTag(c):tag("Nakit")):"",r.inst>1?tag(r.inst+" taksit"):"",
    r.date!==todayISO()?tag(fmtDate(r.date)):"",r.note?tag(esc(r.note),"nt"):""].join("")}
/* ---------- tek + menüsü: her sekmede aynı ---------- */
function curPfId(){const v=view.pf;return v&&v!=="all"&&editPfs().some(p=>p.id===v)?v:(mainPf()||ownPfs()[0]||editPfs()[0]||{}).id}
function addMenu(){
  const it=[
    ["out","Harcama",I.cart,"--neg","Market, fatura, kira…"],
    ["in","Gelir",I.wallet,"--pos","Maaş, ek gelir"],
    ["save","Tasarruf",I.target,"--c5","Birikime ayrılan"],
    ["buy","Varlık al",I.buy,"--c2","Hisse, fon, altın, döviz"],
    ["sell","Varlık sat",I.sell,"--c9","Elindekinden sat"],
    ["debt","Borç / alacak",I.borc,"--c8","Verdiğin ya da aldığın"],
    ["zakat","Zekât ödemesi",I.zekat,"--c3","Ödediğin zekâtı kaydet"],
    ...(state.cards.length?[["card","Kart ödemesi",I.card,"--c10","Kredi kartı borcu"]]:[])];
  openSheet(`<h3>Ne eklemek istersin?</h3>
    <form class="qadd" id="qaForm" autocomplete="off"><label class="label" for="qaIn">Hızlı ekle · tek satır yaz</label>
      <div class="qa-row"><input id="qaIn" enterkeyhint="done" autocapitalize="off" spellcheck="false" placeholder="market 450 garanti"><button type="submit" class="btn primary" id="qaGo" disabled>Ekle</button></div>
      <div class="qa-prev" id="qaPrev" aria-live="polite">${quickPrev(null)}</div>
      <button type="button" class="btn ghost sm" id="qaForm2" hidden>Formda aç, düzenle</button></form>
    <div class="amenu">${it.map(([k,l,ico,c,d])=>`<button type="button" class="amx" data-am="${k}" style="--ac:var(${c})"><span class="am-ic">${ic(ico,22)}</span><b>${l}</b><small>${d}</small></button>`).join("")}</div>`,sh=>{
    const qi=sh.querySelector("#qaIn"),qp=sh.querySelector("#qaPrev"),qg=sh.querySelector("#qaGo"),qf=sh.querySelector("#qaForm2");let qr=null;
    const upd=()=>{qr=quickParse(qi.value);qp.innerHTML=quickPrev(qr);const ok=!!(qr&&qr.amount>0);qg.disabled=!ok;qf.hidden=!ok};
    qi.addEventListener("input",upd);
    sh.querySelector("#qaForm").onsubmit=e=>{e.preventDefault();upd();if(!(qr&&qr.amount>0))return;closeSheet();quickSave(qr)};
    qf.onclick=()=>{if(!qr)return;const x=qr;txSheet(null,{type:x.type,amount:x.amount});const f=document.querySelector("#sheet form");if(!f)return;const el=f.elements;
      if(el.cat){if(![...el.cat.options].some(o=>o.value===x.cat))el.cat.insertAdjacentHTML("afterbegin",`<option value="${esc(x.cat)}">${esc(x.cat)}</option>`);el.cat.value=x.cat}
      if(el.date)el.date.value=x.date;if(el.note)el.note.value=x.note;if(el.method)el.method.value=x.method||"cash";if(el.inst)el.inst.value=String(x.inst);
      f.dispatchEvent(new Event("change",{bubbles:true}))};
    sh.querySelectorAll("[data-am]").forEach(b=>b.onclick=()=>{const k=b.dataset.am;
      if(k==="out"||k==="in"||k==="save"||k==="card")return txSheet(null,{type:k});
      if(k==="buy"||k==="sell")return pickHolding(k);
      if(k==="debt")return debtSheet();
      if(k==="zakat")return zakatSheet()})});
}
/* Alım/satış için varlık seçimi: seçili portföyün varlıkları; alımda "yeni varlık" da var */
function pickHolding(type,pid0){
  const pid=pid0||curPfId(),pf=state.portfolios.find(p=>p.id===pid);if(!pf)return holdingSheet();
  const hs=pf.holdings.filter(h=>type==="buy"||+h.qty>0).slice().sort((a,b)=>hVal(b)-hVal(a));
  const others=editPfs().length>1?`<div class="chips am-pf" role="group" aria-label="Portföy">${editPfs().map(p=>`<button class="chip" data-pp="${p.id}" aria-pressed="${p.id===pid}">${esc(p.name)}</button>`).join("")}</div>`:"";
  openSheet(`<h3>${type==="buy"?"Hangi varlığı aldın?":"Hangi varlığı sattın?"}</h3>${others}
    ${type==="buy"?`<button type="button" class="am-new" data-new="1">${ic(I.plus,18)}<span><b>Yeni varlık ekle</b><small>Listede olmayan bir hisse, fon, altın ya da döviz</small></span></button>`:""}
    <div class="list">${hs.length?hs.map(h=>`<div class="row li" role="button" tabindex="0" data-ph="${h.id}">${kindBadge(h.kind)}<div class="main"><div class="t">${esc(h.name)}</div><div class="s">${esc((KINDS[h.kind]||h.kind).replace(/\s*\(.*\)/,""))} · ${fmtN(+h.qty||0,4)} adet</div></div><div class="end"><span class="num">${fmt(hVal(h),null,{dec:0})}</span></div></div>`).join(""):`<div class="sub" style="padding:12px 0">${type==="buy"?"Bu portföyde henüz varlık yok.":"Bu portföyde satılacak varlık yok."}</div>`}</div>`,sh=>{
    sh.querySelectorAll("[data-pp]").forEach(b=>b.onclick=()=>pickHolding(type,b.dataset.pp));
    const nb=sh.querySelector("[data-new]");if(nb)nb.onclick=()=>holdingSheet(pid);
    sh.querySelectorAll("[data-ph]").forEach(r=>r.onclick=()=>{const h=pf.holdings.find(x=>x.id===r.dataset.ph);if(h)tradeSheet(pid,h,type)})});
}
function txSheet(t,preset){
  const type=t?t.type:(preset&&preset.type)||"out";
  const catOpts=ty=>ty==="in"?CATS.in:ty==="save"?CATS.save:CATS.out;
  const hasCards=state.cards.length>0,mg=(state.goals||[]).filter(g=>g.src==="manual");
  formSheet({title:t?"İşlemi düzenle":"İşlem ekle",fields:[
    {id:"type",label:"Tür",type:"seg",value:type,options:hasCards?[["out","Gider"],["in","Gelir"],["save","Tasarruf"],["card","Kart ödemesi"]]:[["out","Gider"],["in","Gelir"],["save","Tasarruf"]]},
    [{id:"amount",label:"Tutar",type:"number",big:true,value:t?t.amount:(preset&&preset.amount)||"",ph:"0"},{id:"cur",label:"Para birimi",type:"select",value:t?t.cur:"TRY",options:CUR_OPTS}],
    [{id:"cat",label:"Kategori",type:"select",value:t?t.cat:catOpts(type)[0],options:[...new Set([...catOpts(type),...(t&&t.cat?[t.cat]:[])])].map(c=>[c,c]).concat([["__new","Yeni kategori…"]])},{id:"date",label:"Tarih",type:"date",value:t?t.date:todayISO()}],
    {id:"newCat",label:"Yeni kategorinin adı",value:"",ph:"Örn. Evcil hayvan, Spor, Tatil"},
    [{id:"sub",label:"Alt kategori",type:"select",value:t&&t.sub||(preset&&preset.sub)||"",options:[["",""]]},{id:"newSub",label:"Yeni alt kategorinin adı",value:"",ph:"Örn. Spotify"}],
    ...(hasCards?[[{id:"method",label:"Ödeme şekli",type:"select",value:t?(t.method||"cash"):"cash",options:methodOpts()},{id:"inst",label:"Taksit sayısı",type:"select",value:"1",options:[["1","Tek çekim"],...[2,3,4,5,6,9,12].map(n=>[String(n),n+" taksit"])]}],
      {id:"card",label:"Ödenen kart",type:"select",value:t&&t.card||(preset&&preset.card)||state.cards[0].id,options:state.cards.map(c=>[c.id,c.name])}]:[]),
    ...(!t&&mainPf()&&mainPf().holdings.some(h=>h.kind!=="bes")?[{id:"buyH",label:"Bununla ne aldınız?",type:"select",value:"",options:[["","Portföye alım yazma"],...mainPf().holdings.filter(h=>h.kind!=="bes").map(h=>[h.id,h.name]),["new","Yeni bir varlık…"]]},
      [{id:"buyQty",label:"Alınan miktar",type:"number",value:"",ph:"0"},{id:"buyPrice",label:"Alış fiyatı (birim)",type:"number",value:"",ph:"0"}]]:[]),
    ...(mg.length?[{id:"goal",label:"Birikim hedefi",type:"select",value:t&&t.goal||"",options:[["","Hedefe bağlama"],...mg.map(g=>[g.id,g.name])]}]:[]),
    ...(!t?[{id:"dl",label:"Borç / alacakla bağla (isteğe bağlı)",type:"select",value:"",options:[["","Bağlama"]]},{id:"dlP",label:"Kişi / kurum",value:"",ph:"Örn. Ahmet"}]:[]),
    {id:"note",label:"Not",value:t?t.note:"",ph:"İsteğe bağlı"}],
    extra:`<div class="note" id="txHint"></div>${t&&t.debt?`<div class="note">Bu işlem Borçlar’daki “${esc((state.debts.find(x=>x.id===t.debt.d)||{}).person||"")}” kaydına bağlı. Tutarı ya da tarihi değiştirirsen orada da değişir; silersen oradaki ${t.debt.p?"ödeme":"bağlantı"} de kalkar.</div>`:""}`,
    onChange:(form)=>sync(form),
    onOpen:(form,sh)=>{form.addEventListener("input",e=>{if(e.target.name==="buyQty")e.target.dataset.auto="0";else if(e.target.name==="amount"||e.target.name==="buyPrice")sync(form)});
      if(t){form.insertAdjacentHTML("afterbegin",`<div class="again"><button type="button" class="btn sm" id="txAgain">${ic(I.repeat,16)}Bugüne tekrar ekle</button><span class="sub">Aynı kayıt, bugünün tarihiyle</span></div>`);
        sh.querySelector("#txAgain").onclick=()=>{const ym=todayISO().slice(0,7),b0=t.type==="out"?budLevel(t.cat,ym):null,c={...t,id:uid(),date:todayISO()};["grp","inst","buy","rid","debt"].forEach(k=>delete c[k]);
          state.tx.push(c);view.month=ym;closeSheet();commit((t.type==="in"?"Gelir":t.type==="save"?"Tasarruf":t.type==="card"?"Kart ödemesi":"Gider")+" bugüne tekrar eklendi"+(t.type==="out"?budNote(t.cat,ym,b0):""))}}
      if(!t){const q=quickTx();if(q.length){
        form.insertAdjacentHTML("afterbegin",`<div class="quick"><span class="label">Sık kullanılanlar</span><div class="quick-row">${q.map((x,i)=>`<button type="button" class="qchip" data-q="${i}" style="--qc:var(${x.type==="in"?"--pos":x.type==="save"?"--c5":catColor(x.cat)})">${ic(catIcon(x.cat),15)}<span>${esc(x.cat)}</span><b class="num">${fmt(x.amount,x.cur,{dec:x.amount%1?2:0,show:true})}</b></button>`).join("")}</div></div>`);
        sh.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{const x=q[+b.dataset.q],el=form.elements;
          const seg=form.querySelector('[data-seg=type] [data-v="'+x.type+'"]');if(seg)seg.click();sync(form);
          el.amount.value=String(x.amount).replace(".",",");if(el.cur)el.cur.value=x.cur||"TRY";
          if(el.cat){if(![...el.cat.options].some(o=>o.value===x.cat))el.cat.insertAdjacentHTML("afterbegin",`<option value="${esc(x.cat)}">${esc(x.cat)}</option>`);el.cat.value=x.cat}
          if(el.method&&x.method!=null)el.method.value=x.method||"cash";if(el.note)el.note.value=x.note||"";
          sh.querySelectorAll("[data-q]").forEach(o=>o.setAttribute("aria-pressed",o===b));sync(form);
          const sv=sh.querySelector('.actions button[type=submit],.actions .primary');if(sv)sv.focus({preventScroll:true})})}}
      if(t||!("createImageBitmap" in window)||typeof WebAssembly!=="object")return;
      form.insertAdjacentHTML("afterbegin",`<div class="scan"><button type="button" class="btn sm" id="scanBtn">${ic(I.camera,16)}Fişten doldur</button><input type="file" id="scanFile" accept="image/*" capture="environment" hidden><span class="sub" id="scanMsg" role="status">Fişin fotoğrafını çekin; tutar, tarih ve kategori doldurulur.</span></div>`);
      const btn=sh.querySelector("#scanBtn"),inp=sh.querySelector("#scanFile"),msg=sh.querySelector("#scanMsg");
      btn.onclick=()=>inp.click();
      inp.onchange=async()=>{const f=inp.files&&inp.files[0];inp.value="";if(!f)return;btn.disabled=true;msg.textContent="Okuma hazırlanıyor… (ilk seferde birkaç saniye sürer)";
        try{const text=await readReceipt(f,pr=>{msg.textContent="Fiş okunuyor… %"+Math.round(pr*100)});
          if(!document.body.contains(form))return;
          let r=parseReceipt(text,CATS.out);
          // toplam satırı bulunamadıysa satırları bölmeyen ikinci bir okuma dene
          if(r.how!=="toplam satırı"){try{const r2=parseReceipt(await readReceipt(f,pr=>{msg.textContent="Bir kez daha deneniyor… %"+Math.round(pr*100)},"6"),CATS.out);if(r2.how==="toplam satırı"||(!r.amount&&r2.amount))r={...r2,date:r2.date||r.date,shop:r.shop||r2.shop,cat:r2.cat||r.cat}}catch(e){}}
          if(!document.body.contains(form))return;
          const el=form.elements,got=[];
          form.querySelector('[data-seg=type] [data-v=out]').click();
          if(r.amount){el.amount.value=String(r.amount).replace(".",",");got.push("tutar "+fmt(r.amount,"TRY",{show:true}))}
          if(r.date){el.date.value=r.date;got.push("tarih "+fmtDate(r.date))}
          if(r.cat){sync(form);el.cat.value=r.cat;got.push(r.cat)}
          if(r.shop&&!el.note.value)el.note.value=r.shop;
          sync(form);
          msg.textContent=got.length?"Okundu: "+got.join(" · ")+(r.amount&&r.how!=="toplam satırı"?". Toplam satırı bulunamadı, fişteki en büyük tutar alındı; mutlaka kontrol edin.":". Kontrol edip kaydedin."):"Fişten tutar ya da tarih okunamadı. Daha yakından, düz ve aydınlık bir fotoğrafla yeniden deneyin ya da elle girin.";
        }catch(e){msg.textContent=e&&e.message&&/indirilemedi/.test(e.message)?e.message:"Fiş okunamadı; yeniden deneyin ya da elle girin."}
        btn.disabled=false};
    },
    onSave:v=>{const a=parseNum(v.amount);if(!(a>0))return"Tutar sıfırdan büyük olmalı.";if(!v.date)return"Tarih seçin.";
      const bym=v.date.slice(0,7),b0=v.type==="out"&&v.cat!=="__new"?budLevel(v.cat,bym):null,bn=()=>v.type==="out"?budNote(v.cat,bym,b0):"";
      if(v.type!=="card"&&v.cat==="__new"){const n=(v.newCat||"").trim().replace(/\s+/g," ");if(!n)return"Yeni kategorinin adını yazın.";if(n.length>40)return"Ad en çok 40 karakter olabilir.";
        const ex=catOpts(v.type).find(c=>trLow(c)===trLow(n));if(ex)v.cat=ex;else{catsMut(v.type,l=>l.concat([n]));v.cat=n}}
      let sub="";if(v.type==="out"&&v.sub){if(v.sub==="__new"){const n=(v.newSub||"").trim().replace(/\s+/g," ");if(!n)return"Yeni alt kategorinin adını yazın.";if(n.length>30)return"Alt kategori adı en çok 30 karakter olabilir.";
          const l=subList(v.cat),ex=l.find(x=>trLow(x)===trLow(n));sub=ex||n;if(!ex)subsSet(v.cat,l.concat([n]))}else sub=v.sub}
      const subOf=o=>{if(sub)o.sub=sub;else delete o.sub;return o};
      if(v.type==="card"){const d={type:"card",card:v.card,amount:a,cur:v.cur,date:v.date,note:v.note.trim(),cat:"Kart ödemesi"};
        if(t){Object.assign(t,d);delete t.method}else state.tx.push({id:uid(),...d});view.month=v.date.slice(0,7);commit("Kart ödemesi kaydedildi");return}
      const method=v.type==="out"&&v.method&&v.method!=="cash"?v.method:"";
      const n=t?1:Math.max(1,+v.inst||1),goal=v.type==="save"&&v.goal?v.goal:undefined;
      if(v.type==="save"){const d={type:"save",amount:a,cur:v.cur,cat:v.cat,date:v.date,note:v.note.trim(),method:"",goal};
        let bought="";
        if(!t&&v.buyH&&v.buyH!=="new"){const hh=mainPf().holdings.find(h=>h.id===v.buyH);
          if(hh){const q=parseNum(v.buyQty),p=parseNum(v.buyPrice);if(!(q>0))return"Alınan miktarı girin.";if(!(p>0))return"Alış fiyatını girin.";if(v.date>todayISO())return"Alım tarihi ileri olamaz.";
            const snap=JSON.stringify(hh);ensureTrades(hh);const tr={id:uid(),type:"buy",date:v.date,qty:q,price:p,fee:0,note:"Tasarruftan"};const f=fxLookup(v.date);if(f)tr.fx=f;hh.trades.push(tr);
            const err=rebuild(hh);if(err){Object.keys(hh).forEach(k=>delete hh[k]);Object.assign(hh,JSON.parse(snap));return err}
            d.buy={h:hh.id,tr:tr.id};bought=hh.name}}
        if(t){Object.assign(t,d);delete t.card}else state.tx.push({id:uid(),...d,...(preset&&preset.rid?{rid:preset.rid}:{})});view.month=v.date.slice(0,7);
        commit(t?"İşlem güncellendi":bought?"Tasarruf eklendi · "+bought+" alımı portföye yazıldı":"Tasarruf eklendi");
        if(!t&&v.buyH==="new")setTimeout(()=>holdingSheet(mainPf().id),350);return}
      if(t){Object.assign(t,{type:v.type,amount:a,cur:v.cur,cat:v.cat,date:v.date,note:v.note.trim(),method});subOf(t);delete t.card;delete t.goal}
      else if(n>1&&method){const g=uid(),per=Math.round(a/n*100)/100;
        for(let k=0;k<n;k++){const[y,m]=v.date.slice(0,7).split("-").map(Number);const dt=new Date(y,m-1+k,1);const mm=dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0");
          state.tx.push(subOf({id:uid(),type:"out",amount:k===n-1?Math.round((a-per*(n-1))*100)/100:per,cur:v.cur,cat:v.cat,date:dayIn(mm,+v.date.slice(8)),note:v.note.trim(),method,inst:(k+1)+"/"+n,grp:g}))}}
      else{const nt=subOf({id:uid(),type:v.type,amount:a,cur:v.cur,cat:v.cat,date:v.date,note:v.note.trim(),method,...(preset&&preset.rid?{rid:preset.rid}:{})});
        const dl=v.dl||"";
        if(dl.startsWith("new:")){const who=(v.dlP||v.note||"").trim();if(!who)return"Borç verdiğin ya da aldığın kişinin adını yazın.";
          const nd={id:uid(),dir:dl.slice(4),person:who,amount:a,cur:v.cur,date:v.date,due:"",note:"",pf:(mainPf()||{}).id,payments:[],tx:nt.id};state.debts.push(nd);nt.debt={d:nd.id};if(!nt.note)nt.note=who}
        else if(dl){const dd=state.debts.find(x=>x.id===dl);if(dd){const amt=v.cur===dd.cur?a:toBase(a,v.cur)*rate(S().base)/(rate(dd.cur)||1);
          if(amt>debtLeft(dd)+0.005)return"Tutar kalan "+(dd.dir==="lent"?"alacaktan":"borçtan")+" ("+fmt(debtLeft(dd),dd.cur)+") fazla.";
          const p={id:uid(),amount:Math.round(amt*100)/100,date:v.date,tx:nt.id};dd.payments.push(p);nt.debt={d:dd.id,p:p.id}}}
        state.tx.push(nt)}
      if(t&&t.debt)debtFromTx(t,false);
      view.month=v.date.slice(0,7);commit((t?"İşlem güncellendi":(v.type==="in"?"Gelir eklendi":n>1?n+" taksit aylara bölündü":"Gider eklendi"))+(!t&&v.dl?" · Borçlar’a işlendi":"")+bn())},
    onDelete:t?()=>{if(t.grp&&state.tx.filter(x=>x.grp===t.grp).length>1){state.tx=state.tx.filter(x=>x.grp!==t.grp||x.date<t.date);commit("Bu ve sonraki taksitler silindi")}else{debtFromTx(t,true);state.tx=state.tx.filter(x=>x!==t);commit("İşlem silindi"+(t.debt?" · Borçlar’daki kaydı da güncellendi":""))}}:null});
  function sync(form){
    const ty=form.elements.type.value,el=form.elements;
    const show=(name,on)=>{const f=el[name];if(f){const box=f.closest(".field");box.hidden=!on;const row=box.parentElement;if(row.classList.contains("frow"))row.hidden=[...row.children].every(c=>c.hidden)}};
    const cat=el.cat;if(ty!=="card"&&cat.dataset.ty!==ty){const cur=cat.value;cat.innerHTML=catOpts(ty).map(c=>`<option ${c===cur?"selected":""}>${esc(c)}</option>`).join("")+`<option value="__new">Yeni kategori…</option>`;cat.dataset.ty=ty}
    show("newCat",ty!=="card"&&cat.value==="__new");
    if(el.sub){const sl=ty==="out"&&cat.value!=="__new"?subList(cat.value):[],key=ty+"|"+cat.value+"|"+sl.join(",");
      if(el.sub.dataset.k!==key){const cur=el.sub.value||el.sub.dataset.init||"";el.sub.dataset.init="";
        const o=[["","Alt kategori seçme"],...[...new Set([...sl,...(cur&&cur!=="__new"&&sl.length?[cur]:[])])].map(x=>[x,x]),["__new","Yeni alt kategori…"]];
        el.sub.innerHTML=o.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join("");el.sub.value=o.some(x=>x[0]===cur)?cur:"";el.sub.dataset.k=key}
      show("sub",ty==="out"&&cat.value!=="__new"&&(sl.length>0||el.sub.value==="__new"));show("newSub",ty==="out"&&el.sub.value==="__new")}
    show("cat",ty!=="card");show("goal",ty==="save");show("method",ty==="out");
    if(el.dl){const opts=ty==="out"?[["","Bağlama"],...state.debts.filter(d=>d.dir==="borrowed"&&debtLinkable(d)&&debtLeft(d)>0).map(d=>[d.id,"Borç ödemesi · "+d.person+" (kalan "+fmt(debtLeft(d),d.cur,{dec:0})+")"]),["new:lent","Yeni alacak · birine borç verdim"]]
        :ty==="in"?[["","Bağlama"],...state.debts.filter(d=>d.dir==="lent"&&debtLinkable(d)&&debtLeft(d)>0).map(d=>[d.id,"Tahsilat · "+d.person+" (kalan "+fmt(debtLeft(d),d.cur,{dec:0})+")"]),["new:borrowed","Yeni borç · birinden borç aldım"]]:[["","Bağlama"]];
      const key=ty+"|"+opts.length;if(el.dl.dataset.k!==key){const cur=el.dl.value;el.dl.innerHTML=opts.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join("");el.dl.value=opts.some(o=>o[0]===cur)?cur:"";el.dl.dataset.k=key}
      show("dl",ty==="out"||ty==="in");show("dlP",(ty==="out"||ty==="in")&&el.dl.value.startsWith("new:"));
      const dv=el.dl.value;if(dv&&el.dl.dataset.v!==dv){el.dl.dataset.v=dv;const dd=state.debts.find(x=>x.id===dv),c=dd?DEBT_CAT.pay[dd.dir]:DEBT_CAT.open[dv.slice(4)];
        if(![...cat.options].some(o=>o.value===c))cat.insertAdjacentHTML("afterbegin",`<option value="${esc(c)}">${esc(c)}</option>`);cat.value=c;if(el.method)el.method.value="cash";
        if(dd){if(el.cur)el.cur.value=dd.cur;if(!el.amount.value)el.amount.value=String(debtLeft(dd)).replace(".",",");if(!el.note.value)el.note.value=dd.person}}
      if(!dv)el.dl.dataset.v=""}
    if(el.buyH){show("buyH",ty==="save");const bh=el.buyH.value,hh=ty==="save"&&bh&&bh!=="new"?mainPf().holdings.find(h=>h.id===bh):null;show("buyQty",!!hh);show("buyPrice",!!hh);
      if(hh){const num=x=>String(+x.toFixed(x<10?4:2)).replace(".",",");
        if(el.buyPrice.dataset.h!==bh){el.buyPrice.dataset.h=bh;el.buyPrice.value=effPrice(hh).p>0?num(effPrice(hh).p):"";el.buyQty.dataset.auto="1"}
        el.buyPrice.closest(".field").querySelector("label").textContent="Alış fiyatı (birim, "+hh.cur+")";
        if(el.buyQty.dataset.auto!=="0"){const a=parseNum(el.amount.value),p=parseNum(el.buyPrice.value),inCur=a>0&&rate(hh.cur)?toBase(a,el.cur.value)*rate(S().base)/rate(hh.cur):0;el.buyQty.value=p>0&&inCur>0?num(inCur/p):""}}}show("inst",ty==="out"&&el.method&&el.method.value!=="cash"&&!t);show("card",ty==="card");
    const h=document.getElementById("txHint");if(h){h.hidden=!(ty==="card"||ty==="save"||(ty==="out"&&el.method&&el.method.value!=="cash"));h.textContent=ty==="save"&&el.buyH&&el.buyH.value==="new"?"Kaydettikten sonra yeni varlık penceresi açılır; orada ne aldığınızı girersiniz.":ty==="save"&&el.buyH&&el.buyH.value?"Tasarruf kaydıyla birlikte seçtiğiniz varlığa bu tarihle alım da yazılır; ayrıca Portföy’e girmeniz gerekmez. Miktar, tutar ÷ fiyat olarak hesaplanır; isterseniz düzeltin.":ty==="save"?"Tasarruf gider sayılmaz; ayın kalanından ve nakit bakiyesinden düşer, tasarruf hedefinize eklenir. Parayı altın ya da fona çevirdiyseniz ayrıca Portföy’e alım olarak girin.":ty==="card"?"Kart ödemesi gider sayılmaz; kart borcunu düşürür.":"Kartla harcama bu ayın giderine yazılır ve kart borcuna eklenir. Taksitli alım aylara bölünür."}
  }
  setTimeout(()=>{const f=document.getElementById("sf");if(f){f.elements.cat.dataset.ty=type;if(f.elements.sub)f.elements.sub.dataset.init=t&&t.sub||(preset&&preset.sub)||"";sync(f)}},0);
}
function saveTargetSheet(){
  const t=S().saveTarget||{mode:"amt",v:""};
  formSheet({title:"Aylık tasarruf hedefi",fields:[
    {id:"mode",label:"Hedef türü",type:"seg",value:t.mode==="pct"?"pct":"amt",options:[["amt","Sabit tutar"],["pct","Gelirin yüzdesi"]]},
    {id:"v",label:"Hedef",type:"number",big:true,value:t.v||"",ph:"0"}],
    extra:`<div class="note" id="stHint"></div>`,
    onOpen:(form,sh)=>{const u=()=>{const h=sh.querySelector("#stHint");if(h)h.textContent=form.elements.mode.value==="pct"?"Örneğin 20 yazarsanız her ay o ayın gelirinin %20’si hedef olur.":"Her ay ayırmak istediğiniz tutar (TL)."};form.addEventListener("click",()=>setTimeout(u,0));u()},
    onSave:v=>{const x=parseNum(v.v);if(!(x>0))return"Sıfırdan büyük bir değer girin.";if(v.mode==="pct"&&x>100)return"Yüzde 100’den büyük olamaz.";S().saveTarget={mode:v.mode,v:x};commit("Tasarruf hedefi kaydedildi")},
    onDelete:S().saveTarget?()=>{delete S().saveTarget;commit("Tasarruf hedefi kaldırıldı")}:null});
}
function recSheet(r){
  formSheet({title:r?"Sabit kalemi düzenle":"Sabit ödeme / gelir ekle",fields:[
    {id:"type",label:"Tür",type:"seg",value:r?r.type:"out",options:[["out","Ödeme"],["in","Gelir"],["save","Tasarruf"]]},
    {id:"name",label:"Adı",value:r?r.name:"",ph:"Örn. Kira, Elektrik, Maaş, Aylık birikim"},
    [{id:"amount",label:"Tutar (yaklaşık)",type:"number",value:r?r.amount:"",ph:"0"},{id:"day",label:"Ayın kaçında",type:"select",value:r?String(r.day):"1",options:Array.from({length:31},(_,i)=>[String(i+1),String(i+1)])}],
    [{id:"cat",label:"Kategori",type:"select",value:r?r.cat:CATS.out[0],options:r&&r.type==="in"?CATS.in:r&&r.type==="save"?CATS.save:CATS.out},{id:"cur",label:"Para birimi",type:"select",value:r?r.cur:"TRY",options:CUR_OPTS}],
    ...(state.cards.length?[{id:"method",label:"Ödeme şekli",type:"select",value:r?(r.method||"cash"):"cash",options:methodOpts()}]:[])],
    extra:`<div class="note">Her ay listede görünür. "Öde"ye dokununca o ayın tarihiyle işlem olarak eklenir; tutar değiştiyse işlemi açıp düzeltebilirsiniz.</div>`,
    onChange:(form,name)=>{if(name==="type"){const c=form.elements.cat;const ty=form.elements.type.value;c.innerHTML=(ty==="in"?CATS.in:ty==="save"?CATS.save:CATS.out).map(x=>`<option>${esc(x)}</option>`).join("")}},
    onSave:v=>{const a=parseNum(v.amount);if(!v.name.trim())return"Ad girin.";if(!(a>0))return"Tutar sıfırdan büyük olmalı.";
      const d={type:v.type,name:v.name.trim(),amount:a,day:+v.day,cat:v.cat,cur:v.cur,method:v.type==="out"&&v.method&&v.method!=="cash"?v.method:""};
      if(r)Object.assign(r,d);else state.recurring.push({id:uid(),...d});commit(r?"Sabit kalem güncellendi":"Sabit kalem eklendi")},
    onDelete:r?()=>{state.recurring=state.recurring.filter(x=>x!==r);commit("Sabit kalem silindi (geçmiş işlemler duruyor)")}:null});
}
function cardSheet(c){
  formSheet({title:c?"Kartı düzenle":"Kredi kartı ekle",fields:[
    {id:"name",label:"Kart adı",value:c?c.name:"",ph:"Örn. Bonus, World, Maximum"},
    [{id:"cutDay",label:"Hesap kesim günü",type:"select",value:c?String(c.cutDay):"1",options:Array.from({length:31},(_,i)=>[String(i+1),String(i+1)])},{id:"dueDay",label:"Son ödeme günü",type:"select",value:c?String(c.dueDay):"10",options:Array.from({length:31},(_,i)=>[String(i+1),String(i+1)])}],
    {id:"limit",label:"Limit (isteğe bağlı)",type:"number",value:c&&c.limit?c.limit:"",ph:"0"}],
    onSave:v=>{if(!v.name.trim())return"Kart adı girin.";const lim=v.limit.trim()?parseNum(v.limit):0;if(isNaN(lim)||lim<0)return"Limiti kontrol edin.";
      const d={name:v.name.trim(),cutDay:+v.cutDay,dueDay:+v.dueDay,limit:lim};if(c)Object.assign(c,d);else state.cards.push({id:uid(),...d});commit(c?"Kart güncellendi":"Kart eklendi")},
    onDelete:c?()=>{state.cards=state.cards.filter(x=>x!==c);state.tx.forEach(x=>{if(x.method===c.id)x.method=""});commit("Kart silindi")}:null});
}
function cashSheet(){
  const s=S();
  formSheet({title:"Nakit bakiyesi",fields:[
    {id:"link",label:"Ana portföyün zekât hesabına dahil et",type:"seg",value:s.cashLink===false?"0":"1",options:[["1","Dahil"],["0","Hariç"]]},
    [{id:"start",label:"Başlangıç bakiyesi",type:"number",value:s.cashStart||"",ph:"0"},{id:"cur",label:"Para birimi",type:"select",value:s.cashStartCur||"TRY",options:CUR_OPTS}],
    {id:"date",label:"Başlangıç tarihi (bu tarihten önceki işlemler sayılmaz)",type:"date",value:s.cashStartDate||""}],
    extra:`<div class="note">Bakiye = başlangıç + gelirler − giderler. Yalnızca ana portföyün zekât hesabında kullanılır; Özet ve Portföy ekranlarındaki toplamlara eklenmez. Örneğin bugün hesabınızda ve elinizde toplam ne kadar nakit varsa onu başlangıç bakiyesi olarak bugünün tarihiyle girin; sonraki gelir ve giderler üzerine eklenir. Bankadaki parayı ayrıca "Nakit / Mevduat" varlığı olarak eklediyseniz iki kez sayılmaması için birini kaldırın.</div>`,
    onSave:v=>{const a=v.start.trim()?parseNum(v.start):0;if(isNaN(a))return"Başlangıç bakiyesini kontrol edin.";if(v.date&&v.date>todayISO())return"Tarih ileri olamaz.";
      s.cashLink=v.link==="1";s.zakatCash=true;s.cashStart=a;s.cashStartCur=v.cur;s.cashStartDate=v.date||"";commit("Nakit bakiyesi ayarlandı")}});
}
/* ---------- birikim hedefleri ---------- */
const GUNITS=[["TRY","TL"],["USD","Dolar"],["EUR","Euro"],["GAU","Gram altın"]];
function toUnit(baseVal,u){const tl=baseVal*rate(S().base);if(u==="GAU"){const g=gramPrice();return g?tl/g:0}const r=rate(u);return r?tl/r:0}
const fmtU=(v,u)=>u==="GAU"?(S().hide?"••••":fmtN(v,1)+" g"):fmt(v,u,{dec:0});
const goalHs=g=>state.portfolios.flatMap(p=>p.holdings).filter(h=>(g.hs||[]).includes(h.id));
const goalSrcTxt=g=>g.src==="pf"?esc((state.portfolios.find(p=>p.id===g.pf)||{}).name||"portföy"):g.src==="hs"?esc(goalHs(g).map(h=>h.symbol||h.name).join(", ")||"varlık seçilmedi"):"";
const goalTx=g=>state.tx.filter(t=>t.type==="save"&&t.goal===g.id);
function goalProg(g){
  let cur=0;
  if(g.src==="pf"){const p=state.portfolios.find(x=>x.id===g.pf);cur=p?toUnit(pfTotals(p).v,g.unit):0}
  else if(g.src==="hs"){cur=toUnit(goalHs(g).reduce((a,h)=>a+hVal(h),0),g.unit)}
  else cur=(g.saves||[]).reduce((a,x)=>a+(+x.amount||0),0)+goalTx(g).reduce((a,t)=>a+toUnit(toBase(t.amount,t.cur),g.unit),0);
  const tgt=+g.target||0,left=Math.max(0,tgt-cur),pct=tgt?Math.min(100,cur/tgt*100):0;
  let months=null,monthly=null;
  if(g.due){const t=new Date(todayISO()+"T00:00:00"),d=new Date(g.due+"T00:00:00");months=Math.max(0,(d.getFullYear()-t.getFullYear())*12+d.getMonth()-t.getMonth()+(d.getDate()>=t.getDate()?0:-1));monthly=left>0?left/Math.max(1,months):0}
  return{cur,tgt,left,pct,months,monthly,done:tgt>0&&cur>=tgt};
}
function goalsCard(){
  const gs=state.goals||[];
  return `<section class="card"><div class="sec" style="margin-bottom:${gs.length?8:0}px"><h2>Birikim hedefleri</h2><button class="btn ghost sm" data-act="goal-new">${ic(I.plus,14)}Hedef ekle</button></div>
  ${gs.length?`<div class="list">${gs.map(g=>{const r=goalProg(g);return `<button class="row" data-act="goal-open" data-id="${g.id}" style="display:block">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><span class="t" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(g.name)}</span><span class="num" style="font-weight:700;white-space:nowrap">${fmtU(r.cur,g.unit)} <span class="sub">/ ${fmtU(r.tgt,g.unit)}</span></span></div>
    <div class="bar" style="margin:7px 0 5px"><i style="width:${r.pct}%;background:var(${r.done?"--pos":"--accent"})"></i></div>
    <div style="display:flex;justify-content:space-between;gap:10px" class="s"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">%${fmtN(r.pct,0)}${g.src!=="manual"?" · "+goalSrcTxt(g):""}</span><span>${r.done?`<span class="pos-t">Hedefe ulaşıldı</span>`:g.due?(r.months>0?`${r.months} ay · aylık ${fmtU(r.monthly,g.unit)}`:`<span class="neg-t">Süre doldu · ${fmtU(r.left,g.unit)} kaldı</span>`):`${fmtU(r.left,g.unit)} kaldı`}</span></div></button>`}).join("")}</div>`
  :`<div class="sub" style="margin-top:6px">Ev peşinatı, araba, hac/umre, çocuğun eğitimi gibi hedefler koyun; ilerlemeyi ve aylık ne kadar ayırmanız gerektiğini görün.</div>`}</section>`;
}
function goalSheet(g){
  formSheet({title:g?"Hedefi düzenle":"Birikim hedefi ekle",fields:[
    {id:"name",label:"Hedef adı",value:g?g.name:"",ph:"Örn. Ev peşinatı, Umre, Araba"},
    [{id:"target",label:"Hedef tutar",type:"number",value:g?g.target:"",ph:"0"},{id:"unit",label:"Birim",type:"select",value:g?g.unit:"TRY",options:GUNITS}],
    {id:"due",label:"Hedef tarih (isteğe bağlı)",type:"date",value:g?(g.due||""):""},
    {id:"src",label:"İlerleme nereden hesaplansın",type:"seg",value:g?g.src:"hs",options:[["hs","Seçtiğim varlıklar"],["manual","Ayırdığım tutarlar"],["pf","Bir portföy"]]},
    {id:"pf",label:"Portföy",type:"select",value:g&&g.pf||(state.portfolios[0]||{}).id||"",options:ownPfs().map(p=>[p.id,pfName(p.id)])}],
    extra:`<div class="field" id="w_hsel"><label>Hedefe ait varlıklar</label><div class="hsel">${state.portfolios.flatMap(p=>p.holdings.filter(h=>+h.qty>0).map(h=>`<label class="hck"><input type="checkbox" name="hsel" value="${h.id}" ${g&&(g.hs||[]).includes(h.id)?"checked":""}><span><b>${esc(h.name)}</b><small>${esc(h.symbol||KINDS[h.kind]||"")} · ${esc(p.name)} · ${fmt(hVal(h),null,{dec:0})}</small></span></label>`)).join("")||`<div class="sub">Önce portföye varlık ekleyin.</div>`}</div></div>
    <div class="note">"Seçtiğim varlıklar": örneğin KLU fonu ve para piyasası fonunuzu işaretlerseniz, bu varlıkların güncel değeri hedefe ilerleme sayılır; alım yaptıkça hedef de kendiliğinden ilerler. "Ayırdığım tutarlar" seçilirse hedefe her para ayırdığınızda kaydedersiniz. "Bir portföyün değeri" seçilirse, örneğin hedef için açtığınız ayrı bir portföyün güncel değeri ilerleme sayılır.</div>`,
    onOpen:(form,sh)=>{const upd=()=>{if(!sh.querySelector("#w_pf"))return;const v=form.elements.src.value;sh.querySelector("#w_pf").hidden=v!=="pf";sh.querySelector("#w_hsel").hidden=v!=="hs"};form.addEventListener("click",()=>setTimeout(upd,0));upd()},
    onSave:v=>{const t=parseNum(v.target);if(!v.name.trim())return"Hedef adını girin.";if(!(t>0))return"Hedef tutarı girin.";if(v.src==="pf"&&!v.pf)return"Önce bir portföy oluşturun.";
      const hs=[...document.querySelectorAll('#sf input[name="hsel"]:checked')].map(x=>x.value);if(v.src==="hs"&&!hs.length)return"Hedefe ait en az bir varlık seçin.";
      const d={name:v.name.trim(),target:t,unit:v.unit,due:v.due||"",src:v.src,pf:v.src==="pf"?v.pf:"",hs:v.src==="hs"?hs:[]};
      if(g)Object.assign(g,d);else state.goals.push({id:uid(),saves:[],created:todayISO(),...d});commit(g?"Hedef güncellendi":"Hedef eklendi")},
    onDelete:g?()=>{state.goals=state.goals.filter(x=>x!==g);commit("Hedef silindi")}:null});
}
function goalDetail(g){
  const r=goalProg(g),sv=(g.saves||[]).slice().sort((a,b)=>b.date.localeCompare(a.date));
  openSheet(`<h3>${esc(g.name)}</h3>
    <div class="dsum"><div><span class="label">Biriken</span><div class="dv num">${fmtU(r.cur,g.unit)}</div></div><span class="chg ${r.done?"up":""}"><b class="num">%${fmtN(r.pct,0)}</b><span>${r.done?"tamamlandı":"tamam"}</span></span></div>
    <div class="bar"><i style="width:${r.pct}%;background:var(${r.done?"--pos":"--accent"})"></i></div>
    <div class="tiles">
      <div><span class="label">Hedef</span><b class="num">${fmtU(r.tgt,g.unit)}</b></div>
      <div><span class="label">Kalan</span><b class="num">${fmtU(r.left,g.unit)}</b></div>
      ${g.due?`<div><span class="label">Hedef tarih</span><b>${fmtDate(g.due)}</b></div>${r.left>0&&r.months>0?`<div><span class="label">Aylık ayırmanız gereken · ${r.months} ay</span><b class="num">${fmtU(r.monthly,g.unit)}</b></div>`:""}`:""}
    </div>
    ${g.src==="manual"?`<form class="form" id="gsF" novalidate><div class="label sh-sec">Para ayır</div><div class="frow"><div class="field"><label for="gsA">Tutar (${esc((GUNITS.find(u=>u[0]===g.unit)||[0,g.unit])[1])})</label><input id="gsA" inputmode="decimal" placeholder="0"></div><div class="field"><label for="gsD">Tarih</label><input id="gsD" type="date" value="${todayISO()}"></div></div><div class="err" id="gsErr"></div><div style="display:flex;gap:8px"><button class="btn primary" type="submit">Ekle</button><button class="btn" type="button" id="gsW">Çek</button></div></form>
    <div class="label sh-sec">Hareketler</div>${goalTx(g).length?`<div class="list">${goalTx(g).sort((a,b)=>b.date.localeCompare(a.date)).map(t=>`<div class="row"><div class="main"><div class="t num">+${fmtU(toUnit(toBase(t.amount,t.cur),g.unit),g.unit)}</div><div class="s">${fmtDate(t.date)} · Bütçe’deki tasarruf kaydı</div></div></div>`).join("")}</div>`:""}${sv.length||goalTx(g).length?`<div class="list">${sv.map(x=>`<div class="row"><div class="main"><div class="t num ${x.amount<0?"neg-t":""}">${x.amount>0?"+":""}${fmtU(x.amount,g.unit)}</div><div class="s">${fmtDate(x.date)}</div></div><button class="icon-btn sm" data-del-gs="${x.id}" aria-label="Kaydı kaldır">${ic(I.trash,16)}</button></div>`).join("")}</div>`:`<div class="sub" style="padding:8px 0">Henüz kayıt yok.</div>`}`
    :g.src==="hs"?`<div class="label">Hedefe ait varlıklar</div><div class="list">${goalHs(g).map(h=>`<div class="row"><div class="main"><div class="t">${esc(h.name)}</div><div class="s">${esc(h.symbol||KINDS[h.kind]||"")}</div></div><div class="end num">${fmtU(toUnit(hVal(h),g.unit),g.unit)}</div></div>`).join("")||`<div class="sub">Seçili varlık bulunamadı; hedefi düzenleyip yeniden seçin.</div>`}</div>`
    :`<div class="note">İlerleme, ${esc((state.portfolios.find(p=>p.id===g.pf)||{}).name||"seçili portföy")} portföyünün güncel değerinden hesaplanıyor.</div>`}
    <div class="actions eq"><button class="btn" id="gEdit">${ic(I.edit)}Düzenle</button></div>`,sh=>{
      sh.querySelector("#gEdit").onclick=()=>{closeSheet();goalSheet(g)};
      const f=sh.querySelector("#gsF");
      const add=sign=>{const a=parseNum(sh.querySelector("#gsA").value);if(!(a>0)){sh.querySelector("#gsErr").textContent="Geçerli bir tutar girin.";return}g.saves=g.saves||[];g.saves.push({id:uid(),amount:sign*a,date:sh.querySelector("#gsD").value||todayISO()});commit(sign>0?"Hedefe eklendi":"Hedeften çekildi");goalDetail(g)};
      if(f){f.onsubmit=e=>{e.preventDefault();add(1)};sh.querySelector("#gsW").onclick=()=>add(-1)}
      sh.querySelectorAll("[data-del-gs]").forEach(b=>b.onclick=()=>{g.saves=g.saves.filter(x=>x.id!==b.dataset.delGs);commit("Kayıt kaldırıldı");goalDetail(g)});
    });
}
const CAT_T={out:"Gider",in:"Gelir",save:"Tasarruf"};
const catUse=(ty,c)=>state.tx.filter(t=>(ty==="out"?t.type==="out":t.type===ty)&&t.cat===c).length+state.recurring.filter(r=>r.type===ty&&r.cat===c).length;
function catsMut(ty,fn){const st=S();st.cats=st.cats||{};st.cats[ty]=fn(catList(ty).slice())}
function catsSheet(ty){
  ty=CAT_T[ty]?ty:"out";const list=catList(ty);
  openSheet(`<h3>Kategoriler</h3>
    <div class="seg full" role="group" style="margin-bottom:10px">${Object.entries(CAT_T).map(([k,l])=>`<button type="button" data-ct="${k}" aria-pressed="${k===ty}">${l}</button>`).join("")}</div>
    <div class="list">${list.map((c,i)=>`<div class="row catrow">${mkIcon(catIcon(c),catColor(c))}<button type="button" class="main catname" data-ce="${i}"><span class="t">${esc(c)}</span><span class="s">${(n=>n?n+" kayıt":"kayıt yok")(catUse(ty,c))}${ty==="out"&&subList(c).length?" · "+subList(c).length+" alt kategori":""}</span></button>
      <span class="catmv"><button type="button" class="icon-btn sm" data-cu="${i}" ${i===0?"disabled":""} aria-label="${esc(c)}: yukarı taşı">${ic(I.left,14).replace("<svg",'<svg style="transform:rotate(90deg)"')}</button><button type="button" class="icon-btn sm" data-cd="${i}" ${i===list.length-1?"disabled":""} aria-label="${esc(c)}: aşağı taşı">${ic(I.right,14).replace("<svg",'<svg style="transform:rotate(90deg)"')}</button></span></div>`).join("")}</div>
    <div class="sub" style="margin-top:8px">Adını ya da ikonunu değiştirmek, silmek için kategoriye dokunun.</div>
    <div class="actions"><button type="button" class="btn" id="catSort">Kullanıma göre sırala</button><button type="button" class="btn primary grow" id="catAdd">${ic(I.plus,16)}Kategori ekle</button></div>`,sh=>{
    sh.querySelectorAll("[data-ct]").forEach(b=>b.onclick=()=>catsSheet(b.dataset.ct));
    sh.querySelectorAll("[data-ce]").forEach(b=>b.onclick=()=>catEdit(ty,list[+b.dataset.ce]));
    const mv=(i,d)=>{catsMut(ty,l=>{const x=l[i];l[i]=l[i+d];l[i+d]=x;return l});commit();catsSheet(ty)};
    sh.querySelectorAll("[data-cu]").forEach(b=>b.onclick=()=>mv(+b.dataset.cu,-1));
    sh.querySelectorAll("[data-cd]").forEach(b=>b.onclick=()=>mv(+b.dataset.cd,1));
    sh.querySelector("#catAdd").onclick=()=>catEdit(ty,null);
    sh.querySelector("#catSort").onclick=()=>{catsMut(ty,l=>l.map((c,i)=>[c,catUse(ty,c),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0]));commit("En çok kullanılanlar üste alındı");catsSheet(ty)};
  });
}
function catEdit(ty,name){
  const list=catList(ty),used=name?catUse(ty,name):0,cur=name&&S().catIcons&&S().catIcons[name]||"";
  const others=list.filter(c=>c!==name);
  formSheet({title:name?"Kategoriyi düzenle":"Yeni "+CAT_T[ty].toLocaleLowerCase("tr")+" kategorisi",fields:[
    {id:"name",label:"Kategori adı",value:name||"",ph:"Örn. Evcil hayvan, Spor, Tatil"},
    ...(name&&used&&others.length?[{id:"move",label:"Silinirse "+used+" kayıt nereye taşınsın",type:"select",value:"",options:[["","Taşıma; kayıtlar bu adla kalsın"],...others.map(c=>[c,c])]}]:[])],
    extra:`<div class="field"><label>İkon</label><div class="icongrid" role="radiogroup" aria-label="İkon">${ICON_CHOICES.map(k=>`<button type="button" role="radio" data-ik="${k}" aria-checked="${k===cur}" aria-label="${k}">${ic(I[k],20)}</button>`).join("")}</div><input type="hidden" name="icon" value="${cur}"></div>${ty==="out"?`<div class="field"><label for="subIn">Alt kategoriler</label><div class="subed" id="subEd"></div>
      <div class="subadd"><input id="subIn" maxlength="30" placeholder="Örn. Spotify" autocomplete="off"><button type="button" class="btn sm" id="subAddB">${ic(I.plus,14)}Ekle</button></div>
      <div class="sub" style="margin-top:4px">İşlem eklerken bu kategoriyi seçince alt kategori de sorulur. Kaldırdığın alt kategorideki eski kayıtlar olduğu gibi durur.</div><input type="hidden" name="subs" value=""></div>`:""}`,
    onOpen:(form,sh)=>{sh.querySelectorAll("[data-ik]").forEach(b=>b.onclick=()=>{sh.querySelectorAll("[data-ik]").forEach(x=>x.setAttribute("aria-checked",x===b));form.elements.icon.value=b.dataset.ik});
      if(ty!=="out")return;let L=(name?subList(name):[]).slice();const box=sh.querySelector("#subEd"),inp=sh.querySelector("#subIn");
      const draw=()=>{form.elements.subs.value=JSON.stringify(L);box.innerHTML=L.length?L.map((x,i)=>`<span class="subchip">${esc(x)}<button type="button" data-sx="${i}" aria-label="${esc(x)}: kaldır">×</button></span>`).join(""):`<span class="sub">Alt kategori yok.</span>`;
        box.querySelectorAll("[data-sx]").forEach(b=>b.onclick=()=>{L.splice(+b.dataset.sx,1);draw()})};
      const add=()=>{const n=inp.value.trim().replace(/\s+/g," ");if(!n)return;if(!L.some(x=>trLow(x)===trLow(n)))L.push(n);inp.value="";draw();inp.focus()};
      sh.querySelector("#subAddB").onclick=add;inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();add()}});draw()},
    onSave:v=>{const n=v.name.trim().replace(/\s+/g," ");if(!n)return"Kategori adı girin.";if(n.length>40)return"Ad en çok 40 karakter olabilir.";
      if(n!==name&&list.some(c=>trLow(c)===trLow(n)))return"Bu adla bir kategori zaten var.";
      const st=S();st.catIcons=st.catIcons||{};
      if(name&&n!==name){catsMut(ty,l=>l.map(c=>c===name?n:c));
        state.tx.forEach(t=>{if((ty==="out"?t.type==="out":t.type===ty)&&t.cat===name)t.cat=n});state.recurring.forEach(r=>{if(r.type===ty&&r.cat===name)r.cat=n});
        if(ty==="out"&&state.budgets&&name in state.budgets){state.budgets[n]=state.budgets[name];delete state.budgets[name]}
        delete st.catIcons[name]}
      else if(!name)catsMut(ty,l=>l.concat([n]));
      if(v.icon)st.catIcons[n]=v.icon;else delete st.catIcons[n];
      if(ty==="out"&&v.subs){let l=null;try{l=JSON.parse(v.subs)}catch(e){}if(Array.isArray(l)){if(name&&n!==name&&st.subs)delete st.subs[name];
        if(l.length||subList(n).length||(st.subs&&n in st.subs))subsSet(n,l)}}
      commit(name?"Kategori güncellendi":"Kategori eklendi");setTimeout(()=>catsSheet(ty),320)},
    onDelete:name&&list.length>1?()=>{const mvTo=(document.querySelector("#f_move")||{}).value||"";
      if(mvTo){state.tx.forEach(t=>{if((ty==="out"?t.type==="out":t.type===ty)&&t.cat===name)t.cat=mvTo});state.recurring.forEach(r=>{if(r.type===ty&&r.cat===name)r.cat=mvTo});
        if(ty==="out"&&state.budgets&&name in state.budgets){if(!(mvTo in state.budgets))state.budgets[mvTo]=state.budgets[name];delete state.budgets[name]}}
      catsMut(ty,l=>l.filter(c=>c!==name));if(S().catIcons)delete S().catIcons[name];if(ty==="out"&&S().subs&&!mvTo)delete S().subs[name];
      commit(mvTo?"Kategori silindi, kayıtlar “"+mvTo+"” kategorisine taşındı":"Kategori listeden kaldırıldı"+(used?"; eski kayıtlar duruyor":""))}:null});
}
/* son üç tam ayın ortalamasına göre bütçe önerisi (yukarı, yuvarlak bir sayıya) */
function budgetSuggest(){
  const out={},t=todayISO();let ym=t.slice(0,7);const ms=[];for(let i=0;i<3;i++){ym=prevMonth(ym+"-15");ms.push(ym)}
  const n=ms.filter(m=>monthTx(m).some(x=>x.type==="out")).length;if(!n)return null;
  ms.forEach(m=>monthTx(m).forEach(x=>{if(x.type==="out")out[x.cat]=(out[x.cat]||0)+toBase(x.amount,x.cur)}));
  const round=v=>{const s=v<1000?50:v<10000?100:500;return Math.ceil(v/s)*s};
  Object.keys(out).forEach(c=>out[c]=round(out[c]/n));return{by:out,n};
}
function budgetSheet(){
  const b=state.budgets||{};
  openSheet(`<h3>Aylık bütçe</h3><form class="form" id="bf" novalidate><div class="sub">Her kategori için aylık üst sınır girin (${esc(S().base)}). Boş bırakılanlar bütçeye dahil edilmez.</div>
    <div><button type="button" class="btn sm" id="bSug">${ic(I.spark,16)}Son 3 ayın ortalamasını öner</button> <span class="sub" id="bSugMsg"></span></div>
    ${CATS.out.map((c,i)=>`<div class="set-row" style="padding:6px 0"><label for="b_${i}" class="lbl">${esc(c)}</label><input class="inline-in" id="b_${i}" data-c="${esc(c)}" inputmode="decimal" placeholder="—" value="${+b[c]>0?String(b[c]).replace(".",","):""}"></div>`).join("")}
    <div class="err" id="bErr"></div><div class="actions"><button class="btn primary grow" type="submit">Kaydet</button></div></form>`,sh=>{
    sh.querySelector("#bSug").onclick=()=>{const g=budgetSuggest(),msg=sh.querySelector("#bSugMsg");if(!g){msg.textContent="Önceki aylarda gider kaydı yok.";return}
      let k=0;sh.querySelectorAll("input[data-c]").forEach(inp=>{const v=g.by[inp.dataset.c];if(v>0){inp.value=String(v);k++}});msg.textContent=k?k+" kategori dolduruldu ("+g.n+" ayın ortalaması). Kaydetmeden önce düzeltebilirsiniz.":"Bu kategorilerde önceki aylarda gider yok."};
    sh.querySelector("#bf").onsubmit=e=>{e.preventDefault();const nb={};for(const inp of sh.querySelectorAll("input[data-c]")){const raw=inp.value.trim();if(!raw)continue;const v=parseNum(raw);if(isNaN(v)||v<0){sh.querySelector("#bErr").textContent=inp.dataset.c+" için geçerli bir tutar girin.";return}if(v>0)nb[inp.dataset.c]=v}
      state.budgets=nb;closeSheet();commit("Bütçe kaydedildi")};
  });
}
/* ---------- borç ↔ bütçe bağlantısı (isteğe bağlı) ----------
   Borç verdim → gider "Verilen borç", tahsilatı → gelir "Borç tahsilatı".
   Borç aldım → gelir "Alınan borç", ödemesi → gider "Borç ödemesi".
   Bağlı işlemde tx.debt={d:borçId, p:ödemeId?}; borçta d.tx, ödemede p.tx. Altın/gram birimli borçlar bağlanmaz. */
const DEBT_CAT={open:{lent:"Verilen borç",borrowed:"Alınan borç"},pay:{lent:"Borç tahsilatı",borrowed:"Borç ödemesi"}};
const debtTxType=(d,pay)=>(d.dir==="lent")!==!!pay?"out":"in";
const debtLinkable=d=>d&&!isG(d.cur)&&!isShD(d);
function debtTxMake(d,p){const t={id:uid(),type:debtTxType(d,!!p),amount:p?p.amount:d.amount,cur:d.cur,date:p?p.date:d.date,cat:(p?DEBT_CAT.pay:DEBT_CAT.open)[d.dir],note:d.person,method:"",debt:{d:d.id,...(p?{p:p.id}:{})}};
  state.tx.push(t);if(p)p.tx=t.id;else d.tx=t.id;return t}
function debtTxSync(d){const t=d.tx&&state.tx.find(x=>x.id===d.tx);if(!t){delete d.tx;return}
  Object.assign(t,{type:debtTxType(d,false),amount:d.amount,cur:d.cur,date:d.date,cat:DEBT_CAT.open[d.dir],method:""});if(!t.note)t.note=d.person}
const debtTxDrop=id=>{if(id)state.tx=state.tx.filter(x=>x.id!==id)};
/* bütçe tarafında bağlı işlem değişince/silinince borç kaydı da güncellenir */
function debtFromTx(t,del){const L=t&&t.debt;if(!L)return;const d=state.debts.find(x=>x.id===L.d);if(!d)return;
  if(L.p){const p=d.payments.find(x=>x.id===L.p);if(!p)return;if(del)d.payments=d.payments.filter(x=>x!==p);else{p.amount=+t.amount;p.date=t.date}}
  else if(del)delete d.tx;else{d.amount=+t.amount;d.date=t.date}}
function debtSheet(d){
  formSheet({title:d?"Kaydı düzenle":"Borç / alacak ekle",fields:[
    {id:"dir",label:"Yön",type:"seg",value:d?d.dir:view.debtDir,options:[["lent","Borç verdim"],["borrowed","Borç aldım"]]},
    {id:"person",label:"Kişi / kurum",value:d?d.person:"",ph:"Örn. Ahmet, Banka kredisi"},
    ...(state.portfolios.length?[{id:"pf",label:"Hangi portföye ait (zekât hesabı için)",type:"select",value:d?(d.pf||(mainPf()||{}).id):(view.debtPf&&view.debtPf!=="all"?view.debtPf:(mainPf()||{}).id),options:editPfs().map(p=>[p.id,pfName(p.id)+(p._shared?" · "+p._shared.from:"")])}]:[]),
    [{id:"amount",label:"Tutar / miktar",type:"number",value:d?d.amount:"",ph:"0"},{id:"cur",label:"Birim",type:"select",value:d?d.cur:"TRY",options:DEBT_UNITS}],
    [{id:"date",label:"Tarih",type:"date",value:d?d.date:todayISO()},{id:"due",label:"Vade (isteğe bağlı)",type:"date",value:d?d.due:""}],
    {id:"note",label:"Not",value:d?d.note:"",ph:"İsteğe bağlı"},
    {id:"bud",label:"Gelir-gidere de yazılsın mı?",type:"select",value:d?(d.tx?"1":""):(S().debtBud?"1":""),options:[["","Hayır, yalnızca borç kaydı"],["1","Evet, bütçeye de yaz"]]}],
    extra:`<div class="note" id="dBudNote"></div>`,
    onOpen:(form,sh)=>{const el=form.elements,n=sh.querySelector("#dBudNote");
      const upd=()=>{const g=isG(el.cur.value)||/^sh_/.test((el.pf&&el.pf.value)||""),lent=el.dir.value==="lent";el.bud.closest(".field").hidden=g;
        n.hidden=g||!el.bud.value;n.textContent=lent?"Bu tutar Bütçe’de “Verilen borç” gideri olarak görünür; tahsilatlar da istersen gelir olarak yazılır.":"Bu tutar Bütçe’de “Alınan borç” geliri olarak görünür; ödemeler de istersen gider olarak yazılır."};
      form.addEventListener("change",upd);form.addEventListener("click",()=>setTimeout(upd,0));upd()},
    onSave:v=>{const a=parseNum(v.amount);if(!v.person.trim())return"Kişi veya kurum adını girin.";if(!(a>0))return"Tutar sıfırdan büyük olmalı.";
      const x={dir:v.dir,person:v.person.trim(),amount:a,cur:v.cur,date:v.date,due:v.due,note:v.note.trim(),pf:v.pf||(mainPf()||{}).id};
      let dd=d;if(d)Object.assign(d,x);else{dd={id:uid(),payments:[],...x};state.debts.push(dd)}
      const want=!!v.bud&&debtLinkable(dd);if(!d)S().debtBud=!!v.bud;
      if(want){if(dd.tx&&state.tx.some(t=>t.id===dd.tx))debtTxSync(dd);else debtTxMake(dd,null)}else if(dd.tx){debtTxDrop(dd.tx);delete dd.tx}
      view.debtDir=v.dir;commit((d?"Kayıt güncellendi":"Kayıt eklendi")+(want&&!d?" · bütçeye "+(debtTxType(dd,false)==="out"?"gider":"gelir")+" yazıldı":""))},
    onDelete:d?()=>{state.debts=state.debts.filter(y=>y!==d);state.tx=state.tx.filter(t=>!(t.debt&&t.debt.d===d.id));commit("Kayıt silindi")}:null});
}
function debtDetail(d){
  if(!d)return;const shp=isShD(d)?state.portfolios.find(p=>p.id===d.pf):null,ro=!!shp&&!canEdit(shp);
  const left=debtLeft(d);
  openSheet(`<h3>${esc(d.person)}</h3>
    <div class="dsum"><div><span class="label">${d.dir==="lent"?"Kalan alacak":"Kalan borç"}</span><div class="dv num">${fmt(left,d.cur)}</div>${isG(d.cur)&&rate(d.cur)?`<small class="sub">≈ ${fmt(toBase(left,d.cur),null,{dec:0})} · güncel fiyatla</small>`:""}</div>${left<=0?`<span class="chg up"><b>Kapandı</b></span>`:d.due?(n=>`<span class="chg ${n<0?"down":""}"><b>${n<0?-n+" gün gecikti":n+" gün kaldı"}</b></span>`)(daysBetween(todayISO(),d.due)):""}</div>
    <div class="bar"><i style="width:${+d.amount?Math.min(100,debtPaid(d)/d.amount*100):0}%;background:var(${d.dir==="lent"?"--pos":"--neg"})"></i></div>
    <div class="tiles">
      <div><span class="label">${d.dir==="lent"?"Verdiğim":"Aldığım"} tutar${d.tx?" · bütçede":""}</span><b class="num">${fmt(d.amount,d.cur)}</b></div>
      <div><span class="label">${d.dir==="lent"?"Tahsil edilen":"Ödenen"}</span><b class="num">${fmt(debtPaid(d),d.cur)}</b></div>
      ${d.due?`<div><span class="label">Vade</span><b>${fmtDate(d.due)}</b></div>`:""}
      ${d.note?`<div class="w2"><span class="label">Not</span><b class="txt">${esc(d.note)}</b></div>`:""}
    </div>
    ${shp?`<div class="note">${esc(shp._shared.from)} portföyünün kaydı · ${ro?"yalnızca görüntüleyebilirsin":"değişiklikler sahibine gider"}</div>`:""}
    ${left>0&&!ro?`<form class="form" id="payF" novalidate><div class="label sh-sec">${d.dir==="lent"?"Tahsilat ekle":"Ödeme ekle"}</div><div class="frow"><div class="field"><label for="payA">${isG(d.cur)?"Miktar ("+esc(unitName(d.cur))+")":"Tutar ("+esc(d.cur)+")"}</label><input id="payA" inputmode="decimal" placeholder="${esc(fmtN(left))}"></div><div class="field"><label for="payD">Tarih</label><input id="payD" type="date" value="${todayISO()}"></div></div>${debtLinkable(d)?`<label class="chk-row"><input type="checkbox" id="payBud" ${d.tx||d.payments.some(p=>p.tx)?"checked":""}><span>Bütçeye de yaz (${d.dir==="lent"?"gelir · Borç tahsilatı":"gider · Borç ödemesi"})</span></label>`:""}<div class="err" id="payErr"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" type="submit">Ekle</button><button class="btn" type="button" id="payAll">Tamamını kapat</button></div></form>`:`<div class="note">Bu kayıt tamamen kapandı.</div>`}
    <div class="label sh-sec">Ödeme geçmişi</div>
    ${d.payments.length?`<div class="list">${d.payments.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(p=>`<div class="row"><div class="main"><div class="t num">${fmt(p.amount,d.cur)}</div><div class="s">${fmtDate(p.date)}${p.tx?" · bütçede":""}</div></div><button class="icon-btn sm" data-del-pay="${p.id}" aria-label="Ödemeyi kaldır">${ic(I.trash,16)}</button></div>`).join("")}</div>`:`<div class="sub" style="padding:8px 0">Henüz ödeme yok.</div>`}
    ${ro?"":`<div class="actions eq"><button class="btn" id="dEdit">${ic(I.edit)}Düzenle</button></div>`}`,sh=>{
      if(ro)sh.querySelectorAll("[data-del-pay]").forEach(b=>b.remove());
      const de=sh.querySelector("#dEdit");if(de)de.onclick=()=>{closeSheet();debtSheet(d)};
      const f=sh.querySelector("#payF");
      const add=a=>{const p={id:uid(),amount:a,date:sh.querySelector("#payD").value||todayISO()};d.payments.push(p);const pb=sh.querySelector("#payBud");if(pb&&pb.checked)debtTxMake(d,p);
        commit((debtLeft(d)<=0?"Kayıt kapandı":"Ödeme eklendi")+(p.tx?" · bütçeye "+(d.dir==="lent"?"gelir":"gider")+" yazıldı":""));debtDetail(d)};
      if(f){f.onsubmit=e=>{e.preventDefault();const a=parseNum(sh.querySelector("#payA").value);if(!(a>0)){sh.querySelector("#payErr").textContent="Geçerli bir tutar girin.";return}if(a>left+1e-9){sh.querySelector("#payErr").textContent="Tutar kalan borçtan fazla olamaz.";return}add(a)};
        sh.querySelector("#payAll").onclick=()=>add(left)}
      sh.querySelectorAll("[data-del-pay]").forEach(b=>b.onclick=()=>{const p=d.payments.find(p=>p.id===b.dataset.delPay);if(p)debtTxDrop(p.tx);d.payments=d.payments.filter(x=>x!==p);commit("Ödeme kaldırıldı"+(p&&p.tx?" · bütçedeki kaydı da silindi":""));debtDetail(d)});
    });
}
function zakatSheet(p){
  const z=zakat();
  formSheet({title:(p?"Zekât ödemesini düzenle":"Zekât ödemesi ekle")+(state.portfolios.length>1?" · "+esc(pfName(p?p.pf:zOwner())):""),fields:[
    [{id:"amount",label:"Tutar",type:"number",value:p?p.amount:(z.left?Math.round(z.left):""),ph:"0"},{id:"cur",label:"Para birimi",type:"select",value:p?p.cur:S().base,options:CUR_OPTS}],
    {id:"date",label:"Tarih",type:"date",value:p?p.date:todayISO()},
    {id:"note",label:"Kime / not",value:p?p.note:"",ph:"Örn. Akraba, dernek"}],
    extra:(()=>{const L=[...new Set(state.zakatPaid.map(x=>(x.note||"").trim()).filter(Boolean))].slice(-8).reverse();return L.length?`<div class="chips zto" style="margin-top:-4px">${L.map(n=>`<button type="button" class="chip" data-zto="${esc(n)}">${esc(n)}</button>`).join("")}</div>`:""})(),
    onOpen:(form,sh)=>sh.querySelectorAll("[data-zto]").forEach(b=>b.onclick=()=>{form.elements.note.value=b.dataset.zto}),
    onSave:v=>{const a=parseNum(v.amount);if(!(a>0))return"Tutar sıfırdan büyük olmalı.";const x={amount:a,cur:v.cur,date:v.date||todayISO(),note:v.note.trim()};if(p)Object.assign(p,x);else state.zakatPaid.push({id:uid(),pf:zOwner(),...x});commit("Zekât ödemesi kaydedildi")},
    onDelete:p?()=>{state.zakatPaid=state.zakatPaid.filter(x=>x!==p);commit("Ödeme silindi")}:null});
}

/* ---------- sample ---------- */
function sample(){
  const s=emptyState(); s.settings=state&&state.settings?state.settings:defaultSettings();
  const d=n=>addDays(todayISO(),n);
  s.portfolios=[
    {id:uid(),name:"Uzun Vade (örnek)",color:"--c1",holdings:[
      {id:uid(),name:"Gram altın",symbol:"GAU",kind:"altin",cur:"TRY",qty:42,cost:4300,price:5800},
      {id:uid(),name:"Cumhuriyet altını",symbol:"CUM",kind:"altin",cur:"TRY",qty:3,cost:28500,price:38900},
      {id:uid(),name:"Katılım hisse fonu",symbol:"FON",kind:"fon",cur:"TRY",qty:12000,cost:1.84,price:2.31},
      {id:uid(),name:"BIST hisse sepeti",symbol:"BIST",kind:"hisse",cur:"TRY",qty:350,cost:118,price:132.5}]},
    {id:uid(),name:"Döviz & Nakit (örnek)",color:"--c2",holdings:[
      {id:uid(),name:"Dolar hesabı",symbol:"USD",kind:"doviz",cur:"USD",qty:2500,cost:1,price:1},
      {id:uid(),name:"Katılım hesabı",symbol:"TL",kind:"mevduat",cur:"TRY",qty:85000,cost:1,price:1}]},
    {id:uid(),name:"BES (örnek)",color:"--c4",holdings:[{id:uid(),name:"BES birikimi (örnek)",symbol:"",kind:"bes",cur:"TRY",qty:1,cost:96000,price:121500,trades:[],bes:{principal:96000,gain:14200,state:9600,stateGain:1700}}]}
  ];
  const m0=todayISO().slice(0,8);const tx=[];
  for(let k=0;k<6;k++){const base=addDays(todayISO(),-30*k).slice(0,8);
    tx.push({type:"in",cat:"Maaş",amount:68000,date:base+"05"},{type:"in",cat:"Yan gelir",amount:6000+k*900,date:base+"12"},{type:"out",cat:"Kira & aidat",amount:22000,date:base+"03"},{type:"out",cat:"Market & mutfak",amount:11800+k*400,date:base+"09"},{type:"out",cat:"Faturalar",amount:4200,date:base+"15"},{type:"out",cat:"Ulaşım & araç",amount:3100,date:base+"18"},{type:"out",cat:"Eğitim",amount:2500,date:base+"20"},{type:"out",cat:"Yardım & sadaka",amount:1500,date:base+"22"})}
  s.tx=tx.filter(t=>t.date<=todayISO()).map(t=>({id:uid(),cur:"TRY",note:"Örnek",...t}));
  s.debts=[{id:uid(),dir:"lent",person:"Mehmet (örnek)",amount:30000,cur:"TRY",date:d(-80),due:d(10),note:"",payments:[{id:uid(),amount:10000,date:d(-20)}]},
    {id:uid(),dir:"borrowed",person:"Kredi kartı taksidi (örnek)",amount:18000,cur:"TRY",date:d(-60),due:d(25),note:"6 taksit",payments:[{id:uid(),amount:6000,date:d(-30)}]}];
  s.settings.hawlPf={[s.portfolios[0].id]:toH(d(-220))};s.settings.mainPf=s.portfolios[0].id;
  if(!Object.values(s.settings.coins||{}).some(v=>+v>0)){s.settings.coins={cumhuriyet:41800,hamit:41500,aziz:41350,resat:41200};s.settings.ratesUpdated=null}
  s.recurring=[{id:uid(),type:"out",name:"Kira",amount:22000,day:3,cat:"Kira & aidat",cur:"TRY",method:""},{id:uid(),type:"out",name:"İnternet",amount:650,day:12,cat:"Faturalar",cur:"TRY",method:""},{id:uid(),type:"in",name:"Maaş",amount:68000,day:15,cat:"Maaş",cur:"TRY",method:""}];
  s.zakatPaid=[{id:uid(),pf:s.portfolios[0].id,amount:5000,cur:"TRY",date:d(-15),note:"Örnek ödeme"}];
  void m0;return s;
}

/* ---------- events ---------- */
/* dokunuş hissi: destekleyen telefonlarda (Android) çok kısa titreşim. Ayarlardan kapatılabilir; iPhone tarayıcısı titreşimi desteklemez */
function buzz(ms){try{if(state&&S().haptic!==false&&navigator.vibrate&&!reduceMotion())navigator.vibrate(ms||6)}catch(e){}}
document.addEventListener("pointerdown",e=>{const t=e.target.closest&&e.target.closest("button,[data-act],[data-tab],.toggle,[role=button]");if(t&&!t.disabled)buzz(5)},{passive:true});
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-tab],[data-act]");if(!t||t.closest("#sheet"))return;
  if(t.dataset.tab){view.tab=t.dataset.tab;render();window.scrollTo({top:0});if(view.tab==="ayarlar")setNavFix(0);return}
  const a=t.dataset.act,id=t.dataset.id;
  if(a==="start-empty"){state=state||emptyState();state.updatedAt=Date.now();commit();pfSheet();return}
  if(a==="start-sample"){state=normalize(sample());commit("Örnek veriler yüklendi");return}
  if(a==="new-pf")return pfSheet();
  if(a==="edit-pf"){const p=state.portfolios.find(p=>p.id===id);if(p&&p._shared)return toast(p._shared.from+" bu portföyü sizinle paylaştı; "+(canEdit(p)?"varlıklarını düzenleyebilirsin, adı ve ayarları sahibinde":"yalnızca görüntüleyebilirsiniz"));return pfSheet(p)}
  if(a==="pf-all"){view.pf="all";view.tab="portfoy";render();window.scrollTo({top:0});return}
  if(a==="open-pf"){setPf(id);view.tab="portfoy";render();window.scrollTo({top:0});return}
  if(a==="ozpf"){setPf(id);render();return}
  if(a==="pf"){if(id==="all")view.pf=id;else setPf(id);render();if(!t.closest(".chips"))window.scrollTo({top:0});return}
  if(a==="add-h")return holdingSheet();
  if(a==="hide"){S().hide=!S().hide;commit();return}
  if(a==="edit-tr"){const p=state.portfolios.find(p=>p.id===t.dataset.pf),h=p&&p.holdings.find(x=>x.id===t.dataset.h),tr=h&&(h.trades||[]).find(x=>x.id===id);if(tr)tr.type==="div"?divSheet(p.id,h,tr):tradeSheet(p.id,h,tr.type,tr);return}
  if(a==="more-tr"){view.trN=(view.trN||15)+30;render();return}
  if(a==="edit-h"){const p=state.portfolios.find(p=>p.id===t.dataset.pf);const hh=p.holdings.find(h=>h.id===id);return hh&&hh.kind==="bes"?besSheet(p.id,hh):holdingDetail(p.id,hh)}
  if(a==="month"){const[y,m]=view.month.split("-").map(Number);const d=new Date(y,m-1+(+t.dataset.d),1);view.month=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");render();return}
  if(a==="txtype"){view.txType=t.dataset.k;render();return}
  if(a==="edit-tx")return txSheet(state.tx.find(x=>x.id===id));
  if(a==="calday")return calDay(t.dataset.d);
  if(a==="tkp"){view.tkP=t.dataset.k;render();return}
  if(a==="nwall"){view.nwAll=!view.nwAll;render();return}
  if(a==="nwhead"){view.nwHead=!view.nwHead;render();return}
  if(a==="news"){view.tab="takip";render();setTimeout(()=>{const c=document.getElementById("newsCard");if(c)c.scrollIntoView({behavior:"smooth",block:"start"})},60);return}
  if(a==="tkadd")return tkAdd();
  if(a==="tkview"){S().tkView=S().tkView==="rahat"?"sik":"rahat";commit();return}
  if(a==="tkedit")return tkEdit();
  if(a==="rec-new")return recSheet();
  if(a==="tx-add")return txSheet();
  if(a==="rec-edit")return recSheet(state.recurring.find(x=>x.id===id));
  if(a==="rec-pay"){const r=state.recurring.find(x=>x.id===id);if(!r)return;let d=dayIn(view.month,r.day);if(d>todayISO()&&view.month===todayISO().slice(0,7))d=todayISO();
    const sb=r.type==="out"?(r.sub||subFor(r.cat,r.name)):"";state.tx.push({id:uid(),type:r.type,amount:r.amount,cur:r.cur,cat:r.cat,...(sb?{sub:sb}:{}),date:d,note:r.name,method:r.method||"",rid:r.id});commit(r.name+(r.type==="in"?" alındı":r.type==="save"?" ayrıldı":" ödendi"));return}
  if(a==="card-new")return cardSheet();
  if(a==="card-edit")return cardSheet(cardById(id));
  if(a==="card-pay"){const c=cardById(id);const b=cardBal(c);return txSheet(null,{type:"card",amount:Math.round(b.bal*100)/100,card:c.id})}
  if(a==="budget")return budgetSheet();
  if(a==="goal-new")return goalSheet();
  if(a==="goal-open"){const g=state.goals.find(x=>x.id===id);return g&&goalDetail(g)}
  if(a==="cash-set")return cashSheet();
  if(a==="ddir"){view.debtDir=t.dataset.k;render();return}
  if(a==="dpf"){view.debtPf=t.dataset.k;render();return}
  if(a==="open-debt")return debtDetail(state.debts.find(x=>x.id===id));
  if(a==="edit-zp")return zakatSheet(state.zakatPaid.find(x=>x.id===id));
  if(a==="zakat-pay")return zakatSheet();
  if(a==="cats"){catsSheet(view.txType==="in"||view.txType==="save"?view.txType:"out");return}
  if(a==="save-target"){saveTargetSheet();return}
  if(a==="save-add"){txSheet(null,{type:"save"});return}
  if(a==="target"){const p=state.portfolios.find(x=>x.id===id);if(p)targetSheet(p);return}
  if(a==="rapor"){view.rpMonth=view.month;view.rpYear=+view.month.slice(0,4);view.tab="rapor";render();window.scrollTo(0,0);return}
  if(a==="rpmode"){view.rpMode=t.dataset.k;render();return}
  if(a==="yearrep"){view.rpMode="vergi";view.rpYear=+todayISO().slice(0,4);if(id)view.taxPf=id;view.tab="rapor";render();window.scrollTo(0,0);return}
  if(a==="taxpf"){view.taxPf=id;render();return}
  if(a==="rpnav"){const d=+t.dataset.d;if(view.rpMode==="ay"){const[y,m]=view.rpMonth.split("-").map(Number),x=new Date(y,m-1+d,1);view.rpMonth=x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")}else view.rpYear+=d;render();return}
  if(a==="print"){window.print();return}
  if(a==="theme"){const st=S();st.tone=t.dataset.v;st.theme=t.dataset.th==="dark"?"dark":(st.theme==="system"?"system":"light");commit();return}
  if(a==="goto"){view.tab=id;render();window.scrollTo(0,0);return}
  if(a==="backups"){backupSheet();return}
  if(a==="alert-new"){alertSheet(null);return}
  if(a==="alert-edit"){const x=state.alerts.find(q=>q.id===id);if(x)alertSheet(x);return}
  if(a==="setg"){const nv=$(".setnav"),x=nv?nv.scrollLeft:0;view.setG=t.dataset.k;render();setNavFix(x);return}
  if(a==="txclear"){view.txQ="";view.txCat="";view.txPay="";render();return}
  if(a==="notif-test"){notifTest(t.dataset.k);return}
  if(a==="rates"||a==="zset"){view.tab="ayarlar";view.setG=a==="rates"?"fiyat":"zekat";render();setNavFix(0);setTimeout(()=>{const el=$(a==="rates"?"#ratesCard":"#zakatCard");el&&el.scrollIntoView({behavior:"smooth",block:"start"})},30);return}
  if(a==="set"){S()[t.dataset.k]=t.dataset.v;commit();return}
  if(a==="nisab"){S().nisabGram=+t.dataset.v;commit();return}
  if(a==="save-fx"){for(const c of fxInUse()){const el=$("#r"+c);if(!el||c==="USD"||c==="EUR")continue;const v=parseNum(el.value);if(!(v>0)){toast(c+" kuru sıfırdan büyük olmalı");return}S().rates[c]=v}commit("Kurlar kaydedildi");return}
  if(a==="save-rates"){const u=$("#rUSD")?parseNum($("#rUSD").value):S().rates.USD,eu=$("#rEUR")?parseNum($("#rEUR").value):S().rates.EUR;
    if(!(u>0&&eu>0)){toast("Kurlar sıfırdan büyük olmalı");return}
    const c={};for(const [k] of COINS){const el=$("#coin_"+k);const raw=el?el.value.trim():String(S().coins[k]||"");const v=raw?parseNum(raw):0;if(isNaN(v)||v<0){toast("Altın lira fiyatlarını kontrol edin");return}c[k]=v}
    if(!Object.values(c).some(v=>v>0)&&!goldInfo().gram){toast("En az bir altın lira fiyatı girin");return}
    S().rates.USD=u;S().rates.EUR=eu;S().coins=c;S().ratesUpdated=todayISO();commit("Fiyatlar kaydedildi");return}
  if(a==="export")return exportData();
  if(a==="plcur"){S().plCur=t.dataset.k==="USD"?"USD":"TRY";commit();return}
  if(a==="plmode"){S().plMode=plMode()==="day"?"total":"day";commit();return}
  if(a==="col"){S().col=t.dataset.k;commit();return}
  if(a==="colnext"){const i=COLS.findIndex(c=>c[0]===colMode());S().col=COLS[(i+1)%COLS.length][0];commit();return}
  if(a==="fold"){const k=t.dataset.k,f=foldMap();f[k]=!foldOpen(k);view.fJust=f[k]?k:null;try{localStorage.setItem("emanet-fold",JSON.stringify(f))}catch(e){}render();return}
  if(a==="kall"){const o=kOpenSet(),open=t.dataset.o==="1",cx=t.dataset.ctx||"pf",inv=cx==="ozet";t.dataset.ks.split(",").forEach(k=>{const key=cx+":"+k;(open!==inv)?o.delete(key):o.add(key)});view.kJust=null;try{localStorage.setItem("emanet-kopen",JSON.stringify([...o]))}catch(e){}render();return}
  if(a==="kopen"){const k=t.dataset.k,o=kOpenSet();view.kJust=kIsOpen(k.split(":")[0],k.slice(k.indexOf(":")+1))?null:k;o.has(k)?o.delete(k):o.add(k);try{localStorage.setItem("emanet-kopen",JSON.stringify([...o]))}catch(e){}render();return}
  if(a==="histtoggle"){view.histOpen=!view.histOpen;render();return}
  if(a==="plcol"){S().plCol=plCol()==="pct"?"amt":"pct";commit();return}
  if(a==="hunit"){view.hUnit=t.dataset.k;render();return}
  if(a==="ozcards"){ozCardsSheet();return}
  if(a==="ozmore"){view.ozMore=!view.ozMore;render();return}
  if(a==="pforder"){pfOrderSheet();return}
  if(a==="korder"){kindOrderSheet(t.dataset.ks.split(","));return}
  if(a==="dgmode"){view.dgMode=t.dataset.k;render();return}
  if(a==="brk"){const mp=ozPf();if(mp){view.brk={...(view.brk||{}),[mp.id]:t.dataset.k}}render();return}
  if(a==="bnsel"){view.bnSel=view.bnSel===t.dataset.k?null:t.dataset.k;render();return}
  if(a==="plcalm"){const t0=todayISO().slice(0,7),[y,m]=(view.calM||t0).split("-").map(Number),d=new Date(y,m-1+(+t.dataset.k),1);view.calM=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;view.calSel=null;render();return}
  if(a==="plday"){view.calSel=t.dataset.k;render();return}
  if(a==="story"){storySheet();return}
  if(a==="mzk"){view.mzOpen=view.mzOpen||{};view.mzOpen[t.dataset.k]=!view.mzOpen[t.dataset.k];render();return}
  if(a==="ozstyle"){S().ozStyle=t.dataset.k;commit(t.dataset.k==="sade"?"Sade özet görünümü":"Ayrıntılı özet görünümü");if(view.tab==="ozet")window.scrollTo(0,0);return}
  if(a==="tmmode"){view.tmMode=t.dataset.k;render();return}
  if(a==="tmkind"){const k=t.dataset.k,ex=Array.isArray(S().tmEx)?S().tmEx.slice():["bes"],i=ex.indexOf(k);if(i>=0)ex.splice(i,1);else ex.push(k);S().tmEx=ex;commit();return}
  if(a==="hrange"){view.hRange=t.dataset.k==="all"?"all":+t.dataset.k;render();return}
  if(a==="csv-h")return exportCSV("varliklar");
  if(a==="csv-t")return exportCSV("islemler");
  if(a==="signout")return signOut();
  if(a==="lockset")return lockSetup();
  if(a==="lockoff")return lockOff();
  if(a==="signin"){try{localStorage.removeItem(GUEST)}catch(e){}return showAuth()}
  if(a==="owner"){view.owner=t.dataset.k;view.pf="all";render();return}
  if(a==="zowner"){view.zOwner=t.dataset.k;render();return}
  if(a==="hawl-clear"){setHawl(zOwner(),null);commit("Zekât günü kaldırıldı");return}
  if(a==="hawl-today"){setHawl(zOwner(),toH(todayISO()));commit("Zekât günü "+fmtH(todayISO())+" olarak başlatıldı");return}
  if(a==="refresh")return refreshNow(t);
  if(a==="wipe"){if(t.dataset.c){withUndo(()=>{state.portfolios=[];state.tx=[];state.debts=[];state.zakatPaid=[];state.cards=[];state.recurring=[];state.goals=[];state.budgets={};state.hist={};commit("Tüm kayıtlar silindi")})}else{t.dataset.c="1";t.textContent="Evet, hepsini sil";t.classList.add("solid")}return}
});
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches('.row.li[role="button"],.arow[role="button"]')){e.preventDefault();e.target.click()}});
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.dataset.act==="tog"){if(t.dataset.p)S()[t.dataset.p][t.dataset.k]=t.checked;else S()[t.dataset.k]=t.checked;commit();return}
  if(t.dataset.act==="hijri"){const y=parseInt($("#hY").value,10),m=+$("#hM").value,d=+$("#hD").value;
    if(!m||!d||!$("#hY").value.trim())return;
    if(!(y>1300&&y<1600)){toast("Geçerli bir hicri yıl girin (ör. "+toH(todayISO()).y+")");return}
    const g=fromH(y,m,d);if(!g){toast("Bu hicri tarih bulunamadı");return}
    const realD=toH(g).d;setHawl(zOwner(),{y,m,d:realD});commit("Zekât günü "+fmtH(g)+" olarak ayarlandı");return}
  if(t.dataset.act==="nisabin"){const v=parseNum(t.value);if(!(v>0)){toast("Nisap sıfırdan büyük olmalı");return}S().nisabGram=v;commit("Nisap güncellendi");return}
  if(t.dataset.act==="wht"){const raw=t.value.trim();S().whtRates=S().whtRates||{};if(!raw){delete S().whtRates[t.dataset.k];commit();return}const v=parseNum(raw);if(isNaN(v)||v<0||v>100){toast("Stopaj oranı 0 ile 100 arasında olmalı");return}S().whtRates[t.dataset.k]=v;commit("Stopaj oranı kaydedildi");return}
  if(t.dataset.act==="feerate"){const v=parseNum(t.value);if(isNaN(v)||v<0||v>10){toast("Oran 0 ile 10 arasında olmalı");return}S().feeRate=v;commit("Komisyon oranı kaydedildi");return}
  if(t.dataset.act==="zosel"){view.zOwner=t.value;render();return}
  if(t.dataset.act==="ozpf"){view.ozPf=t.value;render();return}
  if(t.dataset.act==="startsel"){S().start=t.value;commit();return}
  if(t.id==="importIn"&&t.files&&t.files[0]){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||!Array.isArray(d.portfolios))throw 0;state=normalize(d);commit("Yedek yüklendi")}catch(err){toast("Dosya okunamadı. Emanet yedeği olan bir .json seçin.")}};r.readAsText(t.files[0])}
});
$("#setBtn").onclick=()=>{view.tab=view.tab==="ayarlar"?(S().start||"ozet"):"ayarlar";render();window.scrollTo({top:0})};
$("#eyeBtn").onclick=()=>{if(!state)return;S().hide=!S().hide;commit()};

function exportData(){
  const name="emanet-yedek-"+todayISO()+".json";
  try{const url=URL.createObjectURL(new Blob([JSON.stringify(pure(),null,2)],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);toast("Yedek indirildi")}
  catch(e){toast("Yedek indirilemedi")}
}

function saveFile(name,text,type){
  try{const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);return true}catch(e){return false}
}
/* Excel'in Türkçe ayarlarla doğrudan açabildiği CSV: noktalı virgül ayraç, ondalık virgül, UTF-8 BOM */
function exportCSV(kind){
  const n=v=>v==null||v===""||isNaN(v)?"":String(Math.round(v*1e6)/1e6).replace(".",",");
  const q=v=>{v=String(v??"");return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  let rows;
  if(kind==="varliklar"){
    rows=[["Portföy","Sahibi","Varlık","Kod","Tür","Para birimi","Miktar","Ortalama maliyet","Güncel fiyat","Değer (TL)","Maliyet (TL)","Kâr/Zarar (TL)","Kâr/Zarar %","Dolar maliyeti","Dolar değeri","Alış tarihi"]];
    state.portfolios.forEach(p=>p.holdings.filter(h=>+h.qty>0).forEach(h=>{const b=rate(S().base),v=hVal(h)*b,c=hCost(h)*b;
      rows.push([p.name,ownerOf(p),h.name,h.symbol||"",KINDS[h.kind]||h.kind,h.cur,n(+h.qty),n(+h.cost),n(effPrice(h).p),n(v),n(c),n(v-c),n(c?(v-c)/c*100:0),n(costIn(h,"USD")),n(rate("USD")?v/rate("USD"):0),h.buyDate||""])}));
  }else{
    rows=[["Tarih","Tür","Kategori","Tutar","Para birimi","Ödeme şekli","Taksit","Not"]];
    state.tx.slice().sort((a,b)=>(a.date||"").localeCompare(b.date||"")).forEach(t=>{const c=cardById(t.type==="card"?t.card:t.method);
      rows.push([t.date||"",t.type==="in"?"Gelir":t.type==="card"?"Kart ödemesi":t.type==="save"?"Tasarruf":"Gider",t.cat||"",n(+t.amount),t.cur||"TRY",c?c.name:(t.type==="out"?"Nakit / banka kartı":""),t.inst||"",t.note||""])});
  }
  if(rows.length<2){toast("Aktarılacak kayıt yok");return}
  const ok=saveFile("emanet-"+kind+"-"+todayISO()+".csv","\ufeff"+rows.map(r=>r.map(q).join(";")).join("\r\n"),"text/csv;charset=utf-8");
  toast(ok?"Dosya indirildi":"Dosya indirilemedi");
}
let toastT;
function toast(m,undoSnap){
  const t=$("#toast");t.textContent=m;clearTimeout(toastT);
  if(undoSnap){const b=document.createElement("button");b.type="button";b.textContent="Geri al";b.onclick=()=>{try{state=normalize(JSON.parse(undoSnap))}catch(e){return}commit("Geri alındı")};t.appendChild(b)}
  t.hidden=false;toastT=setTimeout(()=>t.hidden=true,undoSnap?7000:2400);
}
/* silme işlemlerinden sonra birkaç saniye "Geri al" sunar */
/* ayar menüsü yeniden çizilince kaydırma başa dönmesin: önceki konumdan seçili düğmeye kayar */
function setNavFix(x){const nv=$(".setnav");if(!nv)return;nv.scrollLeft=x||0;const on=nv.querySelector('[aria-pressed="true"]');if(!on)return;
  const l=on.offsetLeft-nv.offsetLeft,want=Math.max(0,l-(nv.clientWidth-on.offsetWidth)/2);
  if(l<nv.scrollLeft||l+on.offsetWidth>nv.scrollLeft+nv.clientWidth||!x)nv.scrollTo({left:want,behavior:x?"smooth":"auto"})}
function withUndo(fn){const snap=JSON.stringify(pure());fn();const t=$("#toast");toast(t.hidden?"Silindi":t.textContent,snap)}

if(lockCfg())lockShow();
applyPrefs();render();boot();
})();
