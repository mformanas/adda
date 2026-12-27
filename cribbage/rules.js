// The rules card, shared by the phone game and the in-person peg board. Any [data-rules] button opens it, on Scoring first.
(function () {
  const A = window.Picnic, $ = s => document.querySelector(s);
  const row = (cards, name, pts, sub) => `<li><span class="rc">${cards.split(' ').filter(Boolean).map(c => A.card(c)).join('')}</span><span class="rn">${name}${sub ? `<small>${sub}</small>` : ''}</span><b>${pts}</b></li>`;
  document.head.insertAdjacentHTML('beforeend', `<style>
  .rules{padding:0;display:flex;flex-direction:column;max-height:calc(100dvh - 32px);overflow:hidden}
  .rules header{padding:18px 20px 12px;display:grid;gap:12px}.rules h3{margin:0}
  .rt{display:flex;gap:4px;padding:4px;border-radius:14px;background:#eef3fc}.rt button{flex:1;border:0;background:none;border-radius:10px;min-height:40px;font-weight:700;font-size:15px;color:var(--mut)}.rt button[aria-selected=true]{background:var(--ink);color:#fff}
  .rb{overflow-y:auto;padding:0 20px 8px;flex:1}.rb h4{margin:14px 0 2px;font:700 18px/1.2 var(--disp)}.rb>div>h4:first-child{margin-top:2px}.rb p{margin:0 0 4px;font-size:14px}
  .rb ul{list-style:none;margin:0;padding:0}.rs li{display:grid;grid-template-columns:104px minmax(0,1fr) auto;gap:12px;align-items:center;padding:8px 0;border-top:2px solid #e8eef8}.rs li:first-child{border-top:0}
  .rc{display:flex}.rc .card{--cw:30px;margin-left:-6px}.rc .card:first-child{margin-left:0}.rn{font-weight:700;line-height:1.25}.rn small{display:block;font-weight:500;font-size:13px;color:var(--mut)}.rs li>b{font:700 23px/1 var(--disp);text-align:right}
  .rh li{padding:8px 0;font-size:15px}.rh b{font-family:var(--disp)}
  .rules footer{padding:12px 20px 18px}.rules footer .btn{width:100%}</style>`);
  document.body.insertAdjacentHTML('beforeend', `<div class="modal" id="hdlg" hidden role="dialog" aria-modal="true" aria-labelledby="ht"><div class="box rules">
  <header><h3 id="ht">Cribbage rules</h3><div class="rt" role="tablist"><button role="tab" data-t="0" aria-controls="r0" aria-selected="true">Scoring</button><button role="tab" data-t="1" aria-controls="r1" aria-selected="false">How to play</button></div></header>
  <div class="rb"><div id="r0" role="tabpanel">
    <h4>Counting a hand</h4><p>Your four cards plus the starter. A card can score in more than one group. Ace is 1; J, Q and K are 10.</p><ul class="rs">
    ${row('7S 8H', 'Cards adding to 15', 2, 'Every different combination')}${row('9H 9C', 'Pair', 2)}${row('6S 6H 6D', 'Three of a kind', 6)}${row('4S 4H 4C 4D', 'Four of a kind', 12)}${row('3D 4S 5H', 'Run of 3 or more', 3, '1 point per card, so a run of 5 is 5. Any suits')}${row('2H 6H 9H 13H', 'Flush in your hand', 4, '5 if the starter matches too. The crib needs all five')}${row('11D 5D', 'Jack of the starter’s suit', 1, 'Called nobs')}</ul>
    <h4>While laying cards</h4><p>The player who lays the card scores.</p><ul class="rs">
    ${row('10S 5H', 'Count hits exactly 15', 2)}${row('8C 8D', 'Matching the last card', 2, 'Third in a row 6, fourth 12')}${row('5C 3H 4D', 'Last cards make a run', 3, '1 point per card, laid in any order')}${row('10H 13C 1S', 'Count hits exactly 31', 2, 'Say, 10 and K on a count of 10, then an ace')}${row('', 'Go, or the very last card', 1, 'Nobody else can play without passing 31')}</ul>
    <h4>Extras</h4><ul class="rs">${row('11S', 'Starter is a Jack', 2, 'For the dealer, straight away')}</ul><p style="padding:6px 0 4px">First to 121 wins. Under 91 is a skunk, under 61 a double skunk.</p></div>
  <div id="r1" role="tabpanel" hidden><ul class="rh">
    <li><b>Deal.</b> Six cards each with 2 players. With 3, five each and one to the crib.</li>
    <li><b>Fill the crib.</b> Throw two cards each, or one each with 3 players. The crib is an extra hand for the dealer.</li>
    <li><b>Turn up the starter.</b> One card that counts in every hand.</li>
    <li><b>Lay cards.</b> Starting left of the dealer, take turns laying a card and adding up, never past 31. If you can’t play, say “go”. After 31 or a go, start again from 0.</li>
    <li><b>Count hands.</b> Left of the dealer counts first, the dealer last, then the crib. The order matters near 121. On phones you count your own, and someone else checks it.</li>
    <li><b>Skunks.</b> Lose with under 91 and you’re skunked, under 61 is a double skunk. The scoreboard counts who skunked whom.</li>
    <li><b>Pass the deal.</b> The next player deals, until someone reaches 121.</li></ul></div></div>
  <footer><button class="btn go" data-rclose>Got it</button></footer></div></div>`);
  const d = $('#hdlg'), tab = i => { d.querySelectorAll('[data-t]').forEach((b, k) => b.setAttribute('aria-selected', k === i)); $('#r0').hidden = i !== 0; $('#r1').hidden = i !== 1; d.querySelector('.rb').scrollTop = 0; };
  let from = null; const close = () => { if (d.hidden) return; d.hidden = true; if (from) from.focus(); };
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-rules]'), t = e.target.closest('[data-t]');
    if (o) { from = o; d.hidden = false; tab(0); d.querySelector('[data-rclose]').focus({ preventScroll: true }); }
    else if (t && d.contains(t)) tab(+t.dataset.t);
    else if (e.target === d || e.target.closest('[data-rclose]')) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();
