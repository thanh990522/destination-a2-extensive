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
    if (it.both) assert.ok(it.why, where + ' explains why both choices are correct');
    assert.equal(choiceOf(it.q).filter(o => keys(it).some(a => norm(a) === norm(o))).length, it.both ? 2 : 1, where + ' answer must be one of the inline choices');
  }
}

test('the programme keeps the 42 Units, 14 Reviews, 2 Progress Tests and lists the built Units', () => {
  assert.equal(C.units.length, 42); assert.equal(C.reviews.length, 14); assert.deepEqual(Array.from(C.tests, t => t[0]), ['Units 1–21', 'Units 22–42']);
  C.units.forEach((u, i) => { assert.equal(u[0], i + 1); assert.equal(u.length, 10); });
  assert.deepEqual([...C.built], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 201]);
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

for (const n of C.built.filter(n => n > 100 && n < 200)) {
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
    assert.equal(bookItems, { 103: 44, 105: 42, 106: 42, 109: 42, 110: 42 }[n] ?? 50, 'keep the printed question count');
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

test('listening cards keep one small play button in the head and give the questions the full width', () => {
  const ui = { window: {}, location: { search: '?u=1' }, URLSearchParams, document: { addEventListener() {} } };
  vm.createContext(ui);
  for (const name of ['core', 'cards']) vm.runInContext(read(`assets/js/${name}.js`), ui);
  const { A2 } = ui.window, count = (s, r) => (s.match(r) || []).length;
  for (const n of C.built.filter(n => n < 100)) {
    const U = ctx.window.A2_UNITS[n];
    for (const c of U.cards) {
      const head = A2.cardHead(c, U);
      if (c.type !== 'listen') { assert.equal(count(head, /clip-btn/g), 0, `${n} ${c.id}`); continue; }
      const a = U.audio[c.audio];
      assert.equal(count(head, /class="clip-btn"/g), 1, `${n} ${c.id}: one play button`);
      assert.ok(head.includes(a.src ? `src="${a.src}"` : `data-track="${a.track}"`), `${n} ${c.id}: the button plays the right recording`);
      for (const mode of ['lesson', 'slide']) {
        const body = A2.renderCard(c, U, mode);
        assert.doesNotMatch(body, /<audio|<iframe|clip-btn|class="split/, `${n} ${c.id}: no player and no side column beside the questions`);
        assert.match(body, /class="items cols/, `${n} ${c.id}: two columns of questions`);
        assert.ok(body.includes(`href="${a.page}"`), `${n} ${c.id}: the source stays credited`);
      }
    }
  }
});

test('every writing task is one short paragraph about the topic of the Unit', () => {
  const topics = new Set(), other = /\b(message|e-?mail|letter|diary|post|report|profile|guide|invitation|summary|proposal|enquiry|dear)\b/i;
  const task = (p, where) => {
    const size = `${p.min}–${p.max} words`;
    assert.ok(p.task.startsWith('Write **one short paragraph**') || p.task.includes('. Write **one short paragraph**'), where + ' task');
    assert.ok(p.task.includes(`(**${size}**)`), where + ' states the length');
    assert.match(p.plan[0], /^\*\*Topic sentence:\*\*/, where); assert.match(p.plan.at(-1), /^\*\*Closing sentence:\*\*/, where);
    assert.match(p.checklist[0], /^My first sentence /, where); assert.ok(p.checklist.at(-1).endsWith(`one paragraph with ${size}.`), where);
    for (const text of [p.task, ...p.plan, ...p.checklist]) assert.doesNotMatch(text, other, where);
    assert.ok(!topics.has(p.task), where + ' has its own topic'); topics.add(p.task);
  };
  for (const n of C.built.filter(n => n < 100)) {
    const U = ctx.window.A2_UNITS[n], where = 'Unit ' + n, stage = U.stages.find(s => s.skill === 'writing');
    const cards = U.cards.filter(c => c.stage === stage.id); assert.deepEqual(Array.from(cards, c => c.type), ['read', 'write'], where);
    const [m, w] = cards, topic = m.textTitle, low = topic[0].toLowerCase() + topic.slice(1);
    task(w, where); task(ctx.window.A2_HOMEWORK[n].parts.find(p => p.type === 'writing'), where + ' homework');
    assert.equal(m.text.length, 1, where + ': one paragraph in the model'); assert.deepEqual([...w.model], [topic, m.text[0]], where);
    const words = m.text[0].split(/\s+/).length; assert.ok(words >= w.min && words <= w.max, `${where}: the model has ${words} words`);
    const at = Array.from(m.items, it => { const k = m.text[0].indexOf(it.ev); assert.ok(it.ev && k >= 0, `${where}: ${it.q}`); return [k, k + it.ev.length]; });
    assert.equal(at[0][0], 0, where + ': question 1 looks at the topic sentence'); assert.equal(Math.max(...at.map(x => x[1])), m.text[0].length, where + ': one question looks at the closing sentence');
    at.sort((a, b) => a[0] - b[0]).forEach((x, i) => assert.ok(!i || x[0] >= at[i - 1][1], where + ': separate evidence for every question'));
    assert.ok((stage.name + ' ' + stage.caption).toLowerCase().includes(topic.toLowerCase()), where + ': the stage names the topic');
    assert.match(U.goals.at(-1), /paragraph/); assert.match(U.cards.find(c => c.type === 'wrap').cando.at(-1), /paragraph/);
    assert.equal(C.units[n - 1][8], `A short paragraph: ${low}`);
  }
  assert.equal(topics.size, 72);
  C.units.forEach(u => assert.match(u[8], /^A short paragraph: \S/, 'Unit ' + u[0]));
  assert.equal(new Set(C.units.map(u => u[8])).size, 42);
});

test('the text of a numbered task step stays in one piece', () => {
  const ui = { window: {}, location: { search: '?u=20' }, URLSearchParams, document: { addEventListener() {} } };
  vm.createContext(ui);
  for (const name of ['core', 'cards']) vm.runInContext(read(`assets/js/${name}.js`), ui);
  for (const n of [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36]) for (const c of ctx.window.A2_UNITS[n].cards.filter(c => c.type === 'speak' && c.steps)) {
    const list = ui.window.A2.renderCard(c, ctx.window.A2_UNITS[n], 'slides').match(/<ol class="steps">(.*?)<\/ol>/s)[1];
    assert.equal(list.match(/<li><span>.*?<\/span><\/li>/gs).join(''), list, `${n} ${c.id}`);
    assert.equal(list.match(/<li>/g).length, c.steps.length, `${n} ${c.id}`);
  }
  for (const file of ['cards', 'homework']) assert.doesNotMatch(read(`assets/js/${file}.js`), /class="steps">[^`]*`<li>\$\{/, 'a step is one flex item, so its markup needs a wrapper');
});

test('the size of a gap in Unit 20 does not show where no article is needed', () => {
  const ui = { window: {}, location: { search: '?u=20' }, URLSearchParams, document: { addEventListener() {} } };
  vm.createContext(ui);
  for (const name of ['core', 'cards']) vm.runInContext(read(`assets/js/${name}.js`), ui);
  const U = ctx.window.A2_UNITS[20], H = ctx.window.A2_HOMEWORK[20], { A2 } = ui.window;
  for (const [id, gaps] of [['exA', 8], ['exD', 18], ['exF', 27], ['exG', 14]]) {
    const widths = Array.from(A2.renderCard(U.cards.find(c => c.id === id), U, 'lesson').matchAll(/<input[^>]*width:\s*(\d+)ch/g), m => +m[1]);
    assert.equal(widths.length, gaps, id); assert.equal(new Set(widths).size, 1, id);
  }
  const longest = Array.from(H.parts.find(p => p.id === 'forms').items, it => Math.max(...keys(it).map(a => a.length)));
  assert.ok(longest.every(n => n <= 3), 'homework gaps have one size too');
});

test('every picture in the lessons and homework has its own 3D icon', () => {
  const key = e => Array.from(e).map(c => c.codePointAt(0).toString(16)).filter(h => h !== 'fe0f').join('-');
  const missing = new Set(); let pictures = 0;
  const walk = o => {
    if (o && typeof o === 'object') Object.values(o).forEach(walk);
    else if (typeof o === 'string' && /^[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(o) && !/[\p{L}\p{N}\s]/u.test(o)) { pictures++; if (!ctx.window.A2_ICONS[key(o)]) missing.add(o); }
  };
  walk(ctx.window.A2_UNITS); walk(ctx.window.A2_HOMEWORK);
  assert.ok(pictures > 1000, 'icons, word cards, text cards and warm-up pictures are all checked'); assert.deepEqual([...missing], []);
});

test('settings and icons are consistent', () => {
  const S = ctx.window.A2_SETTINGS;
  assert.ok(S.passMark >= 50 && S.passMark <= 100);
  for (const [k, v] of Object.entries(S.units)) { assert.ok((+k >= 1 && +k <= 42) || (+k >= 101 && +k <= 114) || +k === 201 || +k === 202); ['lesson', 'slides', 'homework'].forEach(f => assert.equal(typeof v[f], 'boolean')); }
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

test('Units 10–36 follow the printed exercises, with separate listening for class and homework', () => {
  const expected = [
    [10, 43, 'ABC', 'DEF'],
    [11, 46, 'ABC', 'DEF'],
    [12, 49, 'ABC', 'DEF', 'GHI'],
    [13, 55, 'ABC', 'DEF'],
    [14, 58, 'ABCD', 'EFG'],
    [15, 61, 'ABC', 'DEF', 'GHI'],
    [16, 67, 'ABC', 'DEF'],
    [17, 70, 'ABCD', 'EFG'],
    [18, 73, 'ABC', 'DEFG', 'HIJK'],
    [19, 79, 'ABC', 'DEF'],
    [20, 82, 'ABCD', 'EFG'],
    [21, 85, 'ABC', 'DEFG', 'HIJ'],
    [22, 95, 'ABC', 'DEF'],
    [23, 98, 'ABC', 'DEF'],
    [24, 101, 'ABC', 'DEF', 'GHI'],
    [25, 107, 'ABC', 'DEF'],
    [26, 110, 'ABC', 'DEF'],
    [27, 113, 'ABC', 'DEF', 'GHI'],
    [28, 119, 'ABC', 'DEF'],
    [29, 122, 'ABC', 'DEF'],
    [30, 125, 'ABC', 'DEF', 'GHI'],
    [31, 131, 'ABC', 'DEF'],
    [32, 134, 'ABC', 'DEF'],
    [33, 137, 'ABC', 'DEF', 'GHI'],
    [34, 143, 'ABCD', 'EFG'],
    [35, 146, 'ABC', 'DEF'],
    [36, 149, 'ABC', 'DEF', 'GHI']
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
  assert.equal(recordings.size, 108);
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
  const badge = {}, label = { textContent: '36' }, classList = { toggle() {} };
  const left = { dataset: { ml: 'exE-1' }, querySelector: sel => sel === '.num' ? label : {}, classList };
  const right = { dataset: { mr: 'reply' }, querySelector: () => badge, classList };
  const box = { querySelectorAll: sel => sel === '[data-ml]' ? [left] : [right] };
  A2.paintPairs({ querySelectorAll: () => [box] }, { ans: { 'exE-1': 'reply' } });
  assert.equal(badge.textContent, '36');
});

for (const [n, pages, rows, double] of [
  [105, 'pp. 64–65', [['A', 64, 1, 6], ['B', 64, 7, 9], ['C', 64, 16, 10], ['D', 65, 26, 9], ['E', 65, 35, 8]], 'E'],
  [106, 'pp. 76–77', [['A', 76, 1, 6], ['B', 76, 7, 8], ['C', 76, 15, 6], ['D', 77, 21, 8], ['E', 77, 29, 8], ['F', 77, 37, 6]], 'D'],
  [107, 'pp. 88–89', [['A', 88, 1, 6], ['B', 88, 7, 8], ['C', 88, 15, 10], ['D', 89, 25, 8], ['E', 89, 33, 8], ['F', 89, 41, 10]], null],
  [108, 'pp. 104–105', [['A', 104, 1, 9], ['B', 104, 10, 9], ['C', 104, 19, 10], ['D', 105, 29, 8], ['E', 105, 37, 8], ['F', 105, 45, 6]], null],
  [109, 'pp. 116–117', [['A', 116, 1, 8], ['B', 116, 9, 8], ['C', 117, 17, 10], ['D', 117, 27, 9], ['E', 117, 36, 7]], 'B'],
  [110, 'pp. 128–129', [['A', 128, 1, 6], ['B', 128, 7, 6], ['C', 128, 13, 8], ['D', 129, 21, 8], ['E', 129, 29, 8], ['F', 129, 37, 6]], 'D'],
  [111, 'pp. 140–141', [['A', 140, 1, 7], ['B', 140, 8, 8], ['C', 140, 16, 8], ['D', 141, 24, 8], ['E', 141, 32, 10], ['F', 141, 42, 9]], null],
  [112, 'pp. 152–153', [['A', 152, 1, 8], ['B', 152, 9, 7], ['C', 152, 16, 8], ['D', 153, 24, 12], ['E', 153, 36, 9], ['F', 153, 45, 6]], null]
]) {
  const count = rows.reduce((sum, row) => sum + row[3], 0);
  test(`Review ${n - 100} follows ${pages}: ${count} questions, 50 marks${double ? `, exercise ${double} counts double` : ', one mark each'}`, () => {
    const ui = { window: {}, location: { search: '?u=' + n }, URLSearchParams, document: { addEventListener() {} } };
    vm.createContext(ui);
    for (const name of ['core', 'cards']) vm.runInContext(read('assets/js/' + name + '.js'), ui);
    const { A2 } = ui.window;
    const U = ctx.window.A2_UNITS[n], H = ctx.window.A2_HOMEWORK[n];
    const book = U.cards.filter(c => c.book);
    assert.deepEqual(Array.from(book, c => [c.book, c.page, c.numStart, c.items.length]).sort((a, b) => a[2] - b[2]), rows);
    for (const c of book) assert.ok(c.items.every(i => (i.points ?? 1) === (c.book === double ? 2 : 1)), c.id + ' marks');
    const stages = Array.from(U.stages, s => s.id).filter(id => ['vocab', 'grammar'].includes(id));
    for (const s of stages) {
      const extra = U.cards.filter(c => c.stage === s && !c.book);
      assert.deepEqual(Array.from(extra, c => c.items.length), [10, 10, 10]);
    }
    assert.deepEqual(Array.from(H.parts, p => p.id), stages);
    const prompts = [...U.cards, ...H.parts].flatMap(c => (c.items || []).filter(i => i.q).map(i => norm(i.q)));
    assert.equal(new Set(prompts).size, prompts.length, 'no repeated prompts');
    const answers = Object.fromEntries(Object.entries(A2.itemsIndex(U)).map(([id, it]) => [id, keys(it)[0]]));
    assert.deepEqual({ ...A2.bookScore(U, answers) }, { earned: 50, total: 50, answered: count, count });
    answers['xg1-1'] = 'wrong';
    answers[`ex${double || 'E'}-1`] = 'wrong';
    delete answers['exA-1'];
    assert.deepEqual({ ...A2.bookScore(U, answers) }, { earned: double ? 47 : 48, total: 50, answered: count - 1, count });
    assert.ok(A2.renderCard(U.cards.find(c => c.type === 'wrap'), U, 'lesson').includes(`Book score · A–${rows.at(-1)[0]}`), 'Finish names the exercises of this Review');
    const file = read(`assets/data/homework/hw${n}.js`);
    const raw = file.slice(file.indexOf('= ', file.indexOf('window.')) + 2, file.lastIndexOf(';'));
    assert.deepEqual(JSON.parse(raw), JSON.parse(JSON.stringify(H)), 'editable homework JSON');
  });
}

test('Progress Test 1 follows pp. 90–93: eight texts, 60 questions, and every answer names its Units', () => {
  const ui = { window: {}, location: { search: '?u=201' }, URLSearchParams, document: { addEventListener() {} } };
  vm.createContext(ui);
  for (const name of ['core', 'cards']) vm.runInContext(read('assets/js/' + name + '.js'), ui);
  const { A2 } = ui.window, U = ctx.window.A2_UNITS[201], H = ctx.window.A2_HOMEWORK[201], book = U.cards.filter(c => c.book);
  assert.deepEqual([A2.unitParam(), A2.name(201), A2.tag(201), A2.isTest(201), A2.isReview(201)], [201, 'Progress Test 1', 'PROGRESS TEST 1', true, false]);
  assert.deepEqual([A2.name(108), A2.tag(108), A2.isTest(108), A2.isReview(108), A2.isReview(24)], ['Review 8', 'REVIEW 08', false, true, false]);
  assert.deepEqual(Array.from(book, c => [c.book, c.page, c.numStart ?? 1, c.items.length]), [
    ['A', 90, 1, 9], ['B', 90, 1, 6], ['C', 91, 1, 9], ['D', 91, 1, 6], ['E', 92, 1, 9], ['F', 92, 1, 6], ['G', 93, 1, 9], ['H', 93, 1, 6]
  ], 'the numbers start again in every text, as in the book');
  for (const c of book) for (const [i, it] of c.items.entries()) {
    const where = `${c.id}-${i + 1}`;
    checkItem(it, where);
    assert.equal(it.q.split('___').length, 2, where + ': one gap'); assert.match(it.hint, /^\*\*[A-Z ]+\*\*$/, where + ': the word in capitals');
    assert.ok(it.u.length && it.u.every(u => u >= 1 && u <= 21), where + ': Units 1–21');
    assert.deepEqual(Array.from(it.why.split(' · ').at(-1).matchAll(/\d+/g), m => +m[0]), [...it.u], where + ': the note names the same Units');
  }
  assert.deepEqual(Array.from(H.parts, p => p.title), [...'ABCDEFGH'].map((l, i) => `Text ${l} · ${i % 2 ? 'word formation' : 'grammar'}`));
  assert.deepEqual(JSON.parse(JSON.stringify(H.parts.map(p => p.items))), JSON.parse(JSON.stringify(book.map(c => c.items))), 'the marked test has the same questions');
  const answers = Object.fromEntries(Object.entries(A2.itemsIndex(U)).map(([id, it]) => [id, keys(it)[0]]));
  assert.deepEqual({ ...A2.bookScore(U, answers) }, { earned: 60, total: 60, answered: 60, count: 60 });
  const wrap = A2.renderCard(U.cards.find(c => c.type === 'wrap'), U, 'lesson');
  assert.ok(wrap.includes('Test score · A–H') && wrap.includes('Open the marked test'));
});

test('the marker takes a right correction with the words around it, but never the unchanged sentence', () => {
  const ui = { window: { A2_UNITS: {}, A2_HOMEWORK: {} }, location: { search: '?u=1' }, URLSearchParams, document: { addEventListener() {} } };
  vm.createContext(ui); vm.runInContext(read('assets/js/core.js'), ui); const { A2 } = ui.window;
  const eggs = { t: 'error', q: 'We can’t make pancakes. We haven’t got **some** eggs.', a: ['any'] };
  for (const v of ['any', 'Any', 'any eggs', 'got any', 'We haven’t got any eggs.', "we have not got any eggs", 'We can’t make pancakes. We haven’t got any eggs.']) assert.ok(A2.isCorrect(eggs, v), v);
  for (const v of ['', 'some', 'some eggs', 'eggs', 'any pancakes', 'any some eggs', 'We haven’t got some eggs.', 'We haven’t any got eggs.']) assert.ok(!A2.isCorrect(eggs, v), v);
  const music = { q: 'What sort of ___ music do you like?', a: ['–', '-', 'x'] };
  for (const v of ['–', '-', '--', 'x', 'X', 'no article', 'zero article', 'none']) assert.ok(A2.isCorrect(music, v), v);
  for (const v of ['', 'the', 'a', 'no']) assert.ok(!A2.isCorrect(music, v), v);
  let seen = 0;
  const sets = [...Object.values(ctx.window.A2_UNITS).flatMap(U => U.cards), ...Object.values(ctx.window.A2_HOMEWORK).flatMap(H => H.parts)];
  for (const it of sets.flatMap(x => x.items || []).filter(it => it.t === 'error' && /\*\*.+?\*\*/.test(it.q))) {
    seen++; assert.ok(!A2.isCorrect(it, it.q.replace(/\*\*/g, '')), 'unchanged: ' + it.q);
    for (const a of keys(it).filter(a => a.split(' ').length < 5 && !/[.!?]$/.test(a))) assert.ok(A2.isCorrect(it, it.q.replace(/\*\*.+?\*\*/, () => a)), a + ' in: ' + it.q); /* longer keys are whole sentences */
  }
  assert.ok(seen > 150, seen + ' items');
});

test('Review 7 keeps all 50 one-mark questions on pages 88–89 separate from extra practice', () => {
  const ui = { window: {}, location: { search: '?u=107' }, URLSearchParams, document: { addEventListener() {} } };
  vm.createContext(ui);
  for (const name of ['core', 'cards']) vm.runInContext(read('assets/js/' + name + '.js'), ui);
  const { A2 } = ui.window, U = ctx.window.A2_UNITS[107], H = ctx.window.A2_HOMEWORK[107];
  const book = U.cards.filter(c => c.book);
  assert.deepEqual(Array.from(book, c => [c.book, c.page, c.numStart, c.items.length]), [
    ['A', 88, 1, 6], ['B', 88, 7, 8], ['C', 88, 15, 10],
    ['D', 89, 25, 8], ['E', 89, 33, 8], ['F', 89, 41, 10]
  ]);
  for (const s of ['vocab', 'grammar']) {
    const extra = U.cards.filter(c => c.stage === s && !c.book);
    assert.deepEqual(Array.from(extra, c => c.items.length), [10, 10, 10]);
  }
  const prompts = [...U.cards, ...H.parts].flatMap(c => (c.items || []).filter(i => i.q).map(i => norm(i.q)));
  assert.equal(new Set(prompts).size, prompts.length);
  const answers = Object.fromEntries(Object.entries(A2.itemsIndex(U)).map(([id, it]) => [id, keys(it)[0]]));
  assert.deepEqual({ ...A2.bookScore(U, answers) }, { earned: 50, total: 50, answered: 50, count: 50 });
  answers['xg1-1'] = 'wrong';
  answers['exF-10'] = 'wrong';
  delete answers['exA-1'];
  assert.deepEqual({ ...A2.bookScore(U, answers) }, { earned: 48, total: 50, answered: 49, count: 50 });
});

test('Reviews 11 and 12 keep the printed gap numbers and accept variants on the answer key', () => {
  const ui = { window: {}, location: { search: '?u=111' }, URLSearchParams, document: { addEventListener() {} } };
  vm.createContext(ui);
  for (const name of ['core', 'cards']) vm.runInContext(read('assets/js/' + name + '.js'), ui);
  const { A2 } = ui.window;
  for (const n of [111, 112]) {
    const u = ctx.window.A2_UNITS[n];
    for (const c of u.cards.filter(c => c.type === 'cloze')) {
      const html = A2.renderCard(c, u, 'lesson');
      const numbers = Array.from(html.matchAll(/aria-label="Gap (\d+)"/g), m => +m[1]);
      assert.deepEqual(numbers, Array.from(c.items, (_, k) => c.numStart + k));
    }
  }
  const items = A2.itemsIndex(ctx.window.A2_UNITS[111]);
  for (const word of ['take', 'have']) assert.ok(A2.isCorrect(items['exC-4'], word));
  for (const words of ["wouldn't worry", 'would not worry']) assert.ok(A2.isCorrect(items['exF-9'], words));
  assert.ok(!A2.isCorrect(items['exF-9'], 'will not worry'));
});
