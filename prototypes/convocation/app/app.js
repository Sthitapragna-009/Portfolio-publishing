const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],A="../shared/",ic=n=>`<i class="i" style="--g:url(${A}icons/${n}.svg)" aria-hidden="true"></i>`;
const calm=matchMedia("(prefers-reduced-motion:reduce)");
/* Sample graduates. Dates, rooms and times are from the institute's notice. The numbers use course code 000 and example.com, so they belong to nobody. */
const P={b:{n:"Bachelor’s",f:"bachelors",who:"Meera Joshi",hi:"Meera",deg:"B.Tech. Civil Engineering",no:"22000101",em:"meera.joshi@example.com",seat:["L1",14,8],d:19,of:"1,277"},
 m:{n:"Master’s",f:"masters",who:"Arjun Rawat",hi:"Arjun",deg:"M.Tech. Hydrology",no:"24000202",em:"arjun.rawat@example.com",seat:["R1",9,21],d:20,of:"906"},
 d:{n:"Doctoral",f:"doctoral",who:"Dr. Nisha Pillai",hi:"Dr. Pillai",deg:"Ph.D. Earth Sciences",no:"21000303",em:"nisha.pillai@example.com",seat:["L2",3,11],d:20,of:"518"}};
const DAY={19:{day:"Saturday 19 September",short:"Sat 19 Sept",who:"Bachelor’s",reg:"17 and 18 Sept",by:18,byd:"Friday",reh:"Fri 18 Sept",rehL:"Friday 18 September"},
 20:{day:"Sunday 20 September",short:"Sun 20 Sept",who:"Master’s, Doctoral",reg:"17 to 19 Sept",by:19,byd:"Saturday",reh:"Sat 19 Sept",rehL:"Saturday 19 September"}};
const GUESTS={19:[["doval","Shri Ajit Kumar Doval, KC","National Security Advisor of India","Chief Guest","--w:104%;--x:0%;--y:-15.7%"],["g1b","Gen. N. S. Raja Subramani","Chief of Defence Staff","Guest of Honour","--w:123.5%;--x:-6.7%;--y:-2.8%"]],
 20:[["g2a","Shri Harshavardhan Chitale","CEO, Hero MotoCorp","Chief Guest","--w:141%;--x:-14.4%;--y:-6.6%"],["g2b","Dr. Kapil Garg","Founder and MD, Oilmax Energy","Guest of Honour","--w:135.5%;--x:-8.3%;--y:1%"]]};
const way={L1:"First block on your left as you walk to the stage.",L2:"Turn left at the door. It is the far block, past L1.",R1:"First block on your right as you walk to the stage.",R2:"Turn right at the door. It is the far block, past R1."};
/* p: whose account. n: steps finished, 1 (signed in) to 5 (degree received). v: the day being looked at in Schedule and Guide */
/* beat: 0 to 2, the part of the bloom story on screen */
let beat=0,p="b",n=3,s="welcome",v=19,stop=null,block=null,gday=null,set="",shot=0,fresh=0,code="",tick=0,form={no:"",em:""};
const scr=$("#scr"),view=$("#view"),packed=new Set([0,1]);
const NOW={1:"11:20",2:"4:40",3:"8:52",4:"9:20",5:"12:40"};
const STEPS=()=>{const g=P[p],d=DAY[g.d];return [
 {t:"Account",ok:"Your number and email are confirmed."},
 {t:"Registration",ok:"Your uttariya is collected.",todo:`In person by ${d.byd} ${d.by} September, 3:30 pm. Rooms 205 and 206.`,go:["guide","How to register"]},
 {t:"Rehearsal",ok:"You know where to walk and stand.",todo:`${d.rehL}, 5:30 pm, Convocation Hall. Compulsory if you are attending.`,go:["schedule","See the schedule"]},
 {t:"Entry to the hall",ok:`You are in. Block ${g.seat[0]}, row ${g.seat[1]}, seat ${g.seat[2]}.`,todo:`${d.day}, 8:45 to 9:45 am. Show your pass at the door.`,go:["pass","Show my pass"]},
 {t:"Degree on stage",ok:"Congratulations. Your bloom is open.",todo:"After the oath. Your bloom opens when you receive your degree.",go:["seat","Find my seat"]}]};

