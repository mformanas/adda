// Cribbage rules for 2 or 3 players, game to 121. No page code in here.
// A card is rank + suit: '1S' (ace) … '13H' (king).
// Crib.apply(game, action) returns the next game state, or null if that move isn't allowed right now.
// Because every move is re-checked against the newest state, two phones can throw to the crib at the same moment.
(function (root) {
  const SUITS = 'SHCD', SYM = { S: '♠', H: '♥', C: '♣', D: '♦' }, NAMES = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }, GOAL = 121, MAX_HAND = 29, MAX_NOS = 2;
  const rank = c => parseInt(c, 10), suit = c => c.slice(-1), val = c => Math.min(10, rank(c));
  const label = c => (NAMES[rank(c)] || rank(c)) + SYM[suit(c)];
  const sum = cs => cs.reduce((a, c) => a + val(c), 0);
  const sort = cs => cs.slice().sort((a, b) => rank(a) - rank(b) || SUITS.indexOf(suit(a)) - SUITS.indexOf(suit(b)));
  const clone = o => JSON.parse(JSON.stringify(o));
  function newDeck() { const d = []; for (const s of SUITS) for (let r = 1; r <= 13; r++) d.push(r + s); return d; }
  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const throwCount = n => (n === 3 ? 1 : 2);

  // ---- counting a hand (or the crib). starter may be null, to value a hand before the cut ----
  function scoreHand(four, starter, isCrib) {
    const all = sort(starter ? four.concat(starter) : four), n = all.length, items = [];
    for (let m = 1; m < 1 << n; m++) { const cs = all.filter((_, i) => m >> i & 1); if (sum(cs) === 15) items.push({ w: 'fifteen', pts: 2, cards: cs }); }
    const by = {}; all.forEach(c => (by[rank(c)] = by[rank(c)] || []).push(c));
    for (const r in by) { const k = by[r].length; if (k > 1) items.push({ w: ['', '', 'pair', 'three of a kind', 'four of a kind'][k], pts: k * (k - 1), cards: by[r] }); }
    for (let r = 1; r <= 13; r++) {
      if (!by[r] || by[r - 1]) continue;
      let e = r; while (by[e + 1]) e++;
      if (e - r < 2) continue;
      let runs = [[]]; for (let q = r; q <= e; q++) runs = runs.flatMap(x => by[q].map(c => x.concat(c)));
      runs.forEach(cs => items.push({ w: 'run of ' + cs.length, pts: cs.length, cards: cs }));
    }
    const s0 = suit(four[0]), flush = four.length === 4 && four.every(c => suit(c) === s0);
    if (flush && starter && suit(starter) === s0) items.push({ w: 'flush', pts: 5, cards: all });
    else if (flush && !isCrib) items.push({ w: 'flush', pts: 4, cards: four });
    if (starter) { const j = four.find(c => rank(c) === 11 && suit(c) === suit(starter)); if (j) items.push({ w: 'nobs', pts: 1, cards: [j] }); }
    return { total: items.reduce((a, x) => a + x.pts, 0), items };
  }

  // ---- points for the card just laid during the play ----
  function scorePlay(cards) {
    const out = [], n = cards.length, count = sum(cards);
    if (count === 15) out.push({ w: 'fifteen', pts: 2 });
    if (count === 31) out.push({ w: 'thirty-one', pts: 2 });
    let k = 1; while (k < n && rank(cards[n - 1 - k]) === rank(cards[n - 1])) k++;
    if (k > 1) out.push({ w: ['', '', 'pair', 'three of a kind', 'four of a kind'][k], pts: k * (k - 1) });
    for (let len = n; len >= 3; len--) {
      const rs = cards.slice(-len).map(rank), lo = Math.min(...rs), hi = Math.max(...rs);
      if (new Set(rs).size === len && hi - lo === len - 1) { out.push({ w: 'run of ' + len, pts: len }); break; }
    }
    return out;
  }

  // ---- game flow ----
  function note(g, p, w, pts) { g.logk++; g.log = g.log.concat({ k: g.logk, p, w, pts: pts || 0 }).slice(-16); }
  function award(g, p, pts, w) { // returns true when this wins the game
    note(g, p, w, pts);
    g.back[p] = g.score[p]; g.score[p] = Math.min(GOAL, g.score[p] + pts);
    if (g.score[p] < GOAL) return false;
    g.status = 'done'; g.phase = 'over'; g.winner = p; return true;
  }
  function dealHand(g) {
    const n = g.names.length, deck = shuffle(newDeck()), each = n === 3 ? 5 : 6;
    g.hands = g.names.map(() => sort(deck.splice(-each)));
    g.crib = n === 3 ? [deck.pop()] : [];
    g.kept = g.names.map(() => null); g.deck = [deck.pop()]; // only the card that will be cut is needed
    g.starter = null; g.seqs = [[]]; g.go = g.names.map(() => false); g.show = null;
    g.phase = 'throw'; g.turn = null; g.hand++;
  }
  const count = g => sum(g.seqs[g.seqs.length - 1].map(x => x.c));
  const canPlay = (g, p) => g.hands[p].some(c => val(c) + count(g) <= 31);

  function afterPlay(g, p) {
    const n = g.names.length, c = count(g), left = g.hands.some(h => h.length);
    if (c !== 31) {
      for (let k = 1; k <= n; k++) {
        const q = (p + k) % n;
        if (canPlay(g, q)) { g.turn = q; return; }
        if (q !== p && g.hands[q].length && !g.go[q]) { g.go[q] = true; note(g, q, 'go'); }
      }
      if (award(g, p, 1, left ? 'go' : 'last card')) return;
    }
    if (!left) { g.phase = 'show'; g.turn = null; g.show = { step: 0, done: [] }; return; }
    g.seqs.push([]); g.go = g.names.map(() => false);
    for (let k = 1; k <= n; k++) if (g.hands[(p + k) % n].length) { g.turn = (p + k) % n; return; }
  }
  // whose hand is counted next: left of the dealer first, dealer last, then the crib (the dealer's too)
  function counting(g) {
    if (!g.show || g.show.step > g.names.length) return null;
    const n = g.names.length, s = g.show.step;
    return s < n ? { p: (g.dealer + 1 + s) % n, crib: false } : { p: g.dealer, crib: true };
  }

  function apply(g0, a) {
    if (a.t === 'new') {
      if ((g0 ? g0.id : null) !== a.old) return null;
      const n = a.names.length, first = g0 && g0.names.length === n ? (g0.first + 1) % n : Math.floor(Math.random() * n);
      const g = { id: a.id, status: 'playing', names: a.names, first, dealer: first, hand: 0, score: a.names.map(() => 0), back: a.names.map(() => 0), log: [], logk: 0, winner: null, logged: false, say: {}, by: a.p };
      dealHand(g); return g;
    }
    if (!g0 || g0.id !== a.id) return null;
    const g = clone(g0), n = g.names.length, p = a.p;
    if (a.t === 'say') { g.say = { ...g.say, [p]: { id: a.sid, m: String(a.m).slice(0, 80) } }; return g; }
    if (a.t === 'logged') { g.logged = true; return g; }
    if (g.status !== 'playing') return null;
    if (a.t === 'throw') {
      if (g.phase !== 'throw' || g.kept[p] || a.cards.length !== throwCount(n) || new Set(a.cards).size !== a.cards.length || !a.cards.every(c => g.hands[p].includes(c))) return null;
      g.hands[p] = g.hands[p].filter(c => !a.cards.includes(c)); g.kept[p] = g.hands[p].slice(); g.crib.push(...a.cards);
      if (g.kept.every(Boolean)) {
        g.starter = g.deck.pop(); g.phase = 'play'; g.turn = (g.dealer + 1) % n;
        if (rank(g.starter) === 11) award(g, g.dealer, 2, 'his heels');
      }
      return g;
    }
    if (a.t === 'play') {
      if (g.phase !== 'play' || g.turn !== p || !g.hands[p].includes(a.card) || val(a.card) + count(g) > 31) return null;
      g.hands[p] = g.hands[p].filter(c => c !== a.card);
      const seq = g.seqs[g.seqs.length - 1]; seq.push({ p, c: a.card });
      const pts = scorePlay(seq.map(x => x.c)), tot = pts.reduce((s, x) => s + x.pts, 0);
      if (tot && award(g, p, tot, pts.map(x => x.w).join(' + '))) return g;
      afterPlay(g, p); return g;
    }
    // Counting is done by the players: claim (I count 8) -> agree (points move) or differ (count again).
    // settle lets the app count instead.
    if (['claim', 'unclaim', 'agree', 'differ', 'settle'].includes(a.t)) {
      const who = g.phase === 'show' && counting(g), sh = g.show;
      if (!who || a.step !== sh.step) return null;
      const finish = (n, parts, settled) => {
        sh.done.push({ p: who.p, crib: who.crib, total: n, parts, settled }); sh.step++; sh.claim = null; sh.no = null; sh.nos = 0;
        if (n) award(g, who.p, n, who.crib ? 'from the crib' : 'in the hand'); else note(g, who.p, who.crib ? 'empty crib' : 'nothing');
        return g;
      };
      if (a.t === 'claim') {
        if (who.p !== p || sh.claim || !Number.isInteger(a.n) || a.n < 0 || a.n > MAX_HAND) return null;
        sh.claim = { n: a.n, parts: (a.parts || []).slice(0, 20) }; sh.no = null; note(g, p, 'counts ' + a.n); return g;
      }
      const byApp = how => { const x = scoreHand(who.crib ? g.crib : g.kept[who.p], g.starter, who.crib); return finish(x.total, x.items.map(y => y.pts), how); };
      if (a.t === 'settle') return sh.no || (who.p === p && !sh.claim) ? byApp('asked') : null; // the counter may ask any time, others only after a disagreement
      if (!sh.claim) return null;
      if (a.t === 'unclaim') { if (who.p !== p) return null; sh.claim = null; return g; }
      if (who.p === p || a.n !== sh.claim.n) return null; // someone else has to check it, and the count they saw
      if (a.t === 'agree') return finish(sh.claim.n, sh.claim.parts, false);
      sh.nos = (sh.nos || 0) + 1; if (sh.nos > MAX_NOS) return byApp('auto'); // still no agreement: stop going back and forth
      sh.no = { p, n: sh.claim.n }; sh.claim = null; note(g, p, 'count again'); return g;
    }
    if (a.t === 'deal') {
      if (g.phase !== 'show' || g.show.step <= n || a.hand !== g.hand || p !== (g.dealer + 1) % n) return null; // only the next dealer, whose crib it will be
      g.dealer = (g.dealer + 1) % n; dealHand(g); return g;
    }
    return null;
  }
  // 0 = no skunk, 1 = skunk (under 91), 2 = double skunk (under 61)
  const skunk = s => (s < 61 ? 2 : s < 91 ? 1 : 0);
  // over a list of games ({ s: [final scores] }): how many skunks each player gave and got, and how many were doubles
  function skunkTally(games, n) {
    const t = { gave: Array(n).fill(0), got: Array(n).fill(0), total: 0, doubles: 0 };
    games.forEach(({ s }) => {
      const w = s.indexOf(Math.max(...s.slice(0, n)));
      for (let i = 0; i < n; i++) if (i !== w && skunk(s[i] || 0)) { t.gave[w]++; t.got[i]++; t.total++; if (skunk(s[i] || 0) === 2) t.doubles++; }
    });
    return t;
  }

  const api = { GOAL, MAX_HAND, MAX_NOS, SYM, NAMES, rank, suit, val, label, sum, sort, newDeck, shuffle, throwCount, scoreHand, scorePlay, count, canPlay, counting, apply, skunk, skunkTally };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Crib = api;
})(typeof window !== 'undefined' ? window : this);
