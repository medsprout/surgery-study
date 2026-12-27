/* Drawings. Each figure is 640 x 380. Every step is a set of numbers and the spring moves between them. */
"use strict";
const seed=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const n1=v=>Math.round(v*10)/10;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
const P=(d,f,x="")=>`<path d="${d}" fill="var(--p-${f})" ${x}/>`;
const E=(x,y,a,b,f,r=0,o="")=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(Math.max(0,a))}" ry="${n1(Math.max(0,b))}" fill="var(--p-${f})" ${r?`transform="rotate(${n1(r)} ${n1(x)} ${n1(y)})"`:""} ${o}/>`;
const L=(d,f,w,o="")=>`<path d="${d}" fill="none" stroke="var(--p-${f})" stroke-width="${n1(w)}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const B=(x,y,w,h,f,r=0)=>`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0,w))}" height="${n1(Math.max(0,h))}" rx="${r}" fill="var(--p-${f})"/>`;
const T=(x,y,s,a="middle")=>`<text class="lb" x="${n1(x)}" y="${n1(y)}" text-anchor="${a}">${s}</text>`;
const LD=d=>`<path class="ld" d="${d}"/>`;
const G=(o,s)=>o<.02?"":`<g opacity="${n1(clamp(o)*100)/100}">${s}</g>`;
const TL=(x,y,s,o=1,a)=>G(o,T(x,y,s,a));
const LL=(d,o=1)=>G(o,LD(d));
const AT=(x,y,r,s,k=1)=>`<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${n1(k*100)/100})">${s}</g>`;
const near=(f,i)=>clamp(1-Math.abs(f-i)*1.6);
const once=f=>{let v;return ()=>v??(v=f())};
const blob=(x,y,a,b,j,R,n=10)=>{const p=[];for(let i=0;i<n;i++){const t=2*Math.PI*i/n,k=1+(R()-.5)*2*j;p.push([x+a*k*Math.cos(t),y+b*k*Math.sin(t)])}
 const m=(u,v)=>n1((u[0]+v[0])/2)+" "+n1((u[1]+v[1])/2);let d="M"+m(p[n-1],p[0]);p.forEach((q,i)=>d+="Q"+n1(q[0])+" "+n1(q[1])+" "+m(q,p[(i+1)%n]));return d+"Z"};