const guests=()=>{const d=gday||P[p].d;return `<h3>Guests</h3><div class="filt days" role="group" aria-label="Day">${[19,20].map(k=>`<button data-day="${k}" aria-pressed="${d==k}">${DAY[k].short}</button>`).join("")}</div><div class="pair">${GUESTS[d].map(x=>`<figure class="gst"><div class="ph"><img src="${A}img/${x[0]}.webp" alt="Portrait of ${x[1]}" style="${x[4]}"></div><figcaption><span>${x[3]}</span><b>${x[1]}</b><span>${x[2]}</span></figcaption></figure>`).join("")}</div>`};
const dome=(l,x="")=>`<canvas data-dome data-leaf="${l}" ${x} data-mark="${p=="m"?"#18102B":"#F0E100"}" aria-hidden="true"></canvas>`;
const rowlink=(go,k,val)=>`<button class="row" data-go="${go}"><span>${k}</span><b>${val}</b>${ic("arrow_forward")}</button>`;
const back=(go,l)=>`<button class="back" data-go="${go}" aria-label="${l}">${ic("arrow_back")}</button>`;
const bl=(k,c="")=>`<div class="blm ${c}" data-bloom="${k}"></div>`;
const daysw=()=>`<div class="dsw" role="group" aria-label="Ceremony day">${[19,20].map(k=>`<button data-v="${k}" aria-pressed="${v==k}"><b>${k} September</b><span>${DAY[k].who}</span>${P[p].d==k?`<em>Your day</em>`:""}</button>`).join("")}</div>`;
const done=k=>P[p].d==v&&n>=k?`<em class="ok">${ic("check")}Done</em>`:"";
const hero=()=>{const g=P[p],d=DAY[g.d];return {
 1:["Register in person by",d.by,`${d.byd}, 3:30 pm. A.P.J. Abdul Kalam Block, rooms 205 and 206.`,"guide","How to register"],
 2:["Rehearsal starts at","5:30",`${d.rehL}, in the evening. Convocation Hall.`,"schedule","See your schedule"],
 3:["Go in now","9:45","Entry to the Convocation Hall closes at 9:45 am.","pass","Show my pass"],
 4:["You are in. Take your seat",g.seat[1]+"-"+g.seat[2],`Block ${g.seat[0]}, row ${g.seat[1]}, seat ${g.seat[2]}.`,"seat","Show me the way"]}[n]};
