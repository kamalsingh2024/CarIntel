(function(){
var BASE=(document.currentScript&&document.currentScript.src)?document.currentScript.src.replace(/[^\/]*$/,''):'';
var VER='0.7.0';
var PK=/(^|\.)pickles\.com\.au$/.test(location.hostname);
if(window.__MAH){if(window.__MAH.ver===VER){window.__MAH.toggle();return;}try{if(window.__MAH.destroy)window.__MAH.destroy();}catch(e){}var ob=document.getElementById('mah');if(ob)ob.remove();var os=document.getElementById('mah-style');if(os)os.remove();window.__MAH=null;}
var SEL={
card:PK?'main[id^="ps-ccg-grid-card-main-"]':'li.vehicle-item',
title:'.card-header h2.heading',
locBox:'.location-container',
loc:'.location-container .location',
watch:'.js-add-to-watchlist[data-itemid]',
view:'.auction-view a',
grade:'.vehicle-grading-web a[data-original-title], .vehicle-grading-web a[title]',
odo:'.details .odometer .value',
colour:'.details .colour .value',
trans:'.details .transmission .value',
engine:'.details .engine .value',
body:'.details .bodydesc .value',
fuel:'.details .fuel .value',
bid:'.RC-searchResultsListContent-bidDetails',
status:'.event-status .status',
cr:'a.condition-report-new',
count:'.results-per-page .showing .count',
pages:'.pagination2 a.searchResultLink'
};
var MAKES=['Land Rover','Alfa Romeo','Great Wall','Aston Martin','Rolls-Royce','Mercedes-Benz','Mercedes-AMG','Range Rover','Mini','LDV','Ssangyong','Haval','Isuzu Ute','Fiat Professional'];
var STATES={victoria:'VIC','new south wales':'NSW',queensland:'QLD','south australia':'SA','western australia':'WA',tasmania:'TAS','northern territory':'NT','australian capital territory':'ACT'};
var st={cars:[],logs:[],tab:'cars',sortKey:'lot',sortDir:1,loading:false,total:0,health:[]};
function log(m,lvl){var t=new Date().toLocaleTimeString('en-AU');st.logs.push({t:t,m:String(m),l:lvl||'info'});if(st.logs.length>300)st.logs.shift();if(st.tab==='log')render();}
function txt(el,s){try{var n=s?el.querySelector(s):el;return n?n.textContent.replace(/\s+/g,' ').trim():'';}catch(e){log('selector error '+s+': '+e.message,'err');return '';}}
function num(s){var m=String(s||'').replace(/,/g,'').match(/\d+(\.\d+)?/);return m?parseFloat(m[0]):null;}
var MODELS=['Range Rover Velar','Range Rover Evoque','Range Rover Sport','Range Rover','Discovery Sport','Grand Cherokee','Grand Vitara','Grand C4 Picasso','Santa Fe','Pajero Sport','X Type','V Class','Land Cruiser','Grand Scenic','Grand Voyager'];
function splitTitle(t){
var r={year:null,make:'',model:'',variant:''};
var m=t.match(/^(\d{4})\s+(.*)$/);if(!m){r.variant=t;return r;}
r.year=+m[1];var rest=m[2],make='';
for(var i=0;i<MAKES.length;i++){if(rest.toLowerCase().indexOf(MAKES[i].toLowerCase()+' ')===0){make=MAKES[i];break;}}
var parts=rest.split(' ');
if(!make){make=parts[0];rest=parts.slice(1).join(' ');}else{rest=rest.slice(make.length).trim();}
r.make=make;var model='';
for(var j=0;j<MODELS.length;j++){var lm=MODELS[j].toLowerCase(),lr=rest.toLowerCase();if(lr===lm||lr.indexOf(lm+' ')===0){model=rest.slice(0,MODELS[j].length);break;}}
parts=rest.split(' ');
if(!model){model=parts[0]||'';if(parts[1]&&/^series$/i.test(parts[1]))model=parts[0]+' Series';}
r.model=model;r.variant=rest.slice(model.length).trim();return r;
}
function normFuel(f){if(/diesel/i.test(f))return 'Diesel';if(/hybrid/i.test(f))return 'Hybrid';if(/electric/i.test(f))return 'Electric';if(/lpg/i.test(f))return 'LPG';if(/petrol|ulp|unleaded/i.test(f))return 'Petrol';return f;}
function transType(t){if(/cvt/i.test(t))return 'CVT';if(/dsg|dual|dua\b|dct|s-?tronic|semi/i.test(t))return 'Dual clutch/semi';if(/manual/i.test(t))return 'Manual';return 'Auto';}
function kfPK(el,icon){var s=el.querySelector('[class*="'+icon+'"]');var p=s&&s.parentElement&&s.parentElement.querySelector('p');return p?p.textContent.replace(/\s+/g,' ').trim():'';}
function parseCardPK(el){
var c={};
c.itemId=String(el.id||'').replace('ps-ccg-grid-card-main-','');
var hs=el.querySelectorAll('[id^="ps-ct-title-wrapper-"] h2');
c.title=hs[0]?txt(hs[0]):'';var sub=hs[1]?txt(hs[1]):'';
var t=splitTitle(c.title);c.year=t.year;c.make=t.make;c.model=t.model;c.variant=sub||t.variant;
var info=txt(el,'[id^="ps-ci-infowrapper-"] p');var lm=info.match(/Lot\s*([\w-]+)/i);c.lot=lm?lm[1]:'';
var loc=txt(el,'[id^="ps-cu-location-wrapper-"] p');c.location=loc;var sm=loc.match(/,\s*([A-Za-z]{2,3})\s*$/);c.state=sm?sm[1].toUpperCase():'';
c.grade='';
var o=kfPK(el,'pds-icon-feat-odo');c.km=/km/i.test(o)?num(o):null;c.kmText=o;
c.builtYear=num(kfPK(el,'pds-icon-feat-built'));c.seats=num(kfPK(el,'pds-icon-seats'));c.driveType=kfPK(el,'pds-icon-feat-drive-type');
c.trans=kfPK(el,'pds-icon-feat-transmission');var eng=kfPK(el,'pds-icon-feat-cyl-engine');
c.engine=eng.replace(/(\d+(?:\.\d+)?)\s*L\b/,function(m,n){return parseFloat(n).toFixed(1)+'L';});
c.fuelRaw=eng;c.fuel=normFuel(eng);c.txType=transType(c.trans);c.body='';c.colour='';
var pr=el.querySelector('[id^="ps-hid-price-"]');var pv=pr?num(pr.value):null;c.bid=pv>0?pv:null;c.bidText=pr?pr.value:'';
c.status=txt(el,'[id^="ps-cst-selling-times-wrapper-"] time');
var a=el.querySelector('a[id^="ps-ccg-product-card-link-"]');c.url=a?a.href:'';
c.damage='';c.vin='';if(!c.lot){c.raw=el.outerHTML.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<img[^>]*>/g,'').replace(/\s+/g,' ').slice(0,9000);}
c.el=el;
return c;
}
function parseCRPK(html){
var doc=new DOMParser().parseFromString(String(html),'text/html');
var cr={vin:'',plate:'',regoExp:'',serviceHistory:'',serviceLog:'',lastServiceDate:'',lastServiceKms:null,keys:null,damage:[],guide:{},tyres:{},found:0};
doc.querySelectorAll('[class*="conditiontitle"]').forEach(function(t){
var p=t.parentElement,x=p&&p.querySelector('[class*="conditioncontenttext"]'),s=p&&p.querySelector('[class*="conditioncontentstatus"]');
var name=t.textContent.replace(/\s+/g,' ').trim(),d=x?x.textContent.replace(/\s+/g,' ').trim():'',a=s?s.textContent.replace(/\s+/g,' ').trim():'';
cr.found++;
if(/^service book/i.test(name)){cr.serviceHistory=d;return;}
if(/^keys?\b/i.test(name)){if(/spare/i.test(d)&&/missing|no\b/i.test(d))cr.keys=1;else if(/no keys?|keys? missing|missing/i.test(d))cr.keys=0;return;}
var act=/rr\s*&\s*p/i.test(a)?'Repair & Paint':/pdr/i.test(a)?'PDR':a;
cr.damage.push({part:name.replace(/^\d+\.\s*/,''),damage:d,action:act});
});
return cr;}
function parseCard(el){
if(PK)return parseCardPK(el);
var c={};
var w=el.querySelector(SEL.watch);
c.itemId=w?w.getAttribute('data-itemid'):'';
c.title=(w&&w.getAttribute('data-title'))||txt(el,SEL.title);
var t=splitTitle(c.title);c.year=t.year;c.make=t.make;c.model=t.model;c.variant=t.variant;
var lb=txt(el,SEL.locBox);var lm=lb.match(/Lot\s*([\w-]+)/i);c.lot=lm?lm[1]:'';
var le=el.querySelector(SEL.loc);var ls=le&&le.querySelector('span');var loc=txt(ls||le).replace(/^Item Location:?\s*/i,'');c.location=loc;
var low=loc.toLowerCase();c.state='';for(var k in STATES){if(low.indexOf(k)>-1){c.state=STATES[k];break;}}
var g=el.querySelector(SEL.grade);c.grade='';
if(g){var gt=(g.getAttribute('data-original-title')||g.getAttribute('title')||'')+' '+g.textContent;var gm=gt.match(/Grade\s*([1-5uU])\b/i)||String(g.className).match(/value([1-5u])\b/i);c.grade=gm?gm[1].toUpperCase():'';}
var o=txt(el,SEL.odo);c.km=/km/i.test(o)?num(o):null;c.kmText=o;
c.colour=txt(el,SEL.colour);c.trans=txt(el,SEL.trans);c.engine=txt(el,SEL.engine);c.body=txt(el,SEL.body);c.fuelRaw=txt(el,SEL.fuel);c.fuel=normFuel(c.fuelRaw);c.txType=transType(c.trans);
var b=txt(el,SEL.bid);c.bidText=b;var bm=b.match(/\$\s*([\d,]+)/);c.bid=bm?num(bm[1]):null;
c.status=txt(el,SEL.status);
var v=el.querySelector(SEL.view);c.url=v?v.href:'';

c.damage='';c.vin='';if(!c.lot||!c.grade){c.raw=el.outerHTML.replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<img[^>]*>/g,'').replace(/\s+/g,' ').slice(0,9000);}
c.el=el;
return c;
}
function scan(root,quiet){
var els=(root||document).querySelectorAll(SEL.card);var out=[];
for(var i=0;i<els.length;i++){try{out.push(parseCard(els[i]));}catch(e){log('parse fail card '+i+': '+e.message,'err');}}
if(!quiet)log('scanned '+out.length+' cards');
return out;
}
function health(cars){
var keys=PK?['title','lot','location','km','trans','fuel','engine','url','itemId']:['title','lot','location','grade','km','trans','fuel','body','colour','engine','url','itemId'];
var res=[];var n=cars.length;
keys.forEach(function(k){var ok=cars.filter(function(c){return c[k]!==''&&c[k]!==null&&c[k]!==undefined;}).length;res.push({k:k,ok:ok,n:n,pct:n?Math.round(ok*100/n):0});});
var tot=0;if(PK){var mm=document.body.innerText.match(/of\s+(\d+)\s+results/i);tot=mm?+mm[1]:0;}else{var cnt=document.querySelectorAll(SEL.count);tot=cnt.length?num(cnt[cnt.length-1].textContent):0;}
st.total=tot||0;
res.push({k:'cards on page vs listed total',ok:document.querySelectorAll(SEL.card).length,n:tot,pct:tot?100:0,note:true});
return res;
}

