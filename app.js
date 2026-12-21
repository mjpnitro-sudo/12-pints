{
const COL=["#ffb400","#e8590c","#8a5320","#2f9e58","#d6296f","#1b87a6","#7a55c7","#f2d024","#4d5bd6","#b3261e","#ff8fb8","#5fd0c0","#a3c644","#c9c9d6","#5b3a8c","#ff6f3c"],NAME={pint:"a pint",half:"a half",soft:"a soft drink",water:"a water"};
const $=i=>document.getElementById(i),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const uid=()=>"x"+Date.now().toString(36)+Math.random().toString(36).slice(2,7),pick=a=>a[Math.floor(Math.random()*a.length)];
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
let D={players:{},log:{},dares:{},state:{},pubs:{},loc:{}},PUBS=BASE,mode="wait",me=ls.get("me12"),tab="map",view=null,who=null,sort="pints",target="",edit=null,timer,undoFn,askFn,shownCard=null,rolling=false;const seen=new Set;

/* ---------- data ---------- */
function rebuild(){const o=D.pubs||{};PUBS=BASE.map((p,i)=>{const e=o["n"+i];if(!e)return p;const q=[...p];q[0]=e.name||p[0];if(Number.isFinite(e.lng)&&Number.isFinite(e.lat)){q[2]=e.lng;q[3]=e.lat;q.moved=true}q.skip=!!e.skip;return q});
  for(let i=12;i<40&&o["n"+i];i++){const e=o["n"+i],q=[e.name||"Extra pub",0,+e.lng||BASE[0][2],+e.lat||BASE[0][3],["#e2467c","#1590b0","#f0b400"][i%3],"tap",DECKS.feral.d[i%DECKS.feral.d.length]];q.moved=true;q.skip=!!e.skip;PUBS.push(q)}}
const stageOf=i=>Math.min(4,1+Math.floor(i/3)),MULT=[1,1,2,3,5],nowStage=()=>cur().spirits?5:stageOf(pubNow()),ev=()=>D.state.event||{},src=()=>D.state.settings?.src||"mix",begun=()=>!!ev().started;
const ours=k=>Object.values(D.dares).filter(x=>x.type===k).sort((a,b)=>a.at-b.at),oursNow=k=>ours(k).filter(x=>(x.lvl|0)<=nowStage());
const nextPub=i=>{for(let j=i+1;j<PUBS.length;j++)if(!PUBS[j].skip)return j;return -1};
const cur=()=>D.state.crawl||{round:"r1",pub:0},pubNow=()=>Math.min(PUBS.length-1,Math.max(0,cur().pub|0)),at=()=>view??pubNow();
const logs=()=>Object.values(D.log).filter(l=>l.round===cur().round&&PUBS[l.pub]).sort((a,b)=>b.at-a.at);
const pend=p=>logs().find(l=>l.kind==="drink"&&l.need&&!l.v&&!l.fake&&(!p||l.p===p));
const everyone=()=>Object.values(D.players).sort((a,b)=>a.at-b.at),crew=()=>everyone().filter(p=>p.rsvp!=="no"&&p.rsvp!=="ask"),asked=()=>everyone().filter(p=>p.rsvp==="ask"),out=()=>crew().filter(p=>!p.home);
const nm=id=>esc(D.players[id]?.name||"Someone"),fmt=n=>{const w=Math.floor(n);return n%1?(w||"")+"½":String(w)};
function stats(){
  const S={};for(const p of crew())S[p.id]={p,pints:0,pts:0,done:0,fail:0,fines:0,girls:0,ord:0,wit:0,cells:Array(PUBS.length).fill(null),last:null,join:p.joined|0};
  for(const l of logs().reverse()){const s=S[l.p];if(!s)continue;
    if(l.kind==="drink"){if(l.fake){s.pts-=5;s.fail++;continue}if(l.need&&!l.v){s.last=l.pub;continue}if(l.v&&S[l.v])S[l.v].wit++;if(l.what!=="water"){s.pints+=l.what==="pint"?1:l.what==="half"?.5:0;
        const v=l.what==="half"?5:10,o=s.cells[l.pub],had=o?(o==="half"?5:10):0;if(v>had)s.cells[l.pub]=l.what;s.pts+=Math.max(0,v-had);if(l.pub<s.join)s.join=l.pub}
      s.last=l.pub}
    else if(l.kind==="fine"){s.pts+=l.pts===5?5:-5;if(l.pts!==5)s.fines++}
    else if(l.kind==="order"){if(l.res==="done"){s.pts+=10;s.ord++}else if(l.res){s.pts-=5;s.fail++}}
    else if(l.kind==="group"){if(l.res){s.pts-=5;s.fail++}}
    else if(l.res){const n=Number.isFinite(l.pts)?l.pts:l.res==="done"?15:-5;s.pts+=n;if(l.res==="done"){s.done++;if(l.deck==="girl")s.girls++}else s.fail++}}
  return S}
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
  const got=e=>{beat=Date.now();const m=JSON.parse(e.data);if(!m)return;if(e.type==="patch")for(const k in m.data)apply(m.path+"/"+k,m.data[k]);else apply(m.path,m.data);for(const p in Q)apply(p,Q[p]);
    const first=mode!=="live";mode="live";save();rebuild();draw();stageUp();if(first&&!opened){opened=true;fly(pubNow(),0);if(!D.players[me]&&begun()&&!document.querySelector("dialog[open]"))joinForm()}incoming();dealt()};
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
function incoming(){if(mode!=="live"||rolling)return;const l=logs().find(l=>["dare","curse","group"].includes(l.kind)&&!l.res&&!l.auto&&!seen.has(l.id)&&Date.now()-l.at<30000);if(l&&!document.querySelector("dialog[open]")){seen.add(l.id);showCard(l.id)}}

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
const routeData=()=>{const F=[];for(let i=0;i<PUBS.length-1;i++){const a=PUBS[i],b=PUBS[i+1];if(b.skip&&b.moved)continue;F.push({type:"Feature",properties:{i},geometry:{type:"LineString",coordinates:i<11&&!a.moved&&!b.moved?smooth(LEGS[i]):[[a[2],a[3]],[b[2],b[3]]]}})}return{type:"FeatureCollection",features:F}};
let map=null,ready=false,marks=[],crewM={},drag=null;
const BLANK={version:8,sources:{},layers:[{id:"bg",type:"background",paint:{"background-color":"#d3142f"}}]};
function addRoute(){if(map.getSource("route"))return;map.addSource("route",{type:"geojson",data:routeData()});const L=(id,paint,x)=>map.addLayer({id,type:"line",source:"route",layout:{"line-cap":x?"butt":"round","line-join":"round"},paint});
  L("r0",{"line-color":"#2a0710","line-width":12});L("r1",{"line-color":"#ffffff","line-width":7});L("r2",{"line-color":"#e01b35","line-width":7,"line-dasharray":[1,1.2]},1);L("r3",{"line-color":"#ffbe1a","line-width":7});ready=true;key="";paintMap()}
function scale(){const z=map.getZoom(),s=Math.max(.36,Math.min(1.1,2**(z-16.4)*.86));$("town").style.setProperty("--s",s);$("town").classList.toggle("far",z<15.9)}
function initMap(){if(!window.maplibregl){$("nomap").hidden=false;return}
  try{map=new maplibregl.Map({container:"town",style:"https://tiles.openfreemap.org/styles/liberty",center:[BASE[2][2],BASE[2][3]],zoom:16.3,minZoom:3,attributionControl:{compact:true},dragRotate:false,pitchWithRotate:false})}catch{$("nomap").hidden=false;return}
  map.touchZoomRotate.disableRotation();let styled=false;map.on("style.load",()=>{styled=true;$("nomap").hidden=!map.getStyle().layers.some(l=>l.id==="bg");addRoute()});
  map.on("error",()=>{});setTimeout(()=>{if(!styled){map.setStyle(BLANK);$("nomap").hidden=false}},9000);map.on("zoom",scale);scale();
  new ResizeObserver(()=>map.resize()).observe($("map"))}
const fly=(i,ms=900)=>{if(!map)return;const o={center:[PUBS[i][2],PUBS[i][3]],zoom:Math.max(16.4,Math.min(17.5,map.getZoom())),offset:[0,Math.max(55,$("map").clientHeight*.3)]};ms&&!calm?map.easeTo({...o,duration:ms}):map.jumpTo({center:o.center,zoom:o.zoom})};
let key="",ckey="";
function paintMap(){if(!map)return;const S=stats(),n=pubNow(),sel=at(),kk=JSON.stringify([PUBS.map(p=>[...p,p.skip]),n,sel,drag]);
  if(kk!==key){key=kk;marks.forEach(m=>m.remove());marks=PUBS.map((p,i)=>{const e=document.createElement("button");e.className="pubm"+(i===n?" now":"")+(i===n||i===sel?" on":"")+(p.skip?" skip":"");e.innerHTML=`<div class="in">${pub(p,i)}</div>`;e.style.zIndex=i===n||i===sel?3:1;
      e.onclick=ev=>{ev.stopPropagation();if(drag===i)return;view=i===pubNow()?null:i;fly(i);draw()};
      const m=new maplibregl.Marker({element:e,anchor:"bottom",draggable:drag===i}).setLngLat([p[2],p[3]]).addTo(map);e.setAttribute("aria-label",p[0]);
      if(drag===i)m.on("dragend",()=>{const l=m.getLngLat();drag=null;put("pubs","n"+i,{...(D.pubs["n"+i]||{}),name:PUBS[i][0],lng:+l.lng.toFixed(6),lat:+l.lat.toFixed(6)});toast("Pin moved.")});return m});
    if(ready){map.getSource("route").setData(routeData());map.setFilter("r3",["<",["get","i"],n])}}
  const now=Date.now(),W={},by={};for(const p of out()){const l=D.loc[p.id];if(l&&now-l.at<1200000&&Number.isFinite(l.lat)&&Number.isFinite(l.lng))W["p"+p.id]={at:[l.lng,l.lat],h:`<div class="solo">${glass(p,S[p.id].pints)}<b>${esc(p.name)}${now-l.at>180000?", "+Math.round((now-l.at)/60000)+" min ago":""}</b></div>`,a:"center"};
    else{const i=S[p.id].last??Math.min(PUBS.length-1,p.joined|0);(by[i]??=[]).push(p)}}
  for(const i in by)W["g"+i]={at:[PUBS[i][2],PUBS[i][3]],h:`<div class="gang">${by[i].map((p,j)=>`<span class="bob" style="animation-delay:-${j*.23}s">${glass(p,S[p.id].pints)}</span>`).join("")}</div>`,a:"top"};
  for(const id in crewM)if(!W[id]){crewM[id].remove();delete crewM[id]}
  for(const id in W){const w=W[id];if(!crewM[id]){const e=document.createElement("div");e.className="crewm";e.style.zIndex=id[0]==="p"?5:4;crewM[id]=new maplibregl.Marker({element:e,anchor:w.a}).setLngLat(w.at).addTo(map)}else crewM[id].setLngLat(w.at);const e=crewM[id].getElement();if(e._h!==w.h)e.innerHTML=e._h=w.h}}

/* ---------- live location, only while someone chooses to share it ---------- */
let watch=null,lastLoc=null;
function shareLoc(){if(watch!==null){navigator.geolocation.clearWatch(watch);watch=null;lastLoc=null;if(me)put("loc",me,null);return toast("Stopped sharing your location.")}
  if(!D.players[me]){toast("Say who you are first.");return joinForm()}if(!navigator.geolocation)return toast("This browser can't share your location.");
  watch=navigator.geolocation.watchPosition(p=>{const {latitude:a,longitude:o}=p.coords,t=Date.now(),mv=lastLoc?Math.hypot((a-lastLoc.a)*111320,(o-lastLoc.o)*67500):1e9;if(t-(lastLoc?.t||0)<15000||(mv<12&&t-lastLoc.t<60000))return;const f=!lastLoc;lastLoc={a,o,t};put("loc",me,{lat:+a.toFixed(5),lng:+o.toFixed(5),at:t});if(f)toast("You're on the map. It updates while this page is open.")},
    e=>{if(e.code===1){navigator.geolocation.clearWatch(watch);watch=null;toast("Location is blocked. Allow it for this site in your browser settings.");draw()}},{enableHighAccuracy:true,maximumAge:10000,timeout:30000})}

/* ---------- views ---------- */
const set=(el,h)=>{if(el._h!==h){const x=[...el.querySelectorAll(".chips")].map(c=>c.scrollLeft);el.innerHTML=el._h=h;[...el.querySelectorAll(".chips")].forEach((c,i)=>c.scrollLeft=x[i]||0)}};
const sg=n=>(n>0?"+":"−")+Math.abs(n);
const deckOf=l=>DECKS[l.kind==="dare"?l.deck||"pub":l.kind],textOf=l=>l.text||(l.kind==="dare"?PUBS[l.pub]?.[6]:"");
function bigBtn(){const p=D.players[who],l=p&&pend(p.id),o=logs().filter(x=>x.kind==="drink"&&x.need&&!x.v&&!x.fake&&x.p!==me);if(!p)return"";
  const w=o.length&&!(l&&who!==me)?`<div class="wit"><span><strong>${nm(o[0].p)}</strong> says that's a pint done${o.length>1?`, and ${o.length-1} more waiting`:""}</span><div class="two"><button class="beer" data-a="valid" data-id="${esc(o[0].id)}">Validate pint</button><button data-a="fake" data-id="${esc(o[0].id)}">Bollocks</button></div></div>`:"";
  if(who===me)return w+(l?`<div class="log"><button disabled>Waiting for a witness</button><button data-a="unclaim" data-id="${esc(l.id)}">Cancel</button></div>`:`<div class="log one"><button class="beer" data-a="pint">Pint down</button></div>`);
  return w+(l?`<div class="log"><button class="beer" data-a="valid" data-id="${esc(l.id)}">Validate pint</button><button data-a="fake" data-id="${esc(l.id)}">Bollocks</button></div>`:`<div class="log one"><button class="beer" data-a="pint">Validate a pint</button></div>`)}
function prog(i,n){if(i!==n||cur().spirits)return"";const T=out().filter(p=>(p.joined|0)<=i),w=slack(i),d=T.length-w.length,nx=nextPub(n);if(!T.length)return"";
  if(!w.length&&nx>0&&D.state.deal?.pub===nx&&D.state.deal?.round===cur().round)return`<button class="pink" data-a="deals">Dares are in for ${esc(PUBS[nx][0])}</button>`;
  return`<div class="prog"><i style="width:${100*d/T.length}%"></i><span>${d} of ${T.length} pints in${w.length&&d?". Waiting on "+w.slice(0,2).map(p=>esc(p.name)).join(", ")+(w.length>2?" +"+(w.length-2):""):""}</span></div>`}
function cardV(S){const i=at(),P=PUBS[i],n=pubNow(),L=crew();if(!L.find(p=>p.id===who))who=L.find(p=>p.id===me)?.id||L[0]?.id||null;
  const mv=i!==n?`<button class="beer" data-a="move" data-i="${i}">We're here</button>`:nextPub(i)>0?`<button data-a="leave">Next pub</button>`:cur().spirits?"":`<button class="pink" data-a="spirits">Unlock spirits</button>`;
  const near=encodeURIComponent(P.moved?P[3]+","+P[2]:P[0]+", Shrewsbury");return `<div class="hd"><div><span class="small">${i===n?"You're at stop":P.skip?"Skipping stop":"Stop"} ${i+1} of ${PUBS.length}</span><h2>${esc(P[0])}</h2><p class="small go"><a href="https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${near}" target="_blank" rel="noopener">Google Maps</a><a href="https://maps.apple.com/?dirflg=w&daddr=${near}" target="_blank" rel="noopener">Apple Maps</a><button class="link" data-a="editPub" data-i="${i}">Edit</button></p></div>${mv}</div>`+(L.length?`<div class="chips">${L.map(p=>`<button data-a="who" data-id="${esc(p.id)}" aria-pressed="${p.id===who}">${glass(p,S[p.id].pints)}${esc(p.name)}${pend(p.id)?`<b class="dot">?</b>`:""}</button>`).join("")}<button data-a="join">+ Add</button></div>
  ${bigBtn()}${prog(i,n)}<button class="ord" data-tab="orders"><span>${D.players[me]?"Your card: "+(mineAt(me,i)&&!mineAt(me,i).res?say(mineAt(me,i)):esc(orderText(D.players[me],i))):"Orders and dares for this pub"}</span></button><div class="two"><button data-a="round">Whole round</button><button class="pink" data-a="lucky">Spin a dare</button></div><div class="feed"><h3>Just in</h3><ul>${logs().filter(l=>!hush(l)).slice(0,8).map(l=>`<li><span>${line(l)}</span></li>`).join("")||"<li>Nothing yet. Get a round in.</li>"}</ul></div>`:`<button class="beer" data-a="join" style="min-height:60px;font-size:20px">Sign up</button>`)}
const oid=(p,i)=>`o_${p}_${i}_${cur().round}`;
function orderText(p,i){const l=D.log[oid(p.id,i)];if(l?.res&&l.text)return l.text;const alt=l?.alt|0,n=(p.slot|0)+i+alt,own=ours("order").filter(x=>(x.lvl|0)<=stageOf(i)),o=src();
  if(own.length&&(o==="ours"||(o==="mix"&&n%3===0)))return own[(o==="ours"?n:Math.floor(n/3))%own.length].text;
  const L=[ORDERS,ORDERS,ORDERS3,ORDERS4][stageOf(i)-1];return L[((p.slot|0)+i*7+alt*5)%L.length]}
const judge=(p,i)=>{const l=D.log[oid(p.id,i)];return l?.res?`<div class="row"><strong>${l.res==="done"?"Did it, +10":"Bottled it, −5"}</strong><button class="link" data-a="ord" data-id="${esc(p.id)}" data-r="">Undo</button></div>`:`<div class="row"><button class="beer" data-a="ord" data-id="${esc(p.id)}" data-r="done">Did it +10</button><button data-a="ord" data-id="${esc(p.id)}" data-r="fail">Bottled it −5</button><button class="link" data-a="swap" data-id="${esc(p.id)}">Swap</button></div>`};
function vOrders(S){const i=pubNow(),L=out(),m=D.players[me],all=crew();if(!all.length)return `<section><h2>Nobody's in yet</h2><button class="beer" data-a="join">Sign up</button></section>`;
  return `${m?`<section style="background:var(--pink)"><h2>How you're ordering</h2><p class="mission">${esc(orderText(m,i))}</p>${judge(m,i)}<p class="small">Tell them the real order at the end, and tip if they play along.</p></section><section style="background:var(--beer)"><h2>Your dare here</h2>${mineAt(m.id,i)?`<p class="mission">${say(mineAt(m.id,i))}</p>${mineAt(m.id,i).res?`<strong>${esc(mineAt(m.id,i).label)}, ${sg(mineAt(m.id,i).pts)}</strong>`:`<button data-a="card" data-id="${esc(aid(m.id,i))}">Judge it</button>`}`:`<p>You haven't been dealt one for this pub.</p><button data-a="dealme">Deal me in</button>`}</section>`:`<section style="background:var(--pink)"><h2>Which one are you?</h2><div class="row">${all.map(p=>`<button data-a="me" data-id="${esc(p.id)}">${esc(p.name)}</button>`).join("")}<button class="beer" data-a="join">I'm new</button></div></section>`}
  <section><h2>The tracker</h2><div class="scroll">${all.map(p=>{const l=PUBS.map((_,j)=>D.log[oid(p.id,j)]?.res),d=l.filter(x=>x==="done").length,f=l.filter(x=>x==="fail").length;return `<div class="tr">${glass(p,S[p.id].pints)}<div><div class="hd"><strong>${esc(p.name)}</strong><span class="small">${d} done, ${f} bottled</span></div><div class="cells" style="grid-template-columns:repeat(${PUBS.length},minmax(0,1fr))">${l.map((x,j)=>`<i class="${x==="done"?"ok":x==="fail"?"bad":""}" title="${esc(PUBS[j][0])}">${x==="done"?"✓":x==="fail"?"✗":j+1}</i>`).join("")}</div></div></div>`}).join("")}</div></section>
  <section style="background:var(--ice)"><h2>Everyone at ${esc(PUBS[i][0])}</h2><ul>${L.filter(p=>p.id!==me).map(p=>`<li style="display:block"><strong style="font-size:19px">${esc(p.name)}</strong><p style="margin:2px 0 10px"><b>Order:</b> ${esc(orderText(p,i))}</p>${judge(p,i)}${mineAt(p.id,i)?`<p style="margin:10px 0"><b>Dare:</b> ${say(mineAt(p.id,i))}</p>${mineAt(p.id,i).res?`<strong>${esc(mineAt(p.id,i).label)}, ${sg(mineAt(p.id,i).pts)}</strong>`:`<button data-a="card" data-id="${esc(aid(p.id,i))}">Judge dare</button>`}`:""}</li>`).join("")||"<li>Just you. Invite someone.</li>"}</ul></section>`}
function vDares(S){const L=out(),open=logs().filter(l=>["dare","curse","group"].includes(l.kind)&&!l.res&&(!l.auto||l.pub===pubNow())),mine=Object.values(D.dares);
  return `<section style="background:var(--red)"><div class="stage"><h2>${STAGES[nowStage()-1][0]}</h2><p>${STAGES[nowStage()-1][1]}</p><div class="bars">${STAGES.map((_,i)=>`<i class="${i<nowStage()?"on":""}"></i>`).join("")}</div></div><h3 style="color:#fff">Who's getting it?</h3><div class="chips"><button data-a="target" data-id="" aria-pressed="${!target}">Random</button>${L.map(p=>`<button data-a="target" data-id="${esc(p.id)}" aria-pressed="${target===p.id}">${glass(p,S[p.id].pints)}${esc(p.name)}</button>`).join("")}</div>
  <div class="dk">${Object.entries(DECKS).map(([k,d])=>`<button data-a="spin" data-k="${k}" style="background:${d.c}${usable(k)?"":";opacity:.45"}">${d.t}<small>${k==="pub"?esc(PUBS[pubNow()][0]):d.s}</small></button>`).join("")}</div></section>
  ${open.length?`<section style="background:var(--beer)"><h2>Unfinished business</h2><ul>${open.map(l=>`<li><span><strong>${l.kind==="group"?"Everyone":nm(l.p)}</strong>: ${esc(textOf(l))}</span><button data-a="card" data-id="${esc(l.id)}">Judge</button></li>`).join("")}</ul></section>`:""}
  <section style="background:var(--ice)"><h2>Snitch</h2><p>Fine someone 5 points for being a disgrace, or reward it.</p><button data-a="fine">Grass someone up</button></section>
  <section><h2>Whose dares?</h2><div class="seg" role="group" aria-label="Whose dares">${[["mix","Both"],["ours","Ours only"],["claude","Claude's only"]].map(x=>`<button data-a="src" data-v="${x[0]}" aria-pressed="${src()===x[0]}">${x[1]}</button>`).join("")}</div><p>${src()==="ours"?"Only dares your lot have written."+(mine.length?"":" There aren't any yet, so get writing."):src()==="claude"?"Only Claude's library. Yours are saved for later.":"Yours come up more often than Claude's."} This changes it for everyone.</p><h3>Your dares${mine.length?" ("+mine.length+")":""}</h3><button class="pink" data-a="own">Write a dare</button>${mine.length?`<ul>${mine.map(x=>`<li><span>${esc(x.text)}<time>${x.type==="order"?"How to order a pint":DECKS[x.type]?.t||""}${x.lvl>=3?", late on only":""}</time></span><button class="link" data-a="deld" data-id="${esc(x.id)}">Remove</button></li>`).join("")}</ul>`:""}</section>`}
function line(l){const n=l.p?`<strong>${nm(l.p)}</strong>`:"",t=esc(textOf(l));
  if(l.kind==="drink")return l.fake?n+" lied about a pint":l.need&&!l.v?n+" claims a pint. Needs a witness":n+" had "+(NAME[l.what]||"something")+(l.v&&l.v!==l.p&&D.players[l.v]?", seen by "+nm(l.v):"");
  if(l.kind==="order")return n+(l.res==="done"?" ordered like this: ":" bottled this order: ")+esc(l.text);
  if(l.kind==="fine")return n+(l.pts===5?" earned 5: ":" was fined 5: ")+esc(l.text);
  if(l.kind==="group")return l.res?n+" lost: "+t:"Everyone: "+t;
  const d=deckOf(l);return `${n}, ${l.res?esc(l.label||(l.res==="done"?"did it":"bottled it")).toLowerCase():"still to do"}: ${d?.lead?esc(d.lead)+" ":""}${t}`}
function vScore(S){const A=Object.values(S);if(!A.length)return `<section><h2>Nobody's in yet</h2><button class="beer" data-a="join">Sign up</button></section>`;
  A.sort((a,b)=>sort==="pints"?b.pints-a.pints||b.pts-a.pts:b.pts-a.pts||b.pints-a.pints);
  const pl=(n,w)=>n+" "+w+(n===1?"":"s"),top=(f,t,u)=>{const m=Math.max(...A.map(f));return m>0?`<div><span>${t}</span><b class="t">${A.filter(s=>f(s)===m).map(s=>esc(s.p.name)).join(", ")}</b><span class="small">${u(m)}</span></div>`:""};
  const aw=top(s=>s.pints,"Pint king",m=>fmt(m)+" down")+top(s=>s.ord,"Worst customer",m=>pl(m,"order")+" ruined")+top(s=>s.done,"Most feral",m=>pl(m,"dare")+" done")+top(s=>s.girls,"Worst flirt",m=>pl(m,"woman").replace("womans","women")+" flummoxed")+top(s=>s.fail,"Biggest bottler",m=>pl(m,"failure"))+top(s=>s.join,"Bandwagon jumper",m=>"Turned up at "+esc(PUBS[m]?.[0]))+top(s=>s.wit,"Star witness",m=>pl(m,"pint")+" validated")+top(s=>s.fines,"Repeat offender",m=>pl(m,"fine")),F=logs().filter(l=>!hush(l));
  return `<section><div class="hd"><h2>Scores</h2><div class="row"><button class="${sort==="pints"?"beer":""}" data-a="sort" data-s="pints" aria-pressed="${sort==="pints"}">Pints</button><button class="${sort==="pts"?"beer":""}" data-a="sort" data-s="pts" aria-pressed="${sort==="pts"}">Points</button></div></div>
  <div>${A.map(s=>`<div class="p">${glass(s.p,s.pints)}<div><strong style="font-size:20px">${esc(s.p.name)}</strong><div class="small">${s.join?"Jumped on at "+esc(PUBS[s.join]?.[0]):"There from the start"}${s.p.home?". Gone home":""}</div></div><div class="n t">${sort==="pints"?fmt(s.pints):s.pts}<small>${sort==="pints"?s.pts+" points":fmt(s.pints)+(s.pints===1?" pint":" pints")}</small></div><div class="cells" style="grid-template-columns:repeat(${PUBS.length},minmax(0,1fr))">${s.cells.map((c,i)=>`<i class="${c==="soft"?"softd":c||(i<s.join?"no":"")}" title="${esc(PUBS[i][0])}">${i+1}</i>`).join("")}</div></div>`).join("")}</div><p class="small">Stripes are pubs they missed before turning up. A pint only counts once somebody else validates it, and scores once per pub. Extra pints still count on the pint tally.</p></section>
  ${aw?`<section style="background:var(--beer)"><h2>Awards so far</h2><div class="aw">${aw}</div></section>`:""}
  <section style="background:var(--pink)"><h2>Rap sheet</h2>${F.length?`<ul>${F.map(l=>`<li><span>${line(l)}<time>${new Date(l.at).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}, ${esc(PUBS[l.pub]?.[0])}</time></span><button class="link" data-a="del" data-id="${esc(l.id)}">Remove</button></li>`).join("")}</ul>`:"<p>No crimes yet. Embarrassing.</p>"}</section>`}