const V={
 welcome:()=>`<section class="wel"><div class="cover"><i class="edge"></i>${dome("#834DFB,#170F2A",'data-mark="#834DFB,#170F2A" data-lit="#B27FFF"')}</div><div class="pad"><img class="wm" src="${A}wordmark-night.svg" alt="Convocation 2026, IIT Roorkee"><h2>Your schedule, pass and seat in one place</h2><button class="bt dark" data-go="signin">Sign in</button></div></section>`,
 signin:()=>`<section class="auth"><header class="field hd">${back("welcome","Back")}<h2>Sign in</h2><p>Your degree sets your day, so we start with your number.</p></header><form class="pad" id="fIn" novalidate>
 <div class="fd"><label for="no">Enrolment number</label><input id="no" inputmode="numeric" autocomplete="off" maxlength="10" value="${form.no}" aria-describedby="noE"><p class="er" id="noE"></p></div>
 <div class="fd"><label for="em">Email ID</label><input id="em" type="email" inputmode="email" autocomplete="off" autocapitalize="none" spellcheck="false" value="${form.em}" aria-describedby="emE"><p class="er" id="emE"></p></div>
 <button class="bt dark" type="submit">Send code</button>
 <div class="proto"><p>This is a prototype. Nothing you type is sent. Fill in a sample graduate:</p><div>${Object.entries(P).map(([k,x])=>`<button type="button" data-fill="${k}">${x.n}</button>`).join("")}</div></div></form></section>`,
 code:()=>`<section class="auth"><header class="field hd">${back("signin","Back")}<h2>Enter the code</h2><p>We sent 6 digits to ${mask(P[p].em)}.</p></header><form class="pad" id="fCo" novalidate>
 <div class="fd otp"><label for="otp">Code from your email</label><div class="cells"><input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-describedby="otpE">${"<span></span>".repeat(6)}</div><p class="er" id="otpE"></p></div>
 <button class="bt dark" type="submit">Confirm</button><button type="button" class="tx" id="again" disabled>New code in 0:30</button></form></section>`,
 hello:()=>{const g=P[p];return `<section class="hello field">${bl(1,"grow")}<div><p>Welcome, ${g.hi}</p><h2>${g.n} ceremony</h2><p>${DAY[g.d].day}</p></div><button class="bt" data-in="1">Continue</button></section>`},
 today:()=>{const g=P[p],h=hero(),S=STEPS(),fin=n==5;return `<header class="field hd"><div class="me"><div><p>${g.who}</p><p class="sm">${g.deg}</p></div>${fin?"":`<button class="mini" data-go="progress" aria-label="Your progress: ${n} of 5 done">${bl(n)}</button>`}</div>${fin?`<h2>Congratulations, ${g.hi}</h2>${bl(5,"mid")}<p>You received your degree. Your bloom is ready.</p><button class="bt" data-go="moment">Open your bloom</button>`:`<h2>${h[0]}</h2><p class="big">${h[1]}</p><p>${h[2]}</p><button class="bt" data-go="${h[3]}">${h[4]}</button>`}</header>
 <div class="pad"><div class="list"><button class="row pr" data-go="progress"><span>Your progress</span><b>${fin?"Complete":n+" of 5"}</b>${ic("arrow_forward")}<i class="pips" aria-hidden="true">${S.map((x,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</i></button>${rowlink("seat","Your seat",g.seat[0]+", "+g.seat[1]+"-"+g.seat[2])}${rowlink("moment","Your bloom",fin?"Open":"After the stage")}</div>
 ${n<4?`<h3>Before you leave</h3><ul class="list chk">${["Your entry pass","Uttariya from registration","White kurta, or cream saree","Shoes, not slippers"].map((t,i)=>`<li><label><input type="checkbox" data-c="${i}" ${packed.has(i)?"checked":""}>${t}</label></li>`).join("")}</ul>`:""}
 <div id="gu">${guests()}</div><div class="acc"><p>Signed in as ${g.no}</p><button class="tx" id="out">Sign out</button></div></div>`},
 progress:()=>{const S=STEPS();return `<header class="field hd prg">${back("today","Back to Today")}<h2>Your progress</h2>${bl(n,"mid")}<p class="cnt"><b>${n} of 5</b> ${n==5?"steps complete":"steps done"}</p><p>${n==5?"Your flower is complete.":"Each step fills more of your flower. It is complete when you receive your degree."}</p></header>
 <div class="pad"><ol class="track">${S.map((x,i)=>{const st=i<n?"ok":i==n?"nx":"";return `<li class="${st}"><i class="nd">${i<n?ic("check"):""}</i><div><h3>${x.t}<em>${i<n?(i==1?"Process complete":"Complete"):i==n?"Next":"Later"}</em></h3><p>${i<n?x.ok:x.todo}</p>${i==n?`<button class="bt dark" data-go="${x.go[0]}">${x.go[1]}</button><p class="note">Staff mark this for you when it is done.</p>`:""}${i==4&&n==5?`<button class="bt dark" data-go="moment">Open your bloom</button>`:""}</div></li>`}).join("")}</ol>
 ${n<5?`<div class="proto side-off"><p>This is a prototype. Play the part of the staff:</p><div><button data-n="${n+1}">Finish “${S[n].t}”</button></div></div>`:""}</div>`},
 schedule:()=>{const S=stops();if(stop==null)stop=nextStop();return `<header class="field hd sch"><h2>Schedule</h2>${daysw()}<div class="dial"><div id="dial"></div><p id="dialT">${dialT(S[stop])}</p></div></header><div class="pad"><div class="list stops">${S.map((r,i)=>`<button data-stop="${i}" aria-pressed="${i==stop}"><span class="dt">${r[0]}<br>${r[1]}</span><span><b>${r[2]}</b><span class="ds">${r[3]}</span>${i<4?done(i+2):""}</span></button>`).join("")}</div></div>`},
 guide:()=>{const d=DAY[v];return `<header class="field hd"><h2>Instructions</h2>${daysw()}</header><div class="pad"><ol class="gd">
 <li><h3>Register in person</h3>${done(2)}<p>${d.reg}, 10 am to 3:30 pm. A.P.J. Abdul Kalam Block, rooms 205 and 206. Collect your uttariya here.</p><p class="note">Online registration closed on 7 September. You still need to register in person.</p></li>
 <li><h3>Go to the rehearsal</h3>${done(3)}<p>${d.rehL}, 5:30 pm, Convocation Hall. It is compulsory if you are attending.</p></li>
 <li><h3>Dress for the ceremony</h3><div class="wr"><figure><img src="${A}wear-kurta.svg" alt="" width="300" height="540"><figcaption><b>White kurta and pyjama</b>Men</figcaption></figure><figure><img src="${A}wear-saree.svg" alt="" width="300" height="540"><figcaption><b>Cream saree, golden border</b>Women, with a matching blouse</figcaption></figure></div></li>
 <li><h3>Put on shoes</h3><div class="wr one"><figure><img src="${A}wear-shoes.svg" alt="" width="300" height="112"></figure></div><p>Slippers are not allowed in the hall.</p></li>
 <li><h3>Arrive by 9:45 am</h3>${done(4)}<p>${d.day}. Doors open at 8:45 am at the Convocation Hall. Bring your pass.</p></li>
 <li><h3>Collect your certificate</h3>${done(5)}<p>If you miss it on stage, go to the Academic Affairs Office between 3:30 and 5:30 pm after your ceremony.</p></li></ol>
 <h3>If you cannot attend</h3><p>Your degree can be sent by post for ₹1,500.</p><div class="ask"><a href="tel:+911332284289">${ic("call")}Call</a><a href="mailto:aciitr@iitr.ac.in">${ic("mail")}Email</a></div></div>`},
 pass:()=>{const g=P[p];return `<section class="passw pad"><article class="pass"><div class="pt field"><div class="id"><img src="${A}iitr-logo.svg" alt="">Indian Institute of<br>Technology Roorkee</div><img class="wm" src="${A}wordmark${p=="m"?"-night":""}.svg" alt="Convocation"><b class="yr">2026</b><i class="fl" style="--g:url(${A}flower-${g.f}.svg)"></i>${dome(p=="m"?"#18102B":"#F5F3FF","")}</div>
 <div class="pb2"><h2>${g.who}</h2><p>${g.deg}</p><div class="qrw"><dl><div><dt>Block</dt><dd>${g.seat[0]}</dd></div><div><dt>Row, seat</dt><dd>${g.seat[1]}-${g.seat[2]}</dd></div></dl><img class="qr" src="${A}qr-sample.svg" alt="Sample QR code"></div><p class="ent">${n>3?`${ic("check")}Entry complete`:DAY[g.d].short+", 8:45 to 9:45 am"}</p></div></article>
 <div class="bts"><button class="bt" id="bright" aria-pressed="false">Brighten</button><button class="bt lt" data-go="seat">Find my seat</button></div></section>`},
 seat:()=>{const g=P[p],b=block||g.seat[0],mine=b==g.seat[0];return `<div class="pad seatw">${back("pass","Back to your pass")}<h2>Find your seat</h2><div class="stg"><img src="${A}wordmark.svg" alt=""><span>Stage</span></div><div class="blk" role="group" aria-label="Blocks">${["L2","L1","R1","R2"].map(x=>`<button data-b="${x}" aria-pressed="${x==b}"><span>${x}</span></button>`).join("")}</div><p class="door">Main entrance</p>
 <dl class="seatno"><div><dt>Block</dt><dd>${b}</dd></div><div><dt>Row</dt><dd>${mine?g.seat[1]:"–"}</dd></div><div><dt>Seat</dt><dd>${mine?g.seat[2]:"–"}</dd></div></dl><h3>${mine?"This is your block":"This is not your block"}</h3><p>${way[b]}</p></div>`},
 moment:()=>{const g=P[p];return n<5?`<section class="mom shut"><button class="x" data-go="today" aria-label="Close">${ic("close")}</button>${bl(n,"full")}<div class="mt"><h2>Your bloom opens after the stage</h2><p>${n} of 5 steps done. Your flower is complete when you receive your degree.</p><button class="bt" data-go="progress">See your progress</button></div></section>`
 :`<section class="mom open" style="--H:${view.clientHeight}px"><i class="bg" aria-hidden="true"></i><i class="bg" aria-hidden="true"></i><i class="bg" aria-hidden="true"></i>${bl(5,"full")}<div class="bars" aria-hidden="true"><i></i><i></i><i></i></div><button class="hit l" data-to="-1" aria-label="Back"></button><button class="hit r" data-to="1" aria-label="Next"></button><button class="x" data-go="today" aria-label="Close">${ic("close")}</button>
 <div class="bt0"><p class="huge ${g.of.length<4?"s":""}">${g.of}</p><h2>${g.n} degrees were given on ${g.d} September.</h2><p>One of them is yours, ${g.hi}.</p></div>
 <div class="bt1"><p class="huge t">${g.seat[1]}-${g.seat[2]}</p><h2>You sat in block ${g.seat[0]}, row ${g.seat[1]}, seat ${g.seat[2]}.</h2><p>Then your name was called.</p></div>
 <div class="bt2 mt"><h2>${two(g.who).join("<br>")}</h2><p>${g.deg}</p><dl><div><dt>Day</dt><dd>${g.d} Sept 2026</dd></div><div><dt>Seat</dt><dd>${g.seat[0]}, ${g.seat[1]}-${g.seat[2]}</dd></div><div><dt>Graduate</dt><dd>1 of ${g.of}</dd></div></dl><div class="bts"><button class="bt" id="save">Save picture</button><button class="bt lt" id="share">Share</button></div><button class="tx" id="replay">Play again</button></div></section>`},
 gallery:()=>{const L=SHOTS.filter(x=>!set||x[2]==set);return `<div class="gal"><h2>Gallery</h2><div class="filt" role="group" aria-label="Show">${SHOT_SETS.map(([k,t])=>`<button data-set="${k}" aria-pressed="${k==set}">${t}</button>`).join("")}</div><div class="shots">${L.map((x,i)=>`<button data-shot="${i}" aria-label="Open: ${x[1]}"><img src="${A}gallery/${x[0]}-s.webp" alt="" style="--o:${x[3]||"50% 50%"}"></button>`).join("")}</div></div>`},
 photo:()=>{const L=SHOTS.filter(x=>!set||x[2]==set),x=L[shot=(shot+L.length)%L.length];return `<section class="photo"><button class="x" data-go="gallery" aria-label="Close">${ic("close")}</button><img src="${A}gallery/${x[0]}.webp" alt="${x[1]}"><div class="pb"><p><b>${x[1]}</b><br>${shot+1} of ${L.length}</p><button data-step="-1" aria-label="Previous">${ic("arrow_back")}</button><button data-step="1" aria-label="Next">${ic("arrow_forward")}</button></div></section>`}
};
const two=w=>[w.slice(0,w.lastIndexOf(" ")),w.slice(w.lastIndexOf(" ")+1)];
const mask=e=>e.replace(/^(..)[^@]*/,"$1•••");
const dialT=r=>r[6][1]?`<b>${r[6][0]}</b> to <b>${r[6][1]}</b>`:`from <b>${r[6][0]}</b>`;
const nextStop=()=>P[p].d==v?Math.min(n-1,3):0;
function stops(){const g=DAY[v];return [[g.reg,"10 to 3:30","Register in person","A.P.J. Abdul Kalam Block, rooms 205 and 206. Collect your uttariya.",[10,11,12,1,2,3],[10,15.5],["10 am","3:30 pm"]],[g.reh,"5:30 pm","Rehearsal","Convocation Hall. Compulsory if you are attending.",[5],[5.5],["5:30 pm"]],[g.short,"8:45 to 9:45","Doors open","Convocation Hall. Bring your pass.",[9],[8.75,9.75],["8:45 am","9:45 am"]],[g.short,"After 9:45","Ceremony","The oath, the degrees and medals, and the address by "+GUESTS[v][0][1]+".",[10,11,12],[9.75],["9:45 am"]],[g.short,"3:30 to 5:30","Missed certificates","Academic Affairs Office.",[4,5],[3.5,5.5],["3:30 pm","5:30 pm"]]]}
const ring=()=>{const r=stops()[stop];mountRing($("#dial"),r[4],...r[5]);$("#dialT").innerHTML=dialT(r)};

