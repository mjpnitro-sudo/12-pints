{
const COL=["#ffb400","#e8590c","#8a5320","#2f9e58","#d6296f","#1b87a6","#7a55c7","#f2d024","#4d5bd6","#b3261e","#ff8fb8","#5fd0c0","#a3c644","#c9c9d6","#5b3a8c","#ff6f3c"],NAME={pint:"a pint",half:"a half",soft:"a soft drink",water:"a water"};
const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const uid=()=>"x"+Date.now().toString(36)+Math.random().toString(36).slice(2,7),pick=a=>a[Math.floor(Math.random()*a.length)];
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
let D={players:{},log:{},dares:{},state:{},pubs:{},loc:{}},PUBS=BASE,mode="wait",me=ls.get("me12"),tab="map",view=null,who=null,sort="pints",target="",edit=null,openP=null,allRap=false,timer,undoFn,askFn,shownCard=null,rolling=false;const seen=new Set;

/* ---------- data ---------- */
const routeKeys=()=>{const l=D.state.route?.list;return(typeof l==="string"&&l?l:TONIGHT).split(",")},pubOf=k=>{const e=D.pubs["k"+k],b=BASE[k]||EXTRA[k];if(!b&&!e)return null;const q=b?[...b]:[e.name||"Extra pub",0,BASE[0][2],BASE[0][3],"#e2467c","tap",DECKS.feral.d[3]];if(e){q[0]=e.name||q[0];if(Number.isFinite(e.lng)&&Number.isFinite(e.lat)){q[2]=e.lng;q[3]=e.lat;q.moved=true}}q.key=String(k);return q},offRoute=()=>{const on=routeKeys();return[...BASE.keys(),...Object.keys(EXTRA),...Object.keys(D.pubs).filter(k=>k[0]==="k").map(k=>k.slice(1))].map(String).filter((k,i,a)=>a.indexOf(k)===i&&!on.includes(k)&&pubOf(k))};
function rebuild(){const L=routeKeys().map(pubOf).filter(Boolean);PUBS=L.length?L:BASE.map((_,i)=>pubOf(i))}
const stageOf=i=>i<1?1:i<4?2:i<8?3:4,MULT=[1,1,2,3,5],nowStage=()=>cur().spirits?5:stageOf(pubNow()),ev=()=>D.state.event||{},src=()=>D.state.settings?.src||"mix",begun=()=>!!ev().started;
const ours=k=>Object.values(D.dares).filter(x=>x.type===k).sort((a,b)=>a.at-b.at),oursNow=k=>ours(k).filter(x=>(x.lvl|0)<=nowStage());
const nextPub=i=>{for(let j=i+1;j<PUBS.length;j++)if(!PUBS[j].skip)return j;return -1};
const cur=()=>D.state.crawl||{round:"r1",pub:0},pubNow=()=>Math.min(PUBS.length-1,Math.max(0,cur().pub|0)),at=()=>view??pubNow();
const logs=()=>Object.values(D.log).filter(l=>l.round===cur().round&&PUBS[l.pub]).sort((a,b)=>b.at-a.at);
const pend=p=>logs().find(l=>l.kind==="drink"&&l.need&&!l.v&&!l.fake&&(!p||l.p===p));
const everyone=()=>Object.values(D.players).sort((a,b)=>a.at-b.at),crew=()=>everyone().filter(p=>p.rsvp!=="no"&&p.rsvp!=="ask"),asked=()=>everyone().filter(p=>p.rsvp==="ask"),out=()=>crew().filter(p=>!p.home);
const nm=id=>esc(D.players[id]?.name||"Someone"),fmt=n=>{const w=Math.floor(n);return n%1?(w||"")+"½":String(w)};
function stats(){
  const S={};for(const p of crew())S[p.id]={p,pints:0,pts:0,done:0,fail:0,fines:0,girls:0,ord:0,wit:0,cells:Array(PUBS.length).fill(null),act:{},wait:{},noms:0,last:null,join:p.joined|0};
  for(const l of logs().reverse()){const s=S[l.p];if(!s)continue;
    if(l.kind==="drink"){if(l.fake){s.pts-=5;s.fail++;continue}if(l.need&&!l.v){if(!l.retro)s.last=l.pub;s.wait[l.pub]=1;continue}if(l.v&&S[l.v])S[l.v].wit++;if(l.what!=="water"){s.pints+=l.what==="pint"?1:l.what==="half"?.5:0;
        const v=l.what==="half"?5:10,o=s.cells[l.pub],had=o?(o==="half"?5:10):0;if(v>had)s.cells[l.pub]=l.what;s.pts+=Math.max(0,v-had);if(l.pub<s.join)s.join=l.pub}
      if(!l.retro)s.last=l.pub}
    else if(l.kind==="fine"){s.pts+=l.pts===5?5:-5;if(l.pts!==5)s.fines++}
    else if(l.kind==="order"){if(l.res==="done"){s.pts+=10;s.ord++}else if(l.res){s.pts-=5;s.fail++}}
    else if(l.kind==="group"){if(l.res){s.pts-=5;s.fail++}}
    else if(l.kind==="sab"||l.kind==="accuse"||l.kind==="adj")s.pts+=l.pts|0;
    else if(l.kind==="nom"){if(S[l.by])S[l.by].noms++;if(l.res){s.pts+=l.pts|0;if(l.res!=="done")s.fail++}}
    else if(l.res){const n=Number.isFinite(l.pts)?l.pts:l.res==="done"?15:-5;s.pts+=n;if(!s.act[l.pub]||l.res==="done")s.act[l.pub]=l.res;if(l.res==="done"){if(l.deck==="order")s.ord++;else if(l.deck!=="shoe")s.done++}else s.fail++}}
  return S}
const PRICE=50,credit=s=>s?Math.floor(Math.max(0,s.pts)/PRICE)-s.noms:0,nomAt=p=>logs().some(l=>l.kind==="nom"&&l.p===p&&l.pub===pubNow()),canNom=()=>out().filter(p=>p.id!==me&&!nomAt(p.id));
/* one shared JSON tree in Firebase. Every change is applied here first, queued, then sent, so a dead signal loses nothing */
const COLS=["players","log","dares","state","pubs","loc"],HOST=/^[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebaseio\.com|firebasedatabase\.app)$/;
let room=null,host=null,es=null,Q={},sending=false,beat=0,opened=false,noSig=false;
const q=new URLSearchParams(location.hash.slice(1));if(/^[A-Za-z0-9]{16,40}$/.test(q.get("r")||"")&&HOST.test(q.get("d")||"")){room=q.get("r");host=q.get("d")}
const root=()=>`https://${host}/rooms/${room}`,link=()=>`${location.origin}${location.pathname}#r=${room}&d=${host}`;
const lk=()=>"c12"+(room||"solo"),save=()=>ls.set(lk(),JSON.stringify({D})),saveQ=()=>ls.set(lk()+"q",JSON.stringify(Q)),load=()=>{try{const x=JSON.parse(ls.get(lk())||"{}");for(const c of COLS)D[c]=x.D?.[c]||{};Q={...x.Q,...JSON.parse(ls.get(lk()+"q")||"{}")}}catch{}};
function apply(path,data){const s=path.split("/").filter(Boolean);
  if(!s.length){for(const c of COLS)D[c]=data?.[c]||{};for(const c of COLS)for(const id in D[c])D[c][id]={...D[c][id],id}}
  else if(s.length===1){if(COLS.includes(s[0])){D[s[0]]=data||{};for(const id in D[s[0]])D[s[0]][id]={...D[s[0]][id],id}}}
  else if(COLS.includes(s[0])){const c=D[s[0]];if(s.length===2){if(data===null)delete c[s[1]];else c[s[1]]={...data,id:s[1]}}else if(s.length===3){const o={...(c[s[1]]||{id:s[1]})};if(data===null)delete o[s[2]];else o[s[2]]=data;c[s[1]]=o}}}
async function put(col,id,data){let b=null;if(data){b={...data};delete b.id}const path=col+"/"+id;apply(path,b);if(room){Q[path]=b;saveQ();flush()}save();draw();return true}
async function flush(){if(sending||!room)return;sending=true;
  // everything waiting goes in one write; if that's refused, retry one at a time so one bad entry can't sink the rest
  try{let one=false;for(let ks;(ks=Object.keys(Q)).length;){if(one)ks=ks.slice(0,1);const b={};for(const k of ks)b[k]=Q[k];
      const x=await fetch(root()+".json",{method:"PATCH",body:JSON.stringify(b)});
      if(x.status===401||x.status===403){mode="locked";break}if(!x.ok&&(x.status>=500||x.status===429))throw 0;if(!x.ok&&ks.length>1){one=true;continue}if(!x.ok)toast("One update was refused and wasn't saved.");
      for(const k of ks)if(Q[k]===b[k])delete Q[k];saveQ();save()}}
  catch{noSig=true;setTimeout(flush,4000);sending=false;return draw()}noSig=false;sending=false;draw()}
function connect(){if(!room){mode="local";load();rebuild();draw();return}
  es?.close();es=new EventSource(root()+".json");beat=Date.now();
  const got=e=>{const was=pubNow();beat=Date.now();const m=JSON.parse(e.data);if(!m)return;if(e.type==="patch")for(const k in m.data)apply(m.path+"/"+k,m.data[k]);else apply(m.path,m.data);for(const p in Q)apply(p,Q[p]);
    const first=mode!=="live";mode="live";save();rebuild();draw();stageUp();if(first&&!opened){opened=true;fly(pubNow(),0);if(!D.players[me]&&begun()&&everyone().length&&!document.querySelector("dialog[open]"))joinForm()}incoming();dealt();keep();if(watch===null&&locOn()&&!document.hidden)startLoc();follow();if(!first&&was!==pubNow()&&view===null)fly(pubNow(),1400)};
  es.addEventListener("put",got);es.addEventListener("patch",got);es.addEventListener("keep-alive",()=>beat=Date.now());es.addEventListener("cancel",()=>{mode="locked";draw()});
  es.onerror=()=>{if(mode==="live")mode="wait";draw()};flush()}
addEventListener("visibilitychange",()=>{if(!document.hidden&&room)connect()});addEventListener("online",()=>room&&connect());
setInterval(()=>{if(room&&!document.hidden&&Date.now()-beat>50000)connect()},10000);
async function add(kind,x,msg){const id=uid(),l={kind,round:cur().round,pub:at(),at:Date.now(),...x};if(kind!=="drink")seen.add(id);const ok=await put("log",id,l);if(ok&&msg)toast(msg,()=>put("log",id,null));return ok?id:null}
function toast(m,fn){$("tmsg").textContent=m;undoFn=fn;$("undo").hidden=!fn;$("toast").hidden=false;clearTimeout(timer);timer=setTimeout(()=>$("toast").hidden=true,fn?6000:4000)}
function ask(t,p,y,fn){$("aT").textContent=t;$("aP").textContent=p;$("aY").textContent=y;askFn=fn;$("dAsk").showModal()}
/* when someone else spins a dare, it slams onto every phone */
let lastStage=0;
function stageUp(){if(room&&mode!=="live")return;const s=nowStage();if(lastStage&&s>lastStage){$("stP").textContent=s===5?"You've unlocked the":"It's getting";$("stN").textContent=STAGES[s-1][0];$("stT").textContent=STAGES[s-1][1];document.querySelectorAll("dialog[open]").forEach(d=>d.id==="dStage"&&d.close());$("dStage").showModal()}lastStage=s}
function incoming(){if(mode!=="live"||rolling)return;const l=logs().find(l=>["dare","curse","group","nom"].includes(l.kind)&&!l.res&&!l.auto&&!(l.deck==="shoe"&&l.pub===pubNow())&&!seen.has(l.id)&&Date.now()-l.at<30000);if(l&&!document.querySelector("dialog[open]")){seen.add(l.id);showCard(l.id)}}

/* ---------- drawing ---------- */
function glass(p,n=0,x){const c=COL[Math.max(0,crew().findIndex(q=>q.id===p.id))%COL.length],w=n>=6,k="#2a0710";
  const eye=(x,y)=>n>=9?`<path d="M${x-3} ${y-3}l6 6m0-6l-6 6" stroke="${k}" stroke-width="2.4"/>`:`<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="${k}"/><circle cx="${x+(w?(x<20?2:-2):0)}" cy="${y+(w&&x<20?-2:1)}" r="2.4" fill="${k}"/>`;
  const m=["M15 49q5 4 10 0","M13 47q7 9 14 0z","M12 49q4-5 8 0t8 0","M14 51q6-8 12 0"][n>=9?3:n>=6?2:n>=3?1:0];
  return `<svg viewBox="0 0 40 62" ${x||""} aria-hidden="true"><g transform="rotate(${w?(c.charCodeAt(2)%2?9:-9):0} 20 55)"><path d="M5 20h30l-4 40H9z" fill="${c}" stroke="${k}" stroke-width="2.5" stroke-linejoin="round"/><path d="M27 26l-2 30h4l3-30z" fill="#fff" opacity=".4"/><path d="M4 24q-3-7 4-8 3-4 9-2 6-3 10 1 9-1 8 9-4 4-8 0-4 5-9 1-5 4-14-1z" fill="#fffdf5" stroke="${k}" stroke-width="2.5"/><path d="M9 14Q14-1 31 5q5 3 4 9-3-5-7-4l1 5z" fill="#e01b35" stroke="${k}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="35" cy="15" r="3.6" fill="#fff" stroke="${k}" stroke-width="1.8"/>${eye(14,36)}${eye(26,36)}<path d="${m}" fill="${n>=3&&n<6?"#fff":"none"}" stroke="${k}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`}
const ICON={ // drawn in a 24 by 24 box
tap:'<path d="M4 9h10v-4h-3v-2h8v2h-2v4q4 0 4 5h-4q0-1-2-1H4z"/><path d="M19 16q3 4 0 5-3-1 0-5z"/>',hop:'<path d="M12 2q6 3 5 6 3 3 0 6 0 5-5 8-5-3-5-8-3-3 0-6-1-3 5-6z"/><path d="M7 9q5 4 10 0M7 14q5 4 10 0" stroke="#fff" stroke-width="1.6" fill="none"/>',
horse:'<path d="M6 21q1-7 4-9l-5 2-2-3 7-6 1-3 3 3q7 3 7 16z"/><circle cx="11" cy="8" r="1.2" fill="#fff"/>',hat:'<path d="M7 16l2-12h6l2 12h5v3H2v-3z"/><path d="M7 13h10v3H7z" fill="#ffbe1a"/>',
heads:'<path d="M2 21q0-5 3-6-2-10 5-10l1 5-1 2q0 3-3 3l1 6zM22 21q0-5-3-6 2-10-5-10l-1 5 1 2q0 3 3 3l-1 6z"/>',bull:'<path d="M2 3q0 6 5 6 5-2 10 0 5 0 5-6 3 9-4 10-1 8-6 9-5-1-6-9Q-1 12 2 3z"/><path d="M9 18h6" stroke="#ffbe1a" stroke-width="2"/>',
fish:'<path d="M2 6q7-5 13 0l4-3v6l-4-3q-6 5-13 0zM5 12q7-5 13 0l4-3v6l-4-3q-6 5-13 0zM2 18q7-5 13 0l4-3v6l-4-3q-6 5-13 0z"/>',post:'<path d="M2 5h20v14H2z"/><path d="M3 6l9 7 9-7" stroke="#fff" stroke-width="2" fill="none"/>',
wheel:'<circle cx="12" cy="12" r="9" fill="none" stroke="#2a0710" stroke-width="3"/><path d="M12 3v18M3 12h18M6 6l12 12M18 6L6 18" stroke="#2a0710" stroke-width="2"/>',anchor:'<circle cx="12" cy="5" r="2.5" fill="none" stroke="#2a0710" stroke-width="2.2"/><path d="M12 7v14M8 11h8M3 13q1 8 9 8t9-8" fill="none" stroke="#2a0710" stroke-width="2.6"/>',
glasses:'<path d="M2 5l8-2 2 14-7 2zM22 5l-8-2-2 14 7 2z"/><path d="M4 8l6-1.500M20 8l-6-1.5" stroke="#ffbe1a" stroke-width="2"/>',shed:'<path d="M12 2l10 8h-2v11H4V10H2z"/><path d="M9 21v-8h6v8M9 13l6 8M15 13l-6 8" stroke="#fff" stroke-width="1.5" fill="none"/>'};
function pub(P,i){const [n,,,,c,ic]=P,k="#2a0710",tud=i%3===0;return `<svg viewBox="-42 -92 84 100" aria-hidden="true"><g><ellipse cx="3" cy="2" rx="33" ry="6" fill="#6b0718"/>
<path d="M-25 0v-30h50v30z" fill="${tud?"#fff3df":c}" stroke="${k}" stroke-width="3"/>${tud?`<path d="M-25-16h50M-12-30v30M12-30v30M-25-30l13 14M25-30l-13 14" stroke="${k}" stroke-width="2.5"/>`:`<path d="M-25-14h50" stroke="#0003" stroke-width="3"/>`}
<path d="M-31-28L-18-50h36l13 22z" fill="${tud?c:k}" stroke="${k}" stroke-width="3" stroke-linejoin="round"/><path d="M-27-36l8-15h38l8 15q-5 5-9 0-4 7-9 1-4 5-9 0-5 7-10 0-5 5-9 0-4 4-8-1z" fill="#fff"/><path d="M13-51v-11h7v11z" fill="${k}"/>
<path d="M-6 0v-15q6-6 12 0V0z" fill="${k}"/><path d="M-20-12h9v9h-9zM11-12h9v9h-9z" fill="#ffe27a" stroke="${k}" stroke-width="2"/>
<g transform="translate(-14 -86)"><path d="M14 28v12" stroke="${k}" stroke-width="4"/><circle cx="14" cy="14" r="17" fill="#fff" stroke="${k}" stroke-width="3"/><g transform="translate(3.5 3.5) scale(.88)" fill="${k}">${ICON[ic]}</g></g>
<circle cx="-25" cy="-56" r="10" fill="#ffbe1a" stroke="${k}" stroke-width="2.5"/><text x="-25" y="-51.5" text-anchor="middle" font-family="Titan One,Arial Black,sans-serif" font-size="12" fill="${k}">${i+1}</text></g></svg><b class="lab">${esc(n)}</b>`}
$("snow").innerHTML=calm?"":Array.from({length:22},(_,i)=>`<i style="left:${(i*37)%100}%;animation-duration:${7+i%6}s;animation-delay:-${(i*1.7)%12}s;scale:${.5+i%4*.25}"></i>`).join("");

/* ---------- the real map: MapLibre with OpenFreeMap tiles ---------- */
const LEGS=[];{let c=[];for(const r of ROUTE){c.push([r[0],r[1]]);if(r[2]&&c.length>1){LEGS.push(c);c=[[r[0],r[1]]]}}}
const smooth=c=>{const o=[];for(let i=0;i<c.length-1;i++){const a=c[Math.max(0,i-1)],b=c[i],d=c[i+1],e=c[Math.min(c.length-1,i+2)];for(let t=0;t<1;t+=.125)o.push([0,1].map(k=>.5*(2*b[k]+(d[k]-a[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*t*t+(3*b[k]-a[k]-3*d[k]+e[k])*t*t*t)))}o.push(c[c.length-1]);return o};
const routeData=()=>{const F=[];for(let i=0;i<PUBS.length-1;i++){const a=PUBS[i],b=PUBS[i+1];F.push({type:"Feature",properties:{i},geometry:{type:"LineString",coordinates:LEGS[a.key]&&+b.key===+a.key+1&&!a.moved&&!b.moved?smooth(LEGS[a.key]):[[a[2],a[3]],[b[2],b[3]]]}})}return{type:"FeatureCollection",features:F}};
let map=null,ready=false,marks=[],crewM={},drag=null;
const BLANK={version:8,sources:{},layers:[{id:"bg",type:"background",paint:{"background-color":"#d3142f"}}]};
function addRoute(){if(map.getSource("route"))return;ready=false;map.addSource("route",{type:"geojson",data:routeData()});const L=(id,paint,x)=>map.addLayer({id,type:"line",source:"route",layout:{"line-cap":x?"butt":"round","line-join":"round"},paint});
  L("r0",{"line-color":"#2a0710","line-width":12});L("r1",{"line-color":"#ffffff","line-width":7});L("r2",{"line-color":"#e01b35","line-width":7,"line-dasharray":[1,1.2]},1);L("r3",{"line-color":"#ffbe1a","line-width":7});ready=true;key="";paintMap()}
function scale(){const z=map.getZoom(),s=Math.max(.36,Math.min(1.1,2**(z-16.4)*.86));$("town").style.setProperty("--s",s);$("town").classList.toggle("far",z<15.9)}
function initMap(){if(!window.maplibregl){$("nomap").hidden=false;return}
  try{map=new maplibregl.Map({container:"town",style:"https://tiles.openfreemap.org/styles/liberty",center:[BASE[2][2],BASE[2][3]],zoom:16.3,minZoom:3,attributionControl:{compact:true},validateStyle:false,dragRotate:false,pitchWithRotate:false})}catch{$("nomap").hidden=false;return}
  map.touchZoomRotate.disableRotation();let styled=false;map.on("style.load",()=>{styled=true;$("nomap").hidden=!map.getStyle().layers.some(l=>l.id==="bg");addRoute()});
  map.on("error",()=>{});let real=false;const STY="https://tiles.openfreemap.org/styles/liberty";setTimeout(()=>{if(!styled){map.setStyle(BLANK);$("nomap").hidden=false}},12000);
  setInterval(async()=>{if(real||document.hidden||!styled)return;if(map.getStyle()?.layers.some(l=>l.id!=="bg"&&!/^r\d$/.test(l.id))){real=true;return}try{const x=await fetch(STY);if(x.ok){real=true;map.setStyle(await x.json(),{validate:false,diff:false})}}catch{}},15000);map.on("zoom",scale);scale();
  new ResizeObserver(()=>map.resize()).observe($("map"))}
const fly=(i,ms=900)=>{if(!map)return;const o={center:[PUBS[i][2],PUBS[i][3]],zoom:Math.max(16.4,Math.min(17.5,map.getZoom())),offset:[0,Math.max(55,$("map").clientHeight*.3)]};ms&&!calm?map.easeTo({...o,duration:ms}):map.jumpTo({center:o.center,zoom:o.zoom})};
let key="",ckey="";
function paintMap(){if(!map)return;const S=stats(),n=pubNow(),sel=at(),kk=JSON.stringify([PUBS.map(p=>[...p,p.skip]),n,sel,drag]);
  if(kk!==key){key=kk;marks.forEach(m=>m.remove());marks=PUBS.map((p,i)=>{const e=document.createElement("button");e.className="pubm"+(i===n?" now":"")+(i===n||i===sel?" on":"")+(p.skip?" skip":"");e.innerHTML=`<div class="in">${pub(p,i)}</div>`;e.style.zIndex=i===n||i===sel?3:1;
      e.onclick=ev=>{ev.stopPropagation();if(drag===i)return;view=i===pubNow()?null:i;fly(i);draw()};
      const m=new maplibregl.Marker({element:e,anchor:"bottom",draggable:drag===i}).setLngLat([p[2],p[3]]).addTo(map);e.setAttribute("aria-label",p[0]);
      if(drag===i)m.on("dragend",()=>{const l=m.getLngLat();drag=null;put("pubs","k"+PUBS[i].key,{...(D.pubs["k"+PUBS[i].key]||{}),name:PUBS[i][0],lng:+l.lng.toFixed(6),lat:+l.lat.toFixed(6)});toast("Pin moved.")});return m});
    if(ready){map.getSource("route").setData(routeData());map.setFilter("r3",["<",["get","i"],n])}}
  const now=Date.now(),W={},by={};for(const p of out()){const l=D.loc[p.id];if(l&&now-l.at<1200000&&l.pub>=0&&PUBS[l.pub])(by[l.pub]??=[]).push(p);else if(l&&now-l.at<1200000&&Number.isFinite(l.lat)&&Number.isFinite(l.lng))W["p"+p.id]={at:[l.lng,l.lat],h:`<div class="solo">${glass(p,S[p.id].pints)}<b>${esc(p.name)}${now-l.at>180000?", "+Math.round((now-l.at)/60000)+" min ago":""}</b></div>`,a:"center"};
    else{const i=S[p.id].last??Math.min(PUBS.length-1,p.joined|0);(by[i]??=[]).push(p)}}
  for(const i in by)W["g"+i]={at:[PUBS[i][2],PUBS[i][3]],h:`<div class="gang">${by[i].map((p,j)=>`<span class="bob" style="animation-delay:-${j*.23}s">${glass(p,S[p.id].pints)}</span>`).join("")}</div>`,a:"top"};
  for(const id in crewM)if(!W[id]){crewM[id].remove();delete crewM[id]}
  for(const id in W){const w=W[id];if(!crewM[id]){const e=document.createElement("div");e.className="crewm";e.style.zIndex=id[0]==="p"?5:4;crewM[id]=new maplibregl.Marker({element:e,anchor:w.a}).setLngLat(w.at).addTo(map)}else crewM[id].setLngLat(w.at);const e=crewM[id].getElement();if(e._h!==w.h)e.innerHTML=e._h=w.h}}

/* ---------- live location, only while someone chooses to share it ---------- */
/* it only runs while the page is open: phones don't let websites track you in the background. It picks up again by itself on reopening, and switches off after 14 hours */
let watch=null,lastLoc=null,fix=null,here=null,cand=null,fresh=true;const moved=new Set;
const locOn=()=>Date.now()-(+ls.get("loc12")||0)<504e5,metres=(a,o,b,q)=>Math.hypot((a-b)*111320,(o-q)*67500);
function stopLoc(){if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;fix=here=cand=lastLoc=null;fresh=true}
function startLoc(){if(!navigator.geolocation||!D.players[me])return;if(watch!==null)navigator.geolocation.clearWatch(watch);fresh=true;
  watch=navigator.geolocation.watchPosition(p=>{fix={a:p.coords.latitude,o:p.coords.longitude,acc:p.coords.accuracy};sense()},
    e=>{if(e.code===1){stopLoc();ls.set("loc12","0");if(me)put("loc",me,null);toast("Location is blocked. Allow it for this site in your phone's settings.");draw()}},{enableHighAccuracy:true,maximumAge:5000,timeout:30000})}
function shareLoc(){if(watch!==null){stopLoc();ls.set("loc12","0");if(me)put("loc",me,null);return toast("Stopped sharing your location.")}
  if(!D.players[me]){toast("Say who you are first.");return joinForm()}if(!navigator.geolocation)return toast("This browser can't share your location.");ls.set("loc12",String(Date.now()));startLoc()}
function nearest(){let b=-1,m=1e9;PUBS.forEach((p,i)=>{const d=p.skip?1e9:metres(fix.a,fix.o,p[3],p[2]);if(d<m){m=d;b=i}});return{i:b,d:m}}
/* a pub only counts once you've been there 20 seconds, so walking past one doesn't. Opening the page counts straight away */
function sense(){if(!fix||watch===null)return;const t=Date.now(),n=nearest(),raw=fix.acc>120?(here??-1):n.d<Math.max(35,Math.min(55,fix.acc+15))?n.i:-1;
  if(!cand||cand.i!==raw)cand={i:raw,t};const was=here;if(raw!==here&&(fresh||t-cand.t>=20000))here=raw;if(fix.acc<=60)fresh=false;
  const mv=lastLoc?metres(fix.a,fix.o,lastLoc.a,lastLoc.o):1e9;
  if(was!==here||!lastLoc||t-lastLoc.t>60000||(mv>12&&t-lastLoc.t>15000)){lastLoc={a:fix.a,o:fix.o,t};put("loc",me,{lat:+fix.a.toFixed(5),lng:+fix.o.toFixed(5),at:t,pub:here})}
  follow();draw()}
setInterval(sense,5000);document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(locOn()&&D.players[me])startLoc();else if(watch!==null)shareLoc()});
const located=()=>out().filter(p=>{const l=D.loc[p.id];return l&&Date.now()-l.at<240000&&Number.isInteger(l.pub)});
/* once at least two people, and half of everyone sharing, are in a later pub, the game moves there. One phone does it for all */
function follow(){if(!begun()||cur().spirits||mode!=="live")return;const F=located(),n=pubNow();for(let t=PUBS.length-1;t>n;t--){if(PUBS[t].skip)continue;const at=F.filter(p=>D.loc[p.id].pub===t).map(p=>p.id).sort(),k=cur().round+":"+t;
    if(at.length>=2&&at.length*2>=F.length){if(at[0]===me&&!moved.has(k)){moved.add(k);dealAll(t).then(()=>A.move({i:t})).then(draw)}return}}}
function hereBar(){if(!D.players[me])return"";if(watch===null)return`<span>Know which pub you're in</span><button data-a="loc">Turn on location</button>`;if(!fix||here===null)return`<span>Finding you…</span>`;const n=pubNow(),c=here>=0?located().filter(p=>p.id!==me&&D.loc[p.id].pub===here).length:0;
  if(here>=0)return`<span><b>${esc(PUBS[here][0])}</b>${c?`, with ${c} other${c>1?"s":""}`:", just you so far"}</span>${here!==n?`<button data-a="movehere">Move the game here</button>`:""}`;
  const x=nextPub(n),a=metres(fix.a,fix.o,PUBS[n][3],PUBS[n][2]),q=x>0&&metres(fix.a,fix.o,PUBS[x][3],PUBS[x][2])<a?x:n,d=metres(fix.a,fix.o,PUBS[q][3],PUBS[q][2]);
  return`<span>Between pubs. <b>${esc(PUBS[q][0])}</b> is ${d>950?(d/1000).toFixed(1)+" km":Math.max(10,Math.round(d/10)*10)+" m"} away</span>`}

/* ---------- views ---------- */
const set=(el,h)=>{if(el._h!==h){const x=[...el.querySelectorAll(".chips")].map(c=>c.scrollLeft);el.innerHTML=el._h=h;[...el.querySelectorAll(".chips")].forEach((c,i)=>c.scrollLeft=x[i]||0)}};
const sg=n=>(n>0?"+":"−")+Math.abs(n);
const deckOf=l=>DECKS[l.kind==="dare"?l.deck||"pub":l.kind],textOf=l=>l.text||(l.kind==="dare"?PUBS[l.pub]?.[6]:"");
const done1=(p,i)=>logs().some(l=>l.kind==="drink"&&l.p===p&&l.pub===i&&!l.fake&&(!l.need||l.v)&&l.what!=="water");
function bigBtn(i,n){return witBox()+myBtn(i,n)}
const claims=()=>logs().filter(l=>["dare","curse","nom"].includes(l.kind)&&l.claim!=null&&!l.res&&l.p!==me&&D.players[l.p]),waiting=()=>logs().filter(x=>x.kind==="drink"&&x.need&&!x.v&&!x.fake&&x.p!==me&&D.players[x.p]);
const clBtns=l=>`<div class="two"><button class="beer" data-a="approve" data-id="${esc(l.id)}">Approve ${sg(ptsOf(l,l.claim))}</button><button data-a="reject" data-id="${esc(l.id)}">Bollocks</button></div>`,ptsOf=(l,i)=>{const o=deckOf(l).out[i];return o?o[1]>0?o[1]*(l.mult||1):o[1]:0};
function witBox(){const o=waiting(),c=claims(),more=o.length+c.length-1;if(!o.length&&c.length)return`<div class="wit"><span><strong>${nm(c[0].p)}</strong>, ${esc((deckOf(c[0]).out[c[0].claim]||["done it"])[0].toLowerCase())}: ${say(c[0])}${more?` <b>(${more} more waiting)</b>`:""}</span>${clBtns(c[0])}</div>`;return o.length?`<div class="wit"><span><strong>${nm(o[0].p)}</strong> says that's a pint done${o[0].pub!==pubNow()?" at "+esc(PUBS[o[0].pub][0]):""}${more?`, and ${more} more waiting`:""}</span><div class="two"><button class="beer" data-a="valid" data-id="${esc(o[0].id)}">Validate pint</button><button data-a="fake" data-id="${esc(o[0].id)}">Bollocks</button></div></div>`:""}
function myBtn(i,n){const l=logs().find(l=>l.kind==="drink"&&l.need&&!l.v&&!l.fake&&l.p===me&&l.pub===i),nx=nextPub(n),w=slack(i);
  if(l)return`<div class="log"><button disabled>Get a witness</button><button data-a="unclaim" data-id="${esc(l.id)}">Cancel</button></div>`;
  if(cur().spirits&&sr())return`<div class="log one"><button class="pink" data-a="deals">See everyone's task</button></div>`;
  if(i===n&&done1(me,i)&&!cur().spirits){if(!w.length&&nx>0&&D.state.deal?.pub===nx&&D.state.deal?.round===cur().round)return`<div class="log one"><button class="pink" data-a="deals">See your task</button></div>`;
    if(w.length)return`<div class="log one"><button disabled><span class="wo">Pint done</span><small>Waiting on ${w.slice(0,2).map(p=>esc(p.name)).join(", ")}${w.length>2?" +"+(w.length-2):""}</small></button></div>`}
  return`<div class="log one"><button class="beer" data-a="pint">Pint down</button></div>`}
const dirs=P=>{const q=encodeURIComponent(P.moved?P[3]+","+P[2]:P[0]+", Shrewsbury");return`<a href="${isIOS?"https://maps.apple.com/?dirflg=w&daddr=":"https://www.google.com/maps/dir/?api=1&travelmode=walking&destination="}${q}" target="_blank" rel="noopener">Directions</a>`};
const WAITTXT=()=>pubNow()===0?"Warm-up. Once everyone's first pint is validated, you all get a task.":"Everyone gets a task when the last pint here is validated.";
const jobName=l=>l.deck==="order"?"Order like this":"Your treason";
function jobStrip(i){const l=mineAt(me,i);if(!l)return begun()?`<p class="lock">${WAITTXT()}</p>`:"";return`<button class="ord${l.deck==="order"?" oo":""}" data-a="card" data-id="${esc(l.id)}"><small>${jobName(l)}${!l.res&&l.claim!=null?": waiting for approval":""}${l.res?": "+esc(l.label)+", "+sg(l.pts):""}</small><span>${say(l)}</span></button>`}
function cardV(S){const m=D.players[me],i=at(),P=PUBS[i],n=pubNow(),T=out().filter(p=>(p.joined|0)<=i);who=me;
  const mv=!m?"":i!==n?`<button class="beer" data-a="move" data-i="${i}">We're here</button>`:nextPub(i)>0?`<button data-a="leave">Next pub</button>`:cur().spirits?`<button class="beer" data-a="report">Damage report</button>`:`<button class="pink" data-a="spirits">Unlock spirits</button>`;
  return `<div class="hd"><div><h2>${esc(P[0])}</h2><p class="small sub">Stop ${i+1} of ${PUBS.length}${i===0&&!P.skip&&i===n?", warm-up":""}${P.skip?", skipping it":i!==n?", "+dirs(P):T.length?`, ${T.length-slack(i).length} of ${T.length} pints in`:""}</p></div>${mv}</div>`+(m&&begun()&&credit(S[me])>0&&canNom().length?`<button class="nomb" data-a="nom">You've got ${PRICE} points. Nominate someone</button>`:"")+(m?`${i===n?bigBtn(i,n)+`${P.key===SHOE.pub&&begun()&&!shoes().length?`<p class="shoe">${esc(SHOE.warn)}</p>`:""}${jobStrip(i)}`:""}`:`<button class="beer huge" data-a="join">Sign up</button>`)}
function vTreason(S){const i=pubNow(),L=out(),m=D.players[me],my=m&&mineAt(m.id,i),open=logs().filter(l=>["dare","curse","group","nom"].includes(l.kind)&&!l.res&&(!l.auto||l.pub<=i)&&!(my&&l.id===my.id)&&D.players[l.p]),need=open.filter(l=>l.claim!=null&&l.p!==me),now=open.filter(l=>!need.includes(l)&&(!l.auto||l.pub===i)),old=open.filter(l=>!need.includes(l)&&!now.includes(l)),li=l=>`<li><span><strong>${l.kind==="group"?"Everyone":nm(l.p)}</strong>${l.pub!==i?", "+esc(PUBS[l.pub][0]):""}<br>${say(l)}</span><button data-a="card" data-id="${esc(l.id)}">${l.claim!=null?l.p===me?"Waiting":"Approve":l.p===me?"Done it?":"Judge"}</button></li>`,mine=Object.values(D.dares);
  return `<section style="background:var(--red)"><div class="stage"><h2>${STAGES[nowStage()-1][0]}</h2><p>${STAGES[nowStage()-1][1]}</p><div class="bars">${STAGES.map((_,j)=>`<i class="${j<nowStage()?"on":""}"></i>`).join("")}</div></div></section>
  ${m?`<section style="background:var(--pink)"><h2>${my?.deck==="order"?"Order like this":"Yours at "+esc(PUBS[i][0])}</h2>${my?`<p class="mission">${say(my)}</p>${my.res?`<strong>${esc(my.label)}, ${sg(my.pts)}</strong>`:`<div class="row"><button class="beer" data-a="card" data-id="${esc(my.id)}">${my.claim!=null?"Waiting for approval":"Done it?"}</button></div>`}`:`<p>${WAITTXT()}</p>`}</section>`:`<section style="background:var(--pink)"><h2>Which one are you?</h2><div class="row">${crew().map(p=>`<button data-a="me" data-id="${esc(p.id)}">${esc(p.name)}</button>`).join("")}<button class="beer" data-a="join">I'm new</button></div></section>`}
  ${need.length?`<section style="background:#6fd07f"><h2>Needs approving</h2><ul>${need.map(li).join("")}</ul></section>`:""}
  ${now.length||old.length?`<section style="background:var(--beer)"><h2>Still to be done</h2>${now.length?`<ul>${now.map(li).join("")}</ul>`:""}${old.length?`<details><summary>Earlier pubs (${old.length})</summary><ul>${old.map(li).join("")}</ul></details>`:""}</section>`:""}
  ${(x=>x?`<section style="background:var(--ink);color:#fff">${sabBox(x)}${m&&me!==x.p?accused(x)?`<p>You've had your go: you accused ${nm(accused(x).who)}.</p>`:`<div class="row" style="color:var(--ink)"><button class="beer" data-a="accuse">Accuse someone</button></div><p class="small">One go each. Right is +20, wrong is −5.</p>`:""}</section>`:"")(sabNow())}
  <section><h2>Write your own</h2><button class="pink" data-a="own">Write a task</button><div class="seg" role="group" aria-label="Whose treason">${[["mix","Both"],["ours","Ours only"],["claude","Claude's only"]].map(x=>`<button data-a="src" data-v="${x[0]}" aria-pressed="${src()===x[0]}">${x[1]}</button>`).join("")}</div><p>${src()==="ours"?"Only what your lot have written."+(mine.length?"":" There's nothing yet, so get writing."):src()==="claude"?"Only Claude's. Yours are saved for later.":"Yours come up more often than Claude's."} This changes it for everyone.</p>${mine.length?`<ul>${mine.map(x=>`<li><span>${esc(x.text)}<time>${x.type==="order"?"How to order a pint":x.type==="group"?"Everyone does it":"Act of treason"}${x.lvl>=3?", late on only":""}</time></span><button class="link" data-a="deld" data-id="${esc(x.id)}">Remove</button></li>`).join("")}</ul>`:""}</section>`}
function line(l){const n=l.p?`<strong>${nm(l.p)}</strong>`:"",t=esc(textOf(l));
  if(l.claim!=null&&!l.res)return n+" says it's done, needs approving: "+t;
  if(l.kind==="drink")return l.fake?n+" lied about a pint":l.need&&!l.v?n+" claims a pint. Needs a witness":n+" had "+(NAME[l.what]||"something")+(l.v&&l.v!==l.p&&D.players[l.v]?", seen by "+nm(l.v):"");
  if(l.kind==="order")return n+(l.res==="done"?" ordered like this: ":" bottled this order: ")+esc(l.text);
  if(l.kind==="fine")return n+(l.pts===5?" earned 5: ":" was fined 5: ")+esc(l.text);
  if(l.kind==="sab")return l.res==="done"?n+" was the saboteur at "+esc(PUBS[l.pub][0])+" and got away with it":n+" was the saboteur. Caught by "+nm(l.by);
  if(l.kind==="adj")return n+" got "+sg(l.pts)+(l.by?" from "+nm(l.by):"");
  if(l.kind==="accuse")return n+(l.hit?" caught the saboteur":" wrongly accused "+nm(l.who));
  if(l.kind==="nom")return nm(l.by)+" nominated "+n+(l.res?l.res==="done"?", who did it: ":", who refused: ":": ")+t;
  if(l.kind==="group")return l.res?n+" lost: "+t:"Everyone: "+t;
  const d=deckOf(l);return `${n}, ${l.res?esc(l.label||(l.res==="done"?"did it":"bottled it")).toLowerCase():"still to do"}: ${d?.lead?esc(d.lead)+" ":""}${t}`}
const pl=(n,w)=>n+" "+w+(n===1?"":"s"),ranked=(a,b)=>sort==="pints"?b.pints-a.pints||b.pts-a.pts:b.pts-a.pts||b.pints-a.pints;
/* plain text, so whoever draws it does the escaping */
function awards(A){const top=(f,t,u)=>{const m=Math.max(0,...A.map(f));return m>0?[[t,A.filter(s=>f(s)===m).map(s=>s.p.name),u(m)]]:[]};
  return[...top(s=>s.pints,"Pint king",m=>fmt(m)+" down"),...top(s=>s.ord,"Worst customer",m=>pl(m,"order")+" ruined"),...top(s=>s.done,"Biggest traitor",m=>pl(m,"act")+" of treason"),...top(s=>s.fail,"Biggest bottler",m=>pl(m,"failure")),...top(s=>s.join,"Bandwagon jumper",m=>"Turned up at "+(PUBS[m]?.[0]||"some point")),...top(s=>s.wit,"Star witness",m=>pl(m,"pint")+" validated"),...top(s=>s.fines,"Repeat offender",m=>pl(m,"fine"))]}
function vScore(S){const A=Object.values(S);if(!A.length)return `<section><h2>Nobody's in yet</h2><button class="beer" data-a="join">Sign up</button></section>`;
  A.sort(ranked);
  const aw=awards(A).map(([t,w,d])=>`<div><span>${t}</span><b class="t">${esc(w.join(", "))}</b><span class="small">${esc(d)}</span></div>`).join(""),F=logs().filter(l=>!hush(l));
  const n=pubNow(),N=PUBS.length,cell=(s,i)=>{const c=s.cells[i],x=s.act[i];return `<td class="${c?"pt":i<s.join?"no":""}${i===n?" nw":""}"${i<=n?` data-a="fix" data-id="${esc(s.p.id)}"`:""}><i>${x==="done"?"✓":s.wait[i]&&!c?"?":""}</i></td>`};
  return `<section class="sc"><div class="hd"><h2>Scorecard</h2><button data-a="round">Whole round in</button></div><div class="scr"><table><thead><tr><th class="nmh">Stop</th>${PUBS.map((p,i)=>`<th class="${i===n?"nw":""}" title="${esc(p[0])}">${i+1}</th>`).join("")}<th><button data-a="sort" data-s="pints" aria-pressed="${sort==="pints"}">Pints</button></th><th><button data-a="sort" data-s="pts" aria-pressed="${sort==="pts"}">Pts</button></th></tr></thead><tbody>${A.map(s=>`<tr${s.p.id===me?' class="me"':""}><th scope="row"><button data-a="openp" data-id="${esc(s.p.id)}" aria-expanded="${openP===s.p.id}">${esc(s.p.name)}</button></th>${PUBS.map((_,i)=>cell(s,i)).join("")}<td class="tot">${fmt(s.pints)}</td><td class="tot">${s.pts}</td></tr>${openP===s.p.id?`<tr class="more"><td colspan="${N+3}">${[pl(s.wit,"pint")+" validated",pl(s.done,"act")+" of treason",s.ord+" stupid "+(s.ord===1?"order":"orders"),pl(s.fail,"failure"),pl(s.fines,"fine"),s.p.home?"gone home":""].filter(Boolean).join(", ")}</td></tr>`:""}`).join("")}</tbody></table></div><p class="key"><span><i class="pt"></i>Pint</span><span><b>?</b>Not validated</span><span><b>✓</b>Task done</span></p><button data-a="fix">Missed a pint? Add it here</button></section>
  ${aw?`<section style="background:var(--beer)"><h2>Awards so far</h2><div class="aw">${aw}</div><button data-a="report">Get the damage report</button><p class="small">One picture with the scores, the awards and the worst crime, for the group chat.</p></section>`:""}
  <section style="background:var(--pink)"><div class="hd"><h2>Rap sheet</h2><button data-a="fine">Grass someone up</button></div>${F.length?`<ul>${F.slice(0,allRap?1e4:8).map(l=>`<li><span>${line(l)}<time>${new Date(l.at).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}, ${esc(PUBS[l.pub]?.[0])}</time></span>${["dare","nom"].includes(l.kind)&&l.res?`<button class="link" data-a="reopen" data-id="${esc(l.id)}">Reopen</button>`:`<button class="link" data-a="del" data-id="${esc(l.id)}">Remove</button>`}</li>`).join("")}</ul>${F.length>8?`<button data-a="rap">${allRap?"Show less":"Show all "+F.length}</button>`:""}`:"<p>No crimes yet. Embarrassing.</p>"}</section>`}
function vCrew(S){const L=crew();return `<section><div class="hd"><h2>Crew</h2><div class="row">${room?`<button class="beer" data-a="invite">Invite</button>`:""}<button data-a="join">Add</button></div></div><div>${L.map(p=>`<div class="p cr">${glass(p,S[p.id].pints)}<div><strong style="font-size:20px">${esc(p.name)}</strong>${p.id===me?" (you)":""}<div class="small">${p.home?"Gone home":located().includes(p)&&D.loc[p.id].pub>=0?"At "+esc(PUBS[D.loc[p.id].pub]?.[0])+" now":S[p.id].last!=null?"Last seen at "+esc(PUBS[S[p.id].last][0]):"No pints yet"}</div></div><div class="row"><button class="link" data-a="edit" data-id="${esc(p.id)}">Edit</button>${p.id===me||!D.players[me]?"":pend(p.id)?`<button class="beer" data-a="valid" data-id="${esc(pend(p.id).id)}">Validate</button>`:`<button data-a="pintfor" data-id="${esc(p.id)}">+ Pint</button>`}</div></div>`).join("")||"<p>Nobody yet.</p>"}</div>${asked().length?`<h3>Still to answer</h3><p>${asked().map(p=>`<button class="link" data-a="edit" data-id="${esc(p.id)}">${esc(p.name)}</button>`).join(" ")}</p>`:""}</section>
  <section style="background:var(--beer)"><h2>Settings</h2><p>Change the route, fix the scores, move everyone to a different pub.</p><button data-a="settings">Open settings</button></section>
  <section style="background:var(--ice)"><h2>Location</h2><p>Works out which pub you're in and shows it to everyone with the link. When half of you reach the next pub, the game moves on by itself. It updates whenever you open the app, but phones don't let it run in the background.</p><button data-a="loc">${watch!==null?"Turn mine off":"Turn mine on"}</button></section>
  ${installed?"":vInstall()}`}
const when=()=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(ev().date||"");return m?new Date(+m[1],m[2]-1,+m[3],18,0):null};
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),installed=navigator.standalone===true||matchMedia("(display-mode:standalone)").matches;
function vLobby(){const all=everyone(),IN=crew(),qs=asked(),no=all.filter(p=>p.rsvp==="no"),m=D.players[me],t=when(),ms=t?t-Date.now():0,dd=Math.floor(ms/864e5),hh=Math.floor(ms/36e5)%24,mm=Math.floor(ms/6e4)%60;
  return `<div class="post"><p class="t yr">12 Pints of Christmas</p><h1><span>Kick-off</span>6pm</h1><p class="t at">The Coleham Tap</p><p class="dt">${t?t.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}):"Date still to be set"}</p>${t&&ms<=0&&!begun()?`<p><button class="beer huge" style="max-width:340px;margin:12px auto 0;color:var(--ink)" data-a="kick6">Kick off</button></p>`:""}${ms>0?`<p class="cd">${dd?dd+(dd===1?" day ":" days "):""}${hh}h ${mm}m to go</p>`:""}
  <div class="line${IN.length>5?" many":""}">${IN.length?IN.map((p,i)=>`<span class="bob" style="animation-delay:-${i*.21}s">${glass(p,0)}</span>`).join(""):glass({id:"a"})+glass({id:"b"},4)+glass({id:"c"},9)}</div></div>
  <div class="in"><section>${m?`<div class="hd"><h2>${m.rsvp==="no"?"You bottled it, "+esc(m.name):"You're in, "+esc(m.name)}</h2><button class="link" data-a="edit" data-id="${esc(m.id)}">Change</button></div><p>${m.rsvp==="no"?"There's still time to grow a spine.":m.joined?"Jumping on at "+esc(PUBS[m.joined]?.[0])+".":"6pm at the bar. Late means a fine."}</p>${begun()?`<button class="beer huge" data-a="look">Back to the game</button>`:room?`<button class="beer huge" data-a="invite">Invite the others</button>`:""}`:`<button class="beer huge" data-a="join">Sign up</button>`}
  <h3>${IN.length} in</h3><p>${IN.map(p=>`<strong>${esc(p.name)}</strong>${p.joined?" (from "+esc(PUBS[p.joined]?.[0])+")":""}`).join(", ")||"Nobody yet. Be brave."}</p>${qs.length?`<p class="small"><strong>Still to answer:</strong> ${qs.map(p=>esc(p.name)).join(", ")}</p>`:""}${no.length?`<p class="small"><strong>Bottled it:</strong> ${no.map(p=>esc(p.name)).join(", ")}</p>`:""}</section>
  <section style="background:var(--ice)"><h2>The night</h2><p>12 pubs. Somebody else has to validate every pint and approve every task. Once every pint in the pub is validated, everyone gets dealt a task for the next one: a stupid way to order, or an act of treason. Every 50 points buys you a nomination, so somebody else has to neck it. Now and then one of you is secretly the saboteur. The more you've drunk, the filthier it gets, and after stop 12 you unlock the spirits. Shrewsbury's been executing traitors since 1283, so do it properly.</p>${m&&!begun()?`<div class="row"><button data-a="kick6">Kick off</button><button class="link" data-a="setDate">${t?"Change the date":"Set the date"}</button><button class="link" data-a="look">Look round first</button></div>`:""}</section>
  ${installed?"":vInstall()}</div>`}
let askInstall=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();askInstall=e;draw()});
const vInstall=()=>`<section><h2>Put it on your home screen</h2>${askInstall?`<p>Opens full screen, like a proper app.</p><button class="pink" data-a="install">Install it</button>`:isIOS?`<ol class="st"><li>Open this link in Safari, not inside WhatsApp or Instagram.</li><li>Tap Share, then Add to Home Screen.</li><li>Open it from there and tap your name.</li></ol>`:`<ol class="st"><li>Open this link in Chrome.</li><li>Open the menu and tap Add to Home screen or Install app.</li></ol>`}</section>`;
function drawCard(){const l=D.log[shownCard];if(rolling||!$("dCard").open)return;if(!l){$("dCard").close();return}
  const d=deckOf(l),p=D.players[l.p],S=stats();$("dCard").style.setProperty("--c",d.c);
  set($("cardIn"),`${l.kind==="group"?`<h2 class="who t">Everyone</h2>`:`${p?glass(p,S[p.id].pints):""}<h2 class="who t">${nm(l.p)}</h2>`}<h3>${l.kind==="nom"?"Nominated by "+nm(l.by):l.deck==="order"?"Order like this":l.deck==="shoe"?"Slowest pint":"Act of treason"}</h3><p class="txt">${d.lead?esc(l.kind==="curse"&&l.mult===5?"Until closing time:":d.lead)+" ":""}${esc(textOf(l))}</p>${d.foot&&!l.res?`<p>${d.foot}</p>`:""}
  ${l.res?`<h3>${l.kind==="group"?nm(l.p)+" lost, −5":esc(l.label||(l.res==="done"?"Did it":"Bottled it"))+(Number.isFinite(l.pts)?", "+sg(l.pts):"")}</h3><div class="row"><button data-a="close">Done</button>${l.kind==="dare"||l.kind==="nom"?`<button class="link" data-a="reopen" data-id="${esc(l.id)}">That's wrong, reopen it</button>`:""}</div>`:
  l.kind==="group"?`<h3>Who lost?</h3><div class="row">${out().map(q=>`<button data-a="lost" data-id="${esc(l.id)}" data-p="${esc(q.id)}">${esc(q.name)}</button>`).join("")}</div>`:
  l.claim!=null&&mode!=="local"?(l.p===me?`<h3>Waiting for someone to approve it</h3><div class="row"><button data-a="noclaim" data-id="${esc(l.id)}">Take it back</button></div>`:`<h3>${nm(l.p)} says: ${esc((d.out[l.claim]||["Done it"])[0])}</h3>${clBtns(l)}`):
  `${l.p===me&&mode!=="local"?"<p>Somebody else has to approve it.</p>":""}<div class="outs">${d.out.map((o,i)=>`<button data-a="res" data-id="${esc(l.id)}" data-i="${i}">${o[0]} ${sg(o[1]>0?o[1]*(l.mult||1):o[1])}</button>`).join("")}</div>`}
  ${l.res?"":`<div class="row"><button class="link" data-a="close">Later</button><button class="link" data-a="scrap" data-id="${esc(l.id)}">Scrap it</button></div>`}`)}