var DEF={transport:0,recon:800,rwc:250,rego:0,transfer:47.5,targetFlat:2000,targetPct:0,dealerGst:0,kmBand:30000,yearBand:1,minComps:3,compsUrl:'',greenMin:65,amberMin:40,reconPct:60,supplyFit:120,unknownFix:300,tyreMin:3,tyreCost:150,useCR:1,useRB:1,rbPos:30};
function lsGet(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){log('storage failed: '+e.message,'warn');}}
st.set=Object.assign({},DEF,lsGet('mah_set',{}));
st.manual=lsGet('mah_manual',{});st.rwcOk=lsGet('mah_rwc',{});
st.compsText=lsGet('mah_comps','');st.detail=lsGet('mah_detail',{});st.cr=lsGet('mah_cr',{});st.rb=lsGet('mah_rb',[]);st.rbMsg='';st.rbq=lsGet('mah_rbq',{});st.rbLoading=false;st.crLoading=false;st.crMsg='';st.detLoading=false;st.detMsg='';st.comps=[];st.compsMsg='';
function buyerFee(h){var f=h<=2000?525:650+h*0.018;return st.set.dealerGst?f*10/11:f;}
function duty(h){var r=h<=80809?8.4:h<=100000?10.4:h<=150000?14:18;return Math.ceil(h/200)*r;}
function totalCost(h,fixed){return h+buyerFee(h)+duty(h)+fixed;}
function maxBidFor(resale,fixed){
var target=st.set.targetFlat+st.set.targetPct/100*resale;var budget=resale-target;
if(totalCost(0,fixed)>budget)return 0;
var lo=0,hi=budget;for(var i=0;i<40;i++){var mid=(lo+hi)/2;if(totalCost(mid,fixed)<=budget)lo=mid;else hi=mid;}
return Math.floor(lo/10)*10;
}
function normS(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');}
function normModel(make,model){var m=normS(model),mk=normS(make);if(mk&&m.indexOf(mk)===0&&m.length>mk.length)m=m.slice(mk.length);return m;}
function median(a){a=a.slice().sort(function(x,y){return x-y;});var n=a.length;return n?(n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2):null;}
function parseCsv(t){var rows=[],row=[],f='',q=false;
for(var i=0;i<t.length;i++){var ch=t[i];
if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++;}else q=false;}else f+=ch;}
else if(ch==='"')q=true;
else if(ch===','){row.push(f);f='';}
else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(f);f='';if(row.length>1||row[0]!=='')rows.push(row);row=[];}
else f+=ch;}
row.push(f);if(row.length>1||row[0]!=='')rows.push(row);return rows;}
function setComps(text){
var rows=parseCsv(text);if(rows.length<2){st.compsMsg='No rows found';return;}
var hd=rows[0].map(function(x){return x.trim().toLowerCase();});
function ix(names){for(var i=0;i<names.length;i++){var j=hd.indexOf(names[i]);if(j>-1)return j;}return -1;}
var im=ix(['make']),imo=ix(['model']),iy=ix(['year']),ik=ix(['km','odometer','kms']),ip=ix(['price','sold price','sold','amount']),it=ix(['type','kind']),id=ix(['date']);
if(im<0||imo<0||ip<0){st.compsMsg='CSV needs make, model and price columns';return;}
st.comps=rows.slice(1).map(function(r){var ty=(it>-1?r[it]:'')||'retail';
return {make:normS(r[im]),model:normModel(r[im],r[imo]),year:iy>-1?num(r[iy]):null,km:ik>-1?num(r[ik]):null,price:num(r[ip]),type:ty.trim().toLowerCase(),date:id>-1?r[id]:''};
}).filter(function(c){return c.price>0&&c.make&&c.model;});
st.compsMsg=st.comps.length+' comps loaded';log(st.compsMsg);
}
function matchComps(c,yb,kb){
var mk=normS(c.make),md=normModel(c.make,c.model);
return st.comps.filter(function(x){if(x.make!==mk||x.model!==md)return false;
if(c.year&&x.year&&Math.abs(x.year-c.year)>yb)return false;
if(c.km!=null&&x.km!=null&&Math.abs(x.km-c.km)>kb)return false;return true;});
}
function valuate(c){
var S=st.set,man=st.manual[c.itemId];
var m=matchComps(c,S.yearBand,S.kmBand),wide=false;
if(m.length<S.minComps){var m2=matchComps(c,S.yearBand+1,S.kmBand*1.7);if(m2.length>m.length){m=m2;wide=true;}}
var by={retail:[],trade:[],hammer:[]};m.forEach(function(x){if(by[x.type])by[x.type].push(x.price);});
c.retail=median(by.retail);c.trade=median(by.trade);c.hammerEst=median(by.hammer);c.n=m.length;
c.conf=!m.length?'':(m.length>=5&&!wide)?'high':(m.length>=3)?'med':'low';
c.resale=man>0?man:c.retail;if(man>0)c.conf='manual';
c.rbm=rbMatch(c);c.rbRange=c.rbm?(Math.round(c.rbm.lo/100)/10+'k-'+Math.round(c.rbm.hi/100)/10+'k'):'';
if(!(c.resale>0)&&c.rbm&&S.useRB){c.resale=Math.round((c.rbm.lo+(c.rbm.hi-c.rbm.lo)*S.rbPos/100)/50)*50;c.conf='rb';}
var rwcCost=st.rwcOk[c.itemId]?0:S.rwc;
var d=st.detail[c.itemId];c.det=d||null;c.vin=d?d.vin:'';c.regoExp=d?d.regoExp:'';c.regoMonths=d?monthsLeft(d.regoExp):null;c.wovrRaw=d?d.wovr:'';c.wovrS=d?(/no wovr/i.test(d.wovr)?'Clear':(d.wovr?'RECORD':'')):'';
var cr=st.cr[c.itemId];c.cr=cr||null;c.svc=cr?(cr.serviceHistory||''):'';
if(cr&&cr.regoExp){c.regoExp=cr.regoExp;c.regoMonths=monthsLeft(cr.regoExp);}
if(cr&&cr.vin&&!c.vin)c.vin=cr.vin;
c.reconEst=cr?reconEstimate(cr):null;
var reconUse=(cr&&S.useCR&&c.reconEst!=null)?c.reconEst:S.recon;
var regoCost=((d||cr)&&c.regoMonths!=null&&c.regoMonths>0)?0:S.rego;
c.fixed=S.transfer+S.transport+reconUse+rwcCost+regoCost;
c.maxBid=c.resale>0?maxBidFor(c.resale,c.fixed):null;
c.margin=(c.hammerEst>0&&c.resale>0)?Math.round(c.resale-totalCost(c.hammerEst,c.fixed)):null;
c.entry=lookupModel(c);c.drive=c.entry?c.entry.drive:'';c.flags=flagsFor(c);c.score=scoreOf(c);
}