const T=[["today","home","Today"],["schedule","calendar_today","Schedule"],["guide","checklist","Guide"],["pass","confirmation_number","Pass"],["gallery","photo_library","Gallery"]];
const HOME={progress:"today",seat:"pass"},BARE=["welcome","signin","code","hello","moment","photo"],OUT=["welcome","signin","code"];
function draw(focus){clearInterval(tick);clearTimeout(draw.t);clearTimeout(tell.t);delete scr.dataset.beat;$(".mail")?.remove();
 /* Schedule and Guide take the colours of the day on show; every other screen takes the graduate's own */
 const look=(s=="schedule"||s=="guide")&&v!=P[p].d?(v==19?"b":"m"):OUT.includes(s)?"b":p;
 scr.dataset.p=look;scr.dataset.s=s;scr.dataset.n=n;scr.classList.remove("bright","past");$("#clk").textContent=OUT.includes(s)||s=="hello"?"10:05":NOW[n];
 view.innerHTML=V[s]();view.scrollTop=0;mountDomes();
 $$("[data-bloom]").forEach(e=>mountBloom(e,s=="signin"||s=="code"?"b":p,+e.dataset.bloom));
 if(fresh){$("#view .blm.mid")?.classList.add("fresh");fresh=0}
 if(s=="schedule")ring();if(s=="code")begin();if(s=="moment"&&n==5)tell(0);if(s=="hello")draw.t=setTimeout(()=>s=="hello"&&enter(),2600);
 const tb=$("#tabs"),cur=HOME[s]||s;tb.hidden=BARE.includes(s);tb.innerHTML=T.map(t=>`<button data-go="${t[0]}" ${cur==t[0]?'aria-current="page"':""}><span>${ic(t[1])}</span>${t[2]}</button>`).join("");
 $("#sP").innerHTML=Object.entries(P).map(([k,x])=>`<button data-prog="${k}" aria-pressed="${k==p}">${x.n}</button>`).join("");
 $("#sN").innerHTML=["Signed in","Registered","Rehearsed","In the hall","Degree received"].map((t,i)=>`<button data-n="${i+1}" aria-pressed="${n==i+1}">${t}</button>`).join("");
 $("#sS").innerHTML=[["welcome","","Welcome"],["signin","","Sign in"],["code","","Code"],...T,["progress","","Progress"],["seat","","Seat"],["moment","","Bloom"]].map(t=>`<button data-go="${t[0]}" aria-pressed="${s==t[0]}">${t[2]}</button>`).join("");
 if(focus)view.focus({preventScroll:true})}