function vCrew(S){const L=crew();return `<section><div class="hd"><h2>Crew</h2><button class="beer" data-a="join">Add someone</button></div><div class="row"><button data-a="lobby">Sign-up page</button><button data-a="bulk">Add a list</button></div>${asked().length?`<h3>Still to answer</h3><div class="row">${asked().map(p=>`<button data-a="edit" data-id="${esc(p.id)}">${esc(p.name)}</button>`).join("")}</div>`:""}<div>${L.map(p=>`<div class="p" style="grid-template-columns:50px minmax(0,1fr)">${glass(p,S[p.id].pints)}<div><strong style="font-size:20px">${esc(p.name)}</strong>${p.id===me?" (you)":""}<div class="small">${p.home?"Gone home":S[p.id].last!=null?"Last seen at "+esc(PUBS[S[p.id].last][0]):"Hasn't had a drink yet"}</div></div><div class="row" style="gap:2px">${p.id!==me?`<button class="link" data-a="me" data-id="${esc(p.id)}">That's me</button>`:""}<button class="link" data-a="edit" data-id="${esc(p.id)}">Edit</button><button class="link" data-a="home" data-id="${esc(p.id)}">${p.home?"Back out":"Gone home"}</button><button class="link" data-a="kick" data-id="${esc(p.id)}">Remove</button></div></div>`).join("")||"<p>Nobody yet.</p>"}</div><p>Tap "Gone home" when someone sneaks off, so you're not searching the river for them.</p></section>
  <section style="background:var(--ice)"><h2>Live location</h2><p>Puts you on the map for everyone with the link. It's off until you turn it on, and only updates while this page is open.</p><button data-a="loc">${watch!==null?"Stop sharing mine":"Share mine"}</button></section>
  ${installed?"":vInstall()}<section style="background:var(--beer)"><h2>The route</h2><p>Tap any pub on the map, then Edit, to rename it, move it or skip it.</p><div class="row"><button data-a="addPub">Add a pub</button>${room?`<button data-a="invite">Invite people</button>`:""}</div></section>
  <section style="background:var(--red);color:#fff"><h2>New game</h2><p>Wipes every pint, dare and fine and goes back to stop 1. Keeps the crew.</p><button style="color:var(--ink)" data-a="wipe">Wipe the scores</button>${room?`<button class="link" style="color:#fff" data-a="nuke">Delete everything</button>`:""}</section>`}