var DEFAULT_MODELS=[{"make": "BMW", "models": ["X3"], "yearFrom": 2011, "yearTo": 2017, "fuel": "Diesel", "engine": "2\\.0L", "drive": "Chain", "rel": null, "summary": "F25 xDrive20d (N47). The chain sits at the rear of the engine, so replacement is labour heavy.", "issues": ["Timing chain rattle on cold start is the warning sign", "Rear mounted chain makes repairs expensive", "Concerns centre on earlier N47 engines"], "cost": null, "src": ["https://www.carchecker.pro/reports/bmw_x3_f25_xdrive20d.html", "https://www.reddit.com/r/BMW/comments/1p8wrql/n47_timing_chain_issues/"]}, {"make": "Mazda", "models": ["3", "MAZDA3"], "yearFrom": 2013, "yearTo": 2018, "fuel": "Petrol", "engine": "2\\.[05]L", "drive": "Chain", "rel": null, "summary": "2.0 and 2.5 Skyactiv petrol. Timing chain, no belt.", "issues": ["Carbon build up on intake valves, often from 100,000 to 150,000 km", "Chain rattle on cold start that lasts too long suggests wear"], "cost": null, "src": ["https://www.carchecker.pro/reports/mazda_3_bm.html", "https://kicktyres.com/inspections/mazda/mazda3/skyactiv-g-2-0-2-5-timing-chain-rattle-on-cold-start"]}, {"make": "Hyundai", "models": ["Santa Fe"], "yearFrom": 2012, "yearTo": 2020, "fuel": "Diesel", "engine": "2\\.2L", "drive": "Chain", "rel": null, "summary": "2.2 CRDi R series diesel (D4HA or D4HB). Timing chain.", "issues": ["Chain and tensioner wear, with a rattle on cold start", "A skipped tooth can bend valves on this interference engine"], "cost": null, "src": ["https://enginezone.com.au/d4ha-d4hb-r-series-diesel-problems/"]}, {"make": "Kia", "models": ["Sorento"], "yearFrom": 2012, "yearTo": 2020, "fuel": "Diesel", "engine": "2\\.2L", "drive": "Chain", "rel": null, "summary": "2.2 CRDi R series diesel (D4HA or D4HB). Timing chain.", "issues": ["Chain and tensioner wear, with a rattle on cold start", "A skipped tooth can bend valves on this interference engine"], "cost": null, "src": ["https://enginezone.com.au/d4ha-d4hb-r-series-diesel-problems/"]}];
st.models=DEFAULT_MODELS;st.hooks={badge:[]};st.f={q:'',make:'',minScore:0,maxKm:0,grade:'',bidOnly:0};
var EURO=['bmw','audi','mercedesbenz','landrover','jaguar','volkswagen','mini','volvo','alfaromeo','peugeot','citroen','renault','skoda','porsche'];
function loadPlugins(){if(!BASE)return;
fetch(BASE+'data/plugins.json?'+Date.now()).then(function(r){if(!r.ok)throw new Error('none');return r.json();}).then(function(j){(j.plugins||[]).forEach(function(p){var s=document.createElement('script');s.src=BASE+p+'?'+Date.now();s.onerror=function(){log('plugin failed: '+p,'warn');};document.body.appendChild(s);log('plugin loaded: '+p);});}).catch(function(){});}
function loadModels(){if(!BASE){log('no script URL, using built in models','warn');return;}
fetch(BASE+'data/models.json?'+Date.now()).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();}).then(function(j){st.models=j.entries||j;log('models loaded: '+st.models.length+' entries');render();}).catch(function(e){log('models fetch failed ('+e.message+'), using built in','warn');});}
function lookupModel(c){var mk=normS(c.make),md=normModel(c.make,c.model);
for(var i=0;i<st.models.length;i++){var e=st.models[i];if(normS(e.make)!==mk)continue;
if(!e.models.some(function(m){return normModel(e.make,m)===md;}))continue;
if(e.yearFrom&&c.year&&c.year<e.yearFrom)continue;if(e.yearTo&&c.year&&c.year>e.yearTo)continue;
if(e.fuel&&e.fuel!==c.fuel)continue;
if(e.engine&&!new RegExp(e.engine,'i').test(c.engine||''))continue;
return e;}return null;}
function flagsFor(c){var f=[];var yr=new Date().getFullYear();
if(c.txType==='Dual clutch/semi')f.push({t:'Dual clutch or semi auto: ask for clutch and mechatronic history',s:2});
if(c.txType==='CVT')f.push({t:'CVT: check for shudder and a service record',s:1});
if(c.km>300000)f.push({t:'Over 300,000 km',s:2});else if(c.km>200000)f.push({t:'Over 200,000 km',s:1});
if(c.year&&yr-c.year>=15)f.push({t:'Over 15 years old',s:1});
if(c.grade==='4'||c.grade==='5')f.push({t:'Poor visual grade ('+c.grade+')',s:1});
if(c.grade==='U')f.push({t:'Ungraded: inspect in person',s:0});
if(EURO.indexOf(normS(c.make))>-1)f.push({t:'European make: parts and labour run high',s:1});
if(c.fuel==='Diesel'&&c.km>150000)f.push({t:'High km diesel: check DPF and EGR',s:1});
if(c.det){if(c.wovrS==='RECORD')f.push({t:'WOVR record: '+c.wovrRaw,s:3});if(c.regoMonths!=null){if(c.regoMonths<=0)f.push({t:'Rego expired ('+c.regoExp+')',s:1});else if(c.regoMonths<2)f.push({t:'Rego expires soon ('+c.regoExp+')',s:0});}else if(c.regoExp)f.push({t:'Rego: '+c.regoExp,s:0});}
if(c.cr){var k=c.cr;if(k.keys===0)f.push({t:'No keys listed',s:2});else if(k.keys===1)f.push({t:'Only 1 key listed',s:1});
if(/^(none|nil|no)\b/i.test(k.serviceHistory||''))f.push({t:'No service history',s:2});else if(/partial/i.test(k.serviceHistory||''))f.push({t:'Partial service history',s:1});
if(k.lastServiceKms&&c.km&&c.km-k.lastServiceKms>15000)f.push({t:'Last service '+(c.km-k.lastServiceKms).toLocaleString('en-AU')+' km ago',s:1});
var tl=tyresLow(k);if(tl>0)f.push({t:tl+' tyre(s) below '+st.set.tyreMin+' mm',s:1});
if(k.damage&&k.damage.length>8)f.push({t:k.damage.length+' damage items listed',s:1});}
if(c.entry){c.entry.issues.forEach(function(x){f.push({t:'Known: '+x,s:1});});}
return f;}
function scoreOf(c){
if(c.margin==null||!(c.resale>0))return null;
var tgt=Math.max(st.set.targetFlat+st.set.targetPct/100*c.resale,1);
var base=Math.max(0,Math.min(100,100*c.margin/(2*tgt)));
var pen=Math.min(30,c.flags.reduce(function(a,x){return a+x.s*4;},0));
var rel=c.entry&&c.entry.rel?(c.entry.rel-3)*5:0;
return Math.max(0,Math.min(100,Math.round(base-pen+rel)));}
function pillCls(s){return s==null?'mah-n':s>=st.set.greenMin?'mah-g':s>=st.set.amberMin?'mah-a':'mah-r';}
function passF(c){var f=st.f;
if(f.q&&(c.title+' '+c.lot).toLowerCase().indexOf(f.q.toLowerCase())<0)return false;
if(f.make&&c.make!==f.make)return false;
if(f.minScore&&!(c.score>=f.minScore))return false;
if(f.maxKm&&!(c.km!=null&&c.km<=f.maxKm))return false;
if(f.grade==='1-3'&&!/^[123]$/.test(c.grade))return false;
if(f.grade==='U'&&c.grade!=='U')return false;
if(f.bidOnly&&!(c.maxBid>0))return false;
return true;}
function filtered(){return st.cars.filter(passF);}
function filterHtml(){var f=st.f,makes={};st.cars.forEach(function(c){if(c.make)makes[c.make]=1;});
function opt(v,l,cur){return '<option value="'+v+'"'+(String(cur)===String(v)?' selected':'')+'>'+l+'</option>';}
var h='<div style="margin-bottom:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">';
h+='<input data-f="q" placeholder="Search" value="'+esc(f.q)+'" style="width:110px">';
h+='<select data-f="make">'+opt('','All makes',f.make)+Object.keys(makes).sort().map(function(m){return opt(esc(m),esc(m),f.make);}).join('')+'</select>';
h+='<select data-f="minScore">'+opt(0,'Any score',f.minScore)+opt(st.set.amberMin,'Amber or better',f.minScore)+opt(st.set.greenMin,'Green only',f.minScore)+'</select>';
h+='<input data-f="maxKm" placeholder="Max km" value="'+(f.maxKm||'')+'" style="width:80px">';
h+='<select data-f="grade">'+opt('','Any grade',f.grade)+opt('1-3','Grade 1 to 3',f.grade)+opt('U','Ungraded',f.grade)+'</select>';
h+='<label><input type="checkbox" data-f="bidOnly"'+(f.bidOnly?' checked':'')+'> Has max bid</label><span class="mut">'+filtered().length+' of '+st.cars.length+' shown</span></div>';
return h;}
function badgeGuess(c){
var v=String(c.variant||'').replace(/\s+\d[dD]\s+.*$/,'').replace(/\s+\d[dD]$/,'').trim();
var t=v.split(/\s+/).filter(Boolean);
if(t.length>1&&(/^[A-Z]{1,4}\d{1,3}[A-Z]?$/.test(t[0])||/^[A-Z]{2,3}$/.test(t[0])))t.shift();
if(t.length&&/^\d\.\d[A-Za-z]?$/.test(t[0])&&t.length>1)t.shift();
if(t.length>1&&/^(xdrive|sdrive)$/i.test(t[0])&&/^\d{2}[di]?$/i.test(t[1])){t[0]=t[0]+t[1];t.splice(1,1);}
return t[0]||'';}
function rbUrl(c,withBadge){
if(!c.make||!c.model||!c.year)return '';
var e=function(s){return encodeURIComponent(s);};
var b=withBadge?badgeGuess(c):'';if(withBadge&&!b)return '';
var inner=b?'(C.Model.'+e(c.model)+'._.Badge.'+e(b)+'.)':'Model.'+e(c.model)+'.';
var mk=b?'(C.Make.'+e(c.make)+'._.'+inner+')':'(C.Make.'+e(c.make)+'._.'+inner+')';
return 'https://www.redbook.com.au/cars/results/?q=(And.Service.Redbook._.RecordType.Car._.CountryCode.AU._.'+mk+'_.YearRange.range('+c.year+'..'+c.year+').)';}
function badgeHtml(c){
var h='<span class="mah-pill '+pillCls(c.score)+'">'+(c.score==null?'n/a':c.score)+'</span> ';
if(c.resale>0){h+='<b>Max bid '+(c.maxBid>0?money(c.maxBid):'no bid')+'</b> | Resale '+money(c.resale)+(c.conf?' ('+esc(c.conf)+')':'');if(c.hammerEst>0)h+=' | Est hammer '+money(c.hammerEst)+' | Margin '+money(c.margin);}
else h+='<b>No resale value yet.</b> Load comps or type a resale in the panel.';
if(c.drive)h+=' | Timing: '+esc(c.drive);
var rb=rbUrl(c,1),rb2=rbUrl(c,0);if(rb)h+=' | <a href="'+esc(rb)+'" target="_blank" rel="noopener" title="Badge guess: '+esc(badgeGuess(c))+'">Redbook ('+esc(badgeGuess(c))+')</a>';if(rb2)h+=' <a href="'+esc(rb2)+'" target="_blank" rel="noopener">all badges</a>';
if(c.det)h+=' | Rego '+esc(c.det.regoExp||'?')+(c.regoMonths!=null?' ('+Math.round(c.regoMonths)+' mo)':'')+' | WOVR '+esc(c.wovrS==='Clear'?'clear':(c.wovrRaw||'?'))+' | VIN '+esc(c.vin);
if(c.rbm)h+=' | Redbook '+esc(c.rbRange)+' ('+esc(c.rbm.title)+')';
if(c.cr){h+=' | Recon est '+money(c.reconEst)+' ('+(c.cr.damage||[]).length+' items)';if(c.cr.serviceHistory)h+=' | Service: '+esc(c.cr.serviceHistory)+(c.cr.lastServiceDate?' (last '+esc(c.cr.lastServiceDate)+')':'');if(c.cr.keys!=null)h+=' | Keys '+c.cr.keys;}
st.hooks.badge.forEach(function(fn){try{h+=fn(c)||'';}catch(e){log('plugin badge error: '+e.message,'err');}});
if(c.flags.length){h+='<details><summary>Checks ('+c.flags.length+')</summary><ul style="margin:4px 0 0 16px;padding:0">'+c.flags.map(function(x){return '<li>'+esc(x.t)+'</li>';}).join('')+'</ul>';
if(c.entry&&c.entry.src&&c.entry.src.length)h+='<div>Sources: '+c.entry.src.map(function(u,i){return '<a href="'+esc(u)+'" target="_blank" rel="noopener">'+(i+1)+'</a>';}).join(' ')+'</div>';h+='</details>';}
return h;}
function injectBadges(){st.cars.forEach(function(c){var el=c.el;if(!el||!document.contains(el))return;
var b=el.querySelector('.mah-badge');
if(!b){b=document.createElement('div');b.className='mah-badge';var an=el.querySelector('.card-content')||el.querySelector('.vehicle-full-details');if(an&&an.parentNode)an.parentNode.insertBefore(b,an);else el.appendChild(b);}
var html=badgeHtml(c);if(b.getAttribute('data-h')!==html){b.setAttribute('data-h',html);b.innerHTML=html;}});}
function exportModels(){var m={};st.cars.forEach(function(c){var k=[c.make,c.model,c.engine,c.fuel].join('|');if(!m[k])m[k]={make:c.make,model:c.model,engine:c.engine,fuel:c.fuel,yearMin:c.year,yearMax:c.year,count:0,variants:[]};var x=m[k];x.count++;if(c.year<x.yearMin)x.yearMin=c.year;if(c.year>x.yearMax)x.yearMax=c.year;if(x.variants.indexOf(c.variant)<0&&x.variants.length<6)x.variants.push(c.variant);});
var out=JSON.stringify(Object.keys(m).map(function(k){return m[k];}),null,1);
var ta=document.createElement('textarea');ta.value=out;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();log('copied '+Object.keys(m).length+' unique models to clipboard');}