function showCard(id){shownCard=id;$("cardIn")._h=null;if(!$("dCard").open)$("dCard").showModal();drawCard();for(const e of $("cardIn").querySelectorAll(".who,.txt"))e.classList.add("slam")}
let lob=null;function draw(){if(!$("setup").hidden)return;rebuild();const showLob=lob??(!begun()&&(mode!=="wait"||everyone().length>0||!room));$("lobby").hidden=!showLob;if(showLob)set($("lobby"),vLobby());document.body.dataset.stage=nowStage();const S=stats(),n=pubNow(),L=crew(),F=logs().find(l=>!hush(l)),late=Object.keys(Q).length;
  $("status").innerHTML=mode==="locked"?"The database is refusing us. Check the rules were pasted in.":(mode==="local"?"This phone only. ":noSig&&late?`No signal, ${late} saved for later. `:mode==="wait"?"Connecting… ":"")+(F?line(F):"Stop "+(n+1)+", "+esc(PUBS[n][0]));
  $("status").style.cssText="white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
  set($("here"),hereBar());$("here").hidden=!$("here")._h;paintMap();
  document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===(tab==="set"?"crew":tab)));{const n=D.players[me]?waiting().length+claims().length:0;$("tabMap").innerHTML="Map"+(n?`<b class="dot">${n}</b>`:"")}
  $("tabT").innerHTML="Treason"+(sabNow()?`<b class="dot">!</b>`:"");$("panel").hidden=tab==="map";$("card").style.visibility=tab==="map"?"":"hidden";
  set($("card"),cardV(S));if(tab!=="map")set($("panel"),{set:vSet,treason:vTreason,score:vScore,crew:vCrew}[tab](S));drawCard()}