const when=()=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(ev().date||"");return m?new Date(+m[1],m[2]-1,+m[3],18,0):null};
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),installed=navigator.standalone===true||matchMedia("(display-mode:standalone)").matches;
function vLobby(){const all=everyone(),IN=crew(),qs=asked(),no=all.filter(p=>p.rsvp==="no"),m=D.players[me],t=when(),ms=t?t-Date.now():0,dd=Math.floor(ms/864e5),hh=Math.floor(ms/36e5)%24,mm=Math.floor(ms/6e4)%60;
  return `<div class="post"><p class="t yr">12 Pints of Christmas</p><h1><span>Kick-off</span>6pm</h1><p class="t at">The Coleham Tap</p><p class="dt">${t?t.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}):"Date still to be set"}</p>${t&&ms<=0&&!begun()?`<p><button class="beer huge" style="max-width:340px;margin:12px auto 0;color:var(--ink)" data-a="kick6">Kick off</button></p>`:""}${ms>0?`<p class="cd">${dd?dd+(dd===1?" day ":" days "):""}${hh}h ${mm}m to go</p>`:""}
  <div class="line${IN.length>5?" many":""}">${IN.length?IN.map((p,i)=>`<span class="bob" style="animation-delay:-${i*.21}s">${glass(p,0)}</span>`).join(""):glass({id:"a"})+glass({id:"b"},4)+glass({id:"c"},9)}</div></div>
  <div class="in"><section>${m?`<h2>${m.rsvp==="no"?"You bottled it, "+esc(m.name):"You're in, "+esc(m.name)}</h2><p>${m.rsvp==="no"?"There's still time to grow a spine.":m.joined?"Jumping on at "+esc(PUBS[m.joined]?.[0])+".":"6pm at the bar. Late means a fine."}</p><div class="row"><button data-a="edit" data-id="${esc(m.id)}">Change it</button>${room?`<button class="beer" data-a="invite">Invite the others</button>`:""}</div>`:`<h2>You coming?</h2><button class="beer huge" data-a="join">Sign up</button>${all.length?`<p>Already on the list? Tap your name.</p><div class="row">${all.map(p=>`<button data-a="me" data-id="${esc(p.id)}">${esc(p.name)}</button>`).join("")}</div>`:""}`}</section>
  <section style="background:var(--beer)"><h2>${IN.length} in</h2><ul>${IN.map(p=>`<li><strong>${esc(p.name)}</strong><span>${p.joined?"From "+esc(PUBS[p.joined]?.[0]):"There for 6"}</span></li>`).join("")||"<li>Nobody yet. Be brave.</li>"}</ul>${qs.length?`<p><strong>Still to answer (${qs.length}):</strong> ${qs.map(p=>esc(p.name)).join(", ")}</p>`:""}${no.length?`<p><strong>Bottled it:</strong> ${no.map(p=>esc(p.name)).join(", ")}</p>`:""}</section>
  <section style="background:var(--ice)"><h2>The night</h2><p>12 pubs. Somebody else has to validate every pint. Once everyone's done, you all get dealt a dare and a stupid way to order for the next pub. Dares start silly, turn criminal, and after stop 12 you unlock the spirits.</p><div class="row"><button data-a="setDate">${t?"Change the date":"Set the date"}</button>${t?`<button data-a="cal">Add to calendar</button>`:""}</div></section>
  ${installed?"":vInstall()}
  <section style="background:var(--red);color:#fff"><h2>Everybody here?</h2><p>This opens the game on everyone's phone.</p><div class="row" style="color:var(--ink)">${begun()?"":`<button class="beer" data-a="kick6">Kick off</button>`}<button data-a="look">${begun()?"Back to the game":"Have a look round"}</button></div></section></div>`}
