// Things every cribbage page needs: storage, the Google Sheet connection, toasts and fruit confetti.
(function () {
  const $ = s => document.querySelector(s), API = ((window.SCORE_CONFIG || {}).apiUrl || '').trim();
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0'), day = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  async function send(url, opt) { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 30000); try { return await (await fetch(url, { ...opt, signal: ac.signal })).json(); } finally { clearTimeout(t); } }
  const get = q => send(API + (API.includes('?') ? '&' : '?') + new URLSearchParams({ ...q, t: Date.now() }));
  const post = body => send(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
  let tt;
  function toast(m, btn, fn) {
    const t = $('#toast'); t.textContent = ''; const s = document.createElement('span'); s.textContent = m; t.appendChild(s);
    if (btn) { const b = document.createElement('button'); b.textContent = btn; b.onclick = () => { fn(); t.classList.remove('on'); }; t.appendChild(b); }
    t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), btn ? 6000 : Math.max(3500, m.length * 65));
  }
  function burst(el, arts, n = 14) {
    if (reduce() || !el) return; const q = el.getBoundingClientRect();
    for (let k = 0; k < n; k++) {
      const s = document.createElement('i'); s.className = 'bit'; s.innerHTML = arts[k % arts.length]; s.style.left = q.left + q.width / 2 - 13 + 'px'; s.style.top = q.top + q.height / 2 - 13 + 'px'; document.body.appendChild(s);
      const a = -Math.PI * Math.random(), v = 70 + Math.random() * 150, x = Math.cos(a) * v, y = Math.sin(a) * v, r = Math.random() * 500 - 250;
      s.animate([{ transform: 'scale(.3)' }, { transform: `translate(${x}px,${y}px) rotate(${r / 2}deg)`, offset: .45, easing: 'ease-in' }, { transform: `translate(${x * 1.5}px,${y + 320}px) rotate(${r}deg)`, opacity: .9 }], { duration: 1300 + Math.random() * 500, easing: 'ease-out' }).onfinish = () => s.remove();
    }
  }
  // per-dashboard keys; the passcode key is shared with the other Adda games
  const keys = id => ({ cache: 'st-cache-' + id, queue: 'st-queue-' + id, key: 'st-key-' + id, info: 'adda-board-' + id, seat: 'cb-me-' + id });
  window.Kit = { $, API, ls, esc, day, reduce, get, post, toast, burst, keys };
})();