/* ---------- the damage report: one picture for the group chat, drawn on this phone ---------- */
const svgImg=h=>new Promise(ok=>{const m=new Image;m.onload=()=>ok(m);m.onerror=()=>ok(null);m.src="data:image/svg+xml,"+encodeURIComponent(h)});
async function drawReport(){
  const S=stats(),A=Object.values(S).sort(ranked),W=1080,M=56,IN=W-M*2,k="#2a0710",TI='"Titan One","Arial Black",sans-serif',NU='Nunito,system-ui,sans-serif';
  await Promise.race([Promise.all([`40px "Titan One"`,`900 40px Nunito`,`800 40px Nunito`].map(f=>document.fonts.load(f))).catch(()=>{}),new Promise(r=>setTimeout(r,3000))]);
  const pics=await Promise.all(A.map(s=>svgImg(glass(s.p,s.pints,'xmlns="http://www.w3.org/2000/svg" width="312" height="408"').replace('viewBox="0 0 40 62"','viewBox="-6 -3 52 68"')))),AW=awards(A);
  const P=logs().filter(l=>l.kind==="drink"&&l.v&&!l.fake&&l.what!=="water"),live=P.filter(l=>!l.retro),T=(live.length?live:P).map(l=>l.at),total=A.reduce((n,s)=>n+s.pints,0),pubs=new Set(P.map(l=>l.pub)).size;
  const worst=logs().filter(l=>["dare","nom"].includes(l.kind)&&l.res==="done"&&l.deck!=="order"&&S[l.p]).sort((a,b)=>b.pts-a.pts)[0];
  const cv=document.createElement("canvas"),c=cv.getContext("2d");
  const font=(px,f,w="")=>c.font=`${w} ${px}px ${f}`,fit=(t,px,max,f,w)=>{do font(px,f,w);while(c.measureText(t).width>max&&(px-=2)>18)};
  const wrap=(t,max)=>{const o=[];let l="";for(const w of t.split(/\s+/)){if(l&&c.measureText(l+" "+w).width>max){o.push(l);l=w}else l=l?l+" "+w:w}return l?[...o,l]:o};
  const big=(t,x,y,fill,sw)=>{c.lineJoin="round";c.lineWidth=sw;c.strokeStyle=k;c.strokeText(t,x,y);c.fillStyle=fill;c.fillText(t,x,y)};
  const box=(x,y,w,h,fill)=>{c.beginPath();c.roundRect(x,y,w,h,28);c.fillStyle=fill;c.fill();c.lineWidth=7;c.strokeStyle=k;c.stroke()};
  const paint=H=>{ // returns how tall it came out. Run once to measure, once for real
    c.fillStyle="#d3142f";c.fillRect(0,0,W,H);c.fillStyle="#fff";c.globalAlpha=.5;for(let i=0;i<H/42;i++){c.beginPath();c.arc((i*397)%W,(i*613)%H,4+i%5,0,7);c.fill()}c.globalAlpha=1;
    c.textBaseline="alphabetic";c.textAlign="center";let y=96;font(50,TI);big("12 Pints of Christmas",W/2,y,"#fff",14);y+=128;fit("Damage report",136,IN,TI);big("Damage report",W/2,y,"#ffbe1a",26);y+=66;
    const d=new Date(ev().started||T.at(-1)||Date.now()).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});font(36,NU,900);c.fillStyle="#fff";c.fillText(d,W/2,y);y+=50;
    const sum=`${fmt(total)||0} ${total===1?"pint":"pints"}, ${pl(pubs,"pub")}${T.length>1?`, ${hm(Math.min(...T))} to ${hm(Math.max(...T))}`:""}`;c.fillText(sum,W/2,y);y+=40;
    const rh=112,th=A.length*rh+66;box(M,y,IN,th,"#fff8f0");c.fillStyle=k;font(28,NU,900);c.textAlign="right";c.fillText("Pints",W-M-190,y+46);c.fillText("Points",W-M-36,y+46);y+=62;
    A.forEach((s,i)=>{const m=y+rh/2;if(i){c.fillStyle="#2a071022";c.fillRect(M+30,y,IN-60,3)}const rank=1+A.findIndex(o=>o.pints===s.pints&&o.pts===s.pts);
      c.textAlign="center";c.fillStyle=k;font(rank>9?36:44,TI);c.fillText(rank,M+56,m+16);if(pics[i])c.drawImage(pics[i],M+98,y+9,72,94);
      c.textAlign="left";const sub=s.p.home?"Went home":"",ny=m+(sub?4:16);fit(s.p.name,46,IN-530,TI);c.fillText(s.p.name,M+190,ny);if(sub){font(26,NU,800);c.fillText(sub,M+190,m+38)}
      c.textAlign="right";font(46,TI);c.fillText(fmt(s.pints)||0,W-M-190,m+16);c.fillText(s.pts,W-M-36,m+16);y+=rh});y+=4+36;
    if(AW.length){const cw=(IN-80-40)/2,rows=[];for(let i=0;i<AW.length;i+=2)rows.push(AW.slice(i,i+2).map(([t,w,x])=>{w=w.length>3?w.slice(0,2).join(", ")+` and ${w.length-2} more`:w.join(", ");fit(w.split(" ").sort((a,b)=>b.length-a.length)[0],42,cw,TI);const f=c.font,L=wrap(w,cw);return{t,x,f,L}}));
      const hs=rows.map(r=>Math.max(...r.map(a=>a.L.length))*46+100),h=hs.reduce((a,b)=>a+b,0)+126;box(M,y,IN,h,"#ffbe1a");c.textAlign="left";c.fillStyle=k;font(52,TI);c.fillText("Awards",M+40,y+72);let q=y+104;
      rows.forEach((r,i)=>{r.forEach((a,j)=>{const x=M+40+j*(cw+40);font(28,NU,900);c.fillText(a.t,x,q+30);c.font=a.f;a.L.forEach((l,n)=>c.fillText(l,x,q+76+n*46));font(28,NU,800);c.fillText(a.x,x,q+66+a.L.length*46-2)});q+=hs[i]});y+=h+36}
    if(worst){font(38,NU,800);const L=wrap(raw(worst),IN-80),h=L.length*50+206;box(M,y,IN,h,"#ff5c9f");c.textAlign="left";c.fillStyle=k;font(52,TI);c.fillText("Crime of the night",M+40,y+72);font(38,NU,800);L.forEach((l,n)=>c.fillText(l,M+40,y+132+n*50));
      const by=`${D.players[worst.p].name}, ${PUBS[worst.pub][0]}, ${sg(worst.pts)}`;fit(by,34,IN-80,NU,900);c.fillText(by,M+40,y+h-42);y+=h+36}
    return Math.round(y+24)};
  cv.width=W;cv.height=8;const H=paint(8);cv.height=H;paint(H);
  return{blob:await new Promise(r=>cv.toBlob(r,"image/png")),alt:`Damage report. ${A.map(s=>`${s.p.name}: ${fmt(s.pints)||0} pints, ${s.pts} points`).join(". ")}`}}
