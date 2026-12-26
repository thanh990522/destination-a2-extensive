import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const ctx = { window: { A2_UNITS: {}, A2_HOMEWORK: {} } };
vm.createContext(ctx);
vm.runInContext(read('assets/data/course.js'), ctx);
vm.runInContext(read('assets/data/settings.js'), ctx);
vm.runInContext(read('assets/icons/icons.js'), ctx);
const C = ctx.window.COURSE;
for (const n of C.built) {
  vm.runInContext(read(`assets/data/units/u${String(n).padStart(2, '0')}.js`), ctx);
  vm.runInContext(read(`assets/data/homework/hw${String(n).padStart(2, '0')}.js`), ctx);
}
const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?]/g, '').trim();
const keys = it => (Array.isArray(it.a) ? it.a : [it.a]);
const choiceOf = q => { const m = /\{([^}]+)\}/.exec(q || ''); return m ? m[1].split('|').map(s => s.trim()) : null; };

function checkItem(it, where) {
  assert.ok(it.q || it.q === undefined, where);
  if (['say', 'open'].includes(it.t)) { assert.ok(it.q && it.model, where + ' needs a model answer'); return; }
  assert.ok(keys(it).length && keys(it).every(a => String(a).trim()), where + ' needs an answer');
  if (it.o) {
    assert.equal(new Set(it.o.map(norm)).size, it.o.length, where + ' duplicate options');
    assert.equal(it.o.filter(o => keys(it).some(a => norm(a) === norm(o))).length, 1, where + ' exactly one correct option');
  } else if (choiceOf(it.q)) {
    assert.equal(choiceOf(it.q).filter(o => keys(it).some(a => norm(a) === norm(o))).length, 1, where + ' answer must be one of the inline choices');
  }
}

test('the programme keeps the 42 Units, 14 Reviews and lists the built Units', () => {
  assert.equal(C.units.length, 42); assert.equal(C.reviews.length, 14);
  C.units.forEach((u, i) => { assert.equal(u[0], i + 1); assert.equal(u.length, 10); });
  assert.deepEqual([...C.built], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 101, 102, 103, 104, 105, 106]);
  assert.match(C.units[0][2], /Present simple/); assert.match(C.units[1][2], /Present continuous/); assert.match(C.units[2][2], /Family and friends/);
});

