const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* the menu stays in reach and marks the section on screen */
const nav=$("#nav"),stick=()=>nav.classList.toggle("stuck",scrollY>24);addEventListener("scroll",stick,{passive:true});stick();
const spy=new IntersectionObserver(es=>es.forEach(e=>{const a=$(`.nav-links a[href="#${e.target.id}"]`);if(a)e.isIntersecting?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current")}),{rootMargin:"-45% 0px -54%"});$$("section[id]").forEach(s=>spy.observe(s));
/* menu on phones */
const tog=$("#tog"),links=$("#links");tog.onclick=()=>{const o=links.classList.toggle("open");tog.setAttribute("aria-expanded",o);tog.textContent=o?"Close":"Menu"};links.onclick=()=>{if(links.classList.contains("open"))tog.click()};
/* as the page scrolls, the hero wordmark moves up at the page's own speed, shrinks and stops beside the logo, where "IIT Roorkee" was */
const fly=$("#fly"),big=$(".hero h1 img"),calm=matchMedia("(prefers-reduced-motion:reduce)");let H=null;
const gauge=()=>{const s=fly.parentNode.getBoundingClientRect(),b=big.getBoundingClientRect(),h=fly.offsetHeight;H={x:b.left-s.left,y:b.top+scrollY-(s.top+(s.height-h)/2),k:b.width/fly.offsetWidth};soar()};
const soar=()=>{const menu=links.classList.contains("open"),p=menu?1:Math.min(1,Math.max(0,scrollY/H.y)),q=1-p,e=q*q*(3-2*q),docked=p===1;nav.classList.toggle("docked",docked);big.style.opacity=calm.matches||(menu&&scrollY<H.y)?"":0;
  if(calm.matches){fly.style.cssText=docked?"":"opacity:0";return}fly.style.transform=docked?"":`translate(${H.x*e}px,${H.y*q}px) scale(${1+(H.k-1)*e})`};
fly.decode().catch(()=>{}).then(()=>{gauge();nav.classList.add("fly-on");addEventListener("scroll",soar,{passive:true});new ResizeObserver(gauge).observe(big);new MutationObserver(soar).observe(links,{attributes:true});calm.onchange=gauge});
/* schedule, from the institute's notice to graduands */
const room="A.P.J. Abdul Kalam Block, rooms 205 and 206. Collect your uttariya here.";
const plan=(days,reh,cer)=>[
  {d:days,t:["10 am","3:30 pm"],a:[10,15.5],w:"Register in person",x:room,h:[10,11,12,1,2,3]},
  {d:reh,t:["5:30 pm"],a:[5.5],w:"Rehearsal",x:"Convocation Hall. Compulsory if you are attending the ceremony.",h:[5]},
  {d:cer,t:["8:45 am","9:45 am"],a:[8.75,9.75],w:"Doors open",x:"Convocation Hall. Entry closes at 9:45 am.",h:[9]},
  {d:cer,t:["3:30 pm","5:30 pm"],a:[3.5,5.5],w:"Collect a missed certificate",x:"Academic Affairs Office. Only if you could not collect it earlier.",h:[4,5]}];
const P={b:plan(["17 and 18 September","Thursday and Friday"],["18 September","Friday"],["19 September","Saturday"]),m:plan(["17 to 19 September","Thursday to Saturday"],["19 September","Saturday"],["20 September","Sunday"])};P.d=P.m;
const list=$("#plan"),tabs=$$("[role=tab]");let rows;
function pick(t){const p=t.dataset.p;tabs.forEach(b=>{const on=b===t;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1});$("#schedule").dataset.p=p;list.setAttribute("aria-labelledby",t.id);rows=P[p];
  list.innerHTML=rows.map((r,i)=>`<li${i===2?' class="key"':""}><p class="d"><b>${r.d[0]}</b> ${r.d[1]}</p><div class="ring"><div aria-hidden="true"></div><p>${r.t[1]?`<b>${r.t[0]}</b> to <b>${r.t[1]}</b>`:`from <b>${r.t[0]}</b>`}</p></div><h3>${r.w}</h3><p>${r.x}</p></li>`).join("");$$(".ring>div",list).forEach((e,i)=>mountRing(e,rows[i].h,...rows[i].a))}
tabs.forEach((t,i)=>{t.onclick=()=>pick(t);t.onkeydown=e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(k){e.preventDefault();const n=tabs[(i+k+3)%3];n.focus();pick(n)}}});pick(tabs[0]);
/* seating */
const way={L1:"Walk in by the main entrance towards the stage. It is the first block on your left.",L2:"Turn left at the main entrance. It is the far block, past L1.",R1:"Walk in by the main entrance towards the stage. It is the first block on your right.",R2:"Turn right at the main entrance. It is the far block, past R1."};
const blocks=$$(".blocks button");function seat(b){blocks.forEach(x=>x.setAttribute("aria-pressed",x.dataset.b===b));$("#wayB").textContent=b;$("#wayT").textContent=way[b]}blocks.forEach(x=>x.onclick=()=>seat(x.dataset.b));seat("L1");
/* the 17 petals: the chosen one grows from its stem and carries its own text */
const G=["No poverty","Zero hunger","Good health and well-being","Quality education","Gender equality","Clean water and sanitation","Affordable and clean energy","Decent work and economic growth","Industry, innovation and infrastructure","Reduced inequalities","Sustainable cities and communities","Responsible consumption and production","Climate action","Life below water","Life on land","Peace, justice and strong institutions","Partnerships for the goals"],F=window.PETALS,box=$("#petals"),lab=$("#goal"),CX=4440,CY=1125,VB=1220;
const sub=F.grey.split(/(?=M)/).filter(x=>x.trim()),leaf=sub.slice(0,17),outer=sub.slice(34,51),rest=sub.filter((_,i)=>i>16&&i<34||i>50).join("");
lab.insertAdjacentHTML("beforebegin",`<svg viewBox="${CX-VB/2} ${CY-VB/2} ${VB} ${VB}" role="group" aria-label="The 17 Sustainable Development Goals"><g class="turn"><path class="gr" d="${rest}"/>${leaf.map(d=>`<path class="gr lf" d="${d}"/>`).join("")}${F.petals.map(([c,d],i)=>`<g class="pt" tabindex="0" role="button" aria-label="Goal ${i+1}: ${G[i]}"><path class="gr" d="${outer[i]}"/><path fill="${c}" d="${d}"/></g>`).join("")}</g></svg>`);
const pts=$$(".pt",box),turn=$(".turn",box),lfs=$$(".lf",box),GROW=1.6,wide=matchMedia("(min-width:1280px)");let cur=3,rot=0;
/* stem and tip of every petal, read from the artwork; the tip is where the grown petal ends */
const ends=(p,far)=>{const L=p.getTotalLength();let m=null;for(let k=0;k<200;k++){const q=p.getPointAtLength(L*k/200),r=Math.hypot(q.x-CX,q.y-CY);if(!m||(far?r>m.r:r<m.r))m={x:q.x-CX,y:q.y-CY,r}}return m};
const geo=pts.map(g=>{const s=ends(g.lastChild),t=ends(g.firstChild,1);g.style.transformOrigin=(s.x+CX)+"px "+(s.y+CY)+"px";const x=s.x+(t.x-s.x)*GROW,y=s.y+(t.y-s.y)*GROW;return {x,y,r:Math.hypot(x,y),a:Math.atan2(x,-y)}});
function goal(i){cur=i;const n=pts.length;pts.forEach((p,k)=>{const d=Math.min((k-i+n)%n,(i-k+n)%n);p.classList.toggle("on",d===0);p.classList.toggle("by",d===1);p.setAttribute("aria-pressed",d===0);p.setAttribute("tabindex",d===0?0:-1)});
  lfs.forEach((l,k)=>l.style.transform=k===i?"rotate(-5deg)":k===(i+n-1)%n?"rotate(5deg)":"");
  const deg=geo[i].a*180/Math.PI;if(wide.matches)rot=0;else{const to=-deg;rot+=((to-rot)%360+540)%360-180}turn.style.transform=`rotate(${rot}deg)`;
  const a=wide.matches?geo[i].a:0,x=Math.sin(a),y=-Math.cos(a),R=geo[i].r/VB*100,side=x<-.25?-1:x>.25?1:0;
  lab.style.cssText=`--x:calc(${x*R}% + ${x*16}px);--y:calc(${y*R}% + ${y*16}px);--tx:${side*50-50}%;--ty:${side?y*50-50:y<0?-100:0}%;text-align:${["right","center","left"][side+1]}`;
  $("b",lab).textContent=G[i];$("span",lab).textContent="Goal "+(i+1)}
pts.forEach((p,i)=>{p.onpointerenter=e=>e.pointerType==="mouse"&&wide.matches&&goal(i);p.onfocus=p.onclick=()=>goal(i);p.onkeydown=e=>{const k={ArrowRight:-1,ArrowDown:-1,ArrowLeft:1,ArrowUp:1}[e.key];if(k){e.preventDefault();pts[(i+k+17)%17].focus()}}});wide.onchange=()=>goal(cur);goal(3);
mountRing($("#by>div"),[9]);
/* questions */
$("#faq").innerHTML=[["Is registration still open?","Online registration closed on 7 September at 5 pm. If you registered online, you still need to register in person before your ceremony."],["Do I have to attend the rehearsal?","Yes. Both the in-person registration and the rehearsal are compulsory if you are attending."],["What does it cost?","₹1,000 to attend in person, or ₹1,500 to get your degree by post if you cannot attend."],["Can my parents stay on campus?","Student rooms are limited, so parents book their own stay."],["I missed collecting my certificate. What now?","Go to the Academic Affairs Office between 3:30 and 5:30 pm after your ceremony."],["Who do I ask?",'Call <a href="tel:+911332284289">+91 1332 284289</a> or write to <a href="mailto:aciitr@iitr.ac.in">aciitr@iitr.ac.in</a>.']].map(([q,a],i)=>`<details${i?"":" open"}><summary>${q}</summary><p>${a}</p></details>`).join("");
/* entrances */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.06});$$("[data-r]").forEach(e=>io.observe(e));
/* arriving from the gallery at a section: go straight to it once the page has its final height, unless the visitor has already moved */
if(location.hash.length>1){const to=document.getElementById(location.hash.slice(1));let moved=false;["wheel","touchstart","keydown","pointerdown"].forEach(t=>addEventListener(t,()=>moved=true,{once:true,passive:true}));
  addEventListener("load",()=>document.fonts.ready.then(()=>{if(to&&!moved)to.scrollIntoView({behavior:"instant"})}))}