let repFile=null,repUrl=null;

/* ---------- actions ---------- */
function pool(k,st=nowStage()){const c=[],o=src();if(o!=="claude")for(const x of oursNow(k))c.push([x.text,3]);
  if(o!=="ours"&&k!=="pub"){const b=DECKS[k].d,h=Math.ceil(b.length/2),T=[b.slice(0,h),b.slice(h),LATE[k]?.[3]||[],LATE[k]?.[4]||[],LATE[k]?.[5]||[]];for(const x of T[st-1])c.push([x,6]);for(let q=st-2;q>=(st>2?st-2:0);q--)for(const x of T[q])c.push([x,q===st-2?(st>2?.4:1):.15])}return c}
function deal(k,st){const all=pool(k,st),used=new Set(logs().map(l=>l.text)),L=all.filter(x=>!used.has(x[0])),P=L.length?L:all;if(!P.length)return null;let t=P.reduce((s,x)=>s+x[1],0)*Math.random();for(const x of P)if((t-=x[1])<0)return x[0];return P[0][0]}
/* when every pint at a stop is validated, everyone gets a dare for the next one */
const sr=()=>D.state.deal?.round===cur().round&&D.state.deal?.sr||0,aid=(p,i,r=cur().spirits?sr():0)=>`a_${p}_${i}${r?"s"+r:""}_${cur().round}`,mineAt=(p,i)=>D.log[aid(p,i)];
const downed=p=>logs().filter(l=>l.kind==="drink"&&l.p===p&&l.v&&!l.fake&&l.what==="pint").length,heat=(p,i)=>cur().spirits?5:Math.min(4,Math.max(stageOf(i),p?1+Math.floor(downed(p)/3):1));
const slack=i=>out().filter(p=>(p.joined|0)<=i&&!logs().some(l=>l.kind==="drink"&&l.p===p.id&&l.pub===i&&!l.fake&&(!l.need||l.v)));
async function dealTo(p,i,r=0){const st=heat(p.id,i),used=new Set(logs().map(l=>l.text)),ok=(!r&&((p.slot|0)+i)%2&&pool("order",st).length?["order"]:hat(st)).filter(k=>pool(k,st).length),nu=ok.filter(k=>pool(k,st).some(x=>!used.has(x[0]))),ks=nu.length?nu:ok;if(!ks.length)return;const k=pick(ks);
  await put("log",aid(p.id,i,r),{kind:"dare",auto:true,round:cur().round,p:p.id,pub:i,deck:k,text:deal(k,st),mult:MULT[st-1],at:Date.now(),res:null})}
