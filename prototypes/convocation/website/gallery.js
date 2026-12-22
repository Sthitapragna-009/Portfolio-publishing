const $=s=>document.querySelector(s),D="../shared/gallery/";let set="",now=0,list=[];
const tog=$("#tog"),links=$("#links");tog.onclick=()=>{const o=links.classList.toggle("open");tog.setAttribute("aria-expanded",o);tog.textContent=o?"Close":"Menu"};
function draw(){list=SHOTS.filter(s=>!set||s[2]===set);$("#filt").innerHTML=SHOT_SETS.map(([k,n])=>`<button data-k="${k}" aria-pressed="${k===set}">${n}</button>`).join("");
  $("#shots").innerHTML=list.map((s,i)=>`<button data-i="${i}" aria-label="Open: ${s[1]}"><img src="${D+s[0]}-s.webp" alt="" ${i>5?'loading="lazy"':""} style="--o:${s[3]||"50% 50%"}"></button>`).join("")}
$("#filt").onclick=e=>{const b=e.target.closest("button");if(!b)return;set=b.dataset.k;draw();$(`#filt [data-k="${set}"]`).focus()};
const v=$("#view");function show(i){now=(i+list.length)%list.length;const s=list[now];$("#vi").src=D+s[0]+".webp";$("#vi").alt=s[1];$("#vt").innerHTML=`${s[1]}<span>${now+1} of ${list.length}</span>`}
$("#shots").onclick=e=>{const b=e.target.closest("button");if(b){show(+b.dataset.i);v.showModal()}};
$("#vp").onclick=()=>show(now-1);$("#vn").onclick=()=>show(now+1);$("#vx").onclick=()=>v.close();
v.onkeydown=e=>{if(e.key==="ArrowRight")show(now+1);if(e.key==="ArrowLeft")show(now-1)};v.onclose=()=>$(`[data-i="${now}"]`)?.focus();draw();