let askInstall=null;addEventListener("beforeinstallprompt",e=>{e.preventDefault();askInstall=e;draw()});
const vInstall=()=>`<section><h2>Put it on your home screen</h2>${askInstall?`<p>Opens full screen, like a proper app.</p><button class="pink" data-a="install">Install it</button>`:isIOS?`<ol class="st"><li>Open this link in Safari, not inside WhatsApp or Instagram.</li><li>Tap Share, then Add to Home Screen.</li><li>Open it from there and tap your name.</li></ol>`:`<ol class="st"><li>Open this link in Chrome.</li><li>Open the menu and tap Add to Home screen or Install app.</li></ol>`}</section>`;
function drawCard(){const l=D.log[shownCard];if(rolling||!$("dCard").open)return;if(!l){$("dCard").close();return}
  const d=deckOf(l),p=D.players[l.p],S=stats();$("dCard").style.setProperty("--c",d.c);
  set($("cardIn"),`${l.kind==="group"?`<h2 class="who t">Everyone</h2>`:`${p?glass(p,S[p.id].pints):""}<h2 class="who t">${nm(l.p)}</h2>`}<p class="txt">${d.lead?esc(l.kind==="curse"&&l.mult===5?"Until closing time:":d.lead)+" ":""}${esc(textOf(l))}</p>${d.foot&&!l.res?`<p>${d.foot}</p>`:""}
  ${l.res?`<h3>${l.kind==="group"?nm(l.p)+" lost, −5":esc(l.label||(l.res==="done"?"Did it":"Bottled it"))+(Number.isFinite(l.pts)?", "+sg(l.pts):"")}</h3><button data-a="close">Done</button>`:
  l.kind==="group"?`<h3>Who lost?</h3><div class="row">${out().map(q=>`<button data-a="lost" data-id="${esc(l.id)}" data-p="${esc(q.id)}">${esc(q.name)}</button>`).join("")}</div>`:
  `<div class="outs">${d.out.map((o,i)=>`<button data-a="res" data-id="${esc(l.id)}" data-i="${i}">${o[0]} ${sg(o[1]>0?o[1]*(l.mult||1):o[1])}</button>`).join("")}</div>`}
  ${l.res?"":`<div class="row">${l.deck==="pub"||(l.kind==="dare"&&!l.deck)?"":`<button class="link" data-a="reroll" data-id="${esc(l.id)}">Different one</button>`}<button class="link" data-a="close">Judge later</button><button class="link" data-a="scrap" data-id="${esc(l.id)}">Scrap it</button></div>`}`)}