/* now and then the deal also makes one person the secret saboteur, until the next deal */
const sabNow=()=>{const x=D.state.sab;return x&&x.round===cur().round&&!x.over&&!cur().spirits&&D.players[x.p]?x:null},accused=x=>D.log[`acc_${me}_${x.pub}_${x.round}`];
async function endSab(by){const x=sabNow();if(!x)return;const {id:_,...b}=x;await put("log",`sab_${x.pub}_${x.round}`,{kind:"sab",round:x.round,p:x.p,pub:x.pub,by:by||null,res:by?"fail":"done",pts:by?-10:40,at:Date.now()});await put("state","sab",{...b,over:true,by:by||null})}
async function pickSab(i){const was=logs().filter(l=>l.kind==="sab"),L=out().filter(p=>(p.joined|0)<=i);if(L.length<3||i<1)return;const last=Math.max(0,...was.map(l=>l.pub));if(Math.random()>.45&&i-last<3)return;
  const F=L.filter(p=>!was.some(l=>l.p===p.id)),st=Math.max(2,stageOf(i));await put("state","sab",{round:cur().round,pub:i,p:pick(F.length?F:L).id,text:pick(SAB[st]),at:Date.now()})}
const sabBox=x=>me===x.p?`<div class="sab"><h3>You're the saboteur</h3><p>${esc(x.text)}</p><small>Hide your phone. Only wind up your own lot. Don't get caught before the next tasks and you score 40. If it gets properly nasty, own up.</small></div>`:`<div class="sab"><h3>There's a saboteur</h3><p>One of you has a secret job: start arguments and be a pain in the arse until the next tasks.</p></div>`;
/* last to claim a pint in the Nags drinks from the shoe. Leave early and it's whoever hasn't finished. Goes by when it was claimed, not when somebody got round to validating it */
const shoes=()=>logs().filter(l=>l.deck==="shoe");
async function shoe(){const n=pubNow();if(PUBS[n].key!==SHOE.pub||shoes().length)return;const L=out().filter(p=>(p.joined|0)<=n),t={};for(const l of logs())if(l.kind==="drink"&&l.pub===n&&!l.fake&&(!l.need||l.v)&&l.what!=="water")t[l.p]=Math.min(t[l.p]??Infinity,l.at);
  const F=L.filter(p=>t[p.id]).sort((a,b)=>t[b.id]-t[a.id]),late=L.filter(p=>!t[p.id]);if(L.length<2||!F.length)return;
  for(const p of late.length?late:F.slice(0,1))await put("log",`shoe_${p.id}_${cur().round}`,{kind:"dare",deck:"shoe",round:cur().round,p:p.id,pub:n,text:SHOE.text,mult:1,at:Date.now(),res:null})}
