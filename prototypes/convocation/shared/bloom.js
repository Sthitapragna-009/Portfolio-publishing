/* The degree's own flower, unchanged, in one flat colour. mountBloom(el, "b", 3) fills three fifths of its petals,
   clockwise from the top, and leaves the rest faint. At 5 the flower is whole. Needs bloom-data.js. */
(function(){
  window.mountBloom=function(el,p,done){
    const f=window.BLOOM&&BLOOM[p]; if(!f)return;
    const [x,y,w,h]=f.box,cx=x+w/2,cy=y+h/2;
    el.innerHTML='<svg class="bloom" viewBox="'+f.box.join(" ")+'" fill="currentColor" aria-hidden="true">'+f.d.map(d=>'<path d="'+d+'"/>').join("")+"</svg>";
    const L=[...el.querySelectorAll("path")].map(e=>{const b=e.getBBox(),dx=b.x+b.width/2-cx,dy=b.y+b.height/2-cy;return {e,mid:Math.hypot(dx,dy)<w*.06,a:(Math.atan2(dx,-dy)+Math.PI*2+.01)%(Math.PI*2)}});
    const ring=L.filter(o=>!o.mid).sort((a,b)=>a.a-b.a),to=Math.round(ring.length*done/5),from=Math.round(ring.length*(done-1)/5);
    L.forEach(o=>{if(o.mid&&done)o.e.classList.add("on")});
    ring.forEach((o,i)=>{o.e.style.setProperty("--i",i);if(i<to)o.e.classList.add("on");if(i>=from&&i<to)o.e.classList.add("last")});
    el.querySelectorAll("path:not(.on)").forEach(e=>e.setAttribute("fill-opacity",".2"));
  };
})();
