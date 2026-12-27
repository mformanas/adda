// Tap the peg board and it plays: fruit jump, the skunk goes for a stroll, the star spins, and the holes ripple.
(function () {
  const A = window.Picnic, K = window.Kit, brd = document.querySelector('#brd'), pick = a => a[Math.floor(Math.random() * a.length)];
  document.head.insertAdjacentHTML('beforeend', `<style>#brd{cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
  #brd .hole,#brd .star,#brd .wig{transform-box:fill-box;transform-origin:50% 50%}#brd .wig{transform-origin:50% 100%}#brd .hole{pointer-events:none}
  .bsay{position:fixed;z-index:30;pointer-events:none;padding:7px 13px;border-radius:18px;background:var(--ink);color:#fff;font:700 16px/1.2 var(--disp);box-shadow:0 0 0 3px #fff,0 6px 14px rgb(34 49 92/.3);white-space:nowrap}</style>`);
  const NS = 'http://www.w3.org/2000/svg', near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function say(x, y, m) {
    document.querySelectorAll('.bsay').forEach(e => e.remove());
    const s = document.createElement('div'); s.className = 'bsay'; s.textContent = m; document.body.appendChild(s);
    s.style.left = Math.max(8, Math.min(innerWidth - s.offsetWidth - 8, x - s.offsetWidth / 2)) + 'px'; s.style.top = Math.max(8, y - 58) + 'px';
    if (K.reduce()) return setTimeout(() => s.remove(), 1800);
    s.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .12 }, { transform: 'none', offset: .8, opacity: 1 }, { transform: 'translateY(-14px)', opacity: 0 }], { duration: 1900, easing: 'ease-out' }).onfinish = () => s.remove();
  }
  function fruit(svg, p, x, y) {
    const { names, score } = A.board, left = 121 - score[p], n = names[p];
    say(x, y, left <= 0 ? `${n} made it!` : pick([`${n}: ${left} to go`, `${left} more, ${n}!`, score[p] < 91 && score[p] > 0 ? `${91 - score[p]} more to dodge the skunk` : `${n} is on ${score[p]}`]));
    if (K.reduce()) return;
    svg.querySelector('#peg' + p + ' .wig').animate(pick([
      [{ transform: 'none' }, { transform: 'scale(1.3,.7)', offset: .15 }, { transform: 'translateY(-20px) scale(1.5) rotate(180deg)', offset: .5 }, { transform: 'rotate(360deg) scale(1.3,.7)', offset: .82 }, { transform: 'rotate(360deg)' }],
      [0, -28, 24, -18, 12, 0].map(r => ({ transform: `rotate(${r}deg) scale(1.45)` })).concat({ transform: 'none' }),
      [{ transform: 'none' }, { transform: 'translateY(-15px) scale(1.4)' }, { transform: 'scale(1.35,.7)' }, { transform: 'translateY(-9px) scale(1.2)' }, { transform: 'none' }]]), { duration: 850, easing: 'ease-in-out' });
  }
  let strolling = false;
  function skunk(svg, x, y) {
    say(x, y, pick(['Pee-yew!', 'Stay above 91!', 'Just passing through', 'Got any snacks?', 'Smells like trouble']));
    if (K.reduce() || strolling) return; strolling = true;
    const g = svg.querySelector('.skk'), f = [], far = -110, [sx, sy] = A.board.skunkAt;
    for (let i = 0; i <= 8; i++) f.push({ transform: `translate(${far * i / 8}px,${i % 2 ? -5 : 0}px)` });
    for (let i = 7; i >= 0; i--) f.push({ transform: `translate(${far * i / 8}px,${i % 2 ? -5 : 0}px)` });
    g.parentNode.appendChild(g); g.animate(f, { duration: 2300, easing: 'linear' }).onfinish = () => { strolling = false; }; setTimeout(() => { strolling = false; }, 2500);
    for (let i = 0; i < 6; i++) { // little puffs left behind
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', sx - 6 - i * 17); c.setAttribute('cy', sy - 6); c.setAttribute('r', 5); c.setAttribute('fill', '#8fc96b'); c.setAttribute('opacity', 0); c.style.cssText = 'transform-box:fill-box;transform-origin:50% 50%'; svg.insertBefore(c, g);
      c.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: .8, transform: 'scale(1)', offset: .3 }, { opacity: 0, transform: 'translateY(-14px) scale(1.9)' }], { duration: 1100, delay: 150 + i * 150 }).onfinish = () => c.remove();
    }
  }
  function ripple(svg, pt) {
    if (K.reduce()) return;
    svg.querySelectorAll('.hole').forEach(h => {
      const d = near(pt, [+h.getAttribute('cx'), +h.getAttribute('cy')]); if (d > 95) return;
      h.animate([{ transform: 'none' }, { transform: `translateY(-3px) scale(${(2.3 - d / 90).toFixed(2)})`, offset: .4 }, { transform: 'none' }], { duration: 420, delay: d * 4.5, easing: 'ease-out' });
    });
    // any fruit the wave reaches gets a bounce
    A.board.score.forEach((s, p) => { const d = near(pt, A.hole(p, s, A.board.score.length)); if (d < 95) svg.querySelector('#peg' + p + ' .wig').animate([{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-10deg)' }, { transform: 'scale(1.15,.85)' }, { transform: 'none' }], { duration: 480, delay: d * 4.5 }); });
  }
  brd.addEventListener('click', e => {
    const svg = brd.querySelector('.pegs'); if (!svg || !A.board) return;
    const m = svg.getScreenCTM(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), pt = [q.x, q.y], n = A.board.score.length;
    const pegs = A.board.score.map((s, p) => { const [x, y] = A.hole(p, s, n); return [near(pt, [x, y - 6]), p]; }).sort((a, b) => a[0] - b[0])[0];
    if (pegs[0] < 15) fruit(svg, pegs[1], e.clientX, e.clientY);
    else if (near(pt, A.board.skunkAt) < 21) skunk(svg, e.clientX, e.clientY);
    else if (near(pt, A.hole(0, 121, n)) < 18) {
      say(e.clientX, e.clientY, pick(['First one here wins!', 'The finish line', 'Make a wish'])); const st = svg.querySelector('.star');
      if (!K.reduce()) st.animate([{ transform: 'none' }, { transform: 'rotate(360deg) scale(1.9)' }, { transform: 'rotate(720deg)' }], { duration: 900, easing: 'ease-in-out' });
      const o = document.createElement('i'); o.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;width:0;height:0`; document.body.appendChild(o); K.burst(o, [0, 1, 2].map(i => A.fruit(i)), 9); o.remove();
    } else ripple(svg, pt);
  });
})();