async function dealAll(i){if(i<0||D.state.deal?.round===cur().round&&D.state.deal?.pub===i)return;await endSab();await shoe();for(const p of out())if((p.joined|0)<=i&&!mineAt(p.id,i))await dealTo(p,i);await pickSab(i);await put("state","deal",{round:cur().round,pub:i,at:Date.now()})}
async function dealSpirits(r){const i=pubNow();for(const p of out())if(!D.log[aid(p.id,i,r)])await dealTo(p,i,r);await put("state","deal",{round:cur().round,pub:i,sr:r,at:Date.now()})}
const roundUp=()=>{const n=pubNow();if(!cur().spirits&&out().length&&!slack(n).length)dealAll(nextPub(n))};
function topUp(){const x=D.state.deal,p=D.players[me];if(mode!=="live"||!begun()||!x||x.round!==cur().round||x.sr||cur().spirits||!out().includes(p)||(p.joined|0)>x.pub||x.pub<pubNow())return;const k=x.round+"_"+x.pub+"_"+me;if(ls.get("top12")===k)return;if(mineAt(me,x.pub))return ls.set("top12",k);if(Date.now()-x.at<8000)return;ls.set("top12",k);dealTo(p,x.pub)}
setInterval(topUp,4000);setInterval(()=>keep(),13000);
const VER=15;async function fresher(){if(document.hidden||document.querySelector("dialog[open]")||Object.keys(Q).length)return;try{const v=+(await(await fetch("sw.js?t="+Date.now(),{cache:"no-store"})).text()).match(/12pints-v(\d+)/)[1];if(v>VER&&ls.get("rel12")!==String(v)){ls.set("rel12",String(v));location.reload()}}catch{}}
document.addEventListener("visibilitychange",fresher);setInterval(fresher,120000);
let dealSeen="";
function dealt(){const x=D.state.deal;if(!x||x.round!==cur().round||(x.sr?!cur().spirits:x.pub!==nextPub(pubNow())))return;const k=x.round+x.pub+"s"+(x.sr||0);if(dealSeen===k)return;if(document.querySelector("dialog[open]")||rolling)return;dealSeen=k;if(Date.now()-x.at<600000)showDeal()}
function showDeal(){drawDeal();$("dDeal").showModal();$("dDeal").scrollTop=0}
function drawDeal(){const i=D.state.deal?.pub,P=PUBS[i];if(!P)return;const L=out().map(p=>[p,mineAt(p.id,i)]).filter(x=>x[1]),m=L.find(x=>x[0].id===me);
  const sh=shoes().filter(l=>l.pub===pubNow()&&!l.res);sh.forEach(l=>seen.add(l.id));
  $("dealIn").innerHTML=`<p style="font-weight:900">${cur().spirits?"The dead have spoken":"That's everyone's pint. Next up:"}</p><h2>${cur().spirits?"Spirits":esc(P[0])}</h2>${m?`<h3>${m[1].deck==="order"?"Order like this":"Your act of treason"}</h3><p class="mission">${say(m[1])}</p>`:""}${cur().spirits?`<button class="beer huge" data-a="close">Do it</button>`:`${(l=>l?`<p style="font-weight:900">${line(l)}.</p>`:"")(logs().find(l=>l.kind==="sab"&&l.pub===pubNow()))}${sh.length?`<div class="shoe"><h3>Slowest pint: ${sh.map(l=>nm(l.p)).join(", ")}</h3><p>${esc(SHOE.text)}</p></div>`:""}${sabNow()?sabBox(sabNow()):""}<button class="beer huge" data-a="go">Everybody out</button><p>${dirs(P)}</p>`}${i>=4?`<p style="font-weight:900">${cur().spirits?"Tap water all round.":"Pint of water each before you go."} Traitors get hangovers too.</p>`:""}<h3>Everyone else</h3><ul>${L.filter(x=>x!==m).map(x=>`<li style="display:block"><strong>${esc(x[0].name)}</strong><p>${x[1].deck==="order"?"<b>Order:</b> ":""}${say(x[1])}</p></li>`).join("")||"<li>Just you.</li>"}</ul><button data-a="close">Close</button>`}
let nomP=null,fixP=null;
let adjP=null;const hm=t=>new Date(t).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}),snap=()=>{try{const x=JSON.parse(ls.get("snap"+room)||"null");return x&&x.D?x:null}catch{return null}};
/* each phone keeps its own copy of the game, and never swaps it for one with a lot less in it */
let snapAt=0;function keep(){if(mode!=="live"||!begun()||Date.now()-snapAt<12000)return;const n=Object.keys(D.log).length,x=snap();if(!n||(x&&x.D.state?.crawl?.round===cur().round&&n<x.n*.8))return;snapAt=Date.now();ls.set("snap"+room,JSON.stringify({at:snapAt,n,pints:logs().filter(l=>l.kind==="drink"&&l.v&&!l.fake).length,D:{players:D.players,log:D.log,dares:D.dares,pubs:D.pubs,state:D.state}}))}
function drawAdj(){const p=D.players[adjP];if(!p)return;$("nomIn").innerHTML=`<h2>${esc(p.name)}: ${stats()[p.id]?.pts??0} points</h2><div class="row">${[-20,-10,-5,5,10,20].map(n=>`<button data-a="adjgo" data-n="${n}">${sg(n)}</button>`).join("")}</div><button data-a="close">Done</button>`}
function vSet(){const n=pubNow(),N=PUBS.length,x=snap(),of=offRoute();return `<section><div class="hd"><h2>Settings</h2><button data-a="backCrew">Back</button></div><h3>Route and where you are</h3><ul>${PUBS.map((p,i)=>`<li class="rt"><button class="link nmb" data-a="editPub" data-i="${i}">${i+1}. ${esc(p[0])}</button><span class="rb">${i===n?"<b>You're here</b>":`${i>n+1?`<button data-a="shift" data-i="${i}" data-by="-1" aria-label="Move ${esc(p[0])} earlier">↑</button>`:""}${i>n&&i<N-1?`<button data-a="shift" data-i="${i}" data-by="1" aria-label="Move ${esc(p[0])} later">↓</button>`:""}<button data-a="goTo" data-i="${i}">Go</button>`}</span></li>`).join("")}</ul><p class="small">Tap a name to rename it, move its pin or take it off.</p><button data-a="addPub">Add a pub next</button>${of.length?`<h3>Not on the route</h3><ul>${of.map(k=>`<li><span>${esc(pubOf(k)[0])}</span><button data-a="backPub" data-k="${esc(k)}">Put back</button></li>`).join("")}</ul>`:""}</section>
  <section style="background:var(--beer)"><h2>Scores</h2><button data-a="fix">Add or validate pints</button><h3>Add or take points</h3><div class="row">${crew().map(p=>`<button data-a="adj" data-id="${esc(p.id)}">${esc(p.name)}</button>`).join("")}</div></section>
  <section style="background:var(--ice)"><h2>Saved game</h2><p>Everything saves as you go. This phone also keeps its own copy in case somebody wrecks it${x?`: last saved ${hm(x.at)}, ${x.pints} pints`:""}.</p>${x?`<button data-a="restore">Put the saved game back</button>`:""}</section>
  <section><h2>Admin</h2><div class="row"><button data-a="lobby">Sign-up page</button><button data-a="bulk">Add a list of names</button><button data-a="wipe">Start again</button></div></section>`}