const url=()=>`${location.pathname}${location.search}#${OUT.includes(s)?s:`${p}-${s}-${n}`}`;
/* push keeps Android's back button working; replace is for changes that are not a new place */
function go(to,keep){s=to;block=null;history[keep?"replaceState":"pushState"](null,"",url());draw(1)}
function enter(){s="today";history.replaceState(null,"",url());draw(1)}
function who(k){p=k;v=P[k].d;gday=null;stop=null;block=null}
function snack(t){$(".snack")?.remove();const e=document.createElement("div");e.className="snack";e.setAttribute("role","status");e.textContent=t;scr.append(e);setTimeout(()=>e.remove(),2600)}

/* the bloom story moves on by itself, or with a tap on either side. Holding a finger down pauses it. */
function tell(k){beat=k;const m=$(".mom.open");if(!m)return;m.dataset.beat=scr.dataset.beat=k;m.style.setProperty("--H",view.clientHeight+"px");
 [0,1,2].forEach(i=>$(".bt"+i,m).inert=i!=k);$(".hit.l",m).hidden=!k;$(".hit.r",m).hidden=k>1;
 $$(".bars i",m).forEach((e,i)=>{e.className=i<k||k==2||calm.matches&&i==k?"fin":"";if(i==k&&k<2&&!calm.matches){void e.offsetWidth;e.className="run"}});
 clearTimeout(tell.t);if(k<2&&!calm.matches){tell.left=4800;tell.at=Date.now();tell.t=setTimeout(()=>tell(k+1),tell.left)}}