function showCard(id){shownCard=id;$("cardIn")._h=null;if(!$("dCard").open)$("dCard").showModal();drawCard();for(const e of $("cardIn").querySelectorAll(".who,.txt"))e.classList.add("slam")}
let lob=null;function draw(){if(!$("setup").hidden)return;rebuild();const showLob=lob??(!begun()&&(mode!=="wait"||everyone().length>0||!room));$("lobby").hidden=!showLob;if(showLob)set($("lobby"),vLobby());document.body.dataset.stage=nowStage();const S=stats(),n=pubNow(),L=crew(),F=logs().find(l=>!hush(l)),late=Object.keys(Q).length;
  $("status").innerHTML=mode==="locked"?"The database is refusing us. Check the rules were pasted in.":(mode==="local"?"This phone only. ":noSig&&late?`No signal, ${late} saved for later. `:mode==="wait"?"Connecting… ":"")+(F?line(F):"Stop "+(n+1)+", "+esc(PUBS[n][0]));
  $("locB").setAttribute("aria-pressed",watch!==null);$("invB").hidden=!room;
  $("status").style.cssText="white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
  set($("mini"),Object.values(S).sort((a,b)=>b.pints-a.pints).map(s=>`<button data-tab="score" aria-label="${esc(s.p.name)}, ${fmt(s.pints)} pints">${glass(s.p,s.pints)}${fmt(s.pints)}</button>`).join(""));
  paintMap();
  document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===tab));{const n=logs().filter(l=>l.need&&!l.v&&!l.fake&&l.p!==me).length;$("tabMap").innerHTML="Map"+(n?`<b class="dot">${n}</b>`:"")}
  $("panel").hidden=tab==="map";$("card").style.visibility=tab==="map"?"":"hidden";
  set($("card"),cardV(S));if(tab!=="map")set($("panel"),{orders:vOrders,dares:vDares,score:vScore,crew:vCrew}[tab](S));drawCard()}