function drawFix(){const p=D.players[fixP];if(!p)return;const mine=fixP===me&&mode!=="local",row=(P,i)=>{if(P.skip)return"";const L=logs().filter(l=>l.kind==="drink"&&l.what!=="water"&&l.p===fixP&&l.pub===i),ok=L.some(l=>!l.fake&&(!l.need||l.v)),w=L.find(l=>l.need&&!l.v&&!l.fake);
    return`<li><span><strong>${i+1}. ${esc(P[0])}</strong></span>${ok?`<span>Counted</span>`:w?mine?`<span>Needs a witness</span>`:`<button class="beer" data-a="fixgo" data-i="${i}">Validate</button>`:`<button data-a="fixgo" data-i="${i}">${mine?"I had one":"I saw it"}</button>`}</li>`};
  $("nomIn").innerHTML=`<h2>${mine?"Your pints":esc(p.name)+"'s pints"}</h2><div class="row">${out().map(q=>`<button data-a="fix" data-id="${esc(q.id)}" aria-pressed="${q.id===fixP}">${esc(q.name)}</button>`).join("")}</div><ul class="fx">${PUBS.slice(0,pubNow()+1).map(row).join("")}</ul><button data-a="close">Done</button>`}
function drawNom(){const L=canNom(),p=nomP&&D.players[nomP],late=pubNow()>=6,had=p&&logs().some(l=>l.kind==="nom"&&l.p===nomP&&l.what==="shot"),ks=late?["water","coat","worst"]:["neck",...(had?[]:["shot"]),"worst"];
  $("nomIn").innerHTML=`<h2>${p?"What's "+esc(p.name)+" doing?":"Who's getting it?"}</h2>${p?`<div class="nk">${ks.map(k=>`<button class="beer" data-a="nomgo" data-k="${k}">${NOMS[k][0]}</button>`).join("")}</div>`:`<div class="row">${L.map(q=>`<button data-a="nomp" data-id="${esc(q.id)}">${esc(q.name)}</button>`).join("")}</div>`}<button class="link" data-a="close">Not yet</button>`}
const raw=l=>{const d=deckOf(l);return(d.lead?d.lead+" ":"")+(textOf(l)||"")},say=l=>esc(raw(l)),hush=l=>(l.kind==="order"||l.auto)&&!l.res&&l.claim==null;
/* everything comes out of one hat: mostly treason, with the old decks mixed in */
const ACTS=["treason","treason","treason","treason","girl","bloke","stranger","feral"],hat=st=>st>2?[...ACTS,"treason","treason","treason","feral"]:ACTS,usable=k=>k==="pub"?src()!=="ours":pool(k).length>0;
const make=(k,p,st=heat(p,pubNow()))=>add(k==="curse"||k==="group"?k:"dare",{p:p||null,deck:k,text:k==="pub"?PUBS[pubNow()][6]:deal(k,st),pub:pubNow(),mult:MULT[st-1],res:null});
$("dCard").addEventListener("cancel",e=>{if(rolling)e.preventDefault()});
const rsvpUI=()=>$("jPubL").hidden=$("jR").value!=="late";$("jR").onchange=rsvpUI;
function joinForm(p){edit=p||null;$("jPub").innerHTML=PUBS.map((p,i)=>`<option value="${i}">${i+1}. ${esc(p[0])}</option>`).join("");$("joinT").textContent=p?"Edit "+p.name:"Sign up";$("jName").value=p?.name||"";$("jPub").value=p?p.joined|0:pubNow();$("jUsual").value=p?.usual||"pint";$("jR").value=p?(p.rsvp==="no"?"no":p.joined?"late":"in"):begun()&&pubNow()>0?"late":"in";rsvpUI();const L=p||D.players[me]?[]:everyone().filter(q=>q.rsvp!=="no");$("jWho").hidden=!L.length;$("jNames").innerHTML=L.map(q=>`<button type="button" data-a="me" data-id="${esc(q.id)}">${esc(q.name)}</button>`).join("");$("jMeL").hidden=!!p;$("jX").hidden=!p;$("jHome").textContent=p?.home?"Back out":"Gone home";$("jThis").hidden=p?.id===me;$("jMe").checked=!D.players[me];$("dJoin").showModal()}
let pubI=0;function splash(){const s=$("splash");s.classList.remove("go");void s.offsetWidth;s.classList.add("go")}
const A={
  close(){document.querySelectorAll("dialog[open]").forEach(d=>d.close())},reload(){location.reload()},join(){joinForm()},edit(d){joinForm(D.players[d.id])},
  zin(){map?.zoomIn()},zout(){map?.zoomOut()},locate(){view=null;fly(pubNow())},loc(){shareLoc()},
  invite(){$("iLink").value=link();$("dInv").showModal()},async copy(){try{await navigator.clipboard.writeText(link());$("iMsg").textContent="Copied. Chuck it in the group chat."}catch{$("iLink").select();$("iMsg").textContent="Press and hold the link to copy it."}},
  async report(){if(!crew().length)return toast("Nobody's in yet.");const b=$("repIn"),go=$("repGo"),dl=$("repDl");repFile=null;go.hidden=dl.hidden=true;b.innerHTML="<p>Counting the bodies…</p>";$("dRep").showModal();
    try{const{blob,alt}=await drawReport();if(!blob)throw 0;repFile=new File([blob],"12-pints-damage-report.png",{type:"image/png"});if(repUrl)URL.revokeObjectURL(repUrl);repUrl=URL.createObjectURL(blob);const m=new Image;m.src=repUrl;m.alt=alt;b.replaceChildren(m);
      const can=!!navigator.canShare?.({files:[repFile]});go.hidden=!can;dl.href=repUrl;dl.hidden=can&&isIOS}catch{b.innerHTML="<p>Couldn't draw it. Close this and try again.</p>"}},
  repSend(){if(repFile)navigator.share({files:[repFile]}).catch(()=>{})},
  send(){navigator.share?.({title:"12 Pints of Christmas",text:"Sign up",url:link()}).catch(()=>{})},
  editPub(d){pubI=+d.i;$("eT").textContent="Edit "+PUBS[pubI][0];$("eName").value=PUBS[pubI][0];$("eOff").hidden=pubI<=pubNow();$("dPub").showModal()},
  dragPub(){$("dPub").close();tab="map";view=drag=pubI;fly(pubI);toast("Drag the pub to where it should be.")},
  addPub(){const c=fix?[fix.o,fix.a]:map?map.getCenter().toArray():[BASE[0][2],BASE[0][3]],k="x"+uid(),L=routeKeys(),i=pubNow()+1;put("pubs","k"+k,{name:"New pub",lng:+c[0].toFixed(6),lat:+c[1].toFixed(6)});L.splice(i,0,k);A.route(L);rebuild();A.editPub({i});$("eName").select()},
  route(L){return put("state","route",{list:L.join(",")})},offPub(){const L=routeKeys(),i=pubI,n=PUBS[i][0];$("dPub").close();if(i<=pubNow())return;const was=[...L];L.splice(i,1);A.route(L).then(()=>toast(n+" is off the route.",()=>A.route(was)))},
  backPub(d){const L=routeKeys();L.push(d.k);A.route(L)},shift(d){const L=routeKeys(),i=+d.i,j=i+ +d.by,n=pubNow();if(i<=n||j<=n||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];A.route(L)},
  settings(){tab="set";$("panel").scrollTop=0},backCrew(){tab="crew"},
  goTo(d){const i=+d.i;ask("Move everyone to "+PUBS[i][0]+"?","This changes the current pub on everybody's phone. No pints or points are lost.","Move",()=>A.move({i}))},
  adj(d){adjP=d.id;drawAdj();if(!$("dNom").open)$("dNom").showModal()},adjgo(d){const p=adjP;add("adj",{p,pts:+d.n,by:me||null},D.players[p].name+" "+sg(+d.n)+".").then(drawAdj)},
  restore(){const x=snap();if(!x)return;ask("Put the saved game back?",`This phone saved it at ${hm(x.at)} with ${x.pints} pints in. Anything missing gets added back for everyone.`,"Put it back",async()=>{const same=D.state.crawl?.round===x.D.state?.crawl?.round;for(const c of["players","log","dares","pubs","state"])for(const id in x.D[c]||{}){const{id:_,...b}=x.D[c][id];if(c==="state"?same&&D.state[id]:D[c][id])continue;await put(c,id,b)}toast("Saved game is back.")})},
  solo(){$("setup").hidden=true;boot()},async rules(){try{await navigator.clipboard.writeText($("rules").textContent);$("rMsg").textContent="Copied."}catch{$("rMsg").textContent="Press and hold the text to copy it."}},
  who(d){who=d.id},sort(d){sort=d.s},target(d){target=d.id},me(d){me=who=d.id;ls.set("me12",me);if($("dJoin").open)$("dJoin").close();if(D.players[me]?.rsvp==="ask")joinForm(D.players[me])},bulk(){$("bN").value="";$("dBulk").showModal()},lobby(){lob=true;$("lobby").scrollTop=0},look(){lob=false},
  src(d){put("state","settings",{...(D.state.settings||{}),src:d.v})},
  setDate(){$("dtI").value=ev().date||"";$("dDate").showModal()},
  kick6(){ask("Kick it off?","Opens the game on everyone's phone at stop 1. Any practice pints and treason are wiped.","Kick off",async()=>{await put("state","crawl",{round:"r"+Date.now(),pub:0});lastStage=1;view=null;tab="map";const {id:_,...b}=ev();await put("state","event",{...b,started:Date.now()});lob=null;splash();draw()})},
  cal(){const t=when(),p=n=>String(n).padStart(2,"0"),f=d=>`${d.getUTCFullYear()}${p(d.getUTCMonth()+1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}00Z`,a=document.createElement("a");
    a.href=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("12 Pints of Christmas")}&dates=${f(t)}/${f(new Date(+t+216e5))}&location=${encodeURIComponent("Coleham Tap, Shrewsbury")}&details=${encodeURIComponent("Kick-off 6pm. Late means a fine.")}`;a.target="_blank";a.rel="noopener";a.click()},
  async install(){const e=askInstall;askInstall=null;await e?.prompt();draw()},
  leave(){const w=slack(pubNow()),t=nextPub(pubNow()),f=async()=>{await dealAll(t);A.move({i:t})};if(w.length&&begun())ask("Leave now?",`Still waiting on ${w.slice(0,4).map(p=>p.name).join(", ")}${w.length>4?" and "+(w.length-4)+" more":""}. The next tasks get dealt either way.`,"Leave them",f);else f()},
  movehere(){if(here>=0){const i=here;begun()&&i>pubNow()?dealAll(i).then(()=>A.move({i})).then(draw):A.move({i})}},deals(){showDeal()},go(){$("dDeal").close();A.leave()},
  async move(d){const o=cur(),i=+d.i;if(await put("state","crawl",{round:o.round,pub:i})){view=null;fly(i,1400);stageUp();toast("Now at "+PUBS[i][0]+".",()=>put("state","crawl",{round:o.round,pub:o.pub|0}))}},
  async pint(){if(!who)return;if(!D.players[me]&&mode!=="local"){toast("Sign up first, then you can log and validate.");return joinForm()}
    const self=who===me&&mode!=="local",n=D.players[who].name;if(await add("drink",{p:who,what:"pint",need:true,v:self?null:me||who},self?"Claimed. Now get someone to validate it.":n+"'s pint counts."))if(!self){splash();roundUp();setTimeout(dealt,900)}},
  valid(d){const l=D.log[d.id];if(!l||l.v)return;if(!D.players[me]){toast("Sign up first.");return joinForm()}if(l.p===me)return toast("You can't validate your own pint. Nice try.");put("log",d.id,{...l,v:me}).then(()=>{splash();toast(D.players[l.p].name+"'s pint counts.",()=>put("log",d.id,l));roundUp();setTimeout(dealt,900)})},
  fake(d){const l=D.log[d.id];if(!l||l.p===me)return;put("log",d.id,{...l,fake:true,v:null,by:me||null}).then(()=>toast(D.players[l.p].name+" got caught lying. Minus 5.",()=>put("log",d.id,l)))},
  async pintfor(d){who=d.id;await A.pint();who=me},toggleHome(){const p=edit;$("dJoin").close();A.home({id:p.id})},kickThis(){const p=edit;$("dJoin").close();A.kick({id:p.id})},thisIsMe(){const p=edit;$("dJoin").close();A.me({id:p.id})},
  fix(d){fixP=d.id||me||out()[0]?.id;if(!fixP)return;drawFix();if(!$("dNom").open)$("dNom").showModal()},
  async fixgo(d){const i=+d.i,p=fixP,mine=p===me&&mode!=="local";if(mode!=="local"&&!D.players[me]){$("dNom").close();toast("Sign up first.");return joinForm()}const L=logs().filter(l=>l.kind==="drink"&&l.what!=="water"&&l.p===p&&l.pub===i);if(L.some(l=>!l.fake&&(!l.need||l.v)))return drawFix();
    const w=L.find(l=>l.need&&!l.v&&!l.fake),f=L.find(l=>l.fake);if(mine){if(!w)await add("drink",{p,pub:i,what:"pint",need:true,v:null,retro:true},"Claimed. Now get someone to validate it.")}else if(w||f){const{id,...b}=w||f;await put("log",id,{...b,fake:null,by:null,v:me||p});toast(D.players[p].name+"'s pint counts.")}else await add("drink",{p,pub:i,what:"pint",need:true,v:me||p,retro:true},D.players[p].name+"'s pint counts.");
    drawFix();roundUp()},
  accuse(){$("nomIn").innerHTML=`<h2>Who's the saboteur?</h2><div class="row">${out().filter(p=>p.id!==me).map(q=>`<button data-a="accgo" data-id="${esc(q.id)}">${esc(q.name)}</button>`).join("")}</div><button class="link" data-a="close">Not sure yet</button>`;$("dNom").showModal()},
  async accgo(d){$("dNom").close();const x=sabNow();if(!x||accused(x))return toast("Too late. It's already come out.");const hit=x.p===d.id;await put("log",`acc_${me}_${x.pub}_${x.round}`,{kind:"accuse",round:x.round,pub:x.pub,p:me,who:d.id,hit,pts:hit?20:-5,at:Date.now()});if(hit){await endSab(me);splash();toast("Got them. "+D.players[d.id].name+" was the saboteur. +20.")}else toast("Wrong. "+D.players[d.id].name+" is innocent. Minus 5.")},
  nom(){nomP=null;drawNom();$("dNom").showModal()},nomp(d){nomP=d.id;drawNom()},
  async nomgo(d){const p=nomP;if(!p||nomAt(p)||credit(stats()[me])<1)return toast("Too slow. Somebody got there first.");const st=Math.min(5,heat(p,pubNow())+1),text=d.k==="worst"?deal("treason",st)||deal("treason",4):NOMS[d.k][1];$("dNom").close();const id=await add("nom",{p,by:me,what:d.k,text,mult:1,res:null});if(id){splash();showCard(id)}},
  unclaim(d){put("log",d.id,null)},
  spirits(){ask("Unlock the spirits?","That's every stop done. This opens the last and worst stage for everyone. The spirits are ghosts, not shots.","Raise the dead",async()=>{await endSab();await put("state","crawl",{round:cur().round,pub:pubNow(),spirits:true});stageUp();await dealSpirits(1)})},
  async round(){if(!D.players[me]&&mode!=="local"){toast("Sign up first.");return joinForm()}const i=at(),had=new Set(logs().filter(l=>l.kind==="drink"&&l.what!=="water"&&l.pub===i&&!l.fake).map(l=>l.p)),L=out().filter(p=>!had.has(p.id)&&(p.joined|0)<=i);
    if(!L.length)return toast("Everyone's already had one here.");const ids=[];for(const p of L)ids.push(await add("drink",{p:p.id,what:"pint",need:true,pub:i,v:p.id===me&&mode!=="local"?null:me||p.id}));splash();toast(`Logged ${L.length}.${L.find(p=>p.id===me)&&mode!=="local"?" Yours still needs a witness.":""}`,()=>ids.forEach(x=>put("log",x,null)));roundUp();setTimeout(dealt,900)},
  openp(d){openP=openP===d.id?null:d.id},rap(){allRap=!allRap},card(d){showCard(d.id)},
  res(d){const l=D.log[d.id];if(!l||l.res)return;if(mode!=="local"&&!D.players[me]){toast("Sign up first.");return joinForm()}if(l.p===me&&mode!=="local"&&deckOf(l).out[+d.i][1]>0)return put("log",d.id,{...l,claim:+d.i}).then(()=>{drawCard();toast("Claimed. Now get someone to approve it.")});return A.judge(l,+d.i)},
  approve(d){const l=D.log[d.id];if(!l||l.res||l.claim==null)return;if(!D.players[me]){toast("Sign up first.");return joinForm()}if(l.p===me)return toast("You can't approve your own.");return A.judge(l,l.claim).then(()=>{splash();toast("Approved. "+D.players[l.p].name+" gets "+ptsOf(l,l.claim)+".",()=>put("log",l.id,l))})},
  reject(d){const l=D.log[d.id];if(!l||l.res||l.p===me)return;if(!D.players[me]){toast("Sign up first.");return joinForm()}return A.judge(l,deckOf(l).out.length-1).then(()=>toast("Bollocks called on "+D.players[l.p].name+".",()=>put("log",l.id,l)))},
  reopen(d){const l=D.log[d.id];if(!l?.res)return;return put("log",d.id,{...l,res:null,pts:null,label:null,claim:null,ok:null}).then(()=>{drawCard();toast(D.players[l.p].name+"'s task is open again.",()=>put("log",d.id,l))})},
  noclaim(d){const l=D.log[d.id];if(l&&!l.res)put("log",d.id,{...l,claim:null}).then(drawCard)},
  judge(l,i){const p=ptsOf(l,i);return put("log",l.id,{...l,res:p>0?"done":"fail",pts:p,label:deckOf(l).out[i][0],ok:me||null}).then(ok=>{if(ok)drawCard();if(cur().spirits&&sr()&&l.auto&&out().every(p=>D.log[aid(p.id,pubNow())]?.res)){dealSpirits(sr()+1);toast("That's everyone. The dead want another round.")}})},
  lost(d){const l=D.log[d.id];if(l)put("log",d.id,{...l,p:d.p,res:"lost"})},
  scrap(d){put("log",d.id,null)},
  del(d){const l=D.log[d.id];if(l)put("log",d.id,null).then(ok=>ok&&toast("Removed.",()=>put("log",d.id,l)))},
  deld(d){const l=D.dares[d.id];if(l)put("dares",d.id,null).then(ok=>ok&&toast("Removed.",()=>put("dares",d.id,l)))},
  fine(){$("nWho").innerHTML=crew().map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");$("nWhy").value="";$("dFine").showModal()},
  own(){$("cText").value="";$("dDare").showModal()},
  home(d){const p=D.players[d.id];put("players",p.id,{...p,home:!p.home}).then(ok=>ok&&toast(p.home?p.name+" is back out.":p.name+" has gone home. Weak.",()=>put("players",p.id,p)))},
  kick(d){const p=D.players[d.id];ask("Remove "+p.name+"?","Their pints and crimes vanish from the scores.","Remove",()=>put("players",p.id,null))},
  wipe(){ask("Start again?","Scores go back to nothing and the sign-up page comes back. Everyone stays on the list.","Start again",async()=>{const {id:_c,...c0}=D.state.crawl||{round:"r1",pub:0},{id:_e,...e0}=ev();await put("state","crawl",{round:"r"+Date.now(),pub:0});await put("state","event",{...e0,started:null});lob=null;lastStage=0;view=null;tab="map";fly(0);draw();toast("Clean slate.",async()=>{await put("state","crawl",c0);await put("state","event",e0);lob=null;draw()})})}
};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a],[data-tab]");if(!b)return;if(b.dataset.tab){if(b.dataset.tab==="map"){view=null;fly(pubNow())}tab=b.dataset.tab;draw();$("panel").scrollTop=0}else{A[b.dataset.a]?.(b.dataset);draw()}});
$("undo").onclick=()=>{$("toast").hidden=true;undoFn?.()};$("aY").onclick=()=>{$("dAsk").close();askFn?.()};
$("fJoin").onsubmit=async e=>{e.preventDefault();const id=edit?.id||uid(),slot=1+Math.max(-1,...everyone().map(p=>p.slot|0)),name=$("jName").value.trim();if(!name)return;
  if(await put("players",id,{at:Date.now(),home:false,slot,...edit,name,rsvp:$("jR").value==="no"?"no":"in",joined:$("jR").value==="late"?+$("jPub").value:0,usual:$("jUsual").value})){if(!edit&&$("jMe").checked)A.me({id});if(id===me)who=me;$("dJoin").close();draw()}};
