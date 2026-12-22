(() => {
  const track = document.querySelector('.show-track');
  const dots = [...document.querySelectorAll('.show-dots button')];
  function update() {
    const current = Math.round(track.scrollLeft / track.clientWidth);
    dots.forEach((dot,i) => dot.setAttribute('aria-current',String(i===current)));
  }
  function go(i) {
    track.scrollTo({left:i*track.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>go(i)));
  track.closest('.showcase').addEventListener('keydown', e=>{
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const i=(Math.round(track.scrollLeft / track.clientWidth)+(e.key==='ArrowRight'?1:-1)+dots.length)%dots.length;
    (e.target.closest('button')?dots[i]:track.children[i]).focus({preventScroll:true});
    go(i);
  });
  track.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  update();
})();