/* ---------- actions ---------- */
function pool(k,st=nowStage()){const c=[],o=src();if(o!=="claude")for(const x of oursNow(k))c.push([x.text,3]);
  if(o!=="ours"&&k!=="pub"){const b=DECKS[k].d,h=Math.ceil(b.length/2),T=[b.slice(0,h),b.slice(h),LATE[k]?.[3]||[],LATE[k]?.[4]||[],LATE[k]?.[5]||[]];for(const x of T[st-1])c.push([x,6]);for(let q=st-2;q>=0;q--)for(const x of T[q])c.push([x,q===st-2?1:.15])}return c}
function deal(k,st){const all=pool(k,st),used=new Set(logs().map(l=>l.text)),L=all.filter(x=>!used.has(x[0])),P=L.length?L:all;if(!P.length)return null;let t=P.reduce((s,x)=>s+x[1],0)*Math.random();for(const x of P)if((t-=x[1])<0)return x[0];return P[0][0]}
/* when every pint at a stop is validated, everyone gets a dare for the next one */
const aid=(p,i)=>`a_${p}_${i}_${cur().round}`,mineAt=(p,i)=>D.log[aid(p,i)];
const slack=i=>out().filter(p=>(p.joined|0)<=i&&!logs().some(l=>l.kind==="drink"&&l.p===p.id&&l.pub===i&&!l.fake&&(!l.need||l.v)));
async function dealTo(p,i){const st=stageOf(i),ks=["girl","bloke","stranger","feral","feral"].filter(k=>pool(k,st).length);if(!ks.length)return;const k=pick(ks);
  await put("log",aid(p.id,i),{kind:"dare",auto:true,round:cur().round,p:p.id,pub:i,deck:k,text:deal(k,st),mult:MULT[st-1],at:Date.now(),res:null})}
async function dealAll(i){if(i<0||D.state.deal?.round===cur().round&&D.state.deal?.pub===i)return;for(const p of out())if((p.joined|0)<=i&&!mineAt(p.id,i))await dealTo(p,i);await put("state","deal",{round:cur().round,pub:i,at:Date.now()})}
const roundUp=()=>{const n=pubNow();if(!cur().spirits&&out().length&&!slack(n).length)dealAll(nextPub(n))};
let dealSeen="";
function dealt(){const x=D.state.deal;if(!x||x.round!==cur().round||x.pub!==nextPub(pubNow()))return;const k=x.round+x.pub;if(dealSeen===k)return;if(document.querySelector("dialog[open]")||rolling)return;dealSeen=k;if(Date.now()-x.at<600000)showDeal()}
function showDeal(){drawDeal();$("dDeal").showModal();$("dDeal").scrollTop=0}
function drawDeal(){const i=D.state.deal?.pub,P=PUBS[i];if(!P)return;const L=out().map(p=>[p,mineAt(p.id,i)]).filter(x=>x[1]),m=L.find(x=>x[0].id===me);
  $("dealIn").innerHTML=`<p style="font-weight:900">That's everyone's pint. Next up:</p><h2>${esc(P[0])}</h2>${m?`<h3>Your dare</h3><p class="mission">${say(m[1])}</p>`:""}<button class="beer huge" data-a="go">Everybody out</button><h3>Everyone else</h3><ul>${L.filter(x=>x!==m).map(x=>`<li style="display:block"><strong>${esc(x[0].name)}</strong><p>${say(x[1])}</p></li>`).join("")||"<li>Just you.</li>"}</ul><button data-a="close">Close</button>`}