$("fFine").onsubmit=e=>{e.preventDefault();const p=$("nWho").value;$("dFine").close();add("fine",{p,pts:+$("nPts").value,text:$("nWhy").value.trim(),pub:pubNow()},"On the record.")};
$("fDare").onsubmit=async e=>{e.preventDefault();if(await put("dares",uid(),{type:$("cType").value,lvl:+$("cLvl").value,text:$("cText").value.trim(),at:Date.now()})){$("dDare").close();toast("It's in. God help them.")}};

$("fPub").onsubmit=e=>{e.preventDefault();const i=pubI,p=PUBS[i];put("pubs","k"+p.key,{...(D.pubs["k"+p.key]||{}),name:$("eName").value.trim()||p[0]});$("dPub").close()};
$("fSet").onsubmit=async e=>{e.preventDefault();const m=$("sMsg"),b=$("sGo");let h="";try{h=new URL($("sUrl").value.trim()).host}catch{}
  if(!HOST.test(h)){m.textContent="That doesn't look right. It should end in firebaseio.com or firebasedatabase.app.";return}
  const r=[...crypto.getRandomValues(new Uint8Array(20))].map(x=>"abcdefghijkmnpqrstuvwxyz23456789"[x%32]).join("");b.disabled=true;m.textContent="Testing it…";
  try{const x=await fetch(`https://${h}/rooms/${r}/state/crawl.json`,{method:"PUT",body:JSON.stringify({round:"r1",pub:0})});if(x.status===401||x.status===403)throw "The database works but it's locked. Paste the rules in step 2 and press Publish.";if(!x.ok)throw "The database said no. Check you copied the whole address.";
    host=h;room=r;history.replaceState(null,"",link());ls.set("c12link",location.hash);$("setup").hidden=true;boot()}
  catch(t){m.textContent=typeof t==="string"?t:"Couldn't reach it. Check the address and your connection."}b.disabled=false};
$("fBulk").onsubmit=async e=>{e.preventDefault();const have=new Set(everyone().map(p=>p.name.toLowerCase())),N=[...new Set($("bN").value.split(/[\n,]/).map(x=>x.trim().slice(0,18)).filter(Boolean))].filter(x=>!have.has(x.toLowerCase()));let s=Math.max(-1,...everyone().map(p=>p.slot|0)),t=Date.now();$("dBulk").close();
  for(const n of N)await put("players",uid(),{name:n,rsvp:"ask",joined:0,home:false,slot:++s,usual:"pint",at:t++});toast(`Added ${N.length} ${N.length===1?"name":"names"}.`)};
$("fDate").onsubmit=async e=>{e.preventDefault();const {id:_,...b}=ev();await put("state","event",{...b,date:$("dtI").value});$("dDate").close();draw()};
$("sendB").hidden=!navigator.share;
/* installable: iPhones save the page address itself, so they get no manifest. Others get one that remembers the invite */
function app(){if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});if(isIOS||document.querySelector("link[rel=manifest]"))return;const b=location.origin+location.pathname,l=document.createElement("link");l.rel="manifest";
  l.href=URL.createObjectURL(new Blob([JSON.stringify({name:"12 Pints of Christmas",short_name:"12 Pints",id:b,start_url:room?link():b,scope:b,display:"standalone",orientation:"portrait",background_color:"#d3142f",theme_color:"#2a0710",icons:[{src:b+"icon-192.png",sizes:"192x192",type:"image/png"},{src:b+"icon-512.png",sizes:"512x512",type:"image/png"},{src:b+"icon-mask.png",sizes:"512x512",type:"image/png",purpose:"maskable"}]})],{type:"application/manifest+json"}));document.head.append(l)}
new ResizeObserver(()=>$("app").style.setProperty("--foot",$("foot").offsetHeight+"px")).observe($("foot"));
let booted=false;function boot(){if(booted)return;booted=true;app();load();rebuild();initMap();draw();connect();setInterval(()=>{if(!document.hidden)draw()},30000)}
if(!room&&ls.get("c12link")&&!location.hash){location.hash=ls.get("c12link");location.reload()}
else if(room){ls.set("c12link",location.hash);$("setup").hidden=true;boot()}
addEventListener("hashchange",()=>location.reload());
}