for (const n of C.built.filter(n => n < 100)) {
  const U = ctx.window.A2_UNITS[n];
  test(`Unit ${n}: structure, IDs and four skills`, () => {
    assert.equal(U.n, n);
    const ids = new Set();
    U.cards.forEach(c => { assert.ok(!ids.has(c.id), 'duplicate card ' + c.id); ids.add(c.id); assert.ok(U.stages.some(s => s.id === c.stage), 'stage of ' + c.id); });
    U.stages.forEach(s => assert.ok(U.cards.some(c => c.stage === s.id), 'empty stage ' + s.id));
    for (const sk of ['listening', 'reading', 'speaking', 'writing']) assert.ok(U.stages.some(s => s.skill === sk), `Unit ${n} lacks ${sk}`);
    assert.ok(U.stages.some(s => s.skill === (U.type === 'Grammar' ? 'grammar' : 'vocab')));
    assert.ok(U.cards.some(c => c.type === 'speak'), 'speaking task');
    U.cards.filter(c => c.type === 'talk').forEach(c => c.items.forEach(it => assert.ok(n !== 1 || it.frame, c.id + ': speaking questions need a suggested structure')));
    const w = U.cards.find(c => c.type === 'write'); assert.ok(w && w.min && w.max && w.checklist.length);
    const words = w.model.slice(1).join(' ').split(/\s+/).filter(Boolean).length;
    assert.ok(words >= w.min - 5 && words <= w.max + 5, `writing model ${words} words`);
  });
  test(`Unit ${n}: every vocabulary category teaches its words first, then its book exercises`, () => {
    U.stages.filter(s => s.skill === 'vocab').forEach(s => {
      const cs = U.cards.filter(c => c.stage === s.id);
      const isEx = c => ['practice', 'pairs', 'cloze'].includes(c.type);
      const firstEx = cs.findIndex(isEx);
      assert.ok(firstEx > 0, s.id + ': words, then exercises');
      assert.ok(cs.slice(firstEx).every(isEx), s.id + ': no new words after the exercises start');
      assert.ok(cs.slice(firstEx).every(c => c.book), s.id + ': exercises come from the book');
    });
    if (U.type === 'Vocabulary') {
      const taught = U.cards.filter(c => c.type === 'words' && U.stages.find(s => s.id === c.stage).skill === 'vocab');
      assert.ok(taught.length >= 8, 'vocabulary Units teach every book category');
    }
  });
  test(`Unit ${n}: grammar stages give all theory before any exercise`, () => {
    U.stages.filter(s => s.skill === 'grammar').forEach(s => {
      const cards = U.cards.filter(c => c.stage === s.id);
      const lastTheory = cards.map(c => c.type).lastIndexOf('grammar');
      const firstEx = cards.findIndex(c => ['practice', 'cloze'].includes(c.type));
      assert.ok(lastTheory >= 0 && firstEx > lastTheory, `${s.id}: theory first, then exercises`);
    });
  });
  test(`Unit ${n}: every closed question has one unambiguous key`, () => {
    let count = 0;
    U.cards.forEach(c => (c.items || []).forEach((it, i) => { if (c.type === 'cloze') { assert.ok(keys(it).length); count++; return; } if (c.type !== 'talk') { checkItem(it, `${c.id}-${i + 1}`); count++; } }));
    U.cards.filter(c => c.type === 'cloze').forEach(c => assert.equal((c.text.match(/\[\d+[a-z]?\]/g) || []).length, c.items.length, c.id + ' gaps = items'));
    U.cards.filter(c => c.matchOptions).forEach(c => c.items.filter(it => it.t === 'match').forEach(it => assert.ok(c.matchOptions.includes(it.a), c.id + ' match key')));
    assert.ok(count >= 80, `Unit ${n}: substantial practice (${count})`);
  });
  test(`Unit ${n}: listening uses verified real recordings, prepared by key words`, () => {
    Object.values(U.audio).forEach(a => {
      assert.match(a.page, /^https:\/\/(www\.)?elllo\.org\//);
      if (a.type === 'soundcloud') assert.match(a.track, /^\d+$/); else assert.match(a.src, /^https:\/\/(www\.)?elllo\.org\/Audio\/.+\.mp3$/);
    });
    U.cards.filter(c => c.type === 'listen').forEach(c => {
      assert.ok(U.audio[c.audio], c.id + ' audio');
      const stageCards = U.cards.filter(x => x.stage === c.stage);
      assert.ok(stageCards.findIndex(x => x.type === 'words') < stageCards.indexOf(c), c.id + ': key words come before listening');
    });
  });
  test(`Unit ${n}: every evidence quote is found in its reading text`, () => {
    U.cards.filter(c => c.type === 'read' && !c.textRef).forEach(c => c.items.forEach(it => { if (it.ev) assert.ok(c.text.join(' ').includes(it.ev), c.id + ': ' + it.ev); }));
    const H = ctx.window.A2_HOMEWORK[n];
    H.parts.filter(p => p.text).forEach(p => p.items.forEach(it => { if (it.ev) assert.ok(p.text.paragraphs.join(' ').includes(it.ev), p.id + ': ' + it.ev); }));
  });
  test(`Unit ${n}: homework parts are valid`, () => {
    const H = ctx.window.A2_HOMEWORK[n];
    assert.equal(H.unit, n); assert.ok(H.parts.length >= 5);
    H.parts.forEach(p => {
      assert.ok(p.id && p.title);
      if (p.auto === false) { if (p.type === 'writing') assert.ok(p.task && p.min && p.max && p.checklist.length); return; }
      assert.ok(p.items.length >= 6); p.items.forEach((it, i) => checkItem(it, `hw${n} ${p.id}-${i + 1}`));
      if (p.audio) [].concat(p.audio).forEach(k => assert.match(H.audio[k].src, /^https:\/\/elllo\.org\/Audio\/.+\.mp3$/));
    });
  });
}

for (const n of C.built.filter(n => n > 100)) {
  const U = ctx.window.A2_UNITS[n], H = ctx.window.A2_HOMEWORK[n];
  test(`Review ${n - 100}: book exercises first, then extra, in vocabulary and grammar`, () => {
    assert.equal(U.n, n); assert.equal(U.type, 'Review');
    ['vocab', 'grammar'].forEach(st => {
      const cs = U.cards.filter(c => c.stage === st);
      const firstExtra = cs.findIndex(c => !c.book);
      assert.ok(firstExtra > 0, st + ': book exercises first');
      assert.ok(cs.slice(firstExtra).every(c => !c.book), st + ': extra after all book exercises');
      assert.ok(cs.slice(firstExtra).length >= 2, st + ': extra challenge exercises');
    });
    const bookItems = U.cards.filter(c => c.book).reduce((s, c) => s + c.items.length, 0);
    assert.equal(bookItems, { 103: 44, 105: 42, 106: 42 }[n] ?? 50, 'keep the printed question count');
    const bookMarks = U.cards.filter(c => c.book).flatMap(c => c.items).reduce((sum, item) => sum + (item.points ?? 1), 0);
    assert.equal(bookMarks, 50, 'each review is marked out of 50');
    let numbered = 1;
    U.cards.filter(c => c.book).forEach(c => { assert.equal(c.numStart, numbered, c.id + ' keeps the book numbering'); numbered += c.items.length; });
    U.cards.forEach(c => (c.items || []).forEach((it, i) => { if (c.type === 'cloze') assert.ok(keys(it).length); else checkItem(it, `${c.id}-${i + 1}`); }));
    U.cards.filter(c => c.type === 'cloze').forEach(c => assert.equal((c.text.match(/\[\d+[a-z]?\]/g) || []).length, c.items.length, c.id + ' gaps = items'));
  });
  test(`Review ${n - 100}: homework is vocabulary and grammar, 50 questions each`, () => {
    assert.equal(H.unit, n);
    assert.deepEqual([...H.parts.map(p => p.id)].sort(), ['grammar', 'vocab']);
    H.parts.forEach(p => { assert.equal(p.items.length, 50, p.id); p.items.forEach((it, i) => checkItem(it, `hw${n} ${p.id}-${i + 1}`)); });
  });
}

test('settings and icons are consistent', () => {
  const S = ctx.window.A2_SETTINGS;
  assert.ok(S.passMark >= 50 && S.passMark <= 100);
  for (const [k, v] of Object.entries(S.units)) { assert.ok((+k >= 1 && +k <= 42) || (+k >= 101 && +k <= 114)); ['lesson', 'slides', 'homework'].forEach(f => assert.equal(typeof v[f], 'boolean')); }
  for (const f of Object.values(ctx.window.A2_ICONS)) assert.ok(existsSync(new URL('../assets/icons/' + f, import.meta.url)), f);
});

test('Review 3 follows pp. 40–41 and preserves the numbers of the eight gaps in F', () => {
  const U = ctx.window.A2_UNITS[103];
  assert.equal(U.cards.length, 14);
  assert.equal(new Set(U.cards.map(c => c.id)).size, 14);
  const book = [...U.cards.filter(c => c.book)];
  assert.deepEqual(book.map(c => [c.book, c.page, c.numStart, c.items.length]), [
    ['A', 40, 1, 6], ['B', 40, 7, 6], ['C', 40, 13, 6],
    ['D', 41, 19, 10], ['E', 41, 29, 8], ['F', 41, 37, 8]
  ]);
  for (const c of book) assert.ok(c.items.every(i => (i.points ?? 1) === (c.book === 'C' ? 2 : 1)));
  assert.deepEqual(Array.from(book[5].text.matchAll(/\[(\d+)\]/g), m => +m[1]), [37, 38, 39, 40, 41, 42, 43, 44]);
  const extras = U.cards.filter(c => c.items && !c.book);
  assert.equal(extras.filter(c => c.stage === 'vocab').length, 3);
  assert.equal(extras.filter(c => c.stage === 'grammar').length, 3);
  const H = ctx.window.A2_HOMEWORK[103];
  assert.deepEqual([...H.parts.map(p => p.id)], ['vocab', 'grammar']);
  const prompts = [...U.cards, ...H.parts].flatMap(c => (c.items || []).filter(i => i.q).map(i => norm(i.q)));
  assert.equal(new Set(prompts).size, prompts.length, 'no repeated prompts');
  const file = read('assets/data/homework/hw103.js');
  const raw = file.slice(file.indexOf('= ', file.indexOf('window.')) + 2, file.lastIndexOf(';'));
  assert.deepEqual(JSON.parse(raw), JSON.parse(JSON.stringify(H)), 'editable homework JSON');
});

test('Review 3 book score counts current answers, doubles C and excludes extra practice', () => {
  const ui = { window: {}, location: { search: '?u=103' }, URLSearchParams, document: { addEventListener() {} } };
  vm.createContext(ui);
  for (const name of ['core', 'cards']) vm.runInContext(read(`assets/js/${name}.js`), ui);
  const { A2 } = ui.window;
  const U = ctx.window.A2_UNITS[103], answers = {};
  const score = () => ({ ...A2.bookScore(U, answers) });
  assert.deepEqual(score(), { earned: 0, total: 50, answered: 0, count: 44 });
  for (const [id, it] of Object.entries(A2.itemsIndex(U))) answers[id] = keys(it)[0];
  assert.deepEqual(score(), { earned: 50, total: 50, answered: 44, count: 44 });
  answers['exC-2'] = "didn't win";
  answers['exF-8'] = 'to play';
  answers['xv2-1'] = 'wrong';
  assert.equal(score().earned, 50);
  answers['exC-3'] = 'wrong';
  delete answers['exF-1'];
  assert.deepEqual(score(), { earned: 47, total: 50, answered: 43, count: 44 });
});

test('Units 10–18 follow the printed exercises, with separate listening for class and homework', () => {
  const expected = [
    [10, 43, 'ABC', 'DEF'],
    [11, 46, 'ABC', 'DEF'],
    [12, 49, 'ABC', 'DEF', 'GHI'],
    [13, 55, 'ABC', 'DEF'],
    [14, 58, 'ABCD', 'EFG'],
    [15, 61, 'ABC', 'DEF', 'GHI'],
    [16, 67, 'ABC', 'DEF'],
    [17, 70, 'ABCD', 'EFG'],
    [18, 73, 'ABC', 'DEFG', 'HIJK']
  ];
  const recordings = new Set();
  for (const [n, start, ...pages] of expected) {
    const u = ctx.window.A2_UNITS[n], h = ctx.window.A2_HOMEWORK[n];
    const exercises = Array.from(u.cards.filter(c => c.book), c => [c.book, c.page]);
    assert.deepEqual(exercises, pages.flatMap((letters, i) => [...letters].map(l => [l, start + i])));
    assert.equal(u.cards.filter(c => c.type === 'listen').length, 2);
    assert.equal(u.cards.filter(c => c.type === 'read' && c.stage === 'read').length, 2);
    assert.ok(u.cards.find(c => c.type === 'gap' && c.roles.length === 2));
    assert.ok(u.cards.find(c => c.type === 'speak' && c.record && c.timer && c.rubric));
    assert.deepEqual(Array.from(h.parts, p => p.items?.length || p.type), [10, 10, 8, 9, 'writing', 'speaking']);
    assert.equal(h.parts[2].audio.length, 2);
    for (const audio of [...Object.values(u.audio), ...Object.values(h.audio)]) {
      assert.ok(!recordings.has(audio.src), audio.src);
      recordings.add(audio.src);
    }
    for (const c of [...u.cards, ...h.parts]) {
      if (c.type === 'pairs') {
        assert.deepEqual([...c.right].sort(), Array.from(c.items, i => i.a).sort());
        assert.equal(new Set(c.right).size, c.items.length);
      }
      for (const it of c.items || []) {
        if (c.type === 'read' || c.id === 'reading') assert.ok(it.ev || it.a === 'Not given');
        assert.ok((it.q?.match(/___/g) || []).length <= 1, 'use cloze for multiple gaps');
      }
    }
  }
  assert.equal(recordings.size, 36);
});

test('Review 4 follows pp. 52–53 with a separate 50-mark book total', () => {
  const ui = { window: {}, location: { search: '?u=104' }, URLSearchParams, document: { addEventListener() {} } };
  vm.createContext(ui);
  for (const name of ['core', 'cards']) vm.runInContext(read('assets/js/' + name + '.js'), ui);
  const { A2 } = ui.window;
  const U = ctx.window.A2_UNITS[104], H = ctx.window.A2_HOMEWORK[104];
  assert.deepEqual(Array.from(U.cards.filter(c => c.book), c => [c.book, c.page, c.numStart, c.items.length]), [
    ['A', 52, 1, 8], ['B', 52, 9, 12], ['C', 52, 21, 7],
    ['D', 53, 28, 8], ['E', 53, 36, 7], ['F', 53, 43, 8]
  ]);
  for (const s of ['grammar', 'vocab']) {
    const extra = U.cards.filter(c => c.stage === s && !c.book);
    assert.deepEqual(Array.from(extra, c => c.items.length), [10, 10, 10]);
  }
  assert.deepEqual(Array.from(H.parts, p => p.id), ['grammar', 'vocab']);
  const prompts = [...U.cards, ...H.parts].flatMap(c => (c.items || []).filter(i => i.q).map(i => norm(i.q)));
  assert.equal(new Set(prompts).size, prompts.length);
  const answers = Object.fromEntries(Object.entries(A2.itemsIndex(U)).map(([id, it]) => [id, keys(it)[0]]));
  assert.equal(A2.bookScore(U, answers).earned, 50);
  answers['xg1-1'] = 'wrong';
  answers['exE-1'] = 'wrong';
  delete answers['exF-8'];
  assert.deepEqual({ ...A2.bookScore(U, answers) }, { earned: 48, total: 50, answered: 49, count: 50 });
  const F = A2.renderCard(U.cards.find(c => c.id === 'exF'), U, 'lesson');
  assert.match(F, /aria-label="Gap 43"/);
  assert.match(F, /aria-label="Gap 50"/);
  const u14 = ctx.window.A2_UNITS[14];
  const gaps = A2.renderCard(u14.cards.find(c => c.id === 'exC'), u14, 'slide');
  assert.match(gaps, /<sup>5e<\/sup>/);
  assert.match(gaps, /aria-label="Gap 6d"/);
  const u15 = ctx.window.A2_UNITS[15], hear = u15.cards.find(c => c.id === 'l2-det');
  assert.match(A2.renderCard(hear, u15, 'slide'), /class="items cols/, 'two listening columns on the slide');
  assert.doesNotMatch(A2.renderCard(hear, u15, 'lesson'), /class="items cols/, 'one listening column in the lesson');
  const badge = {}, label = { textContent: '36' }, classList = { toggle() {} };
  const left = { dataset: { ml: 'exE-1' }, querySelector: sel => sel === '.num' ? label : {}, classList };
  const right = { dataset: { mr: 'reply' }, querySelector: () => badge, classList };
  const box = { querySelectorAll: sel => sel === '[data-ml]' ? [left] : [right] };
  A2.paintPairs({ querySelectorAll: () => [box] }, { ans: { 'exE-1': 'reply' } });
  assert.equal(badge.textContent, '36');
});

for (const [n, pages, rows, double] of [
  [105, 'pp. 64–65', [['A', 64, 1, 6], ['B', 64, 7, 9], ['C', 64, 16, 10], ['D', 65, 26, 9], ['E', 65, 35, 8]], 'E'],
  [106, 'pp. 76–77', [['A', 76, 1, 6], ['B', 76, 7, 8], ['C', 76, 15, 6], ['D', 77, 21, 8], ['E', 77, 29, 8], ['F', 77, 37, 6]], 'D']
]) {
  test(`Review ${n - 100} follows ${pages}: 42 questions, 50 marks, exercise ${double} counts double`, () => {
    const ui = { window: {}, location: { search: '?u=' + n }, URLSearchParams, document: { addEventListener() {} } };
    vm.createContext(ui);
    for (const name of ['core', 'cards']) vm.runInContext(read('assets/js/' + name + '.js'), ui);
    const { A2 } = ui.window;
    const U = ctx.window.A2_UNITS[n], H = ctx.window.A2_HOMEWORK[n];
    const book = U.cards.filter(c => c.book);
    assert.deepEqual(Array.from(book, c => [c.book, c.page, c.numStart, c.items.length]), rows);
    for (const c of book) assert.ok(c.items.every(i => (i.points ?? 1) === (c.book === double ? 2 : 1)), c.id + ' marks');
    for (const s of ['vocab', 'grammar']) {
      const extra = U.cards.filter(c => c.stage === s && !c.book);
      assert.deepEqual(Array.from(extra, c => c.items.length), [10, 10, 10]);
    }
    assert.deepEqual(Array.from(H.parts, p => p.id), ['vocab', 'grammar']);
    const prompts = [...U.cards, ...H.parts].flatMap(c => (c.items || []).filter(i => i.q).map(i => norm(i.q)));
    assert.equal(new Set(prompts).size, prompts.length, 'no repeated prompts');
    const answers = Object.fromEntries(Object.entries(A2.itemsIndex(U)).map(([id, it]) => [id, keys(it)[0]]));
    assert.deepEqual({ ...A2.bookScore(U, answers) }, { earned: 50, total: 50, answered: 42, count: 42 });
    answers['xg1-1'] = 'wrong';
    answers[`ex${double}-1`] = 'wrong';
    delete answers['exA-1'];
    assert.deepEqual({ ...A2.bookScore(U, answers) }, { earned: 47, total: 50, answered: 41, count: 42 });
    assert.ok(A2.renderCard(U.cards.find(c => c.type === 'wrap'), U, 'lesson').includes(`Book score · A–${rows.at(-1)[0]}`), 'Finish names the exercises of this Review');
    const file = read(`assets/data/homework/hw${n}.js`);
    const raw = file.slice(file.indexOf('= ', file.indexOf('window.')) + 2, file.lastIndexOf(';'));
    assert.deepEqual(JSON.parse(raw), JSON.parse(JSON.stringify(H)), 'editable homework JSON');
  });
}