view.addEventListener("pointerdown",()=>{if(s=="moment"&&n==5&&beat<2&&!calm.matches){clearTimeout(tell.t);tell.left-=Date.now()-tell.at;$(".mom").classList.add("hold")}});
["pointerup","pointercancel","pointerleave"].forEach(e=>view.addEventListener(e,()=>{const m=$(".mom.hold");if(!m)return;m.classList.remove("hold");tell.at=Date.now();const k=beat;clearTimeout(tell.t);tell.t=setTimeout(()=>tell(k+1),Math.max(300,tell.left))}));

/* sign in */
const bad=(id,t)=>{const i=$("#"+id);$("#"+id+"E").textContent=t;i.toggleAttribute("aria-invalid",!!t);i.closest(".fd").classList.toggle("bad",!!t);return !!t};
function checkIn(){const no=$("#no").value.replace(/\s/g,""),em=$("#em").value.trim().toLowerCase();form={no:$("#no").value,em:$("#em").value};
 const k=Object.keys(P).find(k=>P[k].no==no),e1=bad("no",!/^\d{8}$/.test(no)?"Enter the 8 digits of your enrolment number.":!k?"We cannot find this number. Check the digits and try again.":""),
 e2=bad("em",!/^\S+@\S+\.\S+$/.test(em)?"Enter your full email, like name@example.com.":k&&P[k].em!=em?"This email does not match the number. Use the one you registered with.":"");
 if(e1)return $("#no").focus();if(e2)return $("#em").focus();who(k);n=1;go("code")}