function parseDetail(t){
function g(re){var m=t.match(re);return m?m[1].trim():'';}
return {vin:g(/VIN\s*:?\s*([A-HJ-NPR-Z0-9]{17})\b/i),plate:g(/Registration\s*:?\s*([A-Z0-9]{1,8})\s+VIN/i),regoExp:g(/Reg(?:istration)? Expiry\s*:?\s*(.+?)\s+WOVR/i),wovr:g(/WOVR\s*:?\s*(.+?)\s+(?:Full Vehicle Details|Download Brochure|Condition Report)/i),compliance:g(/Compliance:\s*(\d{1,2}\/\d{4})/i),drive:g(/Drive Type:\s*(.+?)\s+Fuel Type/i),stock:g(/Stock No\.?\s*:?\s*(\d+)/i)};
}
function monthsLeft(s){s=String(s||'');var f=s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);var end;
if(f)end=new Date(+f[3],+f[2]-1,+f[1],23,59,59);else{var m=s.match(/(\d{1,2})\/(\d{2,4})/);if(!m)return null;var y=+m[2];if(y<100)y+=2000;end=new Date(y,+m[1],0,23,59,59);}
return (end-new Date())/(30.44*864e5);}


function parseRB(text){
text=String(text).replace(/\[([^\]]*)\]\([^)]*\)/g,'$1');
var L=text.split(/\n/).map(function(s){return s.replace(/\s+/g,' ').trim();}).filter(Boolean),out=[];
for(var i=0;i<L.length;i++){var m=L[i].match(/^(\d{4}) ([A-Za-z].+)$/);if(!m)continue;
var rng=null,j;for(j=i+1;j<Math.min(L.length,i+5);j++){var r=L[j].match(/^\$([\d,]+)\s*-\s*\$([\d,]+)$/);if(r){rng=[num(r[1]),num(r[2])];break;}}
if(!rng)continue;
var bl=[];for(var q=j+1;q<Math.min(L.length,j+9)&&!/^\d{4} [A-Za-z]/.test(L[q]);q++)bl.push(L[q]);var blk=bl.join(' | ');
var bm=blk.match(/(Sedan|Hatch|Wagon|SUV|Coupe|Convertible|Ute|Van|Cab Chassis)/i);var em=blk.match(/(\d\.\d)L/);
out.push({year:+m[1],title:m[2],lo:rng[0],hi:rng[1],body:bm?bm[1].toLowerCase():'',trans:/manual/i.test(blk)?'Manual':/auto|cvt|constantly|dual|dct|dsg|sequential|semi/i.test(blk)?'Auto':'',engine:em?em[1]:'',fuel:/diesel/i.test(blk)?'Diesel':/petrol/i.test(blk)?'Petrol':/hybrid/i.test(blk)?'Hybrid':'',ts:Date.now()});}
return out;}
function rbMatch(c){
if(!st.rb||!st.rb.length||!c.year)return null;
var mk=normS(c.make),md=normModel(c.make,c.model),best=[],bs=0;
st.rb.forEach(function(e){if(e.year!==c.year)return;
var t=e.title.toLowerCase().replace(/[^a-z0-9 ]/g,' '),tt=t.replace(/ /g,'');
if(tt.indexOf(mk)!==0||(md&&tt.indexOf(md)<0))return;
var s=1;
String(c.variant||'').toLowerCase().split(/\s+/).forEach(function(w){if(w.length>=3&&t.indexOf(w)>-1)s+=2;});
if(e.trans&&c.txType){if((e.trans==='Manual')===(c.txType==='Manual'))s+=3;else s-=4;}
var cb=String(c.body||'').toLowerCase();if(e.body&&cb){if(cb.indexOf(e.body)>-1)s+=2;else if(/sedan|hatch|wagon|suv|coupe|ute|van/.test(cb))s-=3;}
if(e.fuel&&c.fuel){if(e.fuel===c.fuel)s+=2;else s-=4;}
if(e.engine&&String(c.engine).indexOf(e.engine)>-1)s+=1;
if(s>bs){bs=s;best=[e];}else if(s===bs)best.push(e);});
if(!best.length||bs<1)return null;
var lo=0,hi=0;best.forEach(function(e){lo+=e.lo;hi+=e.hi;});
return {lo:Math.round(lo/best.length),hi:Math.round(hi/best.length),n:best.length,title:best[0].title,score:bs};}
function addRBList(list){var added=0;list.forEach(function(e){var dup=st.rb.some(function(x){return x.title===e.title&&x.year===e.year&&x.body===e.body&&x.lo===e.lo&&x.hi===e.hi;});if(!dup){st.rb.push(e);added++;}});lsSet('mah_rb',st.rb);return added;}
async function fetchRedbook(){
if(st.rbLoading)return;
var p=await bridge({type:'ping'},1500);
if(!p.ok){st.rbMsg='Bridge extension not found. Install it, reload the page, then try again.';log(st.rbMsg,'err');render();return;}
var seen={},list=[];
filtered().forEach(function(c){if(!c.make||!c.model||!c.year)return;var k=normS(c.make)+'|'+normModel(c.make,c.model)+'|'+c.year;var q=st.rbq[k];if(seen[k]||(q&&Date.now()-q<6048e5))return;seen[k]=1;list.push({k:k,c:c});});
if(!list.length){st.rbMsg='Redbook already fetched for the cars shown';log(st.rbMsg);render();return;}
st.rbLoading=true;var done=0,bad=0,added=0;log('fetching Redbook for '+list.length+' models');
for(var i=0;i<list.length;i++){var it=list[i];
try{var r=await bridge({type:'fetchRB',url:rbUrl(it.c,0)},70000);
if(!r.ok||!r.text)throw new Error(r.error||'no text');
var got=parseRB(r.text);
if(!got.length){bad++;log('no prices read for '+it.c.title,'warn');if(bad>=3){log('stopping: Redbook pages are not parsing','err');break;}}
else{bad=0;added+=addRBList(got);st.rbq[it.k]=Date.now();lsSet('mah_rbq',st.rbq);}
}catch(e){log('Redbook failed for '+it.c.title+': '+e.message,'err');}
done++;st.rbMsg='Redbook '+done+'/'+list.length;render();await sleep(1500);}
st.rbLoading=false;st.rbMsg='Redbook done: '+done+' looked up, '+added+' entries added (book now '+st.rb.length+')';log(st.rbMsg);render();}

