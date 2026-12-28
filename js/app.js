/* Surgery study app. No framework, no build step: the lessons come from data/*.js, the drawings from js/art.js. */
"use strict";
/* ---------- what is on the site ---------- */
const SECS=[["op","في غرفة العمليات",["s01","s11"]],["metab","Metabolism and nutrition",["s02","s03","s04","s05"]],["trauma","Trauma",["s06"]],["wound","Wounds and healing",["s07","s08"]],["skin","Skin",["s09","s10"]]];
const COLS=[0,1,0,1,0];
/* the drawing, step and window shown in the round picture of each lecture */
const LENS={s01:["stitch",2,"150 70 250 250"],s02:["ebb",2,"190 20 250 250"],s03:["fuel",0,"190 70 250 250"],s04:["feed",1,"195 30 250 250"],s05:["bowel",0,"190 100 270 270"],s06:["trauma",3,"20 70 240 240"],s07:["heal",1,"200 60 230 230"],s08:["comp",0,"56 10 360 360"],s09:["sinus",0,"195 45 250 250"],s10:["mela",2,"175 60 250 250"],s11:["incis",0,"150 30 330 330"]};
const FULL=60,HALF=30,MIN={60:120,30:60,paper:120};
const KEY="surgStudy.v1",QKEY="surgStudy.quiz.v1",LKEY="surgStudy.log.v1",FKEY="surgStudy.saved.v1",CKEY="surgStudy.cards.v1",HKEY="surgStudy.facts.v1";
const load=k=>{try{const v=JSON.parse(localStorage.getItem(k));return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}catch(e){return {}}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let S=load(KEY),QS=load(QKEY),LOG=load(LKEY),FL=load(FKEY),CD=load(CKEY);
const app=document.getElementById("app"),live=document.getElementById("live"),root=document.documentElement;
const svgI=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const TICK=svgI('<path d="M4 6h2M4 12h2M4 18h2M10 6h10M10 12h10M10 18h10"/>'),HAND=svgI('<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>'),FWD=svgI('<path d="M15 5l-7 7 7 7"/>'),BCK=svgI('<path d="M9 5l7 7-7 7"/>'),
 FIND=svgI('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),STAR=svgI('<path d="M7 3.5h10v17l-5-4-5 4z"/>'),HASH=svgI('<path d="M9.5 4l-2 16M16.5 4l-2 16M4.5 9h15.5M4 15h15.5"/>'),LINES=svgI('<path d="M5 7.5h14M5 12h14M5 16.5h14"/>'),SUN=svgI('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>'),
 DOC=svgI('<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>'),DOWN=svgI('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),CAL=svgI('<path d="M4 6h16v14H4zM4 10h16M8 3.5V7M16 3.5V7"/>');

/* ---------- motion: one spring, retargetable mid-flight, keeps its speed ---------- */
const calmQ=matchMedia("(prefers-reduced-motion:reduce)");const calm=()=>calmQ.matches||document.hidden;
function spring(x0,on,{r=.45,d=1,e,end}={}){
 const k=(2*Math.PI/r)**2,c=4*Math.PI*d/r;e=e||x0.map(()=>.001);let x=x0.slice(),v=x.map(()=>0),t=x.slice(),f=0,last=0;
 const step=now=>{const h=clamp((now-last)/1000,0,1/30)/4;last=now;
  for(let s=0;s<4;s++)for(let i=0;i<x.length;i++){v[i]+=(-k*(x[i]-t[i])-c*v[i])*h;x[i]+=v[i]*h}
  if(x.every((a,i)=>Math.abs(a-t[i])<e[i]&&Math.abs(v[i])<e[i]*12)){x=t.slice();v.fill(0);f=0;on(x);end&&end();return}
  f=requestAnimationFrame(step);on(x)};
 const o={to(n,vel){if(calm()){o.set(n);end&&end();return}t=n.slice();if(vel)v=vel.slice();if(!f){last=performance.now();f=requestAnimationFrame(step)}},
  set(n){cancelAnimationFrame(f);f=0;x=n.slice();t=n.slice();v.fill(0);on(x)},stop(){cancelAnimationFrame(f);f=0},get x(){return x},get v(){return v}};
 return o}
const rubber=(x,d,c=.55)=>x?Math.sign(x)*(1-1/(c*Math.abs(x)/d+1))*d:0;
/* ---------- interactive figures: each step is a set of numbers and the spring moves between them ---------- */
function figure(id){const F=FIG[id];return `<figure class="fig" data-fig="${id}"><figcaption class="fh"><b>${inlH(F.t)}</b><span class="hint">${HAND}اسحب الرسم أو اختر مرحلة</span></figcaption><div class="stage"><svg viewBox="${FVB}" role="img" aria-label="${esc(F.st.map(s=>s[0]).join(", "))}"><g></g><g></g></svg></div><div class="steps" dir="ltr" lang="en" role="group" aria-label="${esc(F.t)}"><i class="th"></i>${F.st.map((s,i)=>`<button data-s="${i}" aria-pressed="${!i}">${s[0]}</button>`).join("")}</div><div class="caps">${F.st.map((s,i)=>`<p class="${i?"":"on"}">${inl(s[1])}</p>`).join("")}</div></figure>`}
/* mount: pills, captions, and dragging the drawing left or right to scrub through the steps */
function mountFig(el,id,at=0,free){
 const F=FIG[id],n=F.st.length,V=F.st.map((s,i)=>[...flat(s[2]),i]),svg=el.querySelector(".stage svg"),g=svg.querySelectorAll("g"),bg=g[0],dy=g[1],cid="cf"+(clipN++);
 const rng=V[0].map((_,k)=>Math.max(...V.map(v=>v[k]))-Math.min(...V.map(v=>v[k]))||1);
 const th=el.querySelector(".th"),btn=[...el.querySelectorAll("[data-s]")],cap=[...el.querySelectorAll(".caps p")];let R=null,cur=at;
 const measure=()=>{R=btn.map(b=>[b.offsetLeft,b.offsetTop,b.offsetWidth,b.offsetHeight])};
 const on=x=>{const f=clamp(x[x.length-1],0,n-1);dy.innerHTML=F.dy(unflat(F.st[0][2],x),f,cid);
  if(th){R||measure();const i=Math.min(n-2,f|0),q=R[i].map((a,k)=>lerp(a,R[i+1][k],f-i));th.style.transform=`translate(${n1(q[0])}px,${n1(q[1])}px)`;th.style.width=n1(q[2])+"px";th.style.height=n1(q[3])+"px"}};
 const mark=i=>{cur=i;btn.forEach((b,k)=>b.setAttribute("aria-pressed",k===i));cap.forEach((c,k)=>c.classList.toggle("on",k===i))};
 const sp=spring(V[at],on,{r:.6,d:.92,e:rng.map(r=>r*.002)});
 const slide=spring([0],x=>svg.style.transform=Math.abs(x[0])<.05?"":`translateX(${n1(x[0])}px)`,{r:.4,e:[.1]});
 const go=(i,vf)=>{mark(i);sp.to(V[i],vf)};
 bg.innerHTML=F.bg();mark(at);on(V[at]);
 btn.forEach((b,i)=>b.addEventListener("click",()=>go(i)));
 const st=el.querySelector(".stage")||el;let D=null;
 st.addEventListener("pointerdown",e=>{if(e.button)return;D={x:e.clientX,y:e.clientY,f:clamp(sp.x[sp.x.length-1],0,n-1),on:false,h:[[e.clientX,e.timeStamp]],id:e.pointerId}});
 const per=()=>Math.max(70,st.clientWidth/(n+.4));
 st.addEventListener("pointermove",e=>{if(!D||e.pointerId!==D.id)return;const dx=e.clientX-D.x;
  if(!D.on){if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-D.y))return;D.on=true;D.x=e.clientX;st.classList.add("drag");try{st.setPointerCapture(e.pointerId)}catch(_){}return}
  D.h.push([e.clientX,e.timeStamp]);while(D.h.length>2&&e.timeStamp-D.h[0][1]>100)D.h.shift();
  const f=D.f+dx/per(),c=clamp(f,0,n-1),i=Math.min(n-2,c|0);sp.set(V[i].map((a,k)=>lerp(a,V[i+1][k],c-i)));slide.set([rubber((f-c)*per(),st.clientWidth)]);const m=Math.round(c);if(m!==cur)mark(m)});
 const up=e=>{if(!D||e.pointerId!==D.id)return;const d=D;D=null;st.classList.remove("drag");
  if(!d.on){if(e.type==="pointerup")go(cur<n-1?cur+1:0);return}
  const a=d.h[0],b=d.h[d.h.length-1],vx=b[1]>a[1]&&e.timeStamp-b[1]<80?(b[0]-a[0])/(b[1]-a[1])*1000:0,f=sp.x[sp.x.length-1],vf=vx/per(),t=Math.round(clamp(f+clamp(vf*.18,-1.2,1.2),0,n-1)),i=Math.min(n-2,f|0);
  const over=slide.x[0];if(over)slide.to([0],[vx*.3]);go(t,over?null:V[i].map((q,k)=>(V[i+1][k]-q)*clamp(vf,-14,14)))};
 st.addEventListener("pointerup",up);st.addEventListener("pointercancel",up);
 let ro;if(th){ro=new ResizeObserver(()=>{measure();on(sp.x)});ro.observe(el)}
 return {stop(){sp.stop();slide.stop();ro&&ro.disconnect()},go,get cur(){return cur}}}
/* ---------- text ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LU="(?:&[#a-z0-9]+;|[A-Za-z0-9\u00B2\u00B3\u00B5\u00B9\u00C0-\u024F\u0370-\u03FF\u2070-\u209F])";
const LP="\\((?:[^()\u0600-\u06FF])*\\)";
const LI="[ /\\-\u2013+.,:%=~\u2248\u00D7\u2192\u2191\u2193\u2265\u2264\u00B7]";
/* a label before ": " stays apart, so it leads the line */
const LJ="(?:"+LI.replace(":","")+"|:(?=[A-Za-z0-9]))";
const LRUN=new RegExp("(?:==)?(?:[~\u2248\u2264\u2265\u2191\u2193]+ ?)?"+LU+"(?:(?:"+LJ+"|"+LU+"|"+LP+")*(?:"+LU+"|"+LP+"))?(?: ?[\u2191\u2193]+)*%?(?:==)?","g");
const mks=s=>s.split("==").length-1,ARL=/[\u0621-\u064A]/;
/* one English run stays one left-to-right piece, even when some words in it are highlighted */
const run=x=>{const [,a,b,c]=x.match(/^([\s,.:;]*)([^]*?)(\s*)$/);return a+(b?`<span class="lt${b.replace(/==|&[a-z#0-9]+;/g,"").length<23?" nw":""}">${b}</span>`:"")+c};
const ltr=(h,rtl)=>{let o="",at=0,open=0;const mid=x=>{open^=mks(x)&1;o+=rtl?x.replace(/\u2192/g,"\u2190"):x};
 for(const m of h.matchAll(LRUN)){mid(h.slice(at,m.index));at=m.index+m[0].length;let g=m[0].split("==");
  if(open){o+=run(g.shift());if(!g.length)continue;o+="==";open=0}
  const z=g.length%2?null:g.pop();if(g.length)o+=run(g.join("=="));if(z!=null){o+="=="+run(z);open=1}}
 mid(h.slice(at));return o};
const mk=s=>s.replace(/==(.+?)==/g,"<mark>$1</mark>").replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/`(.+?)`/g,'<span class="en">$1</span>');
const gap=(h,c)=>h.replace(/([\u0621-\u064A])(?=<span class="lt)/g,"$1"+c);const inl=s=>gap(mk(ltr(esc(s),1)),"\u202F"),inlL=s=>gap(mk(ltr(esc(s),0)),"\u202F"),inlH=s=>/[\u0600-\u06FF]/.test(s)?gap(mk(ltr(esc(s),1)),"\u00A0"):`<span class="lt">${mk(ltr(esc(s),0))}</span>`;
/* every sentence starts on its own line */
const sents=s=>{const o=[];let a=0;s=String(s);for(const m of s.matchAll(/\. (?=\S)/g)){const p=s.slice(a,m.index+1),w=p.match(/\S+$/)[0].replace(/==|\./g,"");if(/^[A-Z]$/.test(w)||/^\d{1,2}\.$/.test(p)||mks(p)&1||p.split("(").length!==p.split(")").length)continue;o.push(p);a=m.index+2}o.push(s.slice(a));return o};
const inlS=(s,cell)=>{const p=sents(s);if(p.length<2&&(cell||ARL.test(s)))return inl(s);return p.map(x=>ARL.test(x)?`<span class="sn">${inl(x)}</span>`:`<span class="sn" dir="ltr">${inlL(x.replace(/\u2190/g,"\u2192"))}</span>`).join("")};
const plain=s=>String(s).replace(/==|\*\*|`/g,"");
const cnt=(n,[one,two,few,many,base])=>n===1?one:n===2?two:n+" "+(n%100>10?many:n%100>2?few:base);
const PARTS=["جزء واحد","جزآن","أجزاء","جزءًا","جزء"],QN=["سؤال واحد","سؤالان","أسئلة","سؤالًا","سؤال"];
const slides=s=>"Slide"+(/[-–, ]/.test(s)?"s":"")+" "+String(s).replace(/-/g,"–");
const head=s=>{const m=s.match(/^(.*?)\s*\{([^}]+)\}\s*$/);return m?inlH(m[1])+`<span class="sl">${slides(m[2])}</span>`:inlH(s)};
function table(r){const [h,...b]=r,st=h.length>2||b.some(x=>x.some(c=>/[^\s،]{18,}/.test(plain(c))));return `<div class="tbl"><table${st?' class="stack"':""}><thead><tr>${h.map(c=>`<th>${c?inl(c):""}</th>`).join("")}</tr></thead><tbody>${b.map(x=>`<tr>${x.map((c,i)=>c?`<td${st&&i?` data-l="${esc(plain(h[i]))}"`:""}>${inlS(c,1)}</td>`:'<td class="no">—</td>').join("")}</tr>`).join("")}</tbody></table></div>`}
function md(lines){let h="",ul=false;const close=()=>{if(ul){h+="</ul>";ul=false}};
 for(const x of lines){
  if(x&&x.fig){close();h+=figure(x.fig);continue}
  if(x&&x.tool){close();h+=TOOL[x.tool].html();continue}
  if(x&&x.cmp){close();h+='<div class="cmp"><div class="row2">'+x.cmp.map(c=>`<div class="cc ${c[2]||"n"}"><h4>${inlL(c[0])}</h4>${c[1]?`<span class="tag">${inlL(c[1])}</span>`:""}<p>${inlS(c[3]||"")}</p></div>`).join("")+"</div></div>";continue}
  if(Array.isArray(x)){close();h+=table(x);continue}
  if(x.startsWith("- ")){if(!ul){h+="<ul>";ul=true}h+=`<li>${inlS(x.slice(2))}</li>`;continue}
  close();
  if(x.startsWith("## "))h+=`<h2>${head(x.slice(3))}</h2>`;
  else if(x.startsWith("! "))h+=`<div class="box hy"><strong>High yield</strong>${inlS(x.slice(2))}</div>`;
  else if(x.startsWith("=> "))h+=`<div class="box take"><strong>الخلاصة</strong>${inlS(x.slice(3))}</div>`;
  else if(x.startsWith("? "))h+=`<div class="box tip"><strong>حيلة للحفظ</strong>${inlS(x.slice(2))}</div>`;
  else h+=`<p>${inlS(x)}</p>`}
 close();return h}

/* ---------- small calculators inside the lessons ---------- */
const TOOL={
need:{html:()=>`<section class="tool" data-tool="need"><h3>احسب حاجة المريض</h3><p>حرّك الوزن واختر حالة المريض.</p>
 <label><span class="sr">وزن المريض بالكيلوغرام</span><output>70 kg</output><input type="range" min="35" max="120" value="70" step="1"></label>
 <div class="seg" role="group" aria-label="حالة المريض"><button data-v="0" aria-pressed="true">بلا stress</button><button data-v="1" aria-pressed="false">Hypermetabolic</button></div>
 <div class="tr" aria-live="polite"></div></section>`,
 mount(el){const r=el.querySelector("input"),o=el.querySelector("output"),t=el.querySelector(".tr"),b=[...el.querySelectorAll("[data-v]")];let h=0;const f=(x,d=0)=>x.toFixed(d);
  const on=()=>{const w=+r.value,n=h?[.2,.25]:[.1,.15];o.textContent=w+" kg";t.innerHTML=`<div><span>${inl("Energy")}</span><b>${f(20*w)}–${f(30*w)} kcal/day</b><small>${inl("20–30 kcal/kg/day للمريض الـ stable")}</small></div><div><span>${inl("Nitrogen")}</span><b>${f(n[0]*w,1)}–${f(n[1]*w,1)} g/day</b><small>${inl(`${n[0].toFixed(2)}–${n[1].toFixed(2)} g/kg/day ${h?"للمريض الـ hypermetabolic":"بلا stress"}`)}</small></div><div><span>${inl("Glucose للـ CNS")}</span><b>${f(2*w)} g/day</b><small>${inl("2 g/kg/day")}</small></div>`};
  r.addEventListener("input",on);b.forEach(x=>x.addEventListener("click",()=>{h=+x.dataset.v;b.forEach(y=>y.setAttribute("aria-pressed",y===x));on()}));on()}},
gcs:{R:[["Eye (E)",[["4","Spontaneous"],["3","To speech"],["2","To pain"],["1","None"]]],["Verbal (V)",[["5","Oriented"],["4","Confused"],["3","Inappropriate words"],["2","Incomprehensible sounds"],["1","None"]]],["Motor (M)",[["6","Obeys commands"],["5","Localises to pain"],["4","Withdraws"],["3","Flexion"],["2","Extension"],["1","None"]]]],
 html(){return `<section class="tool" data-tool="gcs"><h3>${inlH("احسب الـ GCS")}</h3><p>اختر أفضل استجابة في كل سطر.</p>${this.R.map((r,i)=>`<div class="gr"><h4>${r[0]}</h4><div class="seg" role="group" aria-label="${r[0]}">${r[1].map((x,j)=>`<button data-r="${i}" data-v="${x[0]}" aria-pressed="${!j}">${x[1]}<b>${x[0]}</b></button>`).join("")}</div></div>`).join("")}<div class="tot"><span>المجموع</span><output aria-live="polite"></output></div></section>`},
 mount(el){const v=[4,5,6],o=el.querySelector("output"),on=()=>o.textContent=`E${v[0]} V${v[1]} M${v[2]} = ${v[0]+v[1]+v[2]}`;el.querySelectorAll("[data-r]").forEach(b=>b.addEventListener("click",()=>{v[b.dataset.r]=+b.dataset.v;b.parentNode.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));on()}));on()}}
};

/* ---------- progress ---------- */
/* Paper 1 behaves like a twelfth lecture that has questions only */
const PAPER1={id:"paper",title:"Paper 1",parts:[],q:PAPER.q,m:flatM(PAPER.m,"paper")};
function flatM(sets,id){return sets.flatMap((s,i)=>s.q.map((x,j)=>({...x,t:"H",o:s.o,w:s.w,g:id+i,n:j,st:s.t,lead:s.lead})))}
LECS.forEach(l=>{l.mm=flatM(l.m,l.id)});
const lec=id=>LECS.find(l=>l.id===id);
const noOf=id=>String(+id.slice(1));
const rec=(l,p)=>S[l+"-"+p]||{};
const secOf=id=>SECS.find(s=>s[2].includes(id))||SECS[0];
const ALL=LECS.flatMap(l=>l.parts.map(p=>[l,p]));
const isDone=([l,p])=>rec(l.id,p.id).best!=null;
const pct=(l,p)=>{const b=rec(l.id,p.id).best;return b==null?0:Math.min(100,Math.round(100*b/p.quiz.length))};
const examDays=()=>{if(!/^\d{4}-\d\d-\d\d$/.test(S._exam||""))return null;const [y,m,d]=S._exam.split("-").map(Number),t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(y,m-1,d)-t)/864e5)};
function nextUp(){const i=ALL.findIndex(([l,p])=>l.id+"/"+p.id===S._last);if(i>=0){if(!isDone(ALL[i]))return ALL[i];const a=ALL.slice(i+1).find(x=>!isDone(x));if(a)return a}return ALL.find(x=>!isDone(x))}
const segs=l=>`<span class="segs" style="--n:${l.parts.length}" aria-hidden="true">${l.parts.map(p=>`<i class="${isDone([l,p])?pct(l,p)>=80?"on g":"on":""}"></i>`).join("")}</span>`;

/* ---------- views ---------- */
let route="",hideMarks=false,Q=null,figs=[],seek="";const pos={};
const nav=(back,title,side="",rp="")=>`<div class="nav"><div class="wrap"><button class="back" data-b="${back}">${BCK}رجوع</button><div class="t" dir="auto">${title}</div><div class="side">${side}</div></div>${rp?'<div class="rp" aria-hidden="true"><i></i></div>':""}</div>`;
const lens=(id,cls="")=>`<div class="lens ${cls}" aria-hidden="true">${still(...LENS[id])}</div>`;
const numOf=(lab,cls="")=>`<span class="no${lab.length>2?" s":""}${cls}">${lab}</span>`;
function lecRow(id){const l=lec(id),dn=l.parts.filter(p=>isDone([l,p])).length;
 return `<button class="cell" data-b="${id}">${numOf(noOf(id))}<span><h3 class="ltr">${esc(l.title)}</h3><small>${inl(l.ar)}</small><small>${dn?`أنهيت ${dn} من ${l.parts.length}`:cnt(l.parts.length,PARTS)}</small>${segs(l)}</span>${FWD}</button>`}
const TOTAL=LECS.reduce((n,l)=>n+l.mm.length+l.parts.reduce((k,p)=>k+p.quiz.length,0),0)+PAPER1.q.length+PAPER1.m.length;
const DAYS=["يوم واحد","يومان","أيام","يومًا","يوم"];
/* the capsule at the top of the home page: the facts of every part, in a new order each visit */
let FACTS,SHOWN,factAt=-1;const FACT_MS=7000,factH=f=>mk(esc(f)).replace(/(\d) (?=[a-z])/g,"$1\u00A0");
/* the device remembers which facts it has shown: every visit goes on with the others, and all of them start again only when none is left. The first fact of each part is the oldest one, so on a new device it waits for the second round. */
const factK=f=>{let h=5381;for(let i=0;i<f.length;i++)h=(h*33^f.charCodeAt(i))>>>0;return h.toString(36)};
function nextFact(){const now=FACTS&&FACTS[factAt];if(!FACTS||++factAt>=FACTS.length){const all=ALL.flatMap(([l,p])=>p.facts.map((f,i)=>[l.id+"/"+p.id,f,i]));SHOWN=SHOWN||load(HKEY);if(!SHOWN._){SHOWN={_:1};all.forEach(x=>{if(!x[2])SHOWN[factK(x[1])]=1})}
  let left=all.filter(x=>!SHOWN[factK(x[1])]);if(!left.length){SHOWN={_:1};left=all}FACTS=shuffle(left);factAt=0;if(now&&FACTS.length>1&&FACTS[0][1]===now[1])FACTS.push(FACTS.shift())}
 const x=FACTS[factAt];SHOWN[factK(x[1])]=1;put(HKEY,SHOWN);return x}
function mountFact(b){let tm=0,sw=0,hold=false;
 /* a new element each time, so nothing of the last fact can stay on the glass */
 const next=()=>{const [id,f]=nextFact(),t=document.createElement("span");t.innerHTML=factH(f);b.replaceChildren(t);b.dataset.b=id};
 for(const [e,v] of [["pointerenter",1],["pointerleave",0],["focus",1],["blur",0]])b.addEventListener(e,x=>{if(x.pointerType!=="touch")hold=!!v});
 next();tm=setInterval(()=>{if(hold||document.hidden)return;if(calm())return next();b.classList.add("out");sw=setTimeout(()=>{next();b.offsetWidth;b.classList.remove("out")},320)},FACT_MS);
 return {stop(){clearInterval(tm);clearTimeout(sw)}}}
function home(){
 const d=examDays(),done=ALL.filter(isDone).length,left=ALL.length-done,nx=nextUp(),wk=weak().length,sv=savedQ().length,ex=S["exam-60"],kn=Object.values(CD).filter(x=>x>1).length;
 const day=d===0?`<b>اليوم</b><span>الامتحان</span>`:d>0?`<b>${d===2?"يومان":d}</b><span>${d===2?"":d%100>=3&&d%100<=10?"أيام ":d%100>10?"يومًا ":"يوم "}حتى الامتحان</span>`:`<span>${S._exam?"غيّر موعد الامتحان":"حدّد موعد الامتحان"}</span>`;
 const pace=left?(d>0&&left/d<=25?`بقي ${cnt(left,PARTS)}، أي ${cnt(Math.ceil(left/d),PARTS)} في اليوم.`:done?`بقي ${cnt(left,PARTS)}.`:`${cnt(LECS.length,["محاضرة واحدة","محاضرتان","محاضرات","محاضرة","محاضرة"])}، و${cnt(TOTAL,QN)}، و${cnt(Object.keys(FIG).length,["رسم تفاعلي","رسمان تفاعليان","رسوم تفاعلية","رسمًا تفاعليًا","رسم تفاعلي"])}.`):"أنهيت كل الأجزاء. ارجع إلى الأجزاء التي درجتها أقل من 80%.";
 const topic=([k,name,ids])=>{const ls=ids.map(lec),t=ls.reduce((n,l)=>n+l.parts.length,0),c=ls.reduce((n,l)=>n+l.parts.filter(p=>isDone([l,p])).length,0);
  return `<section class="topic k-${k}">${lens({op:"s11",metab:"s05",trauma:"s06",wound:"s07",skin:"s10"}[k])}<header><h2>${inlH(name)}</h2><p>${cnt(ids.length,["محاضرة واحدة","محاضرتان","محاضرات","محاضرة","محاضرة"])}<span class="xd">${c?`أنهيت ${c} من ${t}`:cnt(t,PARTS)}</span></p></header><div class="rows">${ids.map(lecRow).join("")}</div></section>`};
 const col=i=>`<div class="tc">${SECS.filter((_,j)=>COLS[j]===i).map(topic).join("")}</div>`,wide=innerWidth>=700;
 app.innerHTML=`<div class="hero"><div class="top"><button class="ib" data-b="search" aria-label="ابحث في الشرح">${FIND}</button><button class="fl" data-b="facts" aria-label="قائمة الحقائق">${LINES}</button><button class="fact" dir="ltr" lang="en"><span></span></button><button class="ib" data-th aria-label="تبديل الوضع الفاتح والداكن">${SUN}</button></div><div class="in"><div class="stage" data-hero><svg viewBox="${FVB}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Wound closure with interrupted sutures"><g></g><g></g></svg></div><div class="tx"><h1>شرح الجراحة</h1><p class="hint">${HAND}اسحب الإبرة وأغلق الجرح</p><p>${pace}</p><div class="nums"><div><b>${done}</b><span>المنجز من ${cnt(ALL.length,PARTS)}</span></div><label class="dt${d>=0&&d!=null?" on":""}">${CAL}${day}<input type="date" data-date value="${S._exam||""}" aria-label="موعد الامتحان"></label></div></div></div></div>
 <main class="wrap wide">${nx?`<button class="next k-${secOf(nx[0].id)[0]}" data-b="${nx[0].id}/${nx[1].id}">${lens(nx[0].id)}<span><small class="k">${done||S._last?"تابع من هنا":"ابدأ من هنا"}</small><h2>${inlH(nx[1].title)}</h2><small><span class="lt">${esc(nx[0].title)}</span></small></span><span class="dot">${FWD}</span></button>`:`<p class="all">أنهيت كل الأجزاء، أحسنت.</p>`}
 <div class="quick"><button class="next mock k-trauma" data-b="exam"><span class="dot">${TICK}</span><span><h2>الامتحان التجريبي</h2><small>${inl("50 SBA + 10 matching في ساعتين، مثل امتحان الكلية")}</small>${ex&&ex.n?`<small class="k">أفضل درجة <span class="lt">${ex.best}/${ex.n}</span></small>`:""}${wk?`<small class="k">سجل أخطائك: ${cnt(wk,QN)}</small>`:""}</span>${FWD}</button>
 <div class="pair"><button class="sq k-metab" data-b="cards">${HASH}<h2>أرقام مهمة</h2><small>${kn?`حفظت ${kn} من ${CARDS.length}`:`${CARDS.length} بطاقة للحفظ`}</small></button><button class="sq k-op" data-b="saved">${STAR}<h2>أسئلة محفوظة</h2><small>${sv?cnt(sv,QN):"احفظ السؤال لتعود إليه"}</small></button></div></div>
 <div class="topics">${wide?col(0)+col(1):SECS.map(topic).join("")}</div>
 <p class="note">${inlS("النص ==المظلل== نقطة مهمة، وصندوق High yield يجمع أهم نقاط الجزء. رقم السلايد مكتوب بجانب كل عنوان وكل سؤال، لتعود إلى المحاضرة نفسها. إذا اختلف رقم بين محاضرتين، فقد كُتب كلاهما. يُحفظ تقدمك على هذا الجهاز فقط.")}</p>
 <footer>${cnt(TOTAL,QN)} من محاضرات <span class="lt">Surgery</span>، جامعة العميد، المرحلة الثالثة</footer></main>`;
 livePaint();
 figs.push(mountFig(app.querySelector("[data-hero]"),"stitch",2),mountFact(app.querySelector(".fact")));renew();
 app.querySelector("[data-date]").addEventListener("change",e=>{S._exam=e.target.value;put(KEY,S);const y=scrollY;show();scrollTo({top:y,behavior:"instant"})});
}
const hasFig=p=>p.body.some(x=>x&&x.fig),hasTool=p=>p.body.some(x=>x&&x.tool);
const partTags=(l,p)=>{const r=rec(l.id,p.id),t=p.quiz.length,sv=saved(l.id,p.id);
 return `<span class="tags">${r.best!=null?`<span class="tg ${pct(l,p)>=80?"ok":"mid"}">أفضل درجة <span class="lt">${Math.min(r.best,t)}/${t}</span></span>`:`<span class="tg">${cnt(t,QN)}</span>`}${sv?`<span class="tg mid">وصلت إلى السؤال ${sv.i+1}</span>`:""}${hasFig(p)?`<span class="tg kt">${HAND}رسم تفاعلي</span>`:""}${hasTool(p)?`<span class="tg kt">${HASH}حاسبة</span>`:""}</span>`};
const XN=20;
function lecView(l){
 const k=secOf(l.id)[0],all=l.parts.reduce((n,p)=>n+p.quiz.length,0)+l.mm.length,a=rec(l.id,"all"),sv=saved(l.id,null),x=saved(l.id,"x"),xr=rec(l.id,"x"),nc=l.parts.reduce((n,p)=>n+p.cards.length,0);
 app.innerHTML=`${nav("",`المحاضرة <span class="lt">${noOf(l.id)}</span>`)}<main class="wrap two-col k-${k}"><div class="lh stick">${lens(l.id)}<p class="k">${inl(secOf(l.id)[1])}</p><h1>${esc(l.title)}</h1><p class="in">${inl(l.intro||"")}</p><div class="tags"><span class="tg">${cnt(l.parts.length,PARTS)}</span><span class="tg">${cnt(all,QN)}</span></div></div>
 <div class="main"><h2 class="gh">الأجزاء</h2><div class="rows">${l.parts.map((p,i)=>`<button class="cell" data-b="${l.id}/${p.id}">${numOf(i+1+"",isDone([l,p])?" ok":"")}<span><h3>${inlH(p.title)}</h3>${partTags(l,p)}</span>${FWD}</button>`).join("")}</div>
 <h2 class="gh">امتحان المحاضرة</h2><p class="in">${inlS(`${cnt(XN,QN)} مختلفة في كل مرة: 15 SBA ثم 5 matching. الأسئلة التي لم تجب عنها تأتي أولًا.`)}</p>${modeSw("ml",0)}
 <div class="acts"><button class="btn" data-b="${l.id}/x/quiz">${x?`تابع الامتحان القصير · السؤال ${x.i+1} من ${x.items.length}`:`امتحان قصير · ${cnt(XN,QN)}`}</button>${x?`<button class="btn sec2" data-new="${l.id}/x">امتحان جديد</button>`:""}${xr.best!=null&&xr.n?`<p class="note mxn">أفضل درجة في الامتحان القصير: <span class="lt">${xr.best}/${xr.n}</span></p>`:""}<button class="btn sec2" data-b="${l.id}/all/quiz">${sv?`تابع الامتحان الشامل · السؤال ${sv.i+1} من ${sv.items.length}`:`كل أسئلة المحاضرة · ${cnt(all,QN)}`}</button>${sv?`<button class="btn sec2" data-new="${l.id}/all">ابدأ من جديد</button>`:""}${a.best!=null?`<p class="note mxn">أفضل درجة في كل الأسئلة: <span class="lt">${a.best}/${a.n||all}</span></p>`:""}${nc?`<button class="btn sec2" data-b="cards/${l.id}">أرقام المحاضرة · ${cnt(nc,["بطاقة واحدة","بطاقتان","بطاقات","بطاقة","بطاقة"])}</button>`:""}</div></div></main>`;
}
function setHide(){const m=app.querySelector("main"),b=app.querySelector("[data-h]");m.classList.toggle("hide",hideMarks);b.setAttribute("aria-pressed",hideMarks);b.textContent=hideMarks?"إظهار المهم":"اختبر نفسك";
 m.querySelectorAll("article mark").forEach(x=>{x.classList.remove("on");if(hideMarks){x.tabIndex=0;x.setAttribute("role","button");x.setAttribute("aria-label","نص مخفي، اضغط ليظهر")}else["tabindex","role","aria-label"].forEach(a=>x.removeAttribute(a))})}
function reveal(m){m.classList.add("on");["role","aria-label"].forEach(a=>m.removeAttribute(a));live.textContent=m.textContent}
function readBar(){const i=app.querySelector(".rp i");if(!i)return;const h=root.scrollHeight-innerHeight;i.style.transform=`scaleX(${h>0?clamp(scrollY/h):1})`}
addEventListener("scroll",readBar,{passive:true});addEventListener("resize",readBar);
function partView(l,p){
 const i=l.parts.indexOf(p),sv=saved(l.id,p.id),pr=l.parts[i-1],nx=l.parts[i+1],k=secOf(l.id)[0];
 S._last=l.id+"/"+p.id;put(KEY,S);
 app.innerHTML=`${nav(l.id,`الجزء ${i+1} من ${l.parts.length}`,`<button class="pill" data-h></button>`,1)}
 <main class="wrap two-col rd k-${k}"><aside class="toc" aria-label="أجزاء المحاضرة"><h2>${esc(l.title)}</h2>${l.parts.map((x,j)=>`<button class="cell" data-b="${l.id}/${x.id}" ${x===p?'aria-current="page"':""}>${numOf(j+1+"",isDone([l,x])?" ok":"")}<h3>${inlH(x.title)}</h3></button>`).join("")}</aside>
 <div class="main"><div class="ph"><span class="tg kt" dir="ltr">${esc(l.title)}</span><h1>${inlH(p.title)}</h1></div><div class="sheet"><article>${md(p.body)}</article></div>
 <div class="acts"><button class="btn" data-b="${l.id}/${p.id}/quiz">${sv?`تابع الأسئلة · السؤال ${sv.i+1} من ${sv.items.length}`:`ابدأ الأسئلة · ${cnt(p.quiz.length,QN)}`}</button>${sv?`<button class="btn sec2" data-new="${l.id}/${p.id}">ابدأ من جديد</button>`:""}
 <div class="row">${pr?`<button class="btn sec2" data-b="${l.id}/${pr.id}">الجزء السابق</button>`:""}${nx?`<button class="btn sec2" data-b="${l.id}/${nx.id}">الجزء التالي</button>`:""}</div></div></div></main>`;
 setHide();
 app.querySelectorAll("[data-fig]").forEach(f=>figs.push(mountFig(f,f.dataset.fig)));
 app.querySelectorAll("[data-tool]").forEach(t=>TOOL[t.dataset.tool].mount(t));
}

/* ---------- quiz: a quiz stores references to questions, so it survives a reload ---------- */
/* one item is [list, index, option order, lecture]; list "m" holds the matching questions of a lecture, "q" the SBA of Paper 1 */
const L5="ABCDEFGHIJ";
const KIND={C:"Clinical case",M:"Mechanism",D:"Direct",X:"EXCEPT",H:"Matching"},LEVEL=["","مستوى أساسي","مستوى الامتحان","مستوى متقدم"];
const WANT={X:.1,M:.18,D:.2};
const kind=q=>q.g?"H":KIND[q.t]?q.t:"D";
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const qkey=(l,p)=>l+"-"+(p||"all");
const lx=id=>id==="paper"?PAPER1:lec(id);
const list=(l,id)=>id==="m"?(l.mm||l.m):id==="q"?l.q:(l.parts.find(x=>x.id===id)||{}).quiz;
const ques=(it,l)=>{const L=lx(it[3]||l),s=L&&list(L,it[0]);return s&&s[it[1]]};
const key=(it,l)=>(it[3]||l)+"/"+it[0]+"/"+it[1];
const unkey=k=>{const [l,p,i]=k.split("/");return [p,+i,0,l]};
/* the part of the lecture that explains a question */
const home2=(it,l)=>{const id=it[3]||l,q=ques(it,l),L=id==="paper"?lec(q.l):lec(id),pid=/^p\d/.test(it[0])?it[0]:q.p;return [L,L.parts.find(p=>p.id===pid)||L.parts[0]]};
const valid=q=>{if(!q||!Array.isArray(q.items)||!Array.isArray(q.picks)||!q.items.length||!(q.i>=0&&q.i<q.items.length)||(q.l!=="exam"&&!lec(q.l)))return false;
 return q.items.every(it=>{if(!Array.isArray(it)||!Array.isArray(it[2]))return false;const x=ques(it,q.l);return !!x&&it[2].length===x.o.length})};
const saved=(l,p)=>{const q=QS[qkey(l,p)];return valid(q)&&!q.done&&(q.i||q.used>2e4||q.picks.some(x=>x!=null))?q:null};
const right=(q,i)=>q.picks[i]!=null&&q.picks[i]===ques(q.items[i],q.l).a;
const score=q=>q.items.filter((_,i)=>right(q,i)).length,given=q=>q.items.filter((_,i)=>q.picks[i]!=null).length;
const keep=()=>{if(Q&&!Q.sub){QS[qkey(Q.l,Q.p)]=Q;put(QKEY,QS)}};
/* log per question: [times answered, times wrong, right answers in a row since the last mistake] */
const note=(it,l,ok)=>{const k=key(it,l),r=LOG[k]||[0,0,0];LOG[k]=[r[0]+1,r[1]+(ok?0:1),ok?r[2]+1:0];put(LKEY,LOG)};
const seenN=it=>{const r=LOG[key(it)];return r?r[0]:0};
const weak=()=>Object.entries(LOG).filter(([,r])=>Array.isArray(r)&&r[1]>0&&r[2]<2).sort((a,b)=>b[1][1]-a[1][1]).map(([k])=>unkey(k)).filter(it=>ques(it));
const savedQ=()=>Object.keys(FL).filter(k=>FL[k]).sort((a,b)=>FL[b]-FL[a]).map(unkey).filter(it=>ques(it));
/* questions of one matching set stay together, and the sets come last, as in the college exam */
const mix=items=>{const g=new Map();items.forEach(it=>{const q=ques(it),k=q.g||key(it);g.has(k)?g.get(k).push(it):g.set(k,[it])});const s=shuffle([...g.values()]),h=x=>ques(x[0]).g?1:0;return s.filter(x=>!h(x)).concat(s.filter(h)).flatMap(x=>shuffle(x))};
/* right answers are dealt evenly over A to E; matching lists and Paper 1 keep their printed order */
function deal(items){let deck=[];return items.map(it=>{const q=ques(it),all=q.o.map((_,k)=>k);
  if(q.g||it[3]==="paper")return [it[0],it[1],all,it[3]];
  if(!deck.length)deck=shuffle([0,1,2,3,4,0,1,2,3,4]);const o=shuffle(all.filter(k=>k!==q.a));o.splice(deck.pop()%q.o.length,0,q.a);return [it[0],it[1],o,it[3]]})}
const every=(l,ps=l.parts)=>ps.flatMap(p=>p.quiz.map((_,k)=>[p.id,k,0,l.id])),sets=l=>l.m.map((s,i)=>l.mm.map((x,k)=>x.g===l.id+i?["m",k,0,l.id]:0).filter(Boolean));
/* draw SBA questions: an equal share per lecture, a fixed share per question type, and the least seen first */
function draw(pool,room,n){const out=[],used=new Set(),sub={},left={...room},c=pool.map(it=>{const [L,p]=home2(it);return {it,g:L.id,k:kind(ques(it)),z:key(it),s:L.id+p.id}});
 const best=f=>{let b=null,v=1/0;for(const x of c)if(!used.has(x.z)&&left[x.g]>0&&f(x)){const y=seenN(x.it)*4+(sub[x.s]||0)*3-left[x.g]+2*Math.random();if(y<v){v=y;b=x}}return b},take=x=>{used.add(x.z);out.push(x.it);left[x.g]--;sub[x.s]=(sub[x.s]||0)+1};
 for(const k of ["X","M","D"])for(let m=Math.round(n*WANT[k]);m>0;m--){const x=best(x=>x.k===k);if(!x)break;take(x)}
 while(out.length<n){const x=best(x=>x.k==="C")||best(()=>true);if(!x)break;take(x)}
 return out}
const drawSets=(ls,n)=>shuffle(ls.flatMap(sets)).map(s=>[s,s.reduce((a,it)=>a+seenN(it),0)]).sort((a,b)=>a[1]-b[1]).slice(0,n).flatMap(x=>x[0]);
function drawExam(n){const s=n===FULL?50:25,room={},ls=shuffle(LECS),b=Math.floor(s/ls.length);ls.forEach((l,i)=>room[l.id]=b+(i<s-b*ls.length?1:0));return draw(LECS.flatMap(l=>every(l)),room,s).concat(drawSets(LECS,n===FULL?2:1))}
const drawLec=l=>draw(every(l),{[l.id]:XN-5},XN-5).concat(drawSets([l],1));
/* a short exam from mistakes: the missed questions and, beside each, another one on the same part */
function drawMini(miss,seen=[]){const no=new Set(seen.concat(miss).map(it=>key(it))),out=shuffle(miss.slice(0,20)).slice(0,10);
 for(const it of out.slice()){const [L,p]=home2(it),c=every(L,[p]).filter(x=>!no.has(key(x)));if(!c.length)continue;const b=shuffle(c).sort((x,y)=>seenN(x)-seenN(y))[0];no.add(key(b));out.push(b)}
 return out}
const paperItems=()=>[...PAPER1.q.map((_,i)=>["q",i,0,"paper"]),...PAPER1.m.map((_,i)=>["m",i,0,"paper"])];
/* correction time: ml for a lecture, me for the mock exam; 1 = corrected at the end. _t: use the clock */
const modeOf=l=>l==="exam"?(S._me??1):(S._ml??0);
function make(l,p,items,m,sub){Q={l,p,sub:!!sub,i:0,picks:[],done:false,m:m?1:0,used:0,lim:l==="exam"&&m&&MIN[p]&&(S._t??1)?MIN[p]*6e4:0,items:deal(items)};keep()}
function newQuiz(l,p){
 if(l==="exam"){if(p==="mini")return weak().length&&make(l,p,mix(drawMini(weak())),0);if(p==="saved")return savedQ().length&&make(l,p,mix(savedQ()),0);if(p==="paper")return make(l,p,paperItems(),modeOf(l));return make(l,p,mix(drawExam(+p)),modeOf(l))}
 const L=lec(l);if(p==="x")return make(l,p,mix(drawLec(L)),modeOf(l));
 if(p)return make(l,p,shuffle(every(L,[L.parts.find(x=>x.id===p)])),0);make(l,p,mix(every(L).concat(sets(L).flat())),modeOf(l))}
const quizName=q=>q.sub?"إعادة الأخطاء":q.l==="exam"?({mini:"امتحان من أخطائك",saved:"الأسئلة المحفوظة",paper:'<span class="lt">Paper 1</span>'}[q.p]||"الامتحان التجريبي"):q.p==="x"?"امتحان قصير":q.p?inlH(lec(q.l).parts.find(x=>x.id===q.p).title):"كل أسئلة المحاضرة";
const upTo=q=>q.l==="exam"?(q.p==="saved"?"saved":"exam"):q.p&&q.p!=="x"?q.l+"/"+q.p:q.l;
/* clue words are marked in the question only after the answer */
const clue=q=>{const s=q.q.toLowerCase(),r=(q.k||[]).map(k=>[s.indexOf(k.toLowerCase()),k.length]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]);let o="",at=0;for(const [a,n] of r){if(a<at)continue;o+=esc(q.q.slice(at,a))+"<mark>"+esc(q.q.slice(a,a+n))+"</mark>";at=a+n}return o+esc(q.q.slice(at))};
const wrongs=(q,ord,pick)=>`<ul class="why">${ord.map((k,j)=>[k,j]).filter(([k])=>k!==q.a&&q.w&&q.w[k]).map(([k,j])=>`<li${k===pick?' class="y"':""}><span class="l">${L5[j]}</span><div><b dir="ltr" lang="en">${esc(q.o[k])}</b><p>${inlS(q.w[k])}</p></div></li>`).join("")}</ul>`;
const srcOf=(it,l)=>{const q=ques(it,l),[L]=home2(it,l);return `<p class="src">المصدر: <span class="lt">${esc(L.title)}, ${slides(q.s).toLowerCase()}</span></p>`};
function why(q,it,pick,cls){const ok=pick===q.a,[L,p]=home2(it,Q.l);
 return `<div class="exp ${ok?"ok":"bad"}${cls}"><strong>${ok?"إجابة صحيحة، أحسنت":`خطأ. الصحيح: <span class="en">${esc(q.o[q.a])}</span>`}</strong><div>${inlS(q.e)}</div>
 <h2>${q.g?"متى تختار كل خيار":"لماذا الخيارات الأخرى خاطئة"}</h2>${wrongs(q,it[2],pick)}
 <div class="tags"><span class="tg">${KIND[kind(q)]}</span>${LEVEL[q.v]?`<span class="tg">${LEVEL[q.v]}</span>`:""}</div>${srcOf(it,Q.l)}
 <button class="lk" data-b="${L.id}/${p.id}"><span>راجع الشرح: ${inlH(p.title)}</span>${FWD}</button></div>`}
const mates=i=>{const g=ques(Q.items[i],Q.l).g;return g?Q.items.map((it,j)=>ques(it,Q.l).g===g&&(it[3]||Q.l)===(Q.items[i][3]||Q.l)?j:-1).filter(j=>j>=0):[]};
const starB=it=>{const on=!!FL[key(it,Q.l)];return `<button class="star" data-f aria-pressed="${on}">${STAR}<span>${on?"محفوظ":"احفظ"}</span></button>`};
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s/60)%60,z=x=>String(x).padStart(2,"0");return h?`${h}:${z(m)}:${z(s%60)}`:`${z(m)}:${z(s%60)}`};
const mapB=()=>{const sec=Q.items.findIndex(it=>ques(it,Q.l).g),b=(_,i)=>`<button data-g="${i}" class="${Q.picks[i]!=null?"on":""}${FL[key(Q.items[i],Q.l)]?" fl":""}" ${i===Q.i?'aria-current="true"':""}>${i+1}</button>`,all=Q.items.map(b);return sec>0?`<span class="hd">SBA</span>${all.slice(0,sec).join("")}<span class="hd">Matching</span>${all.slice(sec).join("")}`:all.join("")};
let barAt=0;
function quizView(anim){
 const it=Q.items[Q.i],q=ques(it,Q.l),pick=Q.picks[Q.i]??null,ans=!Q.m&&pick!=null,n=Q.items.length,mt=mates(Q.i),gv=given(Q),many=q.o.length>5;
 /* in a matching set, show which options were already used by its other questions */
 const usedBy=k=>Q.m?mt.filter(j=>j!==Q.i&&Q.picks[j]===k).map(j=>j+1):[];
 app.innerHTML=`${nav(upTo(Q),quizName(Q),Q.lim?`<span class="clk" role="timer" aria-label="الوقت المتبقي">${clock(Q.lim-Q.used)}</span>`:"")}<div class="qbar"><i></i></div>
 <main class="wrap quiz k-${secOf(home2(it,Q.l)[0].id)[0]}"><div class="qm"><span>السؤال ${Q.i+1} من ${n}</span>${Q.m?`<span>أجبت عن <b data-gv>${gv}</b></span>`:`<span>الصحيح <b>${score(Q)}</b></span>`}${starB(it)}</div><div class="qc">${q.g?`<p class="mh"><b class="lt">${esc(q.st)}</b><span dir="ltr" lang="en">${esc(q.lead)}</span>${mt.length>1?`<span>${`الأسئلة ${mt[0]+1}–${mt[mt.length-1]+1} لها القائمة نفسها، وقد يتكرر الخيار.`}</span>`:""}</p>`:""}<h1 class="qt" dir="ltr" lang="en">${ans?clue(q):esc(q.q)}</h1>
 <div class="opts${many?" many":""}" dir="ltr" lang="en">${it[2].map((k,j)=>{const u=q.g?usedBy(k):[];return `<button class="opt ${ans?(k===q.a?"ok":k===pick?"bad":""):Q.m&&k===pick?"sel":""}${u.length?" us":""}" data-o="${k}" ${ans?"disabled":Q.m?`aria-pressed="${k===pick}"`:""}><span class="l">${L5[j]}</span><span>${esc(q.o[k])}${u.length?`<span class="u">Q${u.join(", ")}</span>`:""}</span></button>`}).join("")}</div></div>
 ${ans?why(q,it,pick,anim?" fresh":""):""}
 ${Q.m?`<div class="qn two"><button class="btn sec2" data-p="-1" ${Q.i?"":"disabled"}>السابق</button>${Q.i+1<n?'<button class="btn" data-p="1">التالي</button>':'<button class="btn" data-end>تسليم الامتحان</button>'}</div>
 <details class="map"><summary>كل الأسئلة والتسليم</summary><div class="mg" dir="ltr">${mapB()}</div><button class="btn sec2" data-end>تسليم الامتحان</button></details>`
 :ans?`<div class="qn"><button class="btn" data-n>${Q.i+1<n?"السؤال التالي":"اعرض النتيجة"}</button></div>`:""}
 ${ans?"":`<p class="keys">من لوحة المفاتيح: <span class="lt">A–${L5[q.o.length-1]}</span> للإجابة${Q.m?"، والأسهم للتنقل":""}</p>`}</main>`;
 const b=app.querySelector(".qbar i"),w=Q.m?gv/n:(Q.i+(ans?1:0))/n;if(barAt>w)barAt=0;const s=spring([barAt],x=>b.style.width=n1(100*x[0])+"%",{r:.5});s.set([barAt]);s.to([w]);barAt=w;figs.push(s);quizView.s=s;
}
/* the exam clock runs only while the exam is open and visible, and is saved every 5 seconds */
let ckAt=0,ckSave=0;
setInterval(()=>{const now=Date.now(),dt=now-ckAt;ckAt=now;if(!Q||Q.done||!route.endsWith("/quiz")||document.hidden||dt>4000)return;
 Q.used=(Q.used||0)+dt;if(now-ckSave>5000){ckSave=now;keep()}if(!Q.lim)return;
 const left=Q.lim-Q.used,c=app.querySelector(".clk");if(c){c.textContent=clock(left);c.classList.toggle("low",left<6e5)}
 if(left<=6e5&&left+dt>6e5)live.textContent="بقيت 10 دقائق";if(left<=0){Q.over=1;finish()}},1000);
function answer(k){
 if(!Q||Q.done)return;const it=Q.items[Q.i],q=ques(it,Q.l);
 if(Q.m){const v=Q.picks[Q.i]===k?null:k;Q.picks[Q.i]=v;keep();app.querySelectorAll(".opt").forEach(b=>{const on=+b.dataset.o===v;b.classList.toggle("sel",on);b.setAttribute("aria-pressed",on)});
  const g=given(Q),c=app.querySelector(`[data-g="${Q.i}"]`);app.querySelector("[data-gv]").textContent=g;c&&c.classList.toggle("on",v!=null);barAt=g/Q.items.length;quizView.s.to([barAt]);return}
 if(Q.picks[Q.i]!=null)return;const ok=k===q.a;Q.picks[Q.i]=k;note(it,Q.l,ok);keep();
 try{navigator.vibrate&&navigator.vibrate(ok?12:[20,40,20])}catch(e){}
 settle();const y0=scrollY;quizView(true);scrollTo({top:y0,behavior:"instant"});live.textContent=(ok?"إجابة صحيحة. ":"خطأ. الصحيح: "+q.o[q.a]+". ")+plain(q.e);
 app.querySelector("[data-n]").focus({preventScroll:true});
 const x=app.querySelector(".exp"),y=x.getBoundingClientRect().top-Math.max(150,innerHeight-Math.min(x.offsetHeight,innerHeight*.5)-100);if(y>0)scrollBy({top:y,behavior:calm()?"auto":"smooth"})}
function star(b){const k=key(Q.items[Q.i],Q.l);if(FL[k])delete FL[k];else FL[k]=Date.now();put(FKEY,FL);const on=!!FL[k];b.setAttribute("aria-pressed",on);b.lastElementChild.textContent=on?"محفوظ":"احفظ";const c=app.querySelector(`[data-g="${Q.i}"]`);c&&c.classList.toggle("fl",on)}
const step=(i,back)=>{if(i<0||i>=Q.items.length)return;Q.i=i;keep();move(route,route+(back?"/<":"/~"),null,()=>paint(0))};
function advance(){if(Q.i+1<Q.items.length)step(Q.i+1);else finish()}
/* the first tap on the hand-in button says what is still unanswered */
function handIn(b){const e=Q.items.length-given(Q);if(e&&!b.dataset.sure){b.dataset.sure=1;b.textContent=`بقي ${cnt(e,QN)} بلا إجابة. اضغط مرة أخرى للتسليم`;live.textContent=b.textContent;return}finish()}
function finish(){Q.done=true;if(Q.m)Q.items.forEach((it,i)=>{if(Q.picks[i]!=null)note(it,Q.l,right(Q,i))});
 if(!Q.sub){const k=qkey(Q.l,Q.p),r=S[k]||{},s=score(Q);r.last=s;r.best=Math.max(r.best??0,s);r.n=Q.items.length;r.at=Date.now();S[k]=r;put(KEY,S)}
 keep();move(route,route+"/~",null,()=>paint(0))}

/* ---------- final report ---------- */
const bars=rows=>`<ul class="brs">${rows.map(([t,a,b])=>{const v=Math.round(100*a/b);return `<li><span>${t}</span><b class="lt">${a}/${b}</b><i class="${v>=80?"g":v>=60?"m":"r"}" style="--p:${v}"></i></li>`}).join("")}</ul>`;
const group=(f,ok)=>{const m=new Map();Q.items.forEach((it,i)=>{const [k,t]=f(it,i),r=m.get(k)||[t,0,0,k];r[2]++;if(ok(i))r[1]++;m.set(k,r)});return [...m.values()]};
const partBtn=(L,p,n)=>`<button class="cell k-${secOf(L.id)[0]}" data-b="${L.id}/${p.id}">${numOf(noOf(L.id))}<span><h3>${inlH(p.title)}</h3><small><span class="lt">${esc(L.title)}</span></small><span class="tags"><span class="tg mid">أخطأت في ${cnt(n,[QN[0],"سؤالين",...QN.slice(2)])}</span></span></span>${FWD}</button>`;
const byPart=its=>{const m=new Map();its.forEach(it=>{const [L,p]=home2(it,Q&&Q.l),k=L.id+p.id,r=m.get(k)||[L,p,0];r[2]++;m.set(k,r)});return [...m.values()].sort((a,b)=>b[2]-a[2])};
/* one question in the report, with everything needed to review it */
const revLi=i=>{const it=Q.items[i],q=ques(it,Q.l),k=Q.picks[i],ok=right(Q,i);return `<li><div dir="ltr" lang="en"><p class="qx"><b>${i+1}.</b> ${clue(q)}</p>${ok?"":k!=null?`<p class="y">Your answer: ${esc(q.o[k])}</p>`:'<p class="y">No answer</p>'}<p class="r">${ok?"Your answer is correct":"Correct"}: ${esc(q.o[q.a])}</p></div><p>${inlS(q.e)}</p>${srcOf(it,Q.l)}<details><summary>${q.g?"متى تختار كل خيار":"لماذا الخيارات الأخرى خاطئة"}</summary>${wrongs(q,it[2],k)}</details></li>`};
function result(){
 const n=Q.items.length,s=score(Q),v=Math.round(100*s/n),gv=given(Q),ok=i=>right(Q,i),ex=Q.l==="exam",l=ex?null:lec(Q.l),one=!ex&&Q.p&&Q.p!=="x",pi=one?l.parts.findIndex(x=>x.id===Q.p):-1,nx=pi>=0?l.parts[pi+1]:null;
 const mi=Q.items.map((_,i)=>i).filter(i=>!ok(i)),miss=mi.map(i=>Q.items[i]),mins=Math.max(1,Math.round((Q.used||0)/6e4));
 const msg=v>=80?"ممتاز، فهمك جيد.":v>=60?"جيد. راجع الأسئلة الخاطئة.":"اقرأ الشرح مرة أخرى، ثم أعد الأسئلة.";
 const top=one?[]:ex?group(it=>{const L=home2(it,Q.l)[0];return [L.id,`<span class="lt">${esc(L.title)}</span>`]},ok).sort((a,b)=>a[3]<b[3]?-1:1):group(it=>{const p=home2(it,Q.l)[1];return [p.id,inlH(p.title)]},ok).sort((a,b)=>a[3]<b[3]?-1:1);
 const ty=group(it=>{const k=kind(ques(it,Q.l));return [k,`<span class="lt">${KIND[k]}</span>`]},ok).sort((a,b)=>"CMDXH".indexOf(a[3])-"CMDXH".indexOf(b[3]));
 const mixUp=mi.filter(i=>Q.picks[i]!=null).map(i=>{const q=ques(Q.items[i],Q.l);return [q.o[Q.picks[i]],q.o[q.a],q]}).filter(x=>x[0].length<46&&x[1].length<46&&x[2].t!=="X").slice(0,6);
 app.innerHTML=`${nav(upTo(Q),"النتيجة")}<main class="wrap k-${ex?"trauma":secOf(Q.l)[0]}" style="--c:var(--${v>=80?"green":v>=60?"amber":"red"})"><div class="res">${Q.over?'<p class="tg no2">انتهى الوقت، وسُلّم الامتحان</p>':""}<h1>${s}<small> / ${n}</small></h1><div class="bar"><i style="width:${v}%"></i></div><p>${v}%. ${msg}${Q.sub?" هذه إعادة للأخطاء فقط، ولا تغيّر درجتك المحفوظة.":""}</p>
 <div class="tags"><span class="tg ok">الصحيح ${s}</span><span class="tg no2">الخاطئ ${gv-s}</span>${gv<n?`<span class="tg mid">بلا إجابة ${n-gv}</span>`:""}${ex||!one?`<span class="tg">الوقت ${cnt(mins,["دقيقة واحدة","دقيقتان","دقائق","دقيقة","دقيقة"])}</span>`:""}</div></div>
 ${nx?`<button class="btn" data-b="${l.id}/${nx.id}"><span>الجزء التالي: ${inlH(nx.title)}</span></button>`:miss.length?`<button class="btn" data-mini>امتحان قصير من أخطائك</button>`:`<button class="btn" data-b="${ex?upTo(Q):l.id}">${ex?"رجوع":"العودة إلى الأجزاء"}</button>`}
 <div class="row">${miss.length?`<button class="btn sec2" data-w>إعادة الأخطاء · ${miss.length}</button>`:""}${nx&&miss.length?`<button class="btn sec2" data-mini>امتحان قصير من أخطائك</button>`:""}${ex&&Q.p==="mini"&&!weak().length||Q.p==="saved"&&!savedQ().length?"":`<button class="btn sec2" data-new="${Q.l}/${Q.p||"all"}">${(ex&&Q.p!=="paper"&&Q.p!=="saved")||Q.p==="x"?"امتحان جديد":"إعادة الكل"}</button>`}${one?`<button class="btn sec2" data-b="${l.id}/${Q.p}">العودة إلى الشرح</button>`:""}</div>
 ${top.length>1?`<h2 class="gh">${ex?"الأداء حسب المحاضرة":"الأداء حسب الجزء"}</h2>${bars(top)}`:""}${ty.length>1&&n>5?`<h2 class="gh">الأداء حسب نوع السؤال</h2>${bars(ty)}`:""}
 ${mixUp.length?`<h2 class="gh">خلطت بين</h2><ul class="mx">${mixUp.map(([a,b])=>`<li dir="ltr" lang="en"><span class="y">${esc(a)}</span>${BCK}<span class="r">${esc(b)}</span></li>`).join("")}</ul><p class="note mxn">على اليسار ما اخترته، وعلى اليمين الصحيح.</p>`:""}
 ${!one&&miss.length?`<h2 class="gh">أجزاء تحتاج إلى مراجعة</h2><div class="rows">${byPart(miss).slice(0,6).map(r=>partBtn(...r)).join("")}</div>`:""}
 <h2 class="gh">مراجعة الأسئلة</h2>${miss.length&&miss.length<n?`<div class="sw" role="group" aria-label="أي أسئلة تظهر"><button data-rv="0" aria-pressed="true">الخاطئة · ${miss.length}</button><button data-rv="1" aria-pressed="false">كل الأسئلة · ${n}</button></div>`:""}<ul class="miss">${(miss.length?mi:Q.items.map((_,i)=>i)).map(revLi).join("")}</ul></main>`;
}

/* ---------- the mock exam page ---------- */
const sw2=(lab,k,def,a,b,cls="")=>{const v=S["_"+k]??def;return `<div class="sw ${cls}" role="group" aria-label="${lab}"><span>${lab}</span><button data-m="${k}:0" aria-pressed="${v===0}">${a}</button><button data-m="${k}:1" aria-pressed="${v===1}">${b}</button></div>`};
const modeSw=(k,def)=>sw2("وقت التصحيح",k,def,"بعد كل سؤال",'في النهاية <span class="lt">(Exam Mode)</span>');
const bestTag=r=>r&&r.best!=null&&r.n?`<span class="tg ${r.best/r.n>=.8?"ok":"mid"}">أفضل درجة <span class="lt">${r.best}/${r.n}</span></span>`:"";
const PDF="surgery-paper-1.pdf";
function examView(){
 const w=weak(),wt=new Map();w.forEach(it=>{const L=home2(it)[0];wt.set(L.id,(wt.get(L.id)||0)+1)});const mx=Math.max(1,...wt.values()),sm=saved("exam","mini");
 const row=(id,lab,t,d)=>{const sv=saved("exam",id);return `<button class="cell" data-b="exam/${id}/quiz">${numOf(lab)}<span><h3>${t}</h3><small>${inl(d)}</small><span class="tags">${sv?`<span class="tg mid">تابع من السؤال ${sv.i+1}${sv.lim?` · بقي <span class="lt">${clock(sv.lim-sv.used)}</span>`:""}</span>`:""}${bestTag(S["exam-"+id])}</span></span>${FWD}</button>${sv?`<button class="btn sec2" data-new="exam/${id}">${id==="paper"?"ابدأ من جديد":"امتحان جديد"}</button>`:""}`};
 app.innerHTML=`${nav("","الامتحان التجريبي")}<main class="wrap k-trauma"><div class="ph"><h1>الامتحان التجريبي</h1><p class="in">${inlS("بنظام امتحان الكلية: 50 SBA ثم 10 matching في مجموعتين، خلال ساعتين. لم تنشر الكلية توزيع الأسئلة على المحاضرات، لذلك وُزعت بالتساوي على 11 محاضرة. كل امتحان جديد مختلف، وتأتي الأسئلة التي لم تجب عنها أولًا.")}</p></div>
 ${modeSw("me",1)}${sw2("المؤقت في Exam Mode","t",1,"بلا مؤقت","مع مؤقت","tm")}
 <div class="rows">${row("60","60","امتحان كامل","50 SBA + 10 matching · ساعتان")}${row("30","30","نصف امتحان","25 SBA + 5 matching · ساعة واحدة")}${row("paper","P1",'<span class="lt">Paper 1</span>',"60 سؤالًا ثابتًا، وهي نفسها في ملف الـ PDF · ساعتان")}</div>
 <a class="btn sec2" href="${PDF}" download>${DOWN}<span style="margin-inline-start:8px">${inl("تنزيل Paper 1 بصيغة PDF")}</span></a>
 <h2 class="gh">نقاط ضعفك</h2>${w.length?`<p class="in">لديك ${cnt(w.length,QN)} في سجل الأخطاء. يخرج السؤال من السجل بعد إجابتين صحيحتين متتاليتين.</p>
 <button class="btn" data-${sm?`b="exam/mini/quiz"`:"mini"}>${sm?`تابع امتحان أخطائك · السؤال ${sm.i+1}`:"امتحان قصير من أخطائك"}</button>
 <ul class="brs wk">${[...wt].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([t,n])=>`<li><span><span class="lt">${esc(lec(t).title)}</span></span><b>${n}</b><i class="r" style="--p:${Math.round(100*n/mx)}"></i></li>`).join("")}</ul>
 <h2 class="gh">ابدأ المراجعة من هنا</h2><div class="rows">${byPart(w).slice(0,5).map(r=>partBtn(...r)).join("")}</div>`:`<p class="empty">لا توجد أخطاء مسجلة بعد. كل سؤال تخطئ فيه في أي مكان من الموقع يظهر هنا مع الجزء الذي يشرحه.</p>`}</main>`;
}

/* ---------- saved questions ---------- */
function savedView(){
 const its=savedQ(),sv=saved("exam","saved");
 app.innerHTML=`${nav("","أسئلة محفوظة")}<main class="wrap k-op"><div class="ph"><h1>أسئلة محفوظة</h1><p class="in">اضغط «احفظ» بجانب أي سؤال ليظهر هنا.</p></div>
 ${its.length?`<button class="btn" data-${sv?'b="exam/saved/quiz"':'new="exam/saved"'}>${sv?`تابع · السؤال ${sv.i+1} من ${sv.items.length}`:`اختبر نفسك · ${cnt(its.length,QN)}`}</button><h2 class="gh">القائمة</h2><ul class="miss">${its.map(it=>{const q=ques(it),[L,p]=home2(it);return `<li><div dir="ltr" lang="en"><p class="qx">${esc(q.q)}</p></div><details><summary>أظهر الإجابة</summary><p class="r" dir="ltr" lang="en">${esc(q.o[q.a])}</p><p>${inlS(q.e)}</p>${srcOf(it)}</details><div class="row"><button class="btn sec2" data-b="${L.id}/${p.id}">الشرح</button><button class="btn sec2" data-un="${key(it)}">إزالة</button></div></li>`}).join("")}</ul>`:`<p class="empty">لا توجد أسئلة محفوظة بعد.</p>`}</main>`}

/* ---------- numbers to remember: one card at a time, unknown cards come back ---------- */
const CARDS=LECS.flatMap(l=>l.parts.flatMap(p=>p.cards.map((c,i)=>({k:l.id+"/"+p.id+"/"+i,l,p,a:c[0],v:c[1],s:c[2]}))));
let deck=null;
const newDeck=id=>{const c=shuffle(CARDS.filter(x=>!id||x.l.id===id)).sort((a,b)=>(CD[a.k]||0)-(CD[b.k]||0));deck={id:id||"",q:id?c:c.slice(0,20),n:0,ok:0,open:false,t:0};deck.t=deck.q.length};
function cardsView(id){
 if(!deck||deck.id!==(id||""))newDeck(id);const c=deck.q[0],l=id&&lec(id),kn=CARDS.filter(x=>(!id||x.l.id===id)&&CD[x.k]>1).length,all=CARDS.filter(x=>!id||x.l.id===id).length;
 app.innerHTML=`${nav(id||"","أرقام مهمة")}<div class="qbar"><i style="width:${n1(100*deck.ok/deck.t)}%"></i></div><main class="wrap quiz k-${c?secOf(c.l.id)[0]:l?secOf(id)[0]:"metab"}"><h1 class="sr">أرقام مهمة</h1><div class="qm"><span>${l?`<span class="lt">${esc(l.title)}</span>`:"كل المحاضرات"}</span><span>${c?`بقي ${deck.q.length}`:""}</span></div>
 ${c?`<button class="fc" data-open aria-expanded="${deck.open}"><p>${inl(c.a)}</p>${deck.open?`<span class="v fresh">${ARL.test(c.v)?inl(c.v):`<span dir="ltr">${esc(c.v)}</span>`}</span><small><span class="lt">${esc(c.l.title)}, slide ${esc(c.s)}</span></small>`:'<span class="ask">فكّر في الرقم، ثم اضغط لتراه</span>'}</button>
 ${deck.open?`<div class="qn two"><button class="btn sec2" data-k="0">لم أعرفه</button><button class="btn" data-k="1">عرفته</button></div>`:""}`:`<div class="empty"><p>أنهيت هذه المجموعة. حفظت ${kn} من ${all}.</p></div><button class="btn" data-deck>مجموعة جديدة</button>`}
 <h2 class="gh">كل الأرقام في جدول</h2>${LECS.filter(x=>(!id||x.id===id)&&CARDS.some(y=>y.l===x)).map(x=>{const cs=CARDS.filter(y=>y.l===x);return `<details class="dk k-${secOf(x.id)[0]}" ${id?"open":""}><summary><span class="lt">${esc(x.title)}</span><span class="n">${cs.length}</span></summary><dl class="dl">${cs.map(y=>`<div><dt>${inl(y.a)}</dt><dd ${ARL.test(y.v)?"":'dir="ltr"'}>${ARL.test(y.v)?inl(y.v):esc(y.v)}</dd></div>`).join("")}</dl></details>`}).join("")}
 ${c?'<p class="keys">من لوحة المفاتيح: المسافة لإظهار الرقم، ثم <span class="lt">1</span> لم أعرفه، <span class="lt">2</span> عرفته</p>':""}</main>`}
function card(ok){const c=deck.q.shift();CD[c.k]=ok?Math.min(5,(CD[c.k]||1)+1):1;put(CKEY,CD);if(ok)deck.ok++;else deck.q.splice(Math.min(3,deck.q.length),0,c);deck.open=false;move(route,route+"/~",null,()=>paint(0))}

/* ---------- every fact of the capsule in one list ---------- */
const openF=new Set([LECS[0].id]);
function factsView(){
 app.innerHTML=`${nav("","قائمة الحقائق")}<main class="wrap"><div class="ph"><h1>قائمة الحقائق</h1><p class="in">${cnt(ALL.reduce((n,[,p])=>n+p.facts.length,0),["حقيقة واحدة","حقيقتان","حقائق","حقيقة","حقيقة"])}. اضغط أي حقيقة لتفتح شرحها.</p></div>${LECS.map(l=>`<details class="dk k-${secOf(l.id)[0]}" data-l="${l.id}" ${openF.has(l.id)?"open":""}><summary><span class="lt">${esc(l.title)}</span><span class="n">${l.parts.reduce((n,p)=>n+p.facts.length,0)}</span></summary><ul class="fli" dir="ltr" lang="en">${l.parts.map(p=>p.facts.map(f=>`<li><button data-b="${l.id}/${p.id}">${factH(f)}</button></li>`).join("")).join("")}</ul></details>`).join("")}</main>`;
 app.querySelectorAll("details").forEach(d=>d.addEventListener("toggle",()=>openF[d.open?"add":"delete"](d.dataset.l)))}

/* ---------- search in every lesson ---------- */
const fold=s=>s.toLowerCase().replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[–—]/g,"-");
const strip=s=>plain(s).replace(/^(## |- |! |\? |=> )/,"").replace(/\s*\{[^}]*\}\s*$/,"");
const INDEX=ALL.flatMap(([l,p])=>[[l,p,p.title,3],...p.body.flatMap(x=>typeof x==="string"?[[l,p,strip(x),x.startsWith("## ")?2:1]]:Array.isArray(x)?x.slice(1).map(r=>[l,p,r.map(plain).filter(Boolean).join(" · "),1]):x.cmp?x.cmp.map(c=>[l,p,plain(c[0]+(c[1]?" · "+c[1]:"")+(c[3]?" · "+c[3]:"")),1]):x.fig?FIG[x.fig].st.map(s=>[l,p,s[0]+": "+plain(s[1]),1]):[])]).map(r=>[...r,fold(r[2])]);
let term="";
function hits(q){const w=fold(q.trim()).split(/\s+/).filter(Boolean);if(!w.length||fold(q.trim()).length<2)return null;const by=new Map();
 for(const [l,p,t,v,f] of INDEX){if(!w.every(x=>f.includes(x)))continue;const k=l.id+"/"+p.id,r=by.get(k)||{l,p,t,s:0,n:0,h:v===3};r.n++;const at=f.indexOf(w[0]),sc=v*2+(at===0||/[^a-z\u0621-\u064a]/.test(f[at-1])?1.5:0);if(sc>r.s||r.h){r.s=Math.max(r.s,sc);r.t=t;r.h=v===3}by.set(k,r)}
 return [...by.values()].sort((a,b)=>b.s+Math.min(b.n,6)*.4-a.s-Math.min(a.n,6)*.4).slice(0,30)}
/* cut a long line around the match and highlight it */
function snip(t,q){const w=fold(q.trim()).split(/\s+/)[0],f=fold(t),at=f.indexOf(w);if(at<0)return inl(t);let a=0,b=t.length;if(t.length>150){a=at>60?t.lastIndexOf(" ",at-50)+1:0;b=t.indexOf(" ",at+90);if(b<0)b=t.length}
 return (a?"… ":"")+inl(t.slice(a,at)+"=="+t.slice(at,at+w.length)+"=="+t.slice(at+w.length,b))+(b<t.length?" …":"")}
const SUG=["melanoma","ebb phase","tourniquet","keloid","TPN","fistula","insulin","tetanus"].filter(x=>INDEX.some(r=>r[4].includes(x.toLowerCase())));
function searchList(){const r=hits(term),e=app.querySelector("[data-hits]");
 e.innerHTML=!r?`<h2 class="gh">جرّب</h2><div class="sug">${SUG.map(s=>`<button data-q="${s}">${s}</button>`).join("")}</div>`:r.length?`<h2 class="gh">${cnt(r.length,["نتيجة واحدة","نتيجتان","نتائج","نتيجة","نتيجة"])}</h2><div class="rows hits">${r.map(x=>`<button class="cell k-${secOf(x.l.id)[0]}" data-b="${x.l.id}/${x.p.id}" data-seek>${numOf(noOf(x.l.id))}<span><h3>${inlH(x.p.title)}</h3><small><span class="lt">${esc(x.l.title)}</span></small><p>${snip(x.t,term)}</p></span>${FWD}</button>`).join("")}</div>`:`<p class="empty" style="margin-top:20px">لا توجد نتيجة. جرّب كلمة إنكليزية أقصر.</p>`;
 if(r)live.textContent=r.length+" نتيجة"}
function searchView(){app.innerHTML=`${nav("","البحث")}<main class="wrap"><h1 class="sr">البحث في الشرح</h1><div class="sb" role="search">${FIND}<input type="search" dir="auto" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ابحث في كل المحاضرات" aria-label="ابحث في كل المحاضرات"></div><div data-hits></div></main>`;
 const i=app.querySelector("input");i.value=term;i.addEventListener("input",()=>{term=i.value;searchList()});searchList()}
/* after opening a result, go to the line that has the word */
function goSeek(){const w=fold(seek.trim()).split(/\s+/);seek="";const e=[...app.querySelectorAll("article li,article p,article tr,article h2,.box,.cc")].filter(x=>!x.closest(".caps")).find(x=>{const f=fold(x.textContent.replace(/\u202F|\u00A0/g," "));return w.every(k=>f.includes(k))});if(!e)return;e.scrollIntoView({block:"center",behavior:"instant"});e.classList.add("hit")}

/* ---------- page motion: the tapped row grows into the page, and the page shrinks back into its row ---------- */
let M=null;const isIn=(a,b)=>b!==a&&(a===""||b.startsWith(a+"/")||(b.startsWith(a.split("/")[0]+"/all")&&a===b.split("/")[0]));
const esc2=r=>(window.CSS&&CSS.escape?CSS.escape(r):r);
const box=e=>{const r=e.getBoundingClientRect();return {t:r.top,b:r.bottom,l:r.left,r:r.right}};
const seen=r=>r&&r.b>0&&r.t<innerHeight;
/* move the current page into a fixed layer so the next one can be drawn at once */
function lift(){const y=scrollY,u=document.createElement("div"),c=document.createElement("div");u.className="under";u.inert=true;u.setAttribute("aria-hidden","true");c.style.top=-y+"px";
 u.style.width=document.documentElement.clientWidth+"px";while(app.firstChild)c.appendChild(app.firstChild);u.appendChild(c);const n=c.querySelector(".nav");if(n){n.style.position="relative";n.style.top=y+"px"}document.body.appendChild(u);return u}
function settle(){if(!M)return;const m=M;M=null;m.sp&&m.sp.stop();clearTimeout(m.tm);m.u.remove();app.removeAttribute("style");app.querySelectorAll("[data-mv]").forEach(e=>{e.style.opacity=e.style.transform="";e.removeAttribute("data-mv")});root.classList.remove("mv")}
/* parts of a page that fade in while its title travels */
const fades=(p,h)=>{const out=[];const walk=(e,d)=>{for(const c of e.children){if(h&&c.contains(h)){if(c!==h&&d<5)walk(c,d+1)}else if(!c.matches("script,style"))out.push(c)}};walk(p,0);return out};
function move(from,to,src,draw){
 const back=M&&M.from===to&&M.to===from?{p:M.sp?M.sp.x[0]:1,v:M.sp?M.sp.v[0]:0}:null;
 const down=isIn(from,to),upw=isIn(to,from);
 if(calm()||!app.firstChild){settle();draw();return}
 const s0=down&&src&&src.isConnected?box(src):null,col0=src?getComputedStyle(src).backgroundColor:"",h30=down&&src&&src.querySelector("h3,h2"),t0=h30?{...box(h30),f:parseFloat(getComputedStyle(h30).fontSize),x:h30.textContent}:null;
 const oh=app.querySelector("h1"),oh1=upw&&oh?{...box(oh),f:parseFloat(getComputedStyle(oh).fontSize),x:oh.textContent}:null;
 const keepStyle=back?{p:back.p,v:back.v}:null;settle();
 const u=lift();try{draw()}catch(e){u.remove();throw e}
 const W=root.clientWidth,H=innerHeight,m=M={from,to,u};root.classList.add("mv");
 const end=()=>{if(M===m)settle()};m.tm=setTimeout(end,1500);
 if(down&&s0&&seen(s0)){
  /* grow */
  app.style.zIndex=2;u.style.zIndex=1;const h=app.querySelector("h1"),tw=t0&&h&&h.textContent===t0.x&&seen(t0)?{...box(h),f:parseFloat(getComputedStyle(h).fontSize)}:null,F=fades(app,tw?h:null);F.concat(tw?h:[]).forEach(e=>e.setAttribute("data-mv",""));
  const A=app.offsetHeight,uc=u.firstChild,mn=app.querySelector("main"),Y=tw?t0.t-tw.t:(s0.t-64)*.3;mn.setAttribute("data-mv","");if(tw)h.style.transformOrigin="100% 0";
  m.sp=spring([0],([p])=>{const q=clamp(p),o=clamp((q-.25)/.6),t=lerp(s0.t,0,q),b=lerp(s0.b,H,q);
   app.style.clipPath=`inset(${n1(Math.max(0,t))}px ${n1(lerp(W-s0.r,0,q))}px ${n1(Math.max(0,A-b))}px ${n1(lerp(s0.l,0,q))}px round ${n1(lerp(22,q>.98?0:30,q))}px)`;
   app.style.background=`color-mix(in srgb,${col0} ${n1(100*(1-clamp(q*1.5)))}%,var(--bg))`;F.forEach(e=>e.style.opacity=o);uc.style.opacity=n1(100*(1-.45*q))/100;mn.style.transform=`translateY(${n1(Y*(1-p))}px)`;
   if(tw){const k=lerp(t0.f/tw.f,1,p);h.style.transform=`translateX(${n1((t0.r-tw.r)*(1-p))}px) scale(${Math.round(k*1000)/1000})`}},{r:.5,e:[.0015],end});
  m.sp.set([0]);m.sp.to([1]);
 }else if(upw&&(()=>{let t=app.querySelector(`[data-b="${esc2(from)}"]:not(.toc *):not(.next)`)||app.querySelector(`[data-b="${esc2(from)}"]:not(.toc *)`);if(!t)return false;let r=box(t);if(r.b<70||r.t>H-20){t.scrollIntoView({block:"center"});r=box(t)}m.t=t;m.r=r;return seen(r)})()){
  /* shrink */
  u.style.zIndex=2;app.style.zIndex=1;const r=m.r,t=m.t,uc=u.firstChild,h=uc.querySelector("h1"),th=t.querySelector("h3,h2"),same=oh1&&th&&th.textContent===oh1.x&&seen(oh1),tb=same?{...box(th),f:parseFloat(getComputedStyle(th).fontSize)}:null,F=fades(uc,same?h:null),col=getComputedStyle(t).backgroundColor,mn=uc.querySelector("main"),Y=same?tb.t-oh1.t:(r.t-64)*.3;if(same)h.style.transformOrigin="100% 0";
  F.forEach(e=>e.style.transition="none");
  m.sp=spring([1],([p])=>{const q=clamp(p);
   u.style.clipPath=`inset(${n1(lerp(r.t,0,q))}px ${n1(lerp(W-r.r,0,q))}px ${n1(lerp(H-r.b,0,q))}px ${n1(lerp(r.l,0,q))}px round ${n1(lerp(22,30,q))}px)`;
   u.style.background=`color-mix(in srgb,${col} ${n1(100*(1-clamp(q*1.5)))}%,var(--bg))`;F.forEach(e=>e.style.opacity=clamp((q-.3)/.55));u.style.opacity=clamp(q/.1);mn.style.transform=`translateY(${n1(Y*(1-p))}px)`;
   if(same){const k=lerp(tb.f/oh1.f,1,p);h.style.transform=`translateX(${n1((tb.r-oh1.r)*(1-p))}px) scale(${Math.round(k*1000)/1000})`}},{r:.46,e:[.0015],end});
  m.sp.set([keepStyle?clamp(keepStyle.p):1]);m.sp.to([0],keepStyle?[keepStyle.v]:null);
 }else{
  /* beside each other: next goes left, previous comes from the right */
  const dir=to.endsWith("<")||order2(to)<order2(from)?1:-1,F=[...app.children].filter(e=>!e.matches(".nav,.qbar"));F.forEach(e=>e.setAttribute("data-mv",""));u.style.zIndex=2;app.style.zIndex=1;const un=[...u.firstChild.children].filter(e=>!e.matches(".nav,.qbar"));u.style.background="none";u.querySelectorAll(".nav,.qbar").forEach(e=>e.style.visibility="hidden");
  m.sp=spring([0],([p])=>{const q=clamp(p);F.forEach(e=>{e.style.opacity=clamp((q-.15)/.7);e.style.transform=`translateX(${n1(44*dir*(1-p))}px)`});un.forEach(e=>{e.style.opacity=clamp(1-q*2.4);e.style.transform=`translateX(${n1(-30*dir*p)}px)`})},{r:.42,e:[.002],end});
  m.sp.set([0]);m.sp.to([1])}
}
const order2=r=>{const [a,b,c]=r.split("/"),i=a==="exam"?99:a==="cards"?97:a==="saved"?98:a==="search"?96:a==="facts"?95:LECS.findIndex(x=>x.id===a);return i*1000+(b?(b==="all"?500:b==="x"?490:(parseInt(b.replace(/\D/g,""))||0)*10):0)+(c?5:0)};

/* ---------- visits: a free counter service gets "one more visit" and "still here", nothing about answers or progress ----------
   Each open, visible page adds 1 to "beat" every 30 s, so what "beat" grew by in the last 30 s is the number of people here now.
   "users" counts each device once, and "users-<date>" once a day; "visits" counts every opening.
   The numbers are drawn only on a device that opened the owner link (#v-code) here or on the pathology site. Only the hash of the code is kept here. */
const LNS=location.hostname==="medsprout.github.io"?"sv-h3n8r5c2j9d6":"",LAPI="https://abacus.jasoncameron.dev",LT=30e3,LO=15e3,LH="682eaf6f89c67ffcacbf94377d8b0dad44e6c98abde6e329dd855d9004a8b3d2",SEEN="surgStudy.seen.v1",OWN="surgStudy.owner.v1",OWN0="pathoStudy.owner.v1",LB="surgStudy.beat.v1",USR="surgStudy.user.v1";
let own=false,lvT=0,lvAt=0,lvIn=false,lvS=Date.now(),lvBad=false,lvLog=[],lvNow=null,lvDay=null,lvAll=null,usDay=null,usAll=null,usBusy=false,lvOff=false;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null};
const lvCall=(m,k)=>fetch(LAPI+"/"+m+"/"+LNS+"/"+k,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"}).then(r=>r.ok?r.json():r.status===404?{value:0}:Promise.reject(r.status)).then(j=>Number.isFinite(+j.value)?+j.value:Promise.reject());
/* the owner's devices are never counted, also after #v-off, which only hides the numbers */
const mine=()=>own||ls(OWN)!=null||ls(OWN0)!=null;
const dayKey=()=>"day-"+new Date(Date.now()+108e5).toISOString().slice(0,10); /* Baghdad date */
function livePaint(){let e=app.querySelector("[data-live]");const b=app.querySelector(".next.mock");if(!(own||lvOff)||!b){e&&e.remove();return}
 if(!e){e=document.createElement("section");e.className="live";e.dataset.live="";b.parentNode.after(e)}
 if(!own){e.innerHTML="<p>هذا الجهاز لا يُحسب، والأرقام مخفية فيه.</p>";return}
 const n=x=>`<b class="lt">${x==null?"…":x.toLocaleString("en")}</b>`;
 const box=(t,a,b)=>`<div><h3>${t}</h3><p><span>اليوم</span>${n(a)}</p><p><span>المجموع</span>${n(b)}</p></div>`;
 e.innerHTML=lvBad?"<p>تعذّر الوصول إلى العدّاد الآن.</p>":`<p class="on">في الموقع الآن: ${lvNow==null&&lvAll!=null?"<b>يُحسب…</b>":n(lvNow)}</p><div class="two">${box("المستخدمون",usDay,usAll)}${box("الزيارات",lvDay,lvAll)}</div><p class="me">يظهر لك فقط، ولا يحسب جهازك.</p>`}
/* owner: read only, never counted */
function watch(){const t=Date.now();
 Promise.all(["beat","visits",dayKey(),"users","users-"+dayKey().slice(4)].map(k=>lvCall("get",k))).then(([b,a,d,ua,ud])=>{lvBad=false;lvAll=a;lvDay=d;usAll=ua;usDay=ud;
  lvLog=lvLog.filter(x=>t-x[0]<LT*1.6);const p=lvLog.find(x=>t-x[0]<LT*1.2);if(p&&t-p[0]>LT*.9)lvNow=Math.max(0,Math.round((b-p[1])*LT/(t-p[0])));else if(!lvLog.length)lvNow=null;
  lvLog.push([t,b]);livePaint()}).catch(()=>{lvBad=true;lvLog=[];lvNow=null;livePaint()})}
/* a user is one browser on one device: counted once in all, and once each day. A browser that keeps nothing is left out, or it would count every time */
function person(){const d=dayKey().slice(4),u=ls(USR);if(usBusy||u===d)return;if(!u){ls(USR,"new");if(ls(USR)!=="new")return}
 usBusy=true;(u&&u!=="new"?Promise.resolve():lvCall("hit","users").then(()=>ls(USR,"in"))).then(()=>lvCall("hit","users-"+d)).then(()=>ls(USR,d)).catch(()=>{}).then(()=>{usBusy=false})}
/* visitor: a visit is a new opening, or coming back after 30 minutes away */
function here(){const t=Date.now();person();if(!lvIn){if(t-(+ls(SEEN)||0)<18e5)lvIn=true;else lvCall("hit","visits").then(()=>{lvIn=true;ls(SEEN,Date.now());return lvCall("hit",dayKey())}).catch(()=>{})}else ls(SEEN,t);
 try{sessionStorage.setItem(LB,t)}catch(e){}lvCall("hit","beat").catch(()=>{})}
function tick(){clearTimeout(lvT);lvT=0;if(!own&&mine())return;const t=Date.now(),T=own?LO:LT;if(document.hidden||t-lvS>(own?18e5:6e5))return;
 const w=T-(t-lvAt);if(w>50&&w<=T){lvT=setTimeout(tick,w);return}
 lvAt=t;lvT=setTimeout(tick,T);own?watch():here()}
const wake=()=>{const t=Date.now();if(t-lvS>18e5)lvIn=false;lvS=t;if(!lvT&&!document.hidden)tick()};
async function ownLink(){const m=location.hash.match(/^#v-([a-z0-9]{3,40})$/);if(!m)return false;try{history.replaceState(history.state,"",location.pathname+location.search)}catch(e){}
 let ok=false;if(m[1]!=="off")try{ok=[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(m[1])))].map(x=>x.toString(16).padStart(2,"0")).join("")===LH}catch(e){}
 if(ok||m[1]==="off"){own=ok;lvOff=!ok;ls(OWN,ok?"1":"0");lvLog=[];lvNow=null;lvAt=0}return true}
async function liveOn(){if(!LNS)return;own=ls(OWN)==="1"||(ls(OWN)==null&&ls(OWN0)==="1");try{const b=+sessionStorage.getItem(LB);if(!own&&b&&b<=Date.now())lvAt=b}catch(e){}
 if(ls(SEEN)&&Date.now()-ls(SEEN)<18e5)lvIn=true;
 await ownLink();livePaint();
 for(const k of ["pointerdown","keydown","scroll"])addEventListener(k,wake,{passive:true,capture:true});
 document.addEventListener("visibilitychange",()=>{if(document.hidden){clearTimeout(lvT);lvT=0}else wake()});
 addEventListener("hashchange",()=>ownLink().then(x=>{if(x){livePaint();tick()}}));
 tick()}
/* ---------- routing: #s04, #s04-p2, #s04-p2-quiz, #s04-all-quiz, #exam, #exam-60-quiz, #cards-s04, #saved, #search, #facts ---------- */
const toHash=r=>r?"#"+r.replace(/\//g,"-"):"";
const parse=h=>{h=h.replace(/^#/,"");if(h==="saved"||h==="search"||h==="cards"||h==="facts")return h;let m=h.match(/^cards-(s\d\d)$/);if(m)return lec(m[1])?"cards/"+m[1]:"cards";
 m=h.match(/^exam(?:-(60|30|mini|paper|saved)-quiz)?$/);if(m)return m[1]?"exam/"+m[1]+"/quiz":"exam";m=h.match(/^(s\d\d)(?:-(p\d+|all|x))?(?:-(quiz))?$/);if(!m||!lec(m[1]))return "";
 const l=lec(m[1]);if(!m[2])return m[1];if(m[2]==="all"||m[2]==="x")return m[3]?m[1]+"/"+m[2]+"/quiz":m[1];return l.parts.some(p=>p.id===m[2])?m[1]+"/"+m[2]+(m[3]?"/quiz":""):m[1]};
function show(){
 figs.forEach(f=>f.stop());figs=[];
 const [a,b,c]=route.split("/"),l=a&&lec(a);live.textContent="";
 if(c){const pid=b==="all"?null:b;
  if(!(valid(Q)&&Q.l===a&&Q.p===pid)){const q=QS[qkey(a,pid)];if(valid(q))Q=q;else{Q=null;newQuiz(a,pid)}}
  if(!Q){route=b==="saved"?"saved":"exam";try{history.replaceState(history.state,"",toHash(route))}catch(e){}show()}else Q.done?result():quizView();return}
 Q=null;
 if(a==="exam")examView();else if(a==="saved")savedView();else if(a==="search")searchView();else if(a==="cards")cardsView(b);else if(a==="facts")factsView();
 else if(!l)home();else{const p=b&&l.parts.find(x=>x.id===b);p?partView(l,p):lecView(l)}}
const title1=()=>{if(route==="search"){const i=app.querySelector("input");if(!term)i.focus({preventScroll:true});return}const h=app.querySelector("h1");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}};
const paint=y=>{show();scrollTo({top:y||0,behavior:"instant"});if(seek)goSeek();readBar();title1()};
/* "رجوع" steps the browser history back instead of piling up entries. The page changes at once; one step back may be pending, and taps made meanwhile wait for it */
let pend=null;const popped=()=>{const q=pend.q;clearTimeout(pend.t);pend=null;q&&q()};
function go(r,fresh,src){
 if(pend){pend.q=()=>go(r,fresh,src);return}
 const [a,b,c]=r.split("/"),old=route;
 if(c&&!fresh){const k=qkey(a,b==="all"?null:b),q=QS[k];Q=null;if(q&&q.done){delete QS[k];put(QKEY,QS)}}
 jump(r,old,src)}
function jump(r,old,src){
 pos[old]=scrollY;const y=isIn(r,old)?pos[r]||0:0;
 const hs=history.state;
 if(old!==r&&isIn(r,old)&&hs&&hs.prev===r&&history.length<50){pend={t:setTimeout(()=>{try{history.replaceState(null,"",toHash(route)||location.pathname+location.search)}catch(e){}popped()},500)};history.back()}
 else if(old!==r)try{history.pushState({prev:old},"",toHash(r)||location.pathname+location.search)}catch(e){try{location.hash=toHash(r)}catch(_){}}
 route=r;old===r?(settle(),paint(y)):move(old,r,src,()=>paint(y))}
const arrive=e=>{const r=parse(location.hash);if(pend&&r===route)return popped();if(r===route)return;const old=route;pos[old]=scrollY;route=r;const d=()=>paint(pos[r]);if(e&&e.hasUAVisualTransition){settle();d()}else move(old,r,app.querySelector(`[data-b="${esc2(r)}"]:not(.toc *)`),d)};
addEventListener("popstate",arrive);addEventListener("hashchange",()=>arrive());
try{history.scrollRestoration="manual"}catch(e){}
const again=(r,t)=>r===route?move(route+"/x",r,null,()=>paint(0)):go(r,true,t);
const bare=i=>x=>[x[0],x[1],0,x[3]||i];
app.addEventListener("click",e=>{
 const t=e.target.closest("[data-b],[data-o],[data-n],[data-p],[data-g],[data-end],[data-m],[data-mini],[data-new],[data-w],[data-h],[data-f],[data-un],[data-rv],[data-th],[data-open],[data-k],[data-deck],[data-q],.hide mark:not(.on)");if(!t||!app.contains(t))return;const d=t.dataset;
 if(d.b!=null){if("seek" in d)seek=term;go(d.b,false,t)}
 else if(d.o!=null)answer(+d.o);
 else if("n" in d)advance();
 else if(d.new){const [a,b]=d.new.split("/");newQuiz(a,b==="all"?null:b);again(a+"/"+b+"/quiz",t)}
 else if("mini" in d){const f=Q&&Q.done,b=f&&bare(Q.l);make("exam","mini",mix(f?drawMini(Q.items.filter((_,i)=>!right(Q,i)).map(b),Q.items.map(b)):drawMini(weak())),0);again("exam/mini/quiz",t)}
 else if(d.p)step(Q.i+ +d.p,+d.p<0);
 else if(d.g)step(+d.g,+d.g<Q.i);
 else if("end" in d)handIn(t);
 else if(d.m){const [k,v]=d.m.split(":");S["_"+k]=+v;put(KEY,S);t.parentNode.querySelectorAll("[data-m]").forEach(b=>b.setAttribute("aria-pressed",b===t))}
 else if("w" in d){const w=Q.items.filter((_,i)=>!right(Q,i)).map(bare(Q.l));make(Q.l,Q.p,mix(w),0,1);move(route+"/x",route,null,()=>paint(0))}
 else if("h" in d){hideMarks=!hideMarks;setHide()}
 else if("f" in d)star(t);
 else if(d.un){delete FL[d.un];put(FKEY,FL);const y=scrollY;show();scrollTo({top:y,behavior:"instant"})}
 else if(d.rv){t.parentNode.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b===t));app.querySelector(".miss").innerHTML=Q.items.map((_,i)=>i).filter(i=>+d.rv||!right(Q,i)).map(revLi).join("")}
 else if("th" in d){const dark=root.dataset.theme?root.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;S._th=root.dataset.theme=dark?"light":"dark";put(KEY,S)}
 else if("open" in d){if(!deck.open){deck.open=true;const y=scrollY;show();scrollTo({top:y,behavior:"instant"});app.querySelector('[data-k="1"]').focus({preventScroll:true})}}
 else if(d.k!=null)card(+d.k);
 else if("deck" in d){newDeck(deck.id);paint(0)}
 else if(d.q){term=d.q;const i=app.querySelector("input");i.value=term;searchList()}
 else if(t.matches("mark"))reveal(t)});