function begin(){let left=30;const b=$("#again"),i=$("#otp");code=String(1e5+Math.floor(Math.random()*9e5));
 const show=()=>{b.disabled=left>0;b.textContent=left>0?`New code in 0:${String(left).padStart(2,"0")}`:"Send a new code"};show();clearInterval(tick);tick=setInterval(()=>{left--;show();if(left<=0)clearInterval(tick)},1000);
 $(".mail")?.remove();clearTimeout(begin.t);begin.t=setTimeout(()=>{if(s!="code")return;const m=document.createElement("button");m.className="mail";m.dataset.code=code;m.innerHTML=`${ic("mail")}<span><b>Your code is ${code.slice(0,3)} ${code.slice(3)}</b>Convocation 2026. Tap to fill it in.</span>`;m.setAttribute("aria-live","polite");scr.append(m)},900);i.focus({preventScroll:true})}
function cells(){const i=$("#otp");i.value=i.value.replace(/\D/g,"").slice(0,6);$$(".cells span").forEach((c,k)=>{c.textContent=i.value[k]||"";c.classList.toggle("at",k==Math.min(i.value.length,5))})}
function checkCode(){const i=$("#otp");if(i.value.length<6)return bad("otp","Enter all 6 digits."),i.focus();
 if(i.value!=code){bad("otp","That code is not right. Check the email and try again.");i.value="";cells();return i.focus()}
 clearInterval(tick);s="hello";history.replaceState(null,"",url());draw(1)}
view.addEventListener("submit",e=>{e.preventDefault();e.target.id=="fIn"?checkIn():checkCode()});
view.addEventListener("input",e=>{const i=e.target;if(i.id=="otp"){cells();bad("otp","");if(i.value.length==6)checkCode()}else if(i.id=="no"||i.id=="em")bad(i.id,"")});

/* the bloom as a picture, drawn at 1080 x 1350 */
async function picture(){const g=P[p],c=document.createElement("canvas"),x=c.getContext("2d"),W=c.width=1080,H=c.height=1350,m=p=="m",load=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u});
 const glow=(cx,cy,rx,ry,col)=>{x.save();x.translate(cx*W,cy*H);x.scale(rx*W,ry*H);const q=x.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,col);q.addColorStop(1,col+"00");x.fillStyle=q;x.fillRect(-9,-9,18,18);x.restore()},base=(...L)=>{const q=x.createLinearGradient(0,0,0,H);L.forEach(a=>q.addColorStop(...a));x.fillStyle=q;x.fillRect(0,0,W,H)};
 if(m){base([0,"#F0E100"],[1,"#F0E100"]);glow(-.08,.6,.9,.34,"#FFF8A6");glow(1.06,.04,.96,.48,"#B27FFF")}
 else if(p=="d"){base([0,"#170F2A"],[.6,"#18102B"],[1,"#2B1A55"]);glow(-.1,.64,.9,.34,"#5B34B8");glow(1.04,.06,.9,.44,"#683EC6")}
 else{base([0,"#452982"],[.88,"#170F2A"]);glow(1,.74,.8,.3,"#5B34B8");glow(-.12,.58,1.1,.42,"#834DFB");glow(1.04,.08,.9,.46,"#B27FFF")}
 const v=$(".blm.full svg").cloneNode(true),z=1180;v.setAttribute("xmlns","http://www.w3.org/2000/svg");v.setAttribute("width",z);v.setAttribute("height",z);v.setAttribute("fill",m?"#18102B":"#F0E100");x.drawImage(await load("data:image/svg+xml,"+encodeURIComponent(v.outerHTML)),1020-z/2,330-z/2,z,z);
 const w=await load(A+`wordmark${m?"-night":""}.svg`);await document.fonts.load("500 64px Montserrat");x.fillStyle=m?"#18102B":"#fff";x.font="500 148px Montserrat";x.letterSpacing="-8px";two(g.who).forEach((t,i)=>x.fillText(t,64,918+i*138));x.font="500 44px Montserrat";x.letterSpacing="-.7px";x.fillText(g.deg,70,1134);x.fillRect(70,1172,940,2);[["Day",g.d+" Sept 2026",70],["Seat",g.seat[0]+", "+g.seat[1]+"-"+g.seat[2],440],["Graduate","1 of "+g.of,740]].forEach(([a,b,X])=>{x.font="400 26px Montserrat";x.letterSpacing="0px";x.fillText(a,X,1218);x.font="500 40px Montserrat";x.letterSpacing="-1.2px";x.fillText(b,X,1268)});x.drawImage(w,72,72,330,330*1710/10107);
 return new Promise(r=>c.toBlob(r,"image/png"))}