function htmlToLines(html){
html=String(html).replace(/<(script|style)[\s\S]*?<\/\1>/gi,'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(tr|div|p|li|h[1-6]|td|th|dt|dd|table|section)>/gi,'$&\n');
var doc=new DOMParser().parseFromString(html,'text/html');
return (doc.body.textContent||'').split(/\n/).map(function(s){return s.replace(/\s+/g,' ').trim();}).filter(Boolean);}
function crVal(L,label){
var re=new RegExp('^'+label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*:\\s*(.*)$','i');
for(var i=0;i<L.length;i++){var m=L[i].match(re);if(m){if(m[1])return m[1];var n=L[i+1];return n&&!/:$/.test(n)?n:'';}}
return '';}
function parseCR(L){
var cr={vin:crVal(L,'VIN'),plate:crVal(L,'Reg'),regoExp:crVal(L,'Reg Expiry'),serviceHistory:crVal(L,'Service History'),serviceLog:crVal(L,'Service Log'),lastServiceDate:crVal(L,'Last Service Date'),damage:[],guide:{},tyres:{}};
var k=parseInt(crVal(L,'Key/Remote'),10);cr.keys=isNaN(k)?null:k;
var ls=num(crVal(L,'Last Service KMs'));cr.lastServiceKms=ls;
var di=L.indexOf('Component');
if(di>-1&&L[di+1]==='Damage'&&L[di+2]==='Action'){var i=di+3;while(i+2<L.length&&L[i]!=='Action Guide'&&L[i]!=='Tyres'){cr.damage.push({part:L[i],damage:L[i+1],action:L[i+2]});i+=3;}}
var gi=L.indexOf('Action Guide');
if(gi>-1){for(var j=gi+1;j<L.length&&L[j]!=='Tyres'&&!/^PDR - /.test(L[j]);j++){if(/^\$\d/.test(L[j])&&j>gi+1){var nums=L[j].replace(/,/g,'').match(/\d+/g)||[];cr.guide[L[j-1]]=[+nums[0],nums[1]?+nums[1]:+nums[0]];}}}
var ti=L.indexOf('Tyres');
if(ti>-1){['Left Front','Right Front','Left Rear','Right Rear','Spare'].forEach(function(nm){var p=L.indexOf(nm,ti);if(p<0)return;
for(var q=p+1;q<Math.min(L.length,p+6);q++){if(/^\d+(\.\d+)?$/.test(L[q])){var brand='';for(var r=q+1;r<Math.min(L.length,q+3);r++){if(!/^(Left|Right|Spare|Tread|Brand)/i.test(L[r])){brand=L[r];break;}}cr.tyres[nm]={mm:+L[q],brand:brand};break;}}});}
return cr;}
function reconEstimate(cr){
var S=st.set,G={'R&P':[450,850],'SMART Repairs':[95,350],'PDR 1-10':[95,300]},g=cr.guide||{},tot=0;
(cr.damage||[]).forEach(function(x){var a=String(x.action||'').toLowerCase(),r;
if(/repair\s*&\s*paint|r&p/.test(a))r=g['R&P']||G['R&P'];else if(/smart/.test(a))r=g['SMART Repairs']||G['SMART Repairs'];else if(/pdr/.test(a))r=g['PDR 1-10']||G['PDR 1-10'];
if(r)tot+=(r[0]+r[1])/2;else if(/supply/.test(a))tot+=S.supplyFit;else tot+=S.unknownFix;});
tot=tot*S.reconPct/100;
return Math.round(tot+tyresLow(cr)*S.tyreCost);}
function tyresLow(cr){return Object.keys(cr.tyres||{}).filter(function(n){return n!=='Spare'&&cr.tyres[n].mm<st.set.tyreMin;}).length;}
var bridgeWait={};
window.addEventListener('message',function(e){var d=e.data;if(e.source!==window||!d||d.src!=='MAH_EXT')return;var f=bridgeWait[d.id];if(f){delete bridgeWait[d.id];f(d);}});
function bridge(msg,ms){return new Promise(function(res){var id=Math.random().toString(36).slice(2);var t=setTimeout(function(){delete bridgeWait[id];res({ok:false,error:'timeout'});},ms||15000);bridgeWait[id]=function(d){clearTimeout(t);res(d);};window.postMessage(Object.assign({src:'MAH_PAGE',id:id},msg),'*');});}
async function fetchReports(){
if(st.crLoading)return;
var p=await bridge({type:'ping'},1500);
if(!p.ok){st.crMsg='Bridge extension not found. Install it, reload the page, then try again.';log(st.crMsg,'err');render();return;}
var list=filtered().filter(function(c){var d=st.cr[c.itemId];return c.itemId&&!(d&&Date.now()-d.ts<864e5);});
if(!list.length){st.crMsg='Reports already cached for the cars shown';log(st.crMsg);render();return;}
st.crLoading=true;var done=0,bad=0;log('fetching '+list.length+' condition reports');
for(var i=0;i<list.length;i++){var c=list[i];
try{var r=await bridge(PK?{type:'fetchPickles',url:c.url.split('?')[0]+'?tab=conditions'}:{type:'fetchCR',itemId:c.itemId},20000);
if(!r.ok||!r.html)throw new Error(r.error||('HTTP '+r.status));
var cr=PK?parseCRPK(r.html):parseCR(htmlToLines(r.html));
if(PK?!cr.found:(!cr.vin&&!cr.damage.length&&!cr.regoExp)){bad++;log('could not read report for lot '+c.lot+' (layout changed or login needed)','warn');if(bad>=3){log('stopping: reports are not parsing','err');break;}}
else{cr.ts=Date.now();st.cr[c.itemId]=cr;lsSet('mah_cr',st.cr);}
}catch(e){log('report failed for lot '+c.lot+': '+e.message,'err');}
done++;st.crMsg='Reports '+done+'/'+list.length;render();await sleep(1300);}
st.crLoading=false;st.crMsg='Reports done: '+done;log(st.crMsg);render();}
function addPastedCR(){
var lot=box.querySelector('#mah-crlot').value.trim(),t=box.querySelector('#mah-crt').value;
var L=t.split(/\n/).map(function(s){return s.replace(/\s+/g,' ').trim();}).filter(Boolean),cr=parseCR(L);
var car=st.cars.filter(function(c){return String(c.lot)===lot;})[0]||st.cars.filter(function(c){return cr.vin&&c.vin===cr.vin;})[0];
if(!car){st.crMsg='No car found for lot '+lot;render();return;}
cr.ts=Date.now();st.cr[car.itemId]=cr;lsSet('mah_cr',st.cr);st.crMsg='Report saved for lot '+car.lot+' ('+cr.damage.length+' damage items)';log(st.crMsg);render();}

async function fetchDetails(){
if(st.detLoading)return;
if(PK){log('Fetch details is Manheim only. Pickles rego and VIN are not on the card.','warn');return;}
var list=filtered().filter(function(c){var d=st.detail[c.itemId];return c.url&&!(d&&Date.now()-d.ts<864e5);});
if(!list.length){log('details already cached for the cars shown');return;}
st.detLoading=true;var done=0,bad=0;log('fetching details for '+list.length+' cars');
for(var i=0;i<list.length;i++){
var c=list[i];
try{
var r=await fetch(c.url,{credentials:'same-origin'});if(!r.ok)throw new Error('HTTP '+r.status);
var doc=new DOMParser().parseFromString(await r.text(),'text/html');
var t=(doc.body.textContent||'').replace(/\s+/g,' ');var d=parseDetail(t);
if(!d.vin&&!d.regoExp){bad++;log('no rego or VIN found for lot '+c.lot+' (page may load them dynamically)','warn');if(bad>=3){log('stopping: detail fields are not in the fetched HTML','err');break;}}
else{d.ts=Date.now();st.detail[c.itemId]=d;lsSet('mah_detail',st.detail);}
}catch(e){log('detail fetch failed for lot '+c.lot+': '+e.message,'err');}
done++;st.detMsg='Details '+done+'/'+list.length;render();await sleep(1300);
}
st.detLoading=false;st.detMsg='';log('details finished: '+done+' fetched');render();
}

function valueAll(){st.cars.forEach(function(c){try{valuate(c);}catch(e){log('valuate fail '+c.title+': '+e.message,'err');}});}
function money(v){return v==null||isNaN(v)?'':'$'+Math.round(v).toLocaleString('en-AU');}
function cellHtml(c,k){
var v=c[k];
if(k==='resale')return '<td><input data-resale="'+esc(c.itemId)+'" value="'+(c.resale?Math.round(c.resale):'')+'" style="width:72px"> <span class="mut">'+esc(c.conf?c.conf+(c.n&&c.conf!=='manual'?' n'+c.n:''):'')+'</span></td>';
if(k==='rwc')return '<td><input type="checkbox" data-rwc="'+esc(c.itemId)+'"'+(st.rwcOk[c.itemId]?' checked':'')+'></td>';
if(k==='maxBid')return '<td class="'+(c.maxBid>0?'ok':'err')+'"><b>'+(c.maxBid==null?'':c.maxBid>0?money(c.maxBid):'no bid')+'</b></td>';
if(k==='hammerEst')return '<td>'+money(v)+'</td>';
if(k==='margin')return '<td class="'+(v==null?'':v>=st.set.targetFlat?'ok':v>0?'warn':'err')+'">'+money(v)+'</td>';
if(k==='score')return '<td title="'+esc(c.flags.map(function(x){return x.t;}).join('; '))+'"><span class="mah-pill '+pillCls(v)+'">'+(v==null?'n/a':v)+'</span></td>';
if(k==='rbRange')return '<td title="'+esc(c.rbm?c.rbm.title+(c.rbm.n>1?' (average of '+c.rbm.n+' variants)':''):'')+'">'+esc(v||'')+'</td>';
if(k==='reconEst')return '<td title="Condition report estimate">'+money(v)+'</td>';
if(k==='svc')return '<td>'+esc(v||'')+'</td>';
if(k==='regoExp'){var cl=c.regoMonths==null?'':c.regoMonths<=0?'err':c.regoMonths<2?'warn':'ok';return '<td class="'+cl+'" title="Plate '+esc(c.det?c.det.plate:'')+'">'+esc(v||'')+'</td>';}
if(k==='wovrS')return '<td class="'+(v==='Clear'?'ok':v?'err':'')+'" title="'+esc(c.wovrRaw)+'">'+esc(v||'')+'</td>';
if(k==='rb'){var u=rbUrl(c,1),u2=rbUrl(c,0);return '<td>'+(u?'<a href="'+esc(u)+'" target="_blank" rel="noopener" style="color:#7cc4ff" title="'+esc(badgeGuess(c))+'">RB</a> ':'')+(u2?'<a href="'+esc(u2)+'" target="_blank" rel="noopener" style="color:#8b95aa">all</a>':'')+'</td>';}
if(k==='drive')return '<td title="'+esc(c.entry?c.entry.summary:'')+'">'+esc(v)+'</td>';
if(k==='km'&&v!=null)v=v.toLocaleString('en-AU');
return '<td title="'+esc(c.title)+'">'+esc(v)+'</td>';
}
function settingsHtml(){
var S=st.set;
var F=[['transport','Transport per car ($, 0 if you collect)'],['recon','Reconditioning default ($)'],['rwc','Roadworthy cost if car has none ($)'],['rego','Registration top up ($)'],['transfer','VicRoads transfer fee ($)'],['targetFlat','Target profit, flat ($)'],['targetPct','Target profit, % of resale'],['kmBand','Comps km band (+/-)'],['yearBand','Comps year band (+/-)'],['minComps','Min comps before widening'],['greenMin','Green badge from score'],['amberMin','Amber badge from score'],['reconPct','Recon: % of report estimate you will spend'],['supplyFit','Recon: supply and fit item ($)'],['unknownFix','Recon: other repair item ($)'],['tyreMin','Tyre minimum tread (mm)'],['tyreCost','Cost per tyre ($)'],['rbPos','Redbook price position in range (%)']];
var h='<table><tbody>';
F.forEach(function(f){h+='<tr><td>'+f[1]+'</td><td><input data-s="'+f[0]+'" value="'+esc(S[f[0]])+'" style="width:110px"></td></tr>';});
h+='<tr><td>Dealer (claim GST credit on buyer fee)</td><td><input type="checkbox" data-s="dealerGst"'+(S.dealerGst?' checked':'')+'></td></tr><tr><td>Use condition report recon estimate when available</td><td><input type="checkbox" data-s="useCR"'+(S.useCR?' checked':'')+'></td></tr><tr><td>Use Redbook price book when there are no comps</td><td><input type="checkbox" data-s="useRB"'+(S.useRB?' checked':'')+'></td></tr></tbody></table>';
h+='<p class="mut">Buyer fee: $525 up to $2,000, then $650 + 1.8%. Duty: $8.40 per $200 (rounded up) to $80,809, higher bands above, charged on the hammer price. Transfer fee default is $47.50.</p>';
h+='<p><b>Comparable sales CSV</b> <span class="mut">(columns: make, model, year, km, price, type = retail / trade / hammer, date)</span></p>';
h+='<p><input id="mah-curl" placeholder="Published Google Sheet CSV URL" value="'+esc(S.compsUrl)+'" style="width:70%"> <button id="mah-lc">Load URL</button></p>';
h+='<p><textarea id="mah-paste" rows="4" style="width:96%" placeholder="Or paste CSV text here"></textarea><br><button id="mah-up">Use pasted CSV</button> <span class="'+(st.comps.length?'ok':'warn')+'">'+esc(st.compsMsg||'No comps loaded')+'</span></p>';
h+='<p><b>Condition reports</b> <span class="mut">(use Fetch reports with the bridge extension, or paste one here)</span></p><p><input id="mah-crlot" placeholder="Lot" style="width:70px"> <button id="mah-crp">Use pasted report</button> <span class="mut">'+esc(st.crMsg)+'</span><br><textarea id="mah-crt" rows="4" style="width:96%" placeholder="Paste a condition report as text"></textarea></p>';
h+='<p><b>Redbook price book</b> <span class="mut">'+esc(st.rbMsg||(st.rb.length+' entries'))+'</span></p><p><button id="mah-rbc">Clear book</button> <span class="mut">Use Fetch Redbook in the top bar. It opens a small Redbook window for each model and year, reads the prices, then closes it.</span></p>';
return h;
}

function refresh(){
var onPage=scan(document);
var extra=st.cars.filter(function(c){return !c.el||!document.contains(c.el);});
var seen={};onPage.forEach(function(c){seen[c.itemId]=1;});
extra=extra.filter(function(c){return !seen[c.itemId];});
st.cars=onPage.concat(extra);st.health=health(onPage);render();
}
var css='#mah{position:fixed;top:12px;right:12px;width:1320px;max-width:96vw;max-height:80vh;background:#12151c;color:#d7dce6;font:12px/1.4 system-ui,Segoe UI,Arial,sans-serif;border:1px solid #2b3345;border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.5);z-index:2147483647;display:flex;flex-direction:column}'+
'#mah *{box-sizing:border-box}#mah .h{padding:8px 10px;background:#1b2130;border-radius:8px 8px 0 0;cursor:move;display:flex;align-items:center;gap:8px;user-select:none}'+
'#mah .h b{flex:1;color:#7cc4ff}#mah button{background:#263047;color:#d7dce6;border:1px solid #36415c;border-radius:4px;padding:3px 8px;cursor:pointer;font:inherit}#mah button:hover{background:#30405f}'+
'#mah .tabs{display:flex;gap:4px;padding:6px 8px;border-bottom:1px solid #2b3345;flex-wrap:wrap;align-items:center}#mah .tabs button.on{background:#3b82f6;border-color:#3b82f6;color:#fff}'+
'#mah .body{overflow:auto;padding:6px 8px;flex:1}#mah table{width:100%;border-collapse:collapse}#mah th{position:sticky;top:0;background:#1b2130;text-align:left;padding:4px 6px;cursor:pointer;white-space:nowrap}'+
'#mah td{padding:3px 6px;border-bottom:1px solid #222a3b;white-space:nowrap;max-width:220px;overflow:hidden;text-overflow:ellipsis}#mah tr.r:hover td{background:#1d2535;cursor:pointer}'+
'#mah .ok{color:#4ade80}#mah .warn{color:#fbbf24}#mah .err{color:#f87171}#mah .mut{color:#8b95aa}#mah .sp{flex:1}'+
'#mah input,#mah select,#mah textarea{background:#0e1118;color:#d7dce6;border:1px solid #36415c;border-radius:4px;padding:2px 4px;font:inherit}'+
'.mah-badge{margin:6px 0;padding:6px 8px;background:#12151c;color:#d7dce6;border:1px solid #2b3345;border-radius:6px;font:12px/1.5 system-ui,Arial,sans-serif}.mah-badge a{color:#7cc4ff}.mah-pill{display:inline-block;min-width:34px;text-align:center;padding:1px 8px;border-radius:10px;font-weight:700;color:#0b0e14}.mah-g{background:#4ade80}.mah-a{background:#fbbf24}.mah-r{background:#f87171}.mah-n{background:#8b95aa}'+
'.mah-hl{outline:3px solid #3b82f6 !important;outline-offset:2px}';
var styleEl=document.createElement('style');styleEl.id='mah-style';styleEl.textContent=css;document.head.appendChild(styleEl);
var box=document.createElement('div');box.id='mah';document.body.appendChild(box);
var COLS=[['lot','Lot'],['year','Year'],['make','Make'],['model','Model'],['variant','Variant'],['km','KM'],['txType','Tx'],['drive','Timing'],['grade','Gr'],['rwc','RWC'],['rbRange','RB range'],['resale','Resale'],['hammerEst','Est hammer'],['maxBid','Max bid'],['margin','Margin'],['reconEst','Recon'],['svc','Svc'],['regoExp','Rego exp'],['wovrS','WOVR'],['rb','RB'],['score','Score']];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function sorted(){
var k=st.sortKey,d=st.sortDir;
return filtered().sort(function(a,b){var x=a[k],y=b[k];if(k==='lot'){x=parseFloat(x);y=parseFloat(y);if(isNaN(x))x=null;if(isNaN(y))y=null;}
if(x===null||x===''||x===undefined)return 1;if(y===null||y===''||y===undefined)return -1;
if(typeof x==='number'&&typeof y==='number')return (x-y)*d;return String(x).localeCompare(String(y))*d;});
}
function render(){valueAll();try{injectBadges();}catch(e){log('badge fail: '+e.message,'err');}
var collapsed=box.getAttribute('data-c')==='1';
var h='<div class="h" id="mah-h"><b>Auction Intel v'+VER+' <span class="mut">('+st.cars.length+(st.total?' of '+st.total:'')+' cars)</span></b><button id="mah-c">'+(collapsed?'+':'&minus;')+'</button><button id="mah-x">&times;</button></div>';
if(!collapsed){
h+='<div class="tabs">';
[['cars','Cars'],['settings','Settings'],['health','Selector health'],['log','Debug log']].forEach(function(t){h+='<button data-tab="'+t[0]+'" class="'+(st.tab===t[0]?'on':'')+'">'+t[1]+'</button>';});
h+='<span class="sp"></span><button id="mah-rescan">Rescan</button><button id="mah-all">'+(st.loading?'Loading...':'Load all pages')+'</button><button id="mah-det">'+(st.detLoading?(st.detMsg||'Fetching...'):'Fetch details')+'</button><button id="mah-cr">'+(st.crLoading?(st.crMsg||'Fetching...'):'Fetch reports')+'</button><button id="mah-rbf">'+(st.rbLoading?(st.rbMsg||'Fetching...'):'Fetch Redbook')+'</button><button id="mah-mod">Export models</button><button id="mah-csv">CSV</button></div><div class="body">';
if(st.tab==='cars'){h+=filterHtml();
h+='<table><thead><tr>';COLS.forEach(function(c){h+='<th data-k="'+c[0]+'">'+c[1]+(st.sortKey===c[0]?(st.sortDir>0?' ▲':' ▼'):'')+'</th>';});h+='</tr></thead><tbody>';
sorted().forEach(function(c){h+='<tr class="r" data-id="'+esc(c.itemId)+'">';COLS.forEach(function(k){h+=cellHtml(c,k[0]);});h+='</tr>';});
h+='</tbody></table>';
}else if(st.tab==='settings'){h+=settingsHtml();}else if(st.tab==='health'){
h+='<table><thead><tr><th>Field</th><th>Found</th><th>Status</th></tr></thead><tbody>';
st.health.forEach(function(r){var cls=r.note?(r.ok&&r.n&&r.ok<=r.n?'ok':'warn'):(r.pct>=95?'ok':r.pct>=60?'warn':'err');h+='<tr><td>'+esc(r.k)+'</td><td>'+r.ok+' / '+r.n+'</td><td class="'+cls+'">'+(r.note?(r.n?'page shows '+r.ok+' of '+r.n+' listed':'total not found'):r.pct+'%')+'</td></tr>';});
h+='</tbody></table><p class="mut">Anything under 95% means Manheim changed its markup. Update the SEL object at the top of the script.</p>';
}else{
h+=st.logs.slice().reverse().map(function(l){return '<div class="'+(l.l==='err'?'err':l.l==='warn'?'warn':'mut')+'">'+esc(l.t)+' '+esc(l.m)+'</div>';}).join('')||'<div class="mut">No log entries.</div>';
}
h+='</div>';
}
box.innerHTML=h;wire();
}
function wire(){
var q=function(s){return box.querySelector(s);};
q('#mah-c').onclick=function(e){e.stopPropagation();box.setAttribute('data-c',box.getAttribute('data-c')==='1'?'0':'1');render();};
q('#mah-x').onclick=function(e){e.stopPropagation();box.style.display='none';};
var hd=q('#mah-h');hd.onmousedown=function(e){if(e.target.tagName==='BUTTON')return;var r=box.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
function mv(ev){box.style.left=Math.max(0,ev.clientX-dx)+'px';box.style.top=Math.max(0,ev.clientY-dy)+'px';box.style.right='auto';}
function up(){document.removeEventListener('mousemove',mv);document.removeEventListener('mouseup',up);}
document.addEventListener('mousemove',mv);document.addEventListener('mouseup',up);e.preventDefault();};
if(box.getAttribute('data-c')==='1')return;
box.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){st.tab=b.getAttribute('data-tab');render();};});
q('#mah-rescan').onclick=function(){log('manual rescan');refresh();};
q('#mah-all').onclick=loadAll;
q('#mah-csv').onclick=exportCsv;q('#mah-mod').onclick=exportModels;q('#mah-det').onclick=fetchDetails;q('#mah-cr').onclick=fetchReports;q('#mah-rbf').onclick=fetchRedbook;

