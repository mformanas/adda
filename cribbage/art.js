// The picnic: fruit pegs, basket, skunk, the 121-hole peg board and the cards.
(function (root) {
  const INK = '#22315c';
  const FRUIT = [
    // strawberry
    `<path d="M12 22C6.500 19 3 13.500 4 9.500 4.800 6.500 8 6 12 7.500 16 6 19.200 6.500 20 9.500 21 13.500 17.500 19 12 22Z" fill="#e5484d" stroke="${INK}" stroke-width="1.500"/><path d="M12 8C9.500 8.500 7.500 7.500 6.500 5.500 8.500 5 10 5 11 5.500L12 2.500 13 5.500C14 5 15.500 5 17.500 5.500 16.500 7.500 14.500 8.500 12 8Z" fill="#4fae5b" stroke="${INK}" stroke-width="1.300" stroke-linejoin="round"/><g fill="#ffe7a3"><ellipse cx="8.300" cy="12" rx=".8" ry="1.100"/><ellipse cx="12" cy="11.300" rx=".8" ry="1.100"/><ellipse cx="15.700" cy="12" rx=".8" ry="1.100"/><ellipse cx="10" cy="15.500" rx=".8" ry="1.100"/><ellipse cx="14" cy="15.500" rx=".8" ry="1.100"/></g>`,
    // blueberry
    `<circle cx="12" cy="13" r="8.800" fill="#5468d4" stroke="${INK}" stroke-width="1.500"/><path d="M12 5.500l1.500 2.200 2.600-.4-.8 2.500 1.900 1.800-2.600.6L12 14.500l-2.600-2.300-2.600-.6 1.900-1.800-.8-2.500 2.600.4Z" fill="#33439e" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/><path d="M5.800 14.500c.4 2.200 1.700 3.900 3.700 4.800" fill="none" stroke="#a9b6f5" stroke-width="1.600" stroke-linecap="round"/>`,
    // lemon
    `<path d="M2.500 14.500C4 14 4 12.500 5 10.800 6.700 7.800 9.300 6.500 12 6.500s5.300 1.300 7 4.300c1 1.700 1 3.200 2.500 3.700-1.500.5-1.500 2-2.500 3.200-1.700 2.200-4.300 3.300-7 3.300s-5.300-1.100-7-3.300c-1-1.200-1-2.700-2.500-3.200Z" fill="#ffcf33" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"/><path d="M12 6.500C12 4 14 2.500 17.500 2.800 17 5.500 15 7 12 6.500Z" fill="#4fae5b" stroke="${INK}" stroke-width="1.300" stroke-linejoin="round"/><path d="M7.500 12c.8-1.500 2-2.300 3.500-2.500" fill="none" stroke="#fff3bd" stroke-width="1.700" stroke-linecap="round"/>`];
  const HEX = ['#e5484d', '#5468d4', '#f2b705'], TINT = ['#ffdcd9', '#dfe4ff', '#fff0b8'];
  const fruit = (i, cls = '') => `<svg class="fruit ${cls}" viewBox="0 0 24 24" aria-hidden="true">${FRUIT[i]}</svg>`;

  const basket = (cls = '') => `<svg class="basket ${cls}" viewBox="0 0 100 86" aria-hidden="true"><path d="M20 42C20 8 80 8 80 42" fill="none" stroke="${INK}" stroke-width="10"/><path d="M20 42C20 8 80 8 80 42" fill="none" stroke="#c98b45" stroke-width="5"/>
    <path d="M10 40h80l-8 40a4 4 0 0 1-4 3H22a4 4 0 0 1-4-3Z" fill="#e2ab63" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <g stroke="#b97c39" stroke-width="3" stroke-linecap="round"><path d="M20 54h10M38 54h10M56 54h10M74 54h6M29 63h10M47 63h10M65 63h10M22 72h9M40 72h10M58 72h10"/></g>
    <path d="M6 36h88v8c-5 0-5 7-11 7s-6-7-11-7-5 7-11 7-6-7-11-7-6 7-11 7-6-7-11-7-5 7-11 7-6-7-11-7Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><g fill="#e5484d" opacity=".85"><circle cx="17" cy="42" r="2.200"/><circle cx="39" cy="42" r="2.200"/><circle cx="61" cy="42" r="2.200"/><circle cx="83" cy="42" r="2.200"/></g></svg>`;

  // a round body, a big plume of a tail with one white stripe, a white blaze on the head
  const SKUNK = `<path d="M34 44C30 30 32 6 46 3 58 1 63 14 59 27 57 37 50 45 42 47Z" fill="${INK}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M42 39C41 27 42 14 48 10 54 9 55 18 52 27 50 33 47 37 42 39Z" fill="#fff"/>
    <path d="M14 51v-9C14 32 22 28 30 29 39 30 44 36 44 44v7Z" fill="${INK}"/><path d="M20 32C28 28 38 32 42 42 36 36 28 34 20 36Z" fill="#fff"/>
    <circle cx="19" cy="24" r="4" fill="${INK}"/><path d="M2 37C4 27 12 23 19 25 26 27 27 36 23 41 18 46 8 44 2 40Z" fill="${INK}"/><path d="M9 29C13 24 19 24 22 26 19 28 15 30 12 34Z" fill="#fff"/><circle cx="2.800" cy="38.500" r="2.300" fill="#ff8fa3"/><circle cx="11" cy="36.500" r="1.900" fill="#fff"/>`;
  const skunk = (cls = '') => `<svg class="skunk ${cls}" viewBox="0 0 62 54" aria-hidden="true">${SKUNK}</svg>`;

  // ---- the peg board: four rows of thirty, snaking left-right-left-right, then the finish hole ----
  const W = 388, X0 = 32, GAP = 10.4, laneH = 11, rowPad = 16, bend = n => 24 - (n * laneH / 2 + 1);
  const rowH = n => n * laneH + rowPad, boardH = n => 4 * rowH(n) + 14;
  function hole(p, score, n) { // centre of a hole; 0 is the start, 121 the finish
    const row = Math.min(3, Math.floor((Math.max(score, 1) - 1) / 30)), y = 20 + row * rowH(n) + p * laneH;
    if (score <= 0) return [14, y];
    if (score >= 121) return [14, 20 + 3 * rowH(n) + (n - 1) / 2 * laneH];
    let i = (score - 1) % 30; const x = X0 + i * GAP + Math.floor(i / 5) * 3.4;
    return [row % 2 ? 2 * X0 + 318.6 - x : x, y];
  }
  function pegBoard(names, score, back) {
    const n = names.length, H = boardH(n); let o = '';
    const mid = r => 20 + r * rowH(n) + (n - 1) / 2 * laneH, half = n * laneH / 2 + 1;
    // the painted path
    const xr = hole(0, 30, n)[0] + 6, xl = 26, th = half * 2;
    o += `<path d="M${xl} ${mid(0)}H${xr}A${bend(n)} ${rowH(n) / 2} 0 0 1 ${xr} ${mid(1)}H${xl}A${bend(n)} ${rowH(n) / 2} 0 0 0 ${xl} ${mid(2)}H${xr}A${bend(n)} ${rowH(n) / 2} 0 0 1 ${xr} ${mid(3)}H14" fill="none" stroke="#fff3d9" stroke-width="${th}" stroke-linecap="round" stroke-linejoin="round"/>`;
    for (let p = 0; p < n; p++) for (let s = 0; s <= 120; s++) { const [x, y] = hole(p, s, n); o += `<circle class="hole" cx="${x.toFixed(1)}" cy="${y}" r="2.300" fill="${s && s <= score[p] ? HEX[p] : '#b98a4e'}" ${s && s <= score[p] ? '' : 'opacity=".62"'}/>`; }
    // skunk lines: 61 and 91 each start a new row, so they sit exactly at the bends
    const [fx, fy] = hole(0, 121, n); o += `<circle cx="${fx}" cy="${fy}" r="8" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M${fx} ${fy - 4.500}l1.400 2.900 3.200.4-2.300 2.200.6 3.200-2.900-1.500-2.900 1.500.6-3.200-2.300-2.200 3.200-.4Z" fill="#f2b705" class="star"/>`;
    const lx = hole(0, 91, n)[0] + 6; o += `<g class="skline"><path d="M${lx} ${mid(3) - half}v${th}" stroke="${INK}" stroke-width="2" stroke-dasharray="3 2.500"/></g>`;
    o += `<g class="skk"><svg x="${lx + 2}" y="${mid(3) - 12}" width="28" height="25" viewBox="0 0 62 54">${SKUNK}</svg></g>`;
    for (let p = 0; p < n; p++) { const [x, y] = hole(p, back[p], n); o += `<circle class="bpeg" cx="${x}" cy="${y}" r="4" fill="${HEX[p]}" stroke="${INK}" stroke-width="1.400"/>`; }
    for (let p = 0; p < n; p++) { const [x, y] = hole(p, score[p], n); o += `<g class="fpeg" id="peg${p}" style="transform:translate(${x}px,${y}px)"><g class="wig"><svg x="-9.500" y="-15.500" width="19" height="19" viewBox="0 0 24 24">${FRUIT[p]}</svg></g></g>`; }
    root.Picnic.board = { names, score, skunkAt: [lx + 16, mid(3)] };
    return `<svg class="pegs" viewBox="0 0 ${W} ${H}" role="img" aria-label="${names.map((m, p) => `${m} ${score[p]}`).join(', ').replace(/[<>&"]/g, '')}, out of 121">${o}</svg>`;
  }

  // ---- cards ----
  function card(c, o = {}) {
    const C = root.Crib, r = C.NAMES[C.rank(c)] || C.rank(c), s = C.SYM[C.suit(c)], tag = o.button ? 'button' : 'span';
    return `<${tag} ${o.button ? `type="button" aria-label="${C.label(c)}"` : ''} class="card ${/[HD]$/.test(c) ? 'r' : ''} ${o.cls || ''}" style="${o.style || ''}" data-c="${c}"><b>${r}</b><i>${s}</i><em>${s}</em></${tag}>`;
  }
  const back = (style = '', cls = '') => `<span class="card back ${cls}" style="${style}"></span>`;
  root.Picnic = { fruit, basket, skunk, pegBoard, hole, card, back, HEX, TINT, INK };
})(window);