document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.go)go(d.go);else if(d.prog){who(d.prog);if(OUT.includes(s))s="today";go(s,1)}
 else if(d.n){const up=+d.n==n+1;n=+d.n;stop=null;fresh=up;if(OUT.includes(s))s="today";go(s,1);if(up&&s=="progress")snack(STEPS()[n-1].t+(n==2?": process complete":": complete"))}
 else if(d.fill){$("#no").value=P[d.fill].no;$("#em").value=P[d.fill].em;bad("no","");bad("em","");$('#fIn [type=submit]').focus()}
 else if(d.code){$("#otp").value=d.code;cells();b.remove();setTimeout(()=>s=="code"&&checkCode(),350)}
 else if(d.in)enter();
 else if(d.to){const t=beat+ +d.to;if(t>=0&&t<3)tell(t)}else if(b.id=="replay")tell(0);
 else if(b.id=="again"){bad("otp","");$("#otp").value="";cells();begin()}
 else if(b.id=="out"){form={no:"",em:""};go("welcome")}
 else if(d.v){v=+d.v;stop=null;draw();$(`[data-v="${v}"]`).focus()}
 else if(d.stop){stop=+d.stop;$$("[data-stop]").forEach((x,i)=>x.setAttribute("aria-pressed",i==stop));ring()}
 else if(d.day){gday=+d.day;$("#gu").innerHTML=guests();$(`[data-day="${gday}"]`).focus()}
 else if(d.set!=null){set=d.set;draw();$(`[data-set="${set}"]`).focus()}
 else if(d.shot){shot=+d.shot;go("photo")}else if(d.step){shot+=+d.step;draw();$(`[data-step="${d.step}"]`).focus()}
 else if(d.b){block=d.b;const y=view.scrollTop;view.innerHTML=V.seat();$$("#view>*").forEach(x=>x.style.animation="none");view.scrollTop=y;$(`[data-b=${d.b}]`).focus()}
 else if(b.id=="bright"){const on=scr.classList.toggle("bright");b.setAttribute("aria-pressed",on);b.textContent=on?"Back to normal":"Brighten"}
 else if(b.id=="save"){try{const f=await picture(),a=document.createElement("a");a.href=URL.createObjectURL(f);a.download="convocation-2026-bloom.png";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);snack("Picture saved.")}catch{snack("Could not save the picture. Try again.")}}
 else if(b.id=="share"){const t=`${P[p].who}, ${P[p].deg}. IIT Roorkee Convocation 2026.`;try{const f=new File([await picture()],"convocation-2026-bloom.png",{type:"image/png"});if(matchMedia("(pointer:coarse)").matches&&navigator.canShare?.({files:[f]}))await navigator.share({files:[f],text:t});else{await navigator.clipboard.writeText(t);snack("Copied. Paste it anywhere.")}}catch(x){if(x.name!="AbortError")snack("Sharing works on a phone.")}}});
view.addEventListener("scroll",()=>{const h=$("#view>.field.hd");scr.classList.toggle("past",!!h&&view.scrollTop>h.offsetHeight-32||!h&&view.scrollTop>24)});
view.addEventListener("change",e=>{const c=e.target.dataset.c;if(c!=null)e.target.checked?packed.add(+c):packed.delete(+c)});
function route(){const m=location.hash.match(/^#(?:([bmd])-)?(\w+)(?:-([1-5]))?$/);if(m&&V[m[2]]&&(m[1]||OUT.includes(m[2]))){if(m[1]&&m[1]!=p)who(m[1]);s=m[2]=="hello"?"today":m[2];if(m[3])n=+m[3]}else s="welcome";if(m&&m[1])v=s=="schedule"||s=="guide"?v:P[p].d;draw()}
addEventListener("hashchange",route);route();