var pb=box.querySelector('#mah-crp');if(pb)pb.onclick=addPastedCR;
var rc=box.querySelector('#mah-rbc');if(rc)rc.onclick=function(){st.rb=[];st.rbq={};lsSet('mah_rb',st.rb);lsSet('mah_rbq',st.rbq);st.rbMsg='Price book cleared';render();};
box.querySelectorAll('[data-f]').forEach(function(i){i.onchange=function(){var k=i.getAttribute('data-f');st.f[k]=i.type==='checkbox'?(i.checked?1:0):(k==='minScore'||k==='maxKm')?(parseFloat(i.value)||0):i.value;render();};});
box.querySelectorAll('[data-s]').forEach(function(i){i.onchange=function(){var k=i.getAttribute('data-s');st.set[k]=i.type==='checkbox'?(i.checked?1:0):(parseFloat(i.value)||0);lsSet('mah_set',st.set);render();};});
var lc=box.querySelector('#mah-lc');
if(lc)lc.onclick=async function(){var u=box.querySelector('#mah-curl').value.trim();st.set.compsUrl=u;lsSet('mah_set',st.set);
try{var r=await fetch(u);if(!r.ok)throw new Error('HTTP '+r.status);var t=await r.text();st.compsText=t;lsSet('mah_comps',t);setComps(t);}
catch(e){st.compsMsg='Load failed: '+e.message+'. Try pasting the CSV instead.';log(st.compsMsg,'err');}render();};
var up=box.querySelector('#mah-up');
if(up)up.onclick=function(){var t=box.querySelector('#mah-paste').value;if(!t.trim()){st.compsMsg='Nothing pasted';render();return;}st.compsText=t;lsSet('mah_comps',t);setComps(t);render();};
box.querySelectorAll('[data-resale]').forEach(function(i){i.onchange=function(){var id=i.getAttribute('data-resale');var v=num(i.value);if(v>0)st.manual[id]=v;else delete st.manual[id];lsSet('mah_manual',st.manual);render();};});
box.querySelectorAll('[data-rwc]').forEach(function(i){i.onchange=function(){var id=i.getAttribute('data-rwc');if(i.checked)st.rwcOk[id]=1;else delete st.rwcOk[id];lsSet('mah_rwc',st.rwcOk);render();};});
box.querySelectorAll('th[data-k]').forEach(function(th){th.onclick=function(){var k=th.getAttribute('data-k');if(st.sortKey===k)st.sortDir*=-1;else{st.sortKey=k;st.sortDir=/^(score|margin|maxBid|resale|hammerEst)$/.test(k)?-1:1;}render();};});
box.querySelectorAll('tr.r').forEach(function(tr){tr.onclick=function(e){if(e&&e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='A'))return;var id=tr.getAttribute('data-id');var c=st.cars.filter(function(x){return x.itemId===id;})[0];
if(c&&c.el&&document.contains(c.el)){c.el.scrollIntoView({behavior:'smooth',block:'center'});c.el.classList.add('mah-hl');setTimeout(function(){c.el.classList.remove('mah-hl');},2500);}else if(c&&c.url){window.open(c.url,'_blank');}};});
}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
async function loadAll(){
if(st.loading)return;st.loading=true;render();
try{
var links=[];var seen={};
if(PK){var tp=st.total||0,per=Math.max(30,document.querySelectorAll(SEL.card).length),u0=new URL(location.href),cp=parseInt(u0.searchParams.get('page')||'1',10);u0.searchParams.delete('scrollPosition');for(var p=1;p<=Math.ceil(tp/per);p++){if(p===cp)continue;u0.searchParams.set('page',p);links.push(u0.href);}}
else document.querySelectorAll(SEL.pages).forEach(function(a){var h=a.getAttribute('href');var label=a.textContent.trim();if(h&&/^\d+$/.test(label)&&!seen[h]){seen[h]=1;links.push(new URL(h,location.href).href);}});
var cur=location.pathname+location.search;
log('page links found: '+links.length);
for(var i=0;i<links.length;i++){
if(!PK&&new URL(links[i]).pathname.replace(/[A-Z]$/,'')===location.pathname.replace(/[A-Z]$/,''))continue;
log('fetching '+links[i]);
var r=await fetch(links[i],{credentials:'same-origin'});
if(!r.ok){log('HTTP '+r.status+' on '+links[i],'err');continue;}
var doc=new DOMParser().parseFromString(await r.text(),'text/html');
var got=scan(doc,true);log('page gave '+got.length+' cards');
var have={};st.cars.forEach(function(c){have[c.itemId]=1;});
got.forEach(function(c){if(!have[c.itemId]){c.el=null;st.cars.push(c);}});
render();await sleep(1200);
}
st.health=health(scan(document,true));
}catch(e){log('loadAll failed: '+e.message,'err');}
st.loading=false;render();
}
function exportCsv(){
var cols=['lot','itemId','year','make','model','variant','km','trans','txType','engine','fuel','body','colour','grade','state','location','bid','status','url','vin','rbRange','regoExp','reconEst','svc','wovrS','resale','hammerEst','maxBid','margin','conf','n'];
var rows=[cols.join(',')];
sorted().forEach(function(c){rows.push(cols.map(function(k){var v=c[k]==null?'':String(c[k]);return '"'+v.replace(/"/g,'""')+'"';}).join(','));});
var blob=new Blob([rows.join('\n')],{type:'text/csv'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);
a.download=(PK?'pickles-':'manheim-')+(PK?(location.pathname.split('/').filter(Boolean).pop()||'auction'):(location.pathname.split('/')[3]||'auction'))+'.csv';document.body.appendChild(a);a.click();a.remove();log('exported '+st.cars.length+' rows');
}
var timer=null,lastN=-1;
var mo=new MutationObserver(function(muts){
var rel=muts.some(function(m){return !box.contains(m.target);});if(!rel)return;
clearTimeout(timer);timer=setTimeout(function(){var n=document.querySelectorAll(SEL.card).length;if(n!==lastN){lastN=n;log('DOM changed, '+n+' cards','warn');refresh();}},700);
});
mo.observe(document.body,{childList:true,subtree:true});
window.__MAH={ver:VER,hooks:st.hooks,destroy:function(){mo.disconnect();document.querySelectorAll('.mah-badge').forEach(function(n){n.remove();});box.remove();styleEl.remove();},dump:function(){var a=st.cars.filter(function(c){return !c.lot&&c.raw;})[0],b=st.cars.filter(function(c){return c.lot&&!c.grade&&c.raw;})[0];var o='=== NO LOT ===\n'+(a?a.title+'\n'+a.raw:'none')+'\n\n=== NO GRADE ===\n'+(b?b.title+'\n'+b.raw:'none');var ta=document.createElement('textarea');ta.value=o;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();log('dump copied, '+o.length+' chars');return o.length;},toggle:function(){box.style.display=box.style.display==='none'?'flex':'none';},state:st,SEL:SEL,rescan:refresh};
if(st.compsText)setComps(st.compsText);
loadModels();loadPlugins();
log('loaded v'+VER+' on '+location.pathname);
refresh();
})();