const say=l=>{const d=deckOf(l);return(d.lead?esc(d.lead)+" ":"")+esc(textOf(l))},hush=l=>(l.kind==="order"||l.auto)&&!l.res;
const usable=k=>k==="pub"?src()!=="ours":pool(k).length>0;
const make=(k,p)=>add(k==="curse"||k==="group"?k:"dare",{p:p||null,deck:k,text:k==="pub"?PUBS[pubNow()][6]:deal(k),pub:pubNow(),mult:MULT[nowStage()-1],res:null});
async function spin(k){if(rolling)return;if(!usable(k)){toast("You haven't written any for that deck yet.");$("cType").value=k==="pub"?"feral":k;$("cText").value="";return $("dDare").showModal()}const L=out();if(!L.length){toast("Add some victims first.");return joinForm()}
  
  if(k==="group"||target){const id=await make(k,k==="group"?null:target);if(id)showCard(id);return}
  rolling=true;shownCard=null;$("dCard").style.setProperty("--c",DECKS[k].c);$("cardIn")._h=null;$("cardIn").innerHTML=`<h3>${DECKS[k].t}</h3><h2 class="who t" id="roll">…</h2>`;$("dCard").showModal();
  const w=pick(L);for(let i=0;i<(calm?2:20);i++){$("roll").textContent=(i>18?w:pick(L)).name;await new Promise(r=>setTimeout(r,50+i*i*.7))}
  const id=await make(k,w.id);rolling=false;if(id&&$("dCard").open)showCard(id);else if(!id)$("dCard").close()}