let wasWide=innerWidth>=700;addEventListener("resize",()=>{const w=innerWidth>=700;if(w!==wasWide){wasWide=w;if(route===""){settle();const y=scrollY;show();scrollTo({top:y,behavior:"instant"})}}});
addEventListener("keydown",e=>{
 if(e.target.matches&&e.target.matches(".hide mark:not(.on)")&&(e.key==="Enter"||e.key===" ")){e.preventDefault();return reveal(e.target)}
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches("input"))return;
 if(route.startsWith("cards")&&deck&&deck.q[0]){if(e.key===" "&&!deck.open&&!e.target.closest("summary,button")){e.preventDefault();app.querySelector("[data-open]").click()}else if(deck.open&&(e.key==="1"||e.key==="2"))card(+e.key-1);return}
 if(!Q||Q.done||!route.endsWith("/quiz"))return;
 if(Q.m&&(e.key==="ArrowLeft"||e.key==="ArrowRight"))return step(Q.i+(e.key==="ArrowLeft"?1:-1),e.key==="ArrowRight");
 const k=e.key.toLowerCase(),j=k.length===1?"abcdefghij".indexOf(k):-1,o=Q.items[Q.i][2];if(j>=0&&j<o.length)answer(o[j])});
addEventListener("pagehide",()=>{if(Q&&!Q.done)keep()});
/* a page left open since an older version loads the new one when it is opened again: from the home page only, and once for each version */
const stamps=s=>(s.match(/\?v=[0-9a-f]+/g)||[]).join(""),HERE=stamps([...document.querySelectorAll("link[href*='?v='],script[src*='?v=']")].map(e=>e.getAttribute("href")||e.getAttribute("src")).join(" "));let newAt=Date.now(),newV="";
const renew=()=>{if(!newV||route!=="")return;try{if(sessionStorage.getItem("surgStudy.new")===newV)return;sessionStorage.setItem("surgStudy.new",newV)}catch(e){return}location.reload()};
const askNew=()=>{if(document.hidden||!HERE||Date.now()-newAt<6e4)return;newAt=Date.now();fetch(location.pathname,{cache:"no-cache"}).then(r=>r.ok?r.text():"").then(t=>{const v=stamps(t);if(v&&v!==HERE){newV=v;renew()}}).catch(()=>{})};
document.addEventListener("visibilitychange",askNew);addEventListener("pageshow",e=>{if(e.persisted)askNew()});
/* the bold letters are fetched at once: arriving late, they left some columns too narrow in Safari */
if(document.fonts)for(const w of [500,600,700])document.fonts.load(w+' 16px "IBM Plex Sans Arabic"',"aع").catch(()=>{});
route=parse(location.hash);show();liveOn();
if("serviceWorker" in navigator&&location.protocol==="https:"&&location.hostname.endsWith("github.io"))navigator.serviceWorker.register("sw.js").catch(()=>{});
