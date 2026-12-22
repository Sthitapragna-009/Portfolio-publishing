/* Draws the identity's own dome artwork on a canvas, opening leaf by leaf from the clock.
   <canvas data-dome data-leaf="#F5F3FF"></canvas>  Needs dome-data.js first.
   data-cut="380.9" ends the building in a straight line there, the middle of its second-last row of flowers. */
(function(){
  const D=window.DOME; if(!D) return;
  const calm=matchMedia("(prefers-reduced-motion: reduce)");
  const leaves=D.leaves.map(([x,y,d])=>({x,y,p:new Path2D(d),r:Math.hypot(x-D.face[0],y-D.face[1]),lit:0}));
  const far=Math.max(...leaves.map(l=>l.r)), gold=D.gold.split(/(?=M)/).map(s=>new Path2D(s));
  const ease=t=>1-Math.pow(1-t,4);
  function mount(c){
    const H=+c.dataset.cut||D.h, g=c.getContext("2d"), leaf=c.dataset.leaf||"#F5F3FF", lit=c.dataset.lit||"#F0E100";
    /* "#834DFB,#170F2A" paints the gradient of Asset 3 across the building, left to right */
    const paint=v=>{const s=v.split(",");if(s.length<2)return v;const q=g.createLinearGradient(0,0,D.w,0);s.forEach((x,i)=>q.addColorStop(i/(s.length-1),x));return q}, body=paint(leaf), mark=paint(c.dataset.mark||lit);
    let k=1,t0=null,raf=0,ptr=null,done=calm.matches||c.dataset.still!=null;
    c.style.aspectRatio=D.w+"/"+H;
    function size(){const w=c.clientWidth;if(!w)return;const r=Math.min(devicePixelRatio||1,2);c.width=Math.round(w*r);c.height=Math.round(w*r*H/D.w);k=c.width/D.w;kick()}
    function frame(now){
      raf=0; if(t0===null&&!done)t0=now; const t=done?9e9:now-t0; let busy=false;
      g.setTransform(k,0,0,k,0,0); g.clearRect(0,0,D.w,D.h);
      for(const l of leaves){
        const s=done?1:ease(Math.min(1,Math.max(0,(t-150-l.r/far*1100)/700))); if(s<1)busy=true; if(s<=0)continue;
        const want=ptr&&Math.hypot(l.x-ptr[0],l.y-ptr[1])<26?1:0;
        if(l.lit!==want){l.lit+=(want-l.lit)*(want?.35:.05);if(Math.abs(want-l.lit)<.02)l.lit=want;else busy=true}
        g.save(); if(s<1){g.translate(l.x,l.y);g.scale(s,s);g.translate(-l.x,-l.y)}
        g.fillStyle=g.strokeStyle=body;g.lineWidth=.3;g.fill(l.p);g.stroke(l.p); if(l.lit>0){g.globalAlpha=l.lit;g.fillStyle=lit;g.fill(l.p)} g.restore();
      }
      const f=done?1:ease(Math.min(1,t/500));
      g.save();g.translate(D.face[0],D.face[1]);g.scale(f,f);g.translate(-D.face[0],-D.face[1]);
      /* the clock is an opening: whatever is behind the building shows through */
      g.globalCompositeOperation="destination-out";g.beginPath();g.arc(D.face[0],D.face[1],D.face[2],0,7);g.fill();g.globalCompositeOperation="source-over";g.fillStyle=mark;gold.forEach(p=>g.fill(p));g.restore();
      if(!busy)done=true; if(busy)kick();
    }
    function kick(){if(!raf)raf=requestAnimationFrame(frame)}
    c.replay=()=>{if(calm.matches)return;done=false;t0=null;kick()};
    if(!calm.matches&&matchMedia("(hover:hover)").matches){
      c.addEventListener("pointermove",e=>{const b=c.getBoundingClientRect();ptr=[(e.clientX-b.left)/b.width*D.w,(e.clientY-b.top)/b.height*H];kick()});
      c.addEventListener("pointerleave",()=>{ptr=null;kick()});
    }
    new ResizeObserver(size).observe(c); size();
  }
  const all=()=>document.querySelectorAll("canvas[data-dome]").forEach(c=>{if(!c._d){c._d=1;mount(c)}});
  window.mountDomes=all; document.readyState==="loading"?addEventListener("DOMContentLoaded",all):all();
})();
/* Clock ring: lights the given hours using the identity's own pips. With from and to (10, 15.5) it also
   draws a band around them for the exact time, half hours included; from alone marks a start. */
window.mountRing=function(el,hours,from,to){
  const R=window.RING; if(!R)return;
  if(!el.firstChild)el.innerHTML='<svg viewBox="'+R.box+'" aria-hidden="true">'+Object.entries(R.pips).map(([h,d])=>'<g data-h="'+h+'">'+d+'</g>').join("")+"</svg>";
  const v=el.firstChild;v.querySelectorAll(".span").forEach(x=>x.remove());
  if(from!=null){const C=71.24,r=80,at=t=>{const a=t*Math.PI/6;return [(C+r*Math.sin(a)).toFixed(2),(C-r*Math.cos(a)).toFixed(2)]},a=at(from),b=at(to==null?from:to);
    v.setAttribute("viewBox","-14 -14 170.5 170.5");
    v.insertAdjacentHTML("beforeend",(to==null?"":'<path class="span" d="M'+a+"A"+r+" "+r+" 0 "+(to-from>6?1:0)+" 1 "+b+'" style="fill:none;stroke:var(--on);stroke-width:3.5"/>')+[a,b].map(p=>'<circle class="span" cx="'+p[0]+'" cy="'+p[1]+'" r="5.5" style="fill:var(--on)"/>').join(""))}
  el.querySelectorAll("[data-h]").forEach(p=>p.classList.toggle("on",hours.includes(+p.dataset.h)));
};