$("dCard").addEventListener("cancel",e=>{if(rolling)e.preventDefault()});
const rsvpUI=()=>$("jPubL").hidden=$("jR").value!=="late";$("jR").onchange=rsvpUI;
function joinForm(p){edit=p||null;$("jPub").innerHTML=PUBS.map((p,i)=>`<option value="${i}">${i+1}. ${esc(p[0])}</option>`).join("");$("joinT").textContent=p?"Edit "+p.name:"Sign up";$("jName").value=p?.name||"";$("jPub").value=p?p.joined|0:pubNow();$("jUsual").value=p?.usual||"pint";$("jR").value=p?(p.rsvp==="no"?"no":p.joined?"late":"in"):begun()&&pubNow()>0?"late":"in";rsvpUI();const L=p||D.players[me]?[]:everyone().filter(q=>q.rsvp!=="no");$("jWho").hidden=!L.length;$("jNames").innerHTML=L.map(q=>`<button type="button" data-a="me" data-id="${esc(q.id)}">${esc(q.name)}</button>`).join("");$("jMeL").hidden=!!p;$("jMe").checked=!D.players[me];$("dJoin").showModal()}
let pubI=0;function splash(){const s=$("splash");s.classList.remove("go");void s.offsetWidth;s.classList.add("go")}
const A={
  close(){document.querySelectorAll("dialog[open]").forEach(d=>d.close())},reload(){location.reload()},join(){joinForm()},edit(d){joinForm(D.players[d.id])},
  zin(){map?.zoomIn()},zout(){map?.zoomOut()},locate(){view=null;fly(pubNow())},loc(){shareLoc()},
  ord(d){const p=D.players[d.id],i=pubNow(),o=D.log[oid(p.id,i)];put("log",oid(p.id,i),{kind:"order",round:cur().round,p:p.id,pub:i,alt:o?.alt|0,at:Date.now(),res:d.r||null,text:orderText(p,i)})},
  swap(d){const p=D.players[d.id],i=pubNow(),o=D.log[oid(p.id,i)];put("log",oid(p.id,i),{kind:"order",round:cur().round,p:p.id,pub:i,alt:(o?.alt|0)+1,at:Date.now(),res:null})},
  invite(){$("iLink").value=link();$("dInv").showModal()},async copy(){try{await navigator.clipboard.writeText(link());$("iMsg").textContent="Copied. Chuck it in the group chat."}catch{$("iLink").select();$("iMsg").textContent="Press and hold the link to copy it."}},
  send(){navigator.share?.({title:"12 Pints of Christmas",text:"Sign up",url:link()}).catch(()=>{})},
  editPub(d){pubI=+d.i;$("eT").textContent="Edit "+PUBS[pubI][0];$("eName").value=PUBS[pubI][0];$("eSkip").checked=!!PUBS[pubI].skip;$("dPub").showModal()},
  dragPub(){$("dPub").close();tab="map";view=drag=pubI;fly(pubI);toast("Drag the pub to where it should be.")},
  addPub(){const i=PUBS.length;if(!map||i>=40)return;const c=map.getCenter();put("pubs","n"+i,{name:"Extra pub",lng:+c.lng.toFixed(6),lat:+c.lat.toFixed(6)});rebuild();tab="map";view=i;A.editPub({i})},
  async nuke(){ask("Delete everything?","The crew, scores, dares and locations are deleted for everyone.","Delete it",async()=>{Q={};saveQ();try{const x=await fetch(root()+".json",{method:"DELETE"});if(!x.ok)throw 0;apply("/",null);save();draw();toast("All gone.")}catch{toast("That didn't work. Check your signal.")}})},
  solo(){$("setup").hidden=true;boot()},async rules(){try{await navigator.clipboard.writeText($("rules").textContent);$("rMsg").textContent="Copied."}catch{$("rMsg").textContent="Press and hold the text to copy it."}},
  who(d){who=d.id},sort(d){sort=d.s},target(d){target=d.id},me(d){me=who=d.id;ls.set("me12",me);if($("dJoin").open)$("dJoin").close();if(D.players[me]?.rsvp==="ask")joinForm(D.players[me])},bulk(){$("bN").value="";$("dBulk").showModal()},lobby(){lob=true;$("lobby").scrollTop=0},look(){lob=false},
  src(d){put("state","settings",{...(D.state.settings||{}),src:d.v})},
  setDate(){$("dtI").value=ev().date||"";$("dDate").showModal()},
  kick6(){ask("Kick it off?","Opens the game on everyone's phone at stop 1. Any practice pints and dares are wiped.","Kick off",async()=>{await put("state","crawl",{round:"r"+Date.now(),pub:0});lastStage=1;view=null;tab="map";const {id:_,...b}=ev();await put("state","event",{...b,started:Date.now()});lob=null;splash();draw();await dealAll(0);dealSeen=cur().round+"0"})},
  cal(){const t=when(),p=n=>String(n).padStart(2,"0"),f=d=>`${d.getUTCFullYear()}${p(d.getUTCMonth()+1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}00Z`,a=document.createElement("a");
    a.href=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("12 Pints of Christmas")}&dates=${f(t)}/${f(new Date(+t+216e5))}&location=${encodeURIComponent("Coleham Tap, Shrewsbury")}&details=${encodeURIComponent("Kick-off 6pm. Late means a fine.")}`;a.target="_blank";a.rel="noopener";a.click()},
  async install(){const e=askInstall;askInstall=null;await e?.prompt();draw()},
  leave(){const w=slack(pubNow()),t=nextPub(pubNow()),f=async()=>{await dealAll(t);A.move({i:t})};if(w.length&&begun())ask("Leave now?",`Still waiting on ${w.slice(0,4).map(p=>p.name).join(", ")}${w.length>4?" and "+(w.length-4)+" more":""}. Dares get dealt either way.`,"Leave them",f);else f()},
  deals(){showDeal()},go(){$("dDeal").close();A.leave()},async dealme(){if(D.players[me])await dealTo(D.players[me],pubNow())},
  async move(d){const o=cur(),i=+d.i;if(await put("state","crawl",{round:o.round,pub:i})){view=null;fly(i,1400);stageUp();toast("Now at "+PUBS[i][0]+".",()=>put("state","crawl",{round:o.round,pub:o.pub|0}))}},
  async pint(){if(!who)return;if(!D.players[me]&&mode!=="local"){toast("Sign up first, then you can log and validate.");return joinForm()}
    const self=who===me&&mode!=="local",n=D.players[who].name;if(await add("drink",{p:who,what:"pint",need:true,v:self?null:me||who},self?"Claimed. Now get someone to validate it.":n+"'s pint counts."))if(!self){splash();roundUp();setTimeout(dealt,900)}},
  valid(d){const l=D.log[d.id];if(!l||l.v)return;if(!D.players[me]){toast("Sign up first.");return joinForm()}if(l.p===me)return toast("You can't validate your own pint. Nice try.");put("log",d.id,{...l,v:me}).then(()=>{splash();toast(D.players[l.p].name+"'s pint counts.",()=>put("log",d.id,l));roundUp();setTimeout(dealt,900)})},
  fake(d){const l=D.log[d.id];if(!l||l.p===me)return;put("log",d.id,{...l,fake:true,v:null,by:me||null}).then(()=>toast(D.players[l.p].name+" got caught lying. Minus 5.",()=>put("log",d.id,l)))},
  unclaim(d){put("log",d.id,null)},
  spirits(){ask("Unlock the spirits?","That's every stop done. This opens the last and worst deck for everyone. The spirits are ghosts, not shots.","Raise the dead",async()=>{await put("state","crawl",{round:cur().round,pub:pubNow(),spirits:true});stageUp()})},
  async round(){if(!D.players[me]&&mode!=="local"){toast("Sign up first.");return joinForm()}const i=at(),had=new Set(logs().filter(l=>l.kind==="drink"&&l.what!=="water"&&l.pub===i&&!l.fake).map(l=>l.p)),L=out().filter(p=>!had.has(p.id)&&(p.joined|0)<=i);
    if(!L.length)return toast("Everyone's already had one here.");const ids=[];for(const p of L)ids.push(await add("drink",{p:p.id,what:"pint",need:true,pub:i,v:p.id===me&&mode!=="local"?null:me||p.id}));splash();toast(`Logged ${L.length}.${L.find(p=>p.id===me)&&mode!=="local"?" Yours still needs a witness.":""}`,()=>ids.forEach(x=>put("log",x,null)));roundUp();setTimeout(dealt,900)},
  lucky(){const k=["girl","girl","bloke","bloke","stranger","feral","feral","pub"].filter(usable);A.spin({k:k.length?pick(k):"feral"})},
  spin(d){if(target&&!out().find(p=>p.id===target))target="";spin(d.k)},card(d){showCard(d.id)},
  res(d){const l=D.log[d.id];if(!l||l.res)return;const o0=deckOf(l).out[+d.i],o=[o0[0],o0[1]>0?o0[1]*(l.mult||1):o0[1]];put("log",d.id,{...l,res:o[1]>0?"done":"fail",pts:o[1],label:o[0]}).then(ok=>ok&&drawCard())},
  lost(d){const l=D.log[d.id];if(l)put("log",d.id,{...l,p:d.p,res:"lost"})},
  reroll(d){const l=D.log[d.id];if(l)put("log",d.id,{...l,text:deal(l.kind==="dare"?l.deck:l.kind)||l.text})},
  scrap(d){put("log",d.id,null)},
  del(d){const l=D.log[d.id];if(l)put("log",d.id,null).then(ok=>ok&&toast("Removed.",()=>put("log",d.id,l)))},
  deld(d){const l=D.dares[d.id];if(l)put("dares",d.id,null).then(ok=>ok&&toast("Removed.",()=>put("dares",d.id,l)))},
  fine(){$("nWho").innerHTML=crew().map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");$("nWhy").value="";$("dFine").showModal()},
  own(){$("cText").value="";$("dDare").showModal()},
  home(d){const p=D.players[d.id];put("players",p.id,{...p,home:!p.home}).then(ok=>ok&&toast(p.home?p.name+" is back out.":p.name+" has gone home. Weak.",()=>put("players",p.id,p)))},
  kick(d){const p=D.players[d.id];ask("Remove "+p.name+"?","Their pints and crimes vanish from the scores.","Remove",()=>put("players",p.id,null))},
  wipe(){ask("Wipe the scores?","Every pint, dare and fine goes, for everyone. You can't undo this.","Wipe it",async()=>{if(await put("state","crawl",{round:"r"+Date.now(),pub:0})){for(const p of crew())await put("players",p.id,{...p,home:false});{const {id:_,...b}=ev();await put("state","event",{...b,started:null})}lob=null;lastStage=0;view=null;tab="map";fly(0);draw();toast("Clean slate.")}})}
};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a],[data-tab]");if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;draw();$("panel").scrollTop=0}else{A[b.dataset.a]?.(b.dataset);draw()}});
$("undo").onclick=()=>{$("toast").hidden=true;undoFn?.()};$("aY").onclick=()=>{$("dAsk").close();askFn?.()};
$("fJoin").onsubmit=async e=>{e.preventDefault();const id=edit?.id||uid(),slot=1+Math.max(-1,...everyone().map(p=>p.slot|0)),name=$("jName").value.trim();if(!name)return;
  if(await put("players",id,{at:Date.now(),home:false,slot,...edit,name,rsvp:$("jR").value==="no"?"no":"in",joined:$("jR").value==="late"?+$("jPub").value:0,usual:$("jUsual").value})){if(!edit&&$("jMe").checked)A.me({id});if(id===me)who=me;$("dJoin").close();draw()}};
$("fFine").onsubmit=e=>{e.preventDefault();const p=$("nWho").value;$("dFine").close();add("fine",{p,pts:+$("nPts").value,text:$("nWhy").value.trim(),pub:pubNow()},"On the record.")};
$("fDare").onsubmit=async e=>{e.preventDefault();if(await put("dares",uid(),{type:$("cType").value,lvl:+$("cLvl").value,text:$("cText").value.trim(),at:Date.now()})){$("dDare").close();toast("It's in. God help them.")}};

$("fPub").onsubmit=e=>{e.preventDefault();const i=pubI,p=PUBS[i];put("pubs","n"+i,{...(D.pubs["n"+i]||{}),name:$("eName").value.trim()||p[0],skip:$("eSkip").checked});$("dPub").close()};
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
let booted=false;function boot(){if(booted)return;booted=true;app();load();rebuild();initMap();draw();connect();setInterval(()=>{if(!document.hidden)draw()},30000)}
if(!room&&ls.get("c12link")&&!location.hash){location.hash=ls.get("c12link");location.reload()}
else if(room){ls.set("c12link",location.hash);$("setup").hidden=true;boot()}
addEventListener("hashchange",()=>location.reload());
}