/* a smooth line through points */
const sm=(p,z="")=>{let d=`M${n1(p[0][0])} ${n1(p[0][1])}`;for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;d+=`C${n1(b[0]+(c[0]-a[0])/6)} ${n1(b[1]+(c[1]-a[1])/6)} ${n1(c[0]-(e[0]-b[0])/6)} ${n1(c[1]-(e[1]-b[1])/6)} ${n1(c[0])} ${n1(c[1])}`}return d+z};
/* a line that is drawn as k goes from 0 to 1 */
const DR=(d,f,w,k,o="")=>k<.01?"":L(d,f,w,`pathLength="1" stroke-dasharray="${n1(clamp(k)*1000)/1000} 1.2" ${o}`);
const fatBand=(y,h,s,x0=-10,w=660)=>{const R=seed(s);let o=B(x0,y,w,h,"fa");for(let r=0;r*24<h+8;r++)for(let i=0;i*34<w+20;i++)o+=`<path d="${blob(x0+i*34+(r%2)*17,y+8+r*24,17,12.5,.1,R,8)}" fill="var(--p-fa)" stroke="var(--p-fa2)" stroke-width="2.2"/>`;return o};
const musBand=(y,h,s,x0=-10,w=660)=>{const R=seed(s);let o=B(x0,y,w,h,"mu");for(let i=0;i*11<h;i++)o+=L(`M${x0} ${n1(y+6+i*11)}q${w/8} ${n1(-5+R()*10)} ${w/4} 0t${w/4} 0t${w/4} 0t${w/4} 0`,"mu2",3,'opacity=".55"');return o};
const dermBand=(y,h,s,x0=-10,w=660)=>{const R=seed(s);let o=B(x0,y,w,h,"dm");for(let i=0;i<h*w/1500;i++){const x=x0+R()*w,z=y+8+R()*(h-14);o+=L(`M${n1(x)} ${n1(z)}q12 ${n1(-6+R()*12)} 26 0`,"dm2",2.4,'opacity=".7"')}return o};
const cell=(x,y,r,f="pl")=>E(x,y,r,r*.92,f)+E(x+r*.1,y,r*.48,r*.44,"nu");
const arrow=(x,y,r,f="ink",k=1)=>AT(x,y,r,L("M-26 0H22M10 -12L24 0L10 12",f,6),k);
let clipN=0;
const FIG={

stitch:{t:"أغلق الجرح",
 st:[["Open","الجرح مفتوح: skin، ثم subcutaneous fat.",{c:0}],["1","أول stitch.",{c:1}],["2","خيط monofilament ينزلق بسهولة.",{c:2}],["3","الـ edges متلامسة بلا tension.",{c:3}],["4","بقي stitch واحد.",{c:4}],["Closed","==Primary intention==: الـ edges متلامسة، والـ scar صغير.",{c:5}]],
 bg:once(()=>{let h=B(-320,-200,1280,800,"dr");const R=seed(12);
  for(let i=0;i<9;i++)h+=L(`M${-60+i*88} -60q${n1(18+R()*20)} 120 ${n1(-8+R()*12)} 250t10 260`,"dr2",5,'opacity=".55"');
  h+=P("M64 96Q66 74 88 74H552Q574 74 576 96V286Q574 306 552 308H88Q66 306 64 286Z","dr2")+P("M76 98Q78 86 90 86H550Q562 86 564 98V284Q562 296 550 296H90Q78 296 76 284Z","sk");
  for(let i=0;i<70;i++){const x=96+R()*448,y=100+R()*182;if(Math.abs(y-190)>44)h+=E(x,y,1.7,1.4,"sk2",0,'opacity=".6"')}
  return h}),
 dy(v){const X0=112,X1=528,Y=191,c=clamp(v.c,0,5),N=30,up=[],lo=[],u2=[],l2=[];
  for(let i=0;i<=N;i++){const t=i/N,x=lerp(X0,X1,t),g=Math.pow(Math.sin(Math.PI*t),.62)*32*clamp((t*5-c*1.13+.62)*.85);up.push([x,Y-g]);lo.unshift([x,Y+g]);u2.push([x,Y-Math.max(0,g-9)]);l2.unshift([x,Y+Math.max(0,g-9)])}
  let h=P(sm(up)+"L"+sm(lo).slice(1)+"Z","fa")+P(sm(u2)+"L"+sm(l2).slice(1)+"Z","mu")+P(sm(u2.map(p=>[p[0],Y-(Y-p[1])*.45]))+"L"+sm(l2.map(p=>[p[0],Y+(p[1]-Y)*.45])).slice(1)+"Z","mu2");
  h+=L(sm(up),"sk2",4.5)+L(sm(lo),"sk2",4.5)+L(`M${X0} ${Y}H${n1(lerp(X0,X1,clamp((c-.4)/4.5)))}`,"bl",3.4);
  const sx=i=>lerp(X0,X1,(i+.5)/5);
  for(let i=0;i<5;i++){const k=clamp(c-i);if(k<=.35)continue;const o=clamp((k-.35)*2.4),x=sx(i),z=lerp(44,31,clamp((k-.5)*2));
   h+=G(o,E(x,Y-z,4,4,"bl")+E(x,Y+z,4,4,"bl")+L(`M${n1(x)} ${n1(Y-z)}V${n1(Y+z)}`,"su",5.4)+G(clamp((k-.7)*4),E(x,Y-z+2,6.5,5.5,"su")+L(`M${n1(x)} ${n1(Y-z+2)}l-13 -15M${n1(x)} ${n1(Y-z+2)}l12 -16`,"su",4)))}
  /* the curved needle, held by the needle holder */
  const i=Math.min(4,Math.floor(c+1e-6)),q=c>=5?1:c-i,end=clamp((c-4.6)*2.5),nx=lerp(sx(i),sx(Math.min(4,i+1)),clamp((q-.72)*3.6)),ang=lerp(-64,118,clamp(q/.72))*(1-clamp((q-.72)*3.6))+-64*clamp((q-.72)*3.6);
  const px=lerp(nx,900,end),py=lerp(Y,20,end),a=lerp(ang,-20,end),A=a*Math.PI/180,R0=47;
  const tail=[px+R0*Math.cos(A+2.3),py+R0*Math.sin(A+2.3)],from=c<.4?[70,330]:[sx(Math.max(0,Math.ceil(c-.75)-1)),Y-30];
  h+=G(1-end*2.2,L(`M${n1(from[0])} ${n1(from[1])}C${n1(lerp(from[0],tail[0],.3))} ${n1(from[1]-54)} ${n1(lerp(from[0],tail[0],.75))} ${n1(tail[1]+46)} ${n1(tail[0])} ${n1(tail[1])}`,"su",4));
  const gx=px+R0*Math.cos(A+1.6),gy=py+R0*Math.sin(A+1.6);
  h+=AT(px,py,a,L(`M${n1(R0*Math.cos(2.3))} ${n1(R0*Math.sin(2.3))}A${R0} ${R0} 0 0 0 ${n1(R0*Math.cos(-.35))} ${n1(R0*Math.sin(-.35))}`,"me2",9)+L(`M${n1(R0*Math.cos(2.3))} ${n1(R0*Math.sin(2.3))}A${R0} ${R0} 0 0 0 ${n1(R0*Math.cos(-.3))} ${n1(R0*Math.sin(-.3))}`,"me",4.5));
  h+=AT(gx,gy,lerp(48,30,end),L("M0 -5L84 -7L300 -30","me2",15)+L("M0 5L84 7L300 34","me2",15)+L("M0 -5L84 -7L300 -30","me",8)+L("M0 5L84 7L300 34","me",8)+E(86,0,9,9,"me2")+E(86,0,4,4,"me"));
  return h}},

ebb:{t:"الـ metabolic rate بعد الإصابة",
 st:[["Injury","لحظة الإصابة. تبدأ إشارات الـ pain والـ blood loss.",{x:132}],["Ebb","==أول 24–48 h==: الـ BMR والـ temperature والـ cardiac output ==تنخفض==. الهدف: حفظ الدم والطاقة.",{x:196}],["Catabolic flow","==من 3 إلى 10 أيام==: الـ metabolic rate يرتفع. fat and protein تُستهلك لإصلاح الـ tissue.",{x:338}],["Anabolic flow","==أسابيع==: الجسم يعيد بناء ما فقده.",{x:530}]],
 y:x=>{const p=[[-60,206],[60,206],[128,206],[162,262],[200,282],[238,240],[290,120],[340,76],[392,100],[450,162],[520,196],[600,205],[720,206]];let i=0;while(i<p.length-2&&x>p[i+1][0])i++;const s=j=>{const a=p[j-1]||p[j],b=p[j+1]||p[j];return (b[1]-a[1])/((b[0]-a[0])||1)},a=p[i],b=p[i+1],w=b[0]-a[0],t=(x-a[0])/w;return (2*t**3-3*t*t+1)*a[1]+(t**3-2*t*t+t)*w*s(i)+(3*t*t-2*t**3)*b[1]+(t**3-t*t)*w*s(i+1)},
 line(a,b){let d="";for(let x=a;x<=b+.1;x+=6)d+=(d?"L":"M")+n1(x)+" "+n1(this.y(x));return d},
 bg:once(()=>{const F=FIG.ebb;return B(132,20,108,312,"zb")+B(240,20,196,312,"zr")+B(436,20,164,312,"zg")+L("M44 24V332H612","ax",3.5)+L("M44 206H606","ax",2.5,'stroke-dasharray="3 10"')+P(F.line(132,606)+"V206H132Z","ln",'opacity=".18"')+L(F.line(50,606),"ln",4,'opacity=".35"')+L("M132 30V332","bl",3,'stroke-dasharray="7 7"')}),
 dy(v,f){const x=clamp(v.x,60,604),y=this.y(x);let h=L(this.line(50,x),"ln",8)+E(x,y,17,17,"pl")+E(x,y,11,11,"ln");
  h+=T(186,364,"Ebb")+T(338,364,"Catabolic")+T(520,364,"Anabolic");
  return h+TL(66,262,"Normal",near(f,0),"start")+LL("M84 238V214",near(f,0))+TL(187,322,"24–48 h",near(f,1))+TL(516,140,"Weeks",near(f,3))+TL(520,60,"3–10 days",near(f,2))+LL("M446 54L372 74",near(f,2))}},

fuel:{t:"من يغذي الـ brain في الـ starvation؟",
 st:[["First 24 h","الـ liver يكسر ==glycogen== ويعطي glucose للـ brain.",{g:1,m:0,k:0}],["After 24 h","الـ glycogen انتهى. الـ ==muscle== يعطي amino acids، والـ liver يصنع منها glucose: ==gluconeogenesis==. هنا يُفقد الـ lean tissue.",{g:0,m:1,k:.15}],["Prolonged","الـ fat يعطي free fatty acids، والـ liver يصنع ==ketone bodies==. الـ brain يستعملها، ==فيقل فقدان الـ muscle==.",{g:0,m:.22,k:1}]],
 bg:once(()=>P("M208 176Q214 112 296 108Q392 100 424 142Q436 168 398 186Q330 200 296 226Q256 250 224 230Q204 212 208 176Z","lv")+P("M226 178Q236 134 300 126Q372 120 404 146","lv",'opacity="0"')+L("M330 122Q318 158 322 196","lv2",4,'opacity=".6"')),
 dy(v){const R=seed(9);let h="";
  /* brain */
  h+=P("M500 66Q498 28 538 26Q560 8 586 24Q620 24 620 60Q632 88 604 104Q584 124 556 112Q520 118 508 96Q496 84 500 66Z","br")+L("M520 62q14 -18 30 -4t30 -8M516 88q16 -12 30 2t34 -6t22 -4M556 34q2 14 14 14","br2",4.5);
  /* glycogen stores */
  for(let i=0;i<22;i++){const x=236+R()*164,y=140+R()*50;h+=G(v.g*.95,E(x,y,8,8,"gly"))}
  const ms=1-v.m*.16-v.k*.1,fs=1-v.k*.24;
  h+=AT(112,296,-16,P("M-92 0Q-60 -46 0 -46T92 0Q60 46 0 46T-92 0Z","mu")+[-26,-9,8,25].map(y=>L(`M-74 ${n1(y*.35)}Q0 ${n1(y*1.35)} 74 ${n1(y*.35)}`,"mu2",3.4)).join("")+E(-94,0,17,11,"fc")+E(94,0,17,11,"fc"),ms);
  h+=AT(520,300,0,[[-52,8,38],[0,-20,42],[50,8,38],[-22,34,32],[26,36,32]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="var(--p-fa)" stroke="var(--p-fa2)" stroke-width="4"/>`+E(a[0]+a[2]*.62,a[1]+a[2]*.5,6,5,"nu")).join(""),fs);
  const flow=(d,k,c,n,o)=>{if(k<.03)return "";let s=L(d,c,3,'opacity=".35"');return G(clamp(k*1.4),s+L(d,c,lerp(6,12,k),`stroke-dasharray="1 24" stroke-dashoffset="${n1(-o*30)}"`))};
  const t=v.k*3+v.m*2;
  h+=flow("M424 138Q470 122 498 84",Math.max(v.g,v.m),"gly",6,t+v.g)+flow("M152 246Q176 214 212 204",v.m,"aa",6,t)+flow("M474 262Q438 222 404 190",v.k,"fa2",6,t)+flow("M420 162Q520 176 560 124",v.k,"ket",6,t);
  return h+T(316,92,"Liver")+T(112,366,"Muscle")+T(420,352,"Fat")+TL(420,58,"Glucose",Math.max(v.g,v.m)-v.k*.3)+TL(70,218,"Amino acids",v.m*1.4-.5,"start")+TL(556,206,"Ketones",v.k*1.6-.6)+TL(150,84,"Glycogen",v.g*1.4-.4)+LL("M196 96L240 140",v.g*1.4-.4)}},

bowel:{t:"ماذا يحدث إذا أزلنا جزءًا من الـ bowel؟",
 st:[["Normal","الـ jejunum ثم الـ ileum ثم الـ colon. الـ ==bile salts== تُمتص في الـ ileum وتعود إلى الـ liver.",{j:1,i:1,t:1,b:0,r:1}],["No jejunum","الـ ==ileum and colon يتأقلمان==: لا تغير مهم في الـ fluid والـ electrolytes.",{j:0,i:1,t:1,b:0,r:1}],["Ileum −100 cm","الـ bile salts تصل إلى الـ colon ← ==diarrhoea and steatorrhoea==. العلاج: ==cholestyramine==.",{j:1,i:1,t:0,b:1,r:.35}],["Ileum > 100 cm","مخزون الـ bile salts ينتهي. المريض يحتاج إلى ==fat restriction + parenteral B12==.",{j:1,i:0,t:0,b:.5,r:0}],["Short bowel","بقي ==أقل من 150 cm==. انتبه إلى 3 complications: ==peptic ulcer, gallstones, renal stones==.",{j:.45,i:0,t:0,b:.5,r:0}]],
 bg:once(()=>P("M150 70Q148 34 212 26Q292 14 330 34Q340 60 292 76Q232 96 176 96Q152 92 150 70Z","lv")+P("M252 84Q236 92 240 112Q250 128 262 112Q270 94 252 84Z","gb")+L("M262 96Q286 112 300 118","gb",6)),
 dy(v,f){const tube=(d,c,c2,w,k=1)=>k<.03?"":DR(d,c2,w+6,k)+DR(d,c,w,k)+DR(d,"pl",w*.22,k,'opacity=".28"');
  const ghost=(d,o)=>G(o,L(d,"ax",3,'stroke-dasharray="2 9"'));
  let h="";
  /* colon frame */
  const col="M196 306Q170 316 168 286V170Q168 138 200 136Q320 160 440 136Q474 134 474 168V288Q474 326 430 322Q392 318 372 344V374";
  h+=L(col,"col2",44)+L(col,"col",37)+L(col,"col2",37,'stroke-dasharray="3 27" opacity=".55"');
  /* stomach and duodenum */
  h+=P("M386 20Q392 62 420 58Q462 56 452 92Q440 124 392 120Q352 118 336 104Q330 92 346 88Q376 92 382 74Q370 46 374 20Z","gut")+L("M340 98Q306 92 300 116Q298 140 326 142","gut2",20)+L("M340 98Q306 92 300 116Q298 140 326 142","gut",15);
  const J="M326 142Q352 164 408 168Q436 172 432 190Q426 204 380 200H256Q212 200 212 216Q212 232 250 232H330",I="M330 232H392Q432 232 432 248Q432 264 392 264H262Q216 264 216 280",IT="M216 280Q216 296 256 296H330Q352 298 346 312Q336 324 292 320H214";
  h+=ghost(J,1-v.j)+ghost(I,1-v.i)+ghost(IT,1-v.t);
  h+=tube(J,"gut","gut2",21,v.j)+tube(I,"ile","ile2",21,v.i)+tube(IT,"ile","ile2",21,v.t);
  /* bile salts */
  [[176,250],[166,212],[172,176],[206,142],[252,146],[306,152],[364,150],[424,146],[470,186],[474,236],[462,296]].forEach((p,i)=>h+=G(clamp(v.b*1.6-i*.05),E(p[0],p[1],7,7,"gb")));
  [[270,320],[318,320],[330,296],[280,296],[232,292]].forEach(p=>h+=G(v.t*v.r,E(p[0],p[1],6,6,"gb")));
  h+=G(v.r,L("M226 272Q92 250 104 130Q110 78 142 74","gb",5,'stroke-dasharray="2 13"')+L("M128 86L144 74L130 62","gb",5));
  const p=near(f,4);h+=G(p,E(414,92,12,9,"nc")+E(414,92,7,5,"bl")+E(247,106,6,6,"bo")+E(256,112,5,5,"bo"));
  return h+TL(550,92,"Stomach",near(f,0))+TL(562,190,"Jejunum",near(f,0)+near(f,1))+LL("M508 184H440",near(f,0)+near(f,1))+TL(554,270,"Ileum",near(f,0)+near(f,2)+near(f,3))+LL("M512 264H440",near(f,0)+near(f,2)+near(f,3))+TL(76,216,"Bile salts",near(f,0))+TL(80,270,"Bile in",near(f,2))+TL(80,300,"the colon",near(f,2))+TL(548,64,"Peptic ulcer",p)+LL("M474 70L430 88",p)+TL(92,150,"Gallstones",p)+LL("M160 142L236 110",p)+TL(554,240,"&lt; 150 cm",p)}},

feed:{t:"5 طرق لتغذية المريض",
 st:[["Sip feeding","المريض ==يستطيع الشرب== لكن شهيته ضعيفة. كل 200 mL تعطي ==200 kcal + 2 g nitrogen==.",{s:1,n:0,p:0,j:0,o:0}],["Fine-bore NG","من الـ nose إلى الـ ==stomach==. نتأكد من المكان بـ ==abdominal X-ray==.",{s:0,n:1,p:0,j:0,o:0}],["PEG","عبر الـ abdominal wall إلى الـ stomach بالـ endoscopy. الأفضل إذا كانت المدة ==4–6 weeks==.",{s:0,n:0,p:1,j:0,o:0}],["Nasojejunal","يعبر الـ pylorus إلى الـ jejunum: ==aspiration أقل==. يحتاج إلى fluoroscopy أو endoscopy.",{s:0,n:0,p:0,j:1,o:0}],["Jejunostomy","tube يدخل الـ jejunum مباشرة عبر الـ abdominal wall، ويوضع أثناء ==laparotomy==.",{s:0,n:0,p:0,j:0,o:1}]],
 bg:once(()=>P("M150 380Q146 214 196 178Q262 160 278 142V118H362V142Q378 160 444 178Q494 214 490 380Z","sk")+P("M256 60Q254 6 320 4Q386 6 384 60Q384 104 352 124Q320 140 288 124Q256 104 256 60Z","sk")+L("M284 122Q320 142 356 122","sk2",4)+P("M252 54Q250 -4 320 -6Q390 -4 388 54Q380 26 352 22Q300 34 266 26Q256 36 252 54Z","mel")+E(297,56,6,4.5,"mel")+E(343,56,6,4.5,"mel")+L("M320 58Q312 76 316 80H324","sk2",4)+L("M304 98Q320 106 336 98","bl2",5)
  +L("M320 104V206","gut2",15)+L("M320 104V206","gut",9)+P("M314 200Q312 226 340 222Q398 206 408 244Q412 292 346 296Q300 296 290 276Q286 262 302 262Q340 268 348 252Q318 250 308 230Q306 212 314 200Z","gut")+L("M314 200Q312 226 340 222Q398 206 408 244Q412 292 346 296Q300 296 290 276","gut2",3.5)
  +L("M296 272Q252 262 248 296Q246 330 290 330Q330 326 350 322Q392 320 390 340Q386 356 340 352Q286 350 282 368V384","gut2",23)+L("M296 272Q252 262 248 296Q246 330 290 330Q330 326 350 322Q392 320 390 340Q386 356 340 352Q286 350 282 368V384","gut",17)),
 dy(v,f){let h="";const tip=(x,y,k)=>G(clamp(k*4-3),E(x,y,9,9,"su")+E(x,y,4,4,"pl"));
  h+=G(v.s,AT(398,96,lerp(0,-14,v.s),P("M-26 -34H26L20 36H-20Z","pl")+P("M-22 -8H22L19 34H-19Z","gly")+L("M-10 -30L-52 -4","su",6)))+DR("M334 98Q322 108 320 124V214Q326 240 352 244","gly",7,v.s);
  h+=DR("M440 40Q392 34 330 74Q318 92 320 120V212Q328 236 360 246","su",6,v.n)+tip(360,246,v.n);
  h+=DR("M590 214Q524 214 470 236Q420 250 372 246","su",7,v.p)+G(clamp(v.p*3-1),B(478,220,12,28,"su",5)+B(394,234,10,28,"su",5))+tip(372,246,v.p*1.2);
  h+=DR("M440 40Q392 34 330 74Q318 92 320 120V212Q318 240 350 250Q352 276 298 272Q254 266 250 298Q250 328 292 330Q326 326 346 322","su",6,v.j)+tip(346,322,v.j);
  h+=DR("M590 306Q524 300 470 318Q430 332 372 324","su",7,v.o)+G(clamp(v.o*3-1),B(478,302,12,28,"su",5))+tip(368,324,v.o*1.2);
  return h+TL(92,248,"Stomach",near(f,0)+near(f,1)+near(f,2))+LL("M150 242L300 250",near(f,0)+near(f,1)+near(f,2))+TL(88,330,"Jejunum",near(f,3)+near(f,4))+LL("M146 324L240 322",near(f,3)+near(f,4))+TL(552,46,"Via the nose",near(f,1)+near(f,3))+TL(556,196,"PEG tube",near(f,2))+TL(552,280,"Jejunostomy",near(f,4))}},

trauma:{t:"الـ primary survey خطوة بخطوة",
 st:[["c","==Massive external bleeding== أولًا: packs and pressure، ثم ==tourniquet proximal== للجرح.",{c:1,a:0,b:0,i:0,d:0,e:0}],["A","==Airway + cervical spine==: suction، ثم jaw thrust، ثم airway، ثم ETT.",{c:.55,a:1,b:0,i:0,d:0,e:0}],["B","==Breathing==: oxygen، وابحث عن tension pneumothorax, haemothorax, flail segment.",{c:.55,a:.6,b:1,i:0,d:0,e:0}],["C","==Circulation==: خطان IV كبيران، دم 1:1:1، و==pelvic binder==.",{c:.55,a:.6,b:.3,i:1,d:0,e:0}],["D","==Disability==: GCS، والـ pupils، وحركة الأطراف الأربعة.",{c:.55,a:.6,b:.3,i:.8,d:1,e:0}],["E","==Exposure==: اكشف المريض كله، ثم ==دفئه==. الـ hypothermia تزيد الـ coagulopathy.",{c:.55,a:.6,b:.3,i:.8,d:.2,e:1}]],
 bg:once(()=>B(-10,92,660,206,"pl",18)+B(-10,92,660,206,"dr",18).replace("/>",' opacity=".28"/>')+L("M176 142Q232 104 332 110","sk",31)+L("M176 238Q232 276 332 270","sk",31)+E(344,110,18,15,"sk")+E(344,270,18,15,"sk")+L("M372 166H596","sk",50)+L("M372 214H596","sk",50)+E(608,162,14,24,"sk")+E(608,218,14,24,"sk")+P("M150 146Q168 128 206 134L330 142Q372 142 384 150V230Q372 238 330 238L206 246Q168 252 150 234Z","sk")+P("M330 140H424Q432 166 426 188H398V192H426Q432 214 424 240H330Z","dr")+B(122,172,36,36,"sk")+E(92,190,46,40,"sk")+P("M60 158Q36 172 38 192Q38 212 60 222Q50 190 60 158Z","mel")+L("M170 190H320","sk2",2.5,'opacity=".6"')),
 dy(v,f){let h="";const ring=(x,y,a,b,k)=>G(k,`<ellipse cx="${x}" cy="${y}" rx="${n1(a)}" ry="${n1(b)}" fill="none" stroke="var(--p-su)" stroke-width="5" stroke-dasharray="3 10" stroke-linecap="round"/>`);
  /* B: lungs */
  h+=G(v.b,P("M188 150Q212 140 244 148Q262 166 246 182Q214 188 190 182Q180 164 188 150Z","lu")+P("M188 230Q212 240 244 232Q262 214 246 198Q214 192 190 198Q180 216 188 230Z","lu")+L("M158 190H186M186 190L212 168M186 190L212 212","lu2",5));
  /* c: wound, blood, tourniquet */
  const w=near(f,0);h+=E(520,166,20,11,"bl")+E(520,166,11,6,"mu2")+G(w,[[-4,-26,9],[12,-46,7],[-16,-54,6],[26,-30,6],[2,-74,5]].map(a=>E(520+a[0],162+a[1],a[2],a[2]*1.25,"bl")).join(""))+E(548,196,lerp(8,30,w),lerp(4,11,w),"bl",0,'opacity=".7"');
  h+=G(clamp(v.c*2),B(454,137,20,58,"nc",5)+B(448,158,32,14,"me",4));
  /* A: collar and airway */
  h+=G(v.a,B(126,164,24,52,"pl",8)+B(131,164,13,52,"su",5))+G(near(f,1),L("M8 190Q28 172 62 186","ox",7,'stroke-dasharray="1 15"')+L("M46 172L66 186L46 200","ox",6));
  h+=G(Math.max(v.b,v.i*.8)*clamp(2-near(f,4)*3),P("M66 176Q48 190 66 204Q88 208 92 190Q88 172 66 176Z","ox",'opacity=".8"')+L("M56 190H-10","ox",6));
  /* C: heart, lines, binder */
  h+=G(near(f,3),P("M214 184Q206 170 220 168Q230 170 232 178Q240 168 250 174Q256 188 232 206Q218 198 214 184Z","bl"));
  h+=G(v.i,L("M300 110Q316 60 352 46","bl",5)+L("M300 270Q316 322 352 334","bl",5)+AT(376,40,0,B(-24,-30,48,58,"bl2",10)+B(-24,-30,48,20,"pl",10))+AT(376,342,0,B(-24,-26,48,58,"bl2",10)+B(-24,-26,48,20,"pl",10))+B(346,134,34,112,"su",7)+B(352,176,22,28,"pl",4));
  /* D: eyes */
  h+=G(v.d,[172,208].map((y,i)=>E(98,y,10,13,"pl")+E(98,y,i?7:4,i?8.5:5,"nc")).join(""))+G(1-v.d,E(98,174,3,8,"mel")+E(98,206,3,8,"mel"));
  h+=ring(92,190,62,56,near(f,4)*1)+ring(218,190,64,66,near(f,2));
  /* E: warm blanket */
  if(v.e>.02)h+=G(clamp(v.e*1.5)*.93,P(`M${n1(lerp(660,232,v.e))} 118Q${n1(lerp(660,240,v.e))} 190 ${n1(lerp(660,232,v.e))} 262H640V118Z`,"me")+[0,1,2,3].map(i=>L(`M${n1(lerp(660,270+i*84,v.e))} 124q16 32 0 66t0 66`,"pl",5,'opacity=".6"')).join(""));
  const big="cABCDE"[Math.round(clamp(f,0,5))];
  h+=`<text x="580" y="74" class="big" text-anchor="middle">${big}</text>`;
  return h+TL(400,82,"Tourniquet",near(f,0))+LL("M440 92L458 130",near(f,0))+TL(150,72,"Collar",near(f,1))+LL("M146 84V158",near(f,1))+TL(150,330,"Oxygen",near(f,2))+TL(226,72,"Lungs",near(f,2))+TL(258,72,"IV lines",near(f,3)*.99)+TL(480,342,"Binder",near(f,3))+LL("M432 330L374 252",near(f,3))+TL(150,72,"Pupils",near(f,4))+LL("M140 84L108 156",near(f,4))+TL(400,342,"Warm blanket",near(f,5))}},

edge:{t:"الـ edge يدل على نوع الـ ulcer",
 st:[["Sloping","الـ ulcer ==يلتئم==. epithelium جديد يزحف من الحافة إلى الداخل.",{m:204,q:286,r:0,o:0,n:1,g:1,j:0}],["Punched out","حافة عمودية: ==syphilitic== أو ==trophic==.",{m:228,q:230,r:0,o:0,n:0,g:0,j:0}],["Undermined","المرض ينتشر تحت الـ skin: ==tuberculous ulcer==. الـ floor فيه apple-jelly granulations.",{m:246,q:178,r:0,o:0,n:0,g:0,j:1}],["Rolled","حافة مستديرة لؤلؤية: ==BCC (rodent ulcer)==. الـ lymph nodes غير متضخمة.",{m:236,q:262,r:1,o:0,n:0,g:.6,j:0}],["Everted","الحافة ترتفع وتنقلب إلى الخارج: ==SCC==. ابحث عن lymph nodes صلبة.",{m:232,q:256,r:0,o:1,n:0,g:.6,j:0}]],
 bg:once(()=>dermBand(166,104,4)+fatBand(270,120,8)+B(-10,158,660,16,"ep")),
 dy(v,f){const S=158,F=276,X=640,mir=d=>`<g transform="translate(640 0) scale(-1 1)">${d}</g>`;
  const side=`M${n1(v.m)} ${S}C${n1(lerp(v.m,v.q,.1))} ${S+44} ${n1(lerp(v.q,v.m,.12))} ${F-46} ${n1(v.q)} ${F-14}Q${n1(v.q+4)} ${F} ${n1(v.q+22)} ${F}`;
  const hole=side+`H${n1(X-v.q-22)}Q${n1(X-v.q-4)} ${F} ${n1(X-v.q)} ${F-14}C${n1(X-lerp(v.q,v.m,.12))} ${F-46} ${n1(X-lerp(v.m,v.q,.1))} ${S+44} ${n1(X-v.m)} ${S}V60H${n1(v.m)}Z`;
  let h=P(hole,"gr");
  const fl=`M${n1(v.q+10)} ${F-3}Q320 ${F+7} ${n1(X-v.q-10)} ${F-3}`;
  h+=L(fl,"slo",13)+G(v.g,L(fl,"gt",13)+[0,1,2,3,4,5,6].map(i=>E(lerp(v.q+20,X-v.q-20,i/6),F-7,8,6,"gt")).join(""))+G(v.j,L(fl,"pu",15)+[0,1,2,3,4,5,6,7].map(i=>E(lerp(v.q+20,X-v.q-20,i/7),F-9,9,7,"jel")).join(""));
  const one=G(1-v.r-v.o,L(`M-10 ${S}H${n1(v.m-2)}`,"ep",13))+G(v.r+v.o,L(`M-10 ${S}H${n1(v.m-40)}`,"ep",13))+G(v.n,L(side,"ep",7))
   +G(v.r,P(`M${n1(v.m-88)} ${S+4}C${n1(v.m-74)} ${S-40} ${n1(v.m-6)} ${S-44} ${n1(v.m+12)} ${S-8}C${n1(v.m+20)} ${S+18} ${n1(v.m+2)} ${S+34} ${n1(v.m-16)} ${S+22}Q${n1(v.m-50)} ${S+8} ${n1(v.m-88)} ${S+4}Z`,"prl")+L(`M${n1(v.m-84)} ${S}C${n1(v.m-72)} ${S-40} ${n1(v.m-6)} ${S-44} ${n1(v.m+12)} ${S-8}C${n1(v.m+20)} ${S+18} ${n1(v.m+2)} ${S+34} ${n1(v.m-14)} ${S+20}`,"ep",5)+L(`M${n1(v.m-60)} ${S-20}q14 8 26 -4t24 6M${n1(v.m-40)} ${S+2}q10 -8 20 0`,"bl2",3))
   +G(v.o,P(`M${n1(v.m-104)} ${S+6}C${n1(v.m-140)} ${S-14} ${n1(v.m-124)} ${S-58} ${n1(v.m-84)} ${S-52}C${n1(v.m-62)} ${S-78} ${n1(v.m-20)} ${S-66} ${n1(v.m-10)} ${S-40}C${n1(v.m+10)} ${S-16} ${n1(v.m+4)} ${S+24} ${n1(v.m+10)} ${S+52}L${n1(v.m-60)} ${S+58}Z`,"tum")+L(`M${n1(v.m-104)} ${S+2}C${n1(v.m-140)} ${S-14} ${n1(v.m-124)} ${S-58} ${n1(v.m-84)} ${S-52}C${n1(v.m-62)} ${S-78} ${n1(v.m-20)} ${S-66} ${n1(v.m-10)} ${S-40}C${n1(v.m+8)} ${S-16} ${n1(v.m+4)} ${S+20} ${n1(v.m+8)} ${S+48}`,"tum2",5)+[[-96,-26],[-66,-42],[-36,-34],[-20,-4],[-52,-10],[-34,24],[-78,0]].map(a=>E(v.m+a[0],S+a[1],7,7,"tum2")).join(""));
  h+=one+mir(one);
  return h+TL(320,112,"Healing",near(f,0))+TL(320,112,"Syphilis, trophic",near(f,1))+TL(320,112,"Tuberculosis",near(f,2))+TL(320,56,"BCC",near(f,3))+TL(320,56,"SCC",near(f,4))+T(320,338,"Floor and base")}},

sinus:{t:"Sinus أم fistula؟",
 st:[["Sinus","==باب واحد==: فتحة على الـ skin تنتهي في cavity، غالبًا abscess. مبطن بـ granulation tissue.",{a:1,b:0,z:0,o:0,e:0}],["Foreign body","لا يُشفى لأن فيه ==foreign body==، مثل suture أو sequestrum. العلاج: ==أزل السبب==.",{a:.8,b:1,z:0,o:0,e:0}],["Fistula","==بابان==: اتصال بين سطحين فيهما epithelium، مثل الـ bowel والـ skin.",{a:0,b:0,z:1,o:0,e:0}],["Distal block","انسداد الـ bowel ==بعد== الـ fistula يجبر المحتوى على الخروج، فلا تُغلق.",{a:0,b:0,z:1,o:1,e:0}],["Epithelial lining","الـ tract أصبح مبطنًا بـ ==epithelium==، فلا تلتصق جدرانه ولا يُغلق.",{a:0,b:0,z:1,o:0,e:1}]],
 bg:once(()=>dermBand(74,52,4)+fatBand(126,86,8)+musBand(212,180,3)+B(-10,66,660,15,"ep")),
 dy(v,f){let h="";const by=lerp(470,322,v.z),R=52*v.a,end=lerp(232-R*.6,by-20,v.z);
  h+=B(-20,by-46,680,92,"gut2")+B(-20,by-38,680,76,"gut")+B(-20,by-20,680,40,"lum");
  for(let i=0;i<11;i++)h+=L(`M${20+i*62} ${n1(by-37)}q6 12 0 18M${20+i*62} ${n1(by+37)}q6 -12 0 -18`,"gut2",4);
  h+=G(v.o,P(`M470 ${n1(by-40)}Q420 ${n1(by-14)} 424 ${n1(by)}Q420 ${n1(by+16)} 470 ${n1(by+40)}Q524 ${n1(by+20)} 520 ${n1(by)}Q526 ${n1(by-18)} 470 ${n1(by-40)}Z`,"tum")+[[-22,-10],[8,-18],[20,6],[-6,14],[-28,10]].map(a=>E(472+a[0],by+a[1],6,6,"tum2")).join(""));
  if(R>1)h+=E(320,244,R+14,R*.86+13,"gt")+E(320,244,R+2,R*.86+1,"pu");
  const d=`M320 70C326 110 296 140 312 ${n1(lerp(70,end,.62))}Q326 ${n1(lerp(70,end,.86))} 320 ${n1(end)}`;
  h+=L(d,"gt",34)+G(v.e,L(d,"ep",32))+L(d,v.z>.5?"lum":"pu",17)+G(v.z,L(d,"lum",17));
  h+=G(v.b,L("M298 252q-14 -22 10 -26t26 14t-14 24t-20 -12","su",6)+L("M322 262l22 12M322 262l18 -18","su",6));
  h+=E(320,68,24,7,"gt")+E(320,67,13,4.5,"lum");const c=v.z>.5?"fec":"pu";h+=E(340,54,9,6,c)+E(362,62,6,4,c)+G(v.o,E(300,48,11,7,c)+E(276,58,8,5,c));
  h+=G(v.o,arrow(200,by,0,"pl")+arrow(372,by-4,180,"pl",.8))+G(v.z*(1-v.o),arrow(140,by,0,"pl")+arrow(480,by,0,"pl"));
  return h+TL(456,254,"Abscess",near(f,0))+LL("M402 248H386",near(f,0))+TL(142,150,"One opening",near(f,0))+TL(478,262,"Suture inside",near(f,1))+LL("M392 256H354",near(f,1))+TL(138,150,"Two openings",near(f,2))+TL(470,250,"Blocked",near(f,3))+LL("M470 260V278",near(f,3))+TL(138,170,"Epithelium",near(f,4))+LL("M212 164H290",near(f,4))+TL(560,40,"Skin",1)}},

incis:{t:"أشهر الـ abdominal incisions",
 st:[["Midline","سريعة، وشبه بلا دم، ولا تقطع muscle ولا nerve. ==لكل العمليات تقريبًا==.",{a:1,b:0,c:0,d:0,e:0,g:0,h:0}],["Paramedian","==2–5 cm== من الـ midline. تصل إلى الـ spleen أو الـ kidney، وقد تسبب ==rectus atrophy==.",{a:0,b:1,c:0,d:0,e:0,g:0,h:0}],["Kocher","==Right subcostal== للـ gallbladder والـ biliary tract. على اليسار: spleen.",{a:0,b:0,c:1,d:0,e:0,g:0,h:0}],["Chevron","الـ ==roof top==: خط Kocher على الجهتين. مع خط للأعلى تصبح ==Mercedes Benz==.",{a:0,b:0,c:0,d:1,e:0,g:0,h:0}],["McBurney","للـ ==appendix==، على الثلث الـ lateral من الخط بين الـ iliac spine والـ umbilicus.",{a:0,b:0,c:0,d:0,e:1,g:0,h:0}],["Pfannenstiel","لأعضاء الـ pelvis: ==bladder, prostate, caesarean section==.",{a:0,b:0,c:0,d:0,e:0,g:1,h:0}],["Thoracoabdominal","تجمع الـ ==pleural والـ peritoneal cavities== في cavity واحدة: رؤية ممتازة.",{a:0,b:0,c:0,d:0,e:0,g:0,h:1}]],
 bg:once(()=>P("M150 -10Q168 90 190 150Q196 200 168 262Q152 310 156 390H484Q488 310 472 262Q444 200 450 150Q472 90 490 -10Z","sk")+L("M320 52Q300 84 262 112Q216 136 198 150M320 52Q340 84 378 112Q424 136 442 150","sk2",5)+L("M320 -10V52","sk2",5)+[0,1,2].map(i=>L(`M${304-i*4} ${26-i*22}Q250 ${46-i*22} 188 ${106-i*26}M${336+i*4} ${26-i*22}Q390 ${46-i*22} 452 ${106-i*26}`,"sk2",3,'opacity=".6"')).join("")+L("M178 262Q192 254 204 270M462 262Q448 254 436 270","sk2",6)+L("M204 270Q250 326 306 358M436 270Q390 326 334 358","sk2",3.5)+E(320,214,9,7,"sk2")+E(320,213,4.5,3,"mu2")),
 dy(v,f){let h="";const org=(k,s,o=.3)=>G(o+.7*k,s);
  h+=org(Math.max(v.c,v.d),P("M210 118Q236 82 304 74Q346 72 352 88Q320 118 268 130Q226 142 210 118Z","lv")+P("M262 118Q250 128 256 146Q266 160 276 144Q280 126 262 118Z","gb"),.26);
  h+=org(Math.max(v.b,v.h),P("M402 92Q428 88 436 112Q438 136 416 134Q396 122 402 92Z","spl"),.26);
  h+=org(v.e,P("M196 246Q188 214 214 212Q234 216 232 246Q230 276 212 280Q198 274 196 246Z","col")+L("M220 276Q236 282 238 300","col2",9)+L("M220 276Q236 282 238 300","col",5),.26);
  h+=org(v.g,E(320,342,30,17,"gly"),.26);
  const cut=(d,k)=>k<.02?"":DR(d,"pl",13,k,'opacity=".75"')+DR(d,"bl",7,k);
  h+=cut("M320 72V198Q302 214 320 230V322",v.a)+cut("M354 98V300",v.b)+cut("M306 88Q262 118 218 162",v.c)+cut("M214 166Q262 118 320 92Q378 118 426 166",v.d)+cut("M224 216L262 290",v.e)+cut("M256 318Q320 342 384 318",v.g)+cut("M470 74Q410 106 330 186",v.h);
  h+=G(near(f,4),L("M204 270L318 215","ax",3,'stroke-dasharray="2 9"'));
  return h+T(76,40,"Right")+T(564,40,"Left")+TL(556,236,"Any organ",near(f,0))+TL(556,124,"Spleen",near(f,1))+LL("M508 118H440",near(f,1))+TL(82,176,"Gallbladder",near(f,2))+LL("M160 168L250 148",near(f,2))+TL(82,130,"Liver, GB",near(f,3))+LL("M146 124L212 120",near(f,3))+TL(82,300,"Appendix",near(f,4))+LL("M140 292L224 288",near(f,4))+TL(556,350,"Bladder",near(f,5))+LL("M502 344L352 342",near(f,5))+TL(556,150,"Chest and",near(f,6))+TL(556,180,"abdomen",near(f,6))}},

heal:{t:"رحلة الجرح حتى الـ scar",
 st:[["Injury","vasoconstriction and ==platelets==: thrombus يوقف النزف.",{w:60,b:1,k:0,g:0,s:0,m:0,v:0,z:0,e:0}],["Inflammatory","==2–3 days==: الـ vessels تصبح permeable، والـ ==macrophages== تنظف الجرح. الدعامة هي fibrin.",{w:58,b:.75,k:1,g:0,s:0,m:1,v:0,z:.7,e:.15}],["Proliferative","==day 3 – week 3==: fibroblasts تصنع ==type III collagen==، وتنمو capillary loops، والجرح ينكمش.",{w:42,b:0,k:.1,g:1,s:0,m:.2,v:1,z:.35,e:.8}],["Remodelling","==type I يحل محل type III== حتى 4:1. الـ fibres تترتب، والـ vessels تقل.",{w:24,b:0,k:0,g:.25,s:.8,m:0,v:.3,z:0,e:1}],["Week 12","أقصى قوة: ==80%== من الـ skin السليم. لا تصل إلى 100%.",{w:17,b:0,k:0,g:0,s:1,m:0,v:0,z:0,e:1}]],
 bg:once(()=>dermBand(104,120,4)+fatBand(224,96,8)+B(-10,318,660,12,"fc")+musBand(330,60,3)+B(-10,94,660,16,"ep")+[[90,168],[176,190],[500,176],[578,160]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="13" fill="var(--p-bl2)" stroke="var(--p-bl)" stroke-width="5"/>`).join("")),
 dy(v,f,id){const S=96,D=292,w=v.w,q=`M${n1(320-w)} ${S}C${n1(320-w*.86)} ${S+90} ${n1(320-w*.4)} ${D-30} 320 ${D}C${n1(320+w*.4)} ${D-30} ${n1(320+w*.86)} ${S+90} ${n1(320+w)} ${S}Z`,R=seed(21);
  let h=P(q,"gr")+`<clipPath id="${id}"><path d="${q}"/></clipPath><g clip-path="url(#${id})">`+G(v.b,P(q,"bl"))+G(v.g,P(q,"gt"))+G(v.s,P(q,"sca"));
  for(let i=0;i<16;i++){const x=262+R()*116,y=108+R()*170;h+=G(v.b*(1-v.k*.4),E(x,y,9,6,"pl2",R()*180))}
  h+=G(v.k,[0,1,2,3,4,5,6,7].map(i=>L(`M250 ${112+i*24}q36 ${i%2?22:-16} 70 4t72 ${i%2?-12:14}`,"fc",3)).join(""));
  h+=G(v.g*(1-v.s*.6),[0,1,2,3,4,5,6,7,8,9,10,11,12].map(i=>{const x=266+R()*96,y=112+R()*150,a=R()*3;return L(`M${n1(x)} ${n1(y)}q${n1(18*Math.cos(a))} ${n1(18*Math.sin(a))} ${n1(34*Math.cos(a+.5))} ${n1(34*Math.sin(a+.5))}`,"dm2",4)}).join(""));
  h+=G(v.s,[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>L(`M256 ${108+i*15}q32 5 64 0t64 0`,"dm2",4)).join(""));
  h+=G(v.v,[-26,0,26].map((x,i)=>L(`M${320+x*(w/42)-6} ${250-Math.abs(x)*1.6}V${134+i%2*16}q6 -14 12 0V${250-Math.abs(x)*1.6}`,"bl",5)).join(""))+"</g>";
  h+=G(v.m,[[292,140,17],[340,168,19],[304,204,16],[334,122,14],[236,150,15],[410,186,15]].map(a=>cell(a[0],a[1],a[2],"mac")).join(""));
  h+=G(v.g,[[288,170],[348,150],[318,214]].map((a,i)=>AT(a[0]*.5+160,a[1],i*50-30,P("M-20 0Q0 -9 20 0Q0 9 -20 0Z","mac")+E(0,0,7,4,"nu"))).join(""));
  if(v.e>.02){const k=lerp(w,0,clamp(v.e*1.05));h+=L(`M${n1(320-w-6)} ${S+4}Q${n1(320-w*.7)} ${S+9} ${n1(320-k)} ${S+9}`,"ep",11)+L(`M${n1(320+w+6)} ${S+4}Q${n1(320+w*.7)} ${S+9} ${n1(320+k)} ${S+9}`,"ep",11)}
  h+=G(v.z,P(`M${n1(320-w-8)} ${S-2}Q320 ${S-22} ${n1(320+w+8)} ${S-2}Q320 ${S+16} ${n1(320-w-8)} ${S-2}Z`,"scb"));
  if(v.b>.5)h+=G(1-v.k,E(300,82,16,8,"bl")+E(344,86,11,6,"bl"));
  return h+TL(496,60,"Platelets",near(f,0))+LL("M430 66L346 128",near(f,0))+TL(500,60,"Macrophages",near(f,1))+LL("M414 68L352 152",near(f,1))+TL(130,60,"Granulation",near(f,2))+LL("M206 66L296 150",near(f,2))+TL(508,60,"Type III",near(f,2))+LL("M452 66L346 176",near(f,2))+TL(500,60,"Type I",near(f,3))+LL("M456 66L334 150",near(f,3))+TL(320,58,"80% strength",near(f,4))}},

sore:{t:"كيف يتكوّن الـ pressure sore",
 st:[["Pressure","الضغط أعلى من ==30 mmHg== يغلق الـ capillaries بين الـ bone والسرير ← anoxia.",{p:1,r:.2,d:0,w:60,n:0}],["Stage 1","==Non-blanchable erythema==. الـ skin سليم.",{p:0,r:1,d:0,w:74,n:0}],["Stage 2","==Partial-thickness== skin loss.",{p:0,r:.8,d:30,w:80,n:0}],["Stage 3","==Full-thickness==، لكنه ==لا يعبر الـ fascia==.",{p:0,r:.6,d:122,w:104,n:.6}],["Stage 4","يعبر الـ ==fascia== ويصل إلى muscle, bone, tendon or joint.",{p:0,r:.6,d:204,w:128,n:1}]],
 bg:once(()=>dermBand(98,54,4)+fatBand(152,74,8)+B(-10,226,660,12,"fc")+musBand(238,160,3)+P("M60 390Q120 292 320 292T580 390Z","bo")+L("M60 390Q120 292 320 292T580 390","bo2",6)+[[210,350],[280,336],[356,340],[430,354],[320,364]].map(a=>E(a[0],a[1],10,7,"bo2")).join("")),
 dy(v,f){const S=94,dip=v.p*22,w=v.w,d=v.d;let h="";
  h+=B(-10,60,660,0,"gr");
  const top=`M-10 ${S+4}H150Q${n1(320-w*1.2)} ${S+4} ${n1(320-w)} ${n1(S+4+dip)}H${n1(320+w)}Q${n1(320+w*1.2)} ${S+4} 490 ${S+4}H650`;
  if(dip>1)h+=P(top+"V60H-10Z","gr");
  h+=G(v.r,E(320,S+18+dip,w+26,24,"bl",0,'opacity=".55"'));
  h+=L(top,"ep",14)+G(v.r,L(`M${n1(320-w)} ${n1(S+4+dip)}H${n1(320+w)}`,"bl",14));
  /* capillaries */
  [[-60,118],[-20,120],[20,118],[60,120]].forEach(([x,y],i)=>{const k=1-v.p*.72;if(d<28)h+=L(`M${320+x} ${150+dip*.6}V${n1(y+8+dip)}q6 -10 12 0V${150+dip*.6}`,"bl",7*k+1)});
  if(d>1){const q=`M${n1(320-w)} ${S-6}C${n1(320-w*.98)} ${n1(S+d*.75)} ${n1(320-w*.62)} ${n1(S+d)} 320 ${n1(S+d)}C${n1(320+w*.62)} ${n1(S+d)} ${n1(320+w*.98)} ${n1(S+d*.75)} ${n1(320+w)} ${S-6}Z`;
   h+=P(q,"gr")+L(q.replace("Z",""),"gt",12)+G(v.n,L(`M${n1(320-w*.55)} ${n1(S+d-6)}Q320 ${n1(S+d+4)} ${n1(320+w*.55)} ${n1(S+d-6)}`,"slo",11)+E(320-w*.62,S+d*.72,15,10,"nc",50)+E(320+w*.66,S+d*.62,12,9,"nc",-50));
   if(d>180)h+=G((d-180)/24,L(`M${n1(320-46)} 296Q320 288 ${n1(320+46)} 296`,"bo",13))}
  if(v.p>.02)h+=G(v.p,B(120,lerp(-60,28,v.p),400,lerp(20,S+dip-32,1),"me",16).replace(/height="[^"]+"/,`height="${n1(S+dip-30)}"`)+arrow(320,60,90,"nc",1));
  return h+TL(80,206,"Fat",1)+TL(70,274,"Muscle",near(f,0)+near(f,4)+near(f,3))+TL(556,364,"Bone",near(f,0)+near(f,4))+TL(560,64,"Skin",1-v.p)+TL(546,214,"Fascia intact",near(f,3))+LL("M546 222V230",0)+TL(200,68,"Bed",near(f,0))+TL(320,60,"Redness stays",near(f,1))}},

comp:{t:"الضغط داخل الـ compartment",
 st:[["Normal","4 مجموعات muscles، كل واحدة داخل ==fascia== لا تتمدد.",{p:.12,i:0,c:0}],["Swelling","الـ swelling يرفع الضغط. العلامات: ==severe pain==، و==pain on passive movement==.",{p:.46,i:.25,c:0}],["Ischaemia","الضغط ==> 30 mmHg==: الدم لا يصل إلى الـ muscle. ==غياب الـ pulse علامة متأخرة==.",{p:1,i:1,c:0}],["Fasciotomy","==Longitudinal incisions== عبر skin, fat and fascia. الضغط ينخفض والدم يعود.",{p:.1,i:.12,c:1}]],
 bg:once(()=>""),
 dy(v,f,id){const X=236,Y=190,k=1+v.p*.055,R=seed(17);let h=E(X,Y,168*k,160*k,"ep")+E(X,Y,162*k,154*k,"sk")+E(X,Y,154*k,146*k,"fa");
  for(let i=0;i<34;i++){const a=i/34*6.283;h+=`<circle cx="${n1(X+145*k*Math.cos(a))}" cy="${n1(Y+137*k*Math.sin(a))}" r="10" fill="var(--p-fa)" stroke="var(--p-fa2)" stroke-width="2.2"/>`}
  const w=v.c;if(w>.02)[-28,152].forEach(a=>h+=AT(X,Y,a,P(`M112 ${n1(-30*w)}Q170 ${n1(-40*w)} 200 ${n1(-34*w)}V${n1(34*w)}Q170 ${n1(40*w)} 112 ${n1(30*w)}Z`,"gr")));
  h+=`<clipPath id="${id}"><ellipse cx="${X}" cy="${Y}" rx="126" ry="118"/></clipPath>`+E(X,Y,134,126,"fc")+`<g clip-path="url(#${id})">`+E(X,Y,130,122,"mu");
  for(let i=0;i<150;i++){const a=R()*6.283,d=Math.sqrt(R())*122;h+=E(X+d*Math.cos(a),Y+d*.93*Math.sin(a),4.4,3,"mu2",R()*180,'opacity=".42"')}
  h+=G(v.i*.88,E(X,Y,130,122,"isc"))+`<g transform="translate(${X} ${Y})">`+["M-60 -16Q0 -12 62 14","M66 10Q88 -46 66 -118","M74 20Q104 24 134 42","M-104 -4Q-62 66 14 60Q52 54 66 28"].map(d=>L(d,"fc",lerp(8,5,v.p))).join("")+"</g></g>";
  /* muscle bulges out after the cut */
  if(w>.02)[-28,152].forEach(a=>h+=AT(X,Y,a,P(`M100 ${n1(-34*w)}Q${n1(116+58*w)} ${n1(-32*w)} ${n1(116+66*w)} 0Q${n1(116+58*w)} ${n1(32*w)} 100 ${n1(34*w)}Z`,"mu")+G(w,L("M118 -14Q152 -16 166 -2M118 12Q148 16 160 10","mu2",3.4))));
  /* tibia, fibula, vessels, nerve */
  h+=P(`M${X-118} ${Y-66}Q${X-62} ${Y-66} ${X-54} ${Y-28}Q${X-62} ${Y+10} ${X-104} ${Y+8}Q${X-128} ${Y-24} ${X-118} ${Y-66}Z`,"bo")+E(X-88,Y-30,15,19,"bo2")+E(X+68,Y+18,20,18,"bo")+E(X+68,Y+18,8,7,"bo2");
  const s=lerp(1,.38,clamp(v.p*1.05-.05));h+=E(X-14,Y+38,12*s,12*s,"bl")+E(X+12,Y+38,14*s,11*s,"ve")+E(X-38,Y+34,9,7,"ne");
  /* gauge */
  const gx=538,gy=132,r=74,pt=(q,z)=>{const a=(-210+240*q)*Math.PI/180;return [n1(gx+z*Math.cos(a)),n1(gy+z*Math.sin(a))]},arc=(a,b)=>{const [x1,y1]=pt(a,r),[x2,y2]=pt(b,r);return `M${x1} ${y1}A${r} ${r} 0 ${(b-a)*240>180?1:0} 1 ${x2} ${y2}`};
  h+=E(gx,gy,94,94,"pl")+L(arc(0,.56),"ok",15,'stroke-linecap="butt"')+L(arc(.57,1),"bl",15,'stroke-linecap="butt"');const n=pt(clamp(v.p,.02,.98),58);h+=L(`M${gx} ${gy}L${n[0]} ${n[1]}`,"nc",7)+E(gx,gy,10,10,"nc")+T(gx+6,gy-100,"30")+T(gx,gy+60,"mmHg");
  return h+TL(540,300,"Fascia",near(f,0))+LL("M496 292L360 244",near(f,0))+TL(538,300,"Painful",near(f,1))+TL(538,300,"No blood flow",near(f,2))+TL(538,300,"Pressure falls",near(f,3))}},

scar:{t:"قارن الـ scar بحدود الجرح",
 st:[["Immature","==أول الأشهر==: pink, hard, raised, itchy. طبيعي ويتحسن مع الوقت.",{h:20,w:50,r:1,b:1,y:0}],["Mature","==بعد 1–2 years==: pale, soft, flat. شبه acellular، والقوة لا تتجاوز 60–80%.",{h:1,w:46,r:0,b:0,y:0}],["Atrophic","Pale, flat and ==stretched==. العلاج: ==excision and re-suturing==.",{h:-14,w:92,r:0,b:0,y:1}],["Hypertrophic","زائد، لكنه ==داخل حدود الجرح==.",{h:62,w:56,r:.7,b:.8,y:0}],["Keloid","زائد و==يتجاوز حدود الجرح==. type III collagen أكثر.",{h:84,w:150,r:.9,b:1,y:0}]],
 bg:once(()=>dermBand(186,110,4)+fatBand(296,90,8)+B(-10,178,660,16,"ep")),
 dy(v,f,id){const S=182,w=v.w,hh=Math.max(0,v.h),dn=Math.max(0,-v.h),b=Math.min(w,58),R=seed(5);
  const top=`M${n1(320-b)} ${S+8}C${n1(320-w*1.02)} ${S+8} ${n1(320-w*1.12)} ${n1(S-hh*.98+dn*.6)} ${n1(320-w*.5)} ${n1(S-hh+dn)}Q320 ${n1(S-hh*1.12+dn*1.1)} ${n1(320+w*.5)} ${n1(S-hh+dn)}C${n1(320+w*1.12)} ${n1(S-hh*.98+dn*.6)} ${n1(320+w*1.02)} ${S+8} ${n1(320+b)} ${S+8}`;
  const all=top+`Q${n1(320+b*.8)} 268 320 286Q${n1(320-b*.8)} 268 ${n1(320-b)} ${S+8}Z`;
  let h="";if(v.y>.02)h+=G(v.y,P(`M${n1(320-w*1.1)} ${S-8}Q320 ${n1(S+dn*2.2)} ${n1(320+w*1.1)} ${S-8}Z`,"gr"));
  h+=P(all,"sca")+`<clipPath id="${id}"><path d="${all}"/></clipPath><g clip-path="url(#${id})">`+G(v.r*.62,P(all,"bl2"));
  for(let i=0;i<22;i++){const x=170+R()*300,y=92+R()*180,a=v.b*R()*3.1;h+=L(`M${n1(x)} ${n1(y)}q${n1(20*Math.cos(a))} ${n1(20*Math.sin(a)-6*v.b)} ${n1(42*Math.cos(a*.8))} ${n1(42*Math.sin(a*.8))}`,"dm2",3.6)}
  h+=G(v.r,[[270,150],[330,132],[376,160],[300,206],[346,226],[232,134],[414,128]].map(a=>L(`M${a[0]} ${a[1]}q8 14 0 28t4 26`,"bl",3.6)).join(""))+"</g>"+L(top,"ep",7);
  const d='stroke-dasharray="2 11"';h+=L("M262 56V300","su",4,d)+L("M378 56V300","su",4,d);
  return h+T(320,44,"Original wound")+LL("M262 64H292M378 64H348",0)+TL(530,118,"Itchy, pink",near(f,0))+TL(530,118,"Pale, soft",near(f,1))+TL(530,118,"Stretched",near(f,2))+TL(526,118,"Stays inside",near(f,3))+TL(556,92,"Goes",near(f,4))+TL(556,122,"beyond",near(f,4))}},

mela:{t:"العمق يحدد الـ margin",
 st:[["Horizontal","الـ ==horizontal growth phase==: ينتشر داخل الـ epidermis، ولم يدخل بعمق.",{w:92,d:12,m:0,n:0}],["< 1 mm","==Breslow < 1 mm== ← wide excision مع ==1 cm margin==.",{w:92,d:50,m:86,n:0}],["> 1 mm","أعمق من 1 mm ← ==2 cm margin==.",{w:100,d:122,m:172,n:0}],["Lymph node","==Lymph node metastases== = أهم مؤشر على الـ prognosis. ==70–85%== لديهم occult metastases.",{w:104,d:136,m:0,n:1}]],
 bg:once(()=>{let h=dermBand(148,150,4)+fatBand(298,90,8)+B(-10,112,660,38,"sk");for(let i=0;i<22;i++)h+=`<rect x="${i*30-6}" y="126" width="27" height="24" rx="7" fill="var(--p-sk)" stroke="var(--p-sk2)" stroke-width="2.5"/>`+E(i*30+7,138,5.5,5.5,"nu",0,'opacity=".6"');return h+L("M-10 112H650","ep",9)}),
 dy(v,f){const S=116,X=300,w=v.w,d=v.d,R=seed(33);let h="";
  /* lymph channel and node */
  h+=L("M330 250Q420 300 500 286","ly",13)+L("M330 250Q420 300 500 286","gr",6)+E(548,276,48,34,"ly",-14)+E(548,276,39,26,"lyn",-14)+[[530,270],[552,262],[566,280],[544,288]].map(a=>E(a[0],a[1],9,8,"ly")).join("");
  const q=`M${n1(X-w)} ${S-2}Q${n1(X-w*.98)} ${n1(S+Math.min(d,30)+4)} ${n1(X-w*.62)} ${n1(S+Math.min(d,38)+4)}Q${n1(X-w*.44)} ${n1(S+d+4)} ${n1(X)} ${n1(S+d+6)}Q${n1(X+w*.46)} ${n1(S+d+2)} ${n1(X+w*.64)} ${n1(S+Math.min(d,36)+4)}Q${n1(X+w*1.02)} ${n1(S+Math.min(d,28)+4)} ${n1(X+w)} ${S-2}Q${X} ${n1(S-8-d*.12)} ${n1(X-w)} ${S-2}Z`;
  h+=P(q,"mel");for(let i=0;i<26;i++){const x=X+(R()-.5)*w*1.5,k=1-Math.abs(x-X)/w,y=S+8+R()*Math.max(4,d*k*.92);h+=E(x,y,6,5,i%3?"mel2":"nu")}
  h+=G(v.n,[[352,262],[386,277],[420,288],[456,290],[490,287]].map(a=>E(a[0],a[1],6.5,6.5,"mel")).join("")+E(536,268,15,11,"mel")+E(560,284,13,10,"mel")+E(552,262,8,7,"mel"));
  /* Breslow ruler */
  const o=clamp((d-22)/20);h+=G(o,L(`M${X-w-26} ${S-2}V${n1(S+d+5)}M${X-w-38} ${S-2}h24M${X-w-38} ${n1(S+d+5)}h24`,"su",5));
  /* margin */
  const m=v.m,mo=clamp(m/60);if(mo>.02){const a=X-w-m*.62,b=X+w+m*.62;h+=G(mo,[a,b].map(x=>L(`M${n1(x)} 86V${n1(lerp(172,280,clamp((m-86)/86)))}`,"bl",5,'stroke-dasharray="9 9"')).join("")+L(`M${n1(X+w+4)} 92H${n1(b-6)}M${n1(b-16)} 84L${n1(b-6)} 92L${n1(b-16)} 100`,"bl",4.5))}
  return h+TL(320,64,"In the epidermis",near(f,0))+TL(500,64,"1 cm margin",near(f,1))+TL(516,64,"2 cm margin",near(f,2))+TL(X-w-26,S+d+36,"Breslow",near(f,1)+near(f,2)+near(f,3))+TL(548,346,"Node",near(f,3))}}
};
const flat=o=>Object.values(o).flat();
const unflat=(o,a)=>{let i=0;const r={};for(const k in o)r[k]=Array.isArray(o[k])?o[k].map(()=>a[i++]):a[i++];return r};
const FVB="0 0 640 380";
function still(id,i,vb,cls=""){const F=FIG[id];return `<svg class="art ${cls}" viewBox="${vb||FVB}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${F.bg()}${F.dy(F.st[i][2],i,"cs"+(clipN++))}</svg>`}
