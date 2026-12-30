/* Destination A2 · homework: auto-checked parts, pass mark, retries, writing and speaking tasks.
   A Progress Test (201–202) uses the same page: each text is checked once, then it closes and its answers open. */
(async function () {
  'use strict';
  const A2 = window.A2, esc = A2.esc, md = A2.md, ic = A2.icon;
  const root = document.getElementById('app');
  const n = A2.unitParam(), TEST = A2.isTest(n), what = A2.name(n) + (TEST ? '' : ' homework');
  await A2.loadSettings();
  const lock = (t, m) => { root.innerHTML = `<div class="lock"><div class="lock-box">${ic('🔒', 'hero')}<h1>${esc(t)}</h1><p>${esc(m)}</p><a class="btn" href="index.html">← All Units</a></div></div>`; };
  if (!A2.built(n)) return lock(`${what} is coming soon`, 'Your teacher is still preparing it.');
  if (!A2.canOpen(n, 'homework')) return lock(`${what} is not open yet`, TEST ? 'Your teacher will open it on the day of the test.' : 'Your teacher will open it after the lesson.');
  try { await A2.loadScript(`assets/data/homework/hw${A2.pad(n)}.js?t=${Date.now()}`); } catch (e) { return lock(`The ${TEST ? 'test' : 'homework'} could not load`, 'Please check your internet connection.'); }
  const H = window.A2_HOMEWORK[n];
  H.parts.forEach(p => A2.balance(p.items, 'hw' + n + p.id));
  const conf = A2.unitConf(n), pass = A2.passMark(n);
  document.title = `${TEST ? '' : 'Homework · '}${A2.name(n)} · Destination A2`;
  const KEY = `a2.hw${n}`;
  const store = Object.assign({ ans: {}, parts: {}, drafts: {}, ticks: {}, done: false }, A2.LS.get(KEY, {}));
  const save = () => A2.LS.set(KEY, store);
  const itemsById = {};
  H.parts.forEach(p => (p.items || []).forEach((it, i) => { itemsById[`hw-${p.id}-${i + 1}`] = it; }));
  if (!A2.isTeacher()) await A2.ensureStudent();
  const due = conf.due ? new Date(conf.due + 'T23:59:59') : null;
  const late = due && Date.now() > due.getTime();
  const autoParts = H.parts.filter(p => p.auto !== false);
  const pstate = id => (store.parts[id] = store.parts[id] || { best: 0, attempts: 0, passed: false });
  const finished = p => (TEST ? pstate(p.id).attempts > 0 : pstate(p.id).passed);
  const testScore = () => { const ok = autoParts.reduce((s, p) => s + (pstate(p.id).ok || 0), 0), total = autoParts.reduce((s, p) => s + p.items.length, 0); return { ok, total, pct: Math.round((ok / total) * 100) }; };

  const partHtml = (p, k) => {
    const st = pstate(p.id);
    const revealed = finished(p) || st.attempts >= 3;
    const clips = [].concat(p.audio || []);
    let body = '';
    /* listening: the head keeps only the title and the small play buttons, as in the lesson */
    if (clips.length) body += `<p class="lead">${md(p.instructions || '')}${p.glossary ? `<small><b>Words you may hear:</b> ${md(p.glossary)}</small>` : ''}</p>`;
    if (p.text) body += `<div class="text-card hw-text">${p.text.title ? `<h3>${ic(p.text.icon || '📄', 'sm')} ${md(p.text.title)}</h3>` : ''}${p.text.paragraphs.map((x, i) => `<p><span class="pn">${i + 1}</span>${A2.withEvidence(x, p.items, `hw-${p.id}`)}</p>`).join('')}</div>`;
    if (p.bank) body += `<div class="bank">${p.bank.map(w => `<span>${esc(w)}</span>`).join('')}</div>`;
    if (p.items) body += `<div class="set ${revealed ? '' : 'no-eye'}" data-set="hw-${p.id}">${A2.renderItems(p.items, `hw-${p.id}`, { matchOptions: p.matchOptions, cols: p.cols })}</div>`;
    if (clips.length) body += A2.credit(clips.map(key => H.audio[key]));
    if (p.type === 'writing') body += `<div class="task big">${ic('📝', 'md')}<div><b>Your task</b><p>${md(p.task)}</p></div></div>${p.plan ? `<div class="plan"><b>Plan</b><ol>${p.plan.map(x => `<li>${md(x)}</li>`).join('')}</ol></div>` : ''}
      <label class="draft-l" for="hw-draft">Your text <span class="wc" data-wc="hw-${p.id}">0 words</span> · ${p.min}–${p.max} words</label><textarea class="draft" id="hw-draft" data-draft="hw-${p.id}" rows="8" placeholder="Write here…"></textarea>
      <div class="checklist"><b>Check before you send</b>${p.checklist.map((x, i) => `<label><input type="checkbox" data-tick="hw-${p.id}-${i}"> ${md(x)}</label>`).join('')}</div>`;
    if (p.type === 'speaking') body += `<div class="task big">${ic('🎙️', 'md')}<div><b>Your task</b><p>${md(p.task)}</p></div></div>${p.prompts ? `<ol class="steps">${p.prompts.map(x => `<li><span>${md(x)}</span></li>`).join('')}</ol>` : ''}
      <div class="rec"><button type="button" class="btn sm y" data-rec>● Record</button><audio controls hidden></audio><a class="btn sm ghost" data-rec-dl hidden download="unit${n}-speaking.webm">⬇ Save my recording</a></div>
      <div class="checklist">${(p.checklist || []).map((x, i) => `<label><input type="checkbox" data-tick="hw-${p.id}-${i}"> ${md(x)}</label>`).join('')}</div>`;
    const status = p.auto === false
      ? (st.passed ? `<span class="pstat ok">✓ Sent</span>` : `<span class="pstat">To do</span>`)
      : TEST && finished(p) ? `<span class="pstat ${st.passed ? 'ok' : 'bad'}">${st.ok} / ${p.items.length}</span>`
      : (st.passed ? `<span class="pstat ok">✓ Passed · ${st.best}%</span>` : st.attempts ? `<span class="pstat bad">${st.best}% · try again</span>` : `<span class="pstat">${(p.items || []).length} questions</span>`);
    const action = p.auto === false
      ? `<button type="button" class="btn" data-submit="${p.id}">${p.type === 'writing' ? 'Send my writing' : 'Mark as done'}</button>`
      : `${TEST && finished(p) ? '' : `<button type="button" class="btn" data-grade="${p.id}">✓ Check ${TEST ? esc(p.title.split(' · ')[0]) : `part ${k + 1}`}</button>`}<span class="score" data-score="hw-${p.id}">${st.attempts ? st.best + '%' : '–'}</span>`;
    const hint = p.auto === false ? '' : TEST ? (revealed ? 'This text is closed. The right answers are under the red questions.' : 'You can check this text only once.')
      : revealed ? 'You can now open each answer with the eye.' : `You need ${pass}%. The answers open after you pass (or after three tries).`;
    return `<section class="hw-part ${st.passed ? 'passed' : ''} ${clips.length ? 'listening' : ''}" id="part-${p.id}">
      <header class="hw-head"><div class="hw-ic">${ic(p.icon || '📝', 'md')}</div><div><h2>${TEST ? '' : `Part ${k + 1} · `}${md(p.title)}</h2>${clips.length ? '' : `<p>${md(p.instructions || '')}</p>`}</div>${status}${clips.length ? `<div class="clips">${clips.map((key, i) => A2.player(H.audio[key], key, clips.length > 1 ? i + 1 : 0)).join('')}</div>` : ''}</header>
      <div class="hw-body">${body}<div class="hw-actions">${action}<span class="hw-msg" data-msg="${p.id}" aria-live="polite">${hint}</span></div></div></section>`;
  };

  /* the result of a Progress Test: the score and the Units behind the wrong answers */
  const testResult = () => {
    const { ok, total, pct } = testScore(), units = {};
    H.parts.forEach(p => p.items.forEach((it, i) => { if (!A2.isCorrect(it, store.ans[`hw-${p.id}-${i + 1}`])) (it.u || []).forEach(u => { units[u] = (units[u] || 0) + 1; }); }));
    const list = Object.entries(units).sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([u, x]) => {
      const text = `<b>${A2.name(+u)}</b> ${esc(window.COURSE.units[u - 1][2])} <i>${x}</i>`;
      return A2.canOpen(+u, 'lesson') ? `<a class="chip" href="lesson.html?u=${u}">${text}</a>` : `<span class="chip">${text}</span>`;
    }).join('');
    return `${ic('🏆', 'xl')}<h2>${ok} / ${total} · ${pct}%</h2><p>The test is finished. Your teacher can see your result.</p>
      ${list ? `<div class="hw-units"><p><b>Units to review</b> (the number shows how many answers were wrong)</p>${list}</div>` : '<p><b>Every answer is correct. Well done!</b></p>'}`;
  };

  function render() {
    const passedAuto = autoParts.filter(finished).length;
    const total = H.parts.length, done = H.parts.filter(finished).length;
    root.innerHTML = `
      <header class="topbar"><a class="brand" href="index.html">${ic('🧭', 'sm')}<span>DESTINATION <b>A2</b></span></a>
        <div class="top-title"><span class="unit-pill">${TEST ? '' : 'HOMEWORK · '}${A2.tag(n)}</span><b>${esc(TEST ? H.unitTitle : H.title)}</b></div>
        <nav class="top-actions">${TEST && !A2.canOpen(n, 'lesson') ? '' : `<a class="btn sm ghost" href="lesson.html?u=${n}">${ic('📘', 'xs')} ${TEST ? 'Class version' : 'Lesson'}</a>`}${A2.studentChip()}</nav></header>
      ${A2.isTeacher() && !conf.homework ? `<div class="banner">${ic('🧑‍🏫', 'xs')} Teacher view: this ${TEST ? 'test' : 'homework'} is closed for students.</div>` : ''}
      <main class="hw${TEST ? ' test' : ''}">
        <section class="hw-hero"><div><p class="kicker">${A2.tag(n)} · ${esc(H.unitTitle || '')}</p><h1>${md(H.heading || 'Homework')}</h1><p class="lead">${md(H.intro || '')}</p>
          <div class="hw-meta">${due ? `<span class="chip ${late ? 'late' : ''}">${ic('📅', 'xs')} Due ${esc(due.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }))}${late ? ' · late' : ''}</span>` : ''}<span class="chip">${ic('🎯', 'xs')} ${TEST ? `${testScore().total} questions · one mark each` : `Pass mark ${pass}% per part`}</span><span class="chip">${ic('🧩', 'xs')} ${total} ${TEST ? 'texts' : 'parts'}</span></div>
          ${conf.note ? `<p class="note">${ic('📌', 'xs')}<span><b>Teacher’s note:</b> ${esc(conf.note)}</span></p>` : ''}</div>
          <div class="hw-progress"><div class="ring" style="--p:${Math.round((done / total) * 100)}"><b>${done}/${total}</b><small>${TEST ? 'texts' : 'parts'} done</small></div></div></section>
        ${H.parts.map(partHtml).join('')}
        <section class="hw-final ${store.done ? 'ok' : ''}">${store.done ? (TEST ? testResult() : `${ic('🏆', 'xl')}<h2>Homework complete!</h2><p>Great work. Your teacher can see your results.</p>`) : `${ic('🚩', 'lg')}<h2>${passedAuto}/${autoParts.length} ${TEST ? 'texts checked' : 'checked parts passed'}</h2><p>${TEST ? 'Check every text to see your score and the Units to review.' : A2.isReview(n) ? 'Pass both parts to finish this review.' : 'Pass every checked part and send your writing to finish.'}</p>`}
          ${TEST && A2.isTeacher() && done ? '<button type="button" class="btn sm ghost" data-again>↺ Clear this test on this device</button>' : ''}</section>
      </main>`;
    const main = root.querySelector('.hw');
    q = A2.bindQuestions(main, store, itemsById, save);
    A2.bindCommon(main, store, save);
    A2.restoreCommon(main, store);
    H.parts.forEach(p => { if (pstate(p.id).attempts) markPart(main, p, false); });
    /* a closed text of a test: no more changes, and the answers under the wrong questions are open */
    if (TEST) H.parts.filter(finished).forEach(p => {
      main.querySelectorAll(`#part-${p.id} .gap`).forEach(el => { el.readOnly = true; });
      main.querySelectorAll(`#part-${p.id} .item.bad [data-eye]`).forEach(b => b.click());
    });
  }
  let q;
  const markPart = (main, p, count) => {
    const [ok, total] = A2.grade(main, `hw-${p.id}`, store, itemsById);
    if (!count || !total) return;
    const pct = Math.round((ok / total) * 100), st = pstate(p.id);
    st.attempts++; st.best = Math.max(st.best, pct); if (TEST) st.ok = ok;
    const wasPassed = st.passed; if (pct >= pass) st.passed = true;
    save();
    A2.log({ unit: n, kind: 'hw-part', part: p.id, pct, passed: pct >= pass, late: !!late });
    if (TEST) A2.toast(`${ok} / ${total} in ${p.title.split(' · ')[0]}.`); else if (st.passed && !wasPassed) A2.toast(`Part passed with ${pct}%! 🎉`); else if (!st.passed) A2.toast(`${pct}%. You need ${pass}%. Check the red questions and try again.`);
    checkDone(); render();
    const el = document.getElementById('part-' + p.id); if (el) el.scrollIntoView({ block: 'start' });
  };
  const checkDone = () => {
    if (store.done) return;
    if (H.parts.every(finished)) {
      store.done = true; save();
      const scores = {}; autoParts.forEach(p => { scores[p.id] = pstate(p.id).best; });
      const avg = TEST ? testScore().pct : Math.round(autoParts.reduce((s, p) => s + pstate(p.id).best, 0) / Math.max(1, autoParts.length));
      const w = H.parts.find(p => p.type === 'writing');
      A2.log({ unit: n, kind: 'homework', pct: avg, passed: !TEST || avg >= pass, late: !!late, parts: scores, writing: w ? String((store.drafts || {})['hw-' + w.id] || '').slice(0, 2000) : '' });
    }
  };
  document.addEventListener('click', e => {
    if (e.target.closest('[data-again]') && confirm('Clear all the answers and scores of this test on this device?')) { A2.LS.del(KEY); location.reload(); return; }
    const g = e.target.closest('[data-grade]');
    if (g) {
      const p = H.parts.find(x => x.id === g.dataset.grade);
      const unanswered = p.items.filter((it, i) => !String(store.ans[`hw-${p.id}-${i + 1}`] || '').trim()).length;
      const ask = (unanswered ? `${unanswered} question(s) are empty. ` : '') + (TEST ? 'You can check this text only once. Check it now?' : unanswered ? 'Check anyway?' : '');
      if (ask && !confirm(ask)) return;
      markPart(root.querySelector('.hw'), p, true); return;
    }
    const s = e.target.closest('[data-submit]');
    if (s) {
      const p = H.parts.find(x => x.id === s.dataset.submit);
      const ticks = (p.checklist || []).every((x, i) => (store.ticks || {})[`hw-${p.id}-${i}`]);
      const msg = root.querySelector(`[data-msg="${p.id}"]`);
      if (p.type === 'writing') {
        const text = (store.drafts || {})['hw-' + p.id] || ''; const wc = A2.words(text);
        if (wc < p.min) { msg.textContent = `Please write at least ${p.min} words (now ${wc}).`; return; }
        if (!ticks) { msg.textContent = 'Please tick every line of the checklist first.'; return; }
        A2.log({ unit: n, kind: 'hw-writing', part: p.id, words: wc, writing: text.slice(0, 2000), late: !!late });
      } else if (!ticks) { msg.textContent = 'Please tick every line first.'; return; }
      else A2.log({ unit: n, kind: 'hw-speaking', part: p.id, late: !!late });
      pstate(p.id).passed = true; save(); checkDone(); render(); A2.toast('Sent. Well done!');
    }
  });
  render();
})();
