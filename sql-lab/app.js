(function () {
'use strict';
const Lab = window.SQLLab, LESSONS = window.LESSONS, esc = Lab.esc;
const $ = id => document.getElementById(id);
const KEY = 'sqllab.v1', THEME_KEY = 'sqllab.theme';
const st = { dialect: 'my', mode: 'learn', ci: 0, li: 0, hint: 0, solved: {} };
let lab = null, lastDb = null, timer = null, filter = '';
const wide = window.matchMedia('(min-width: 1240px)'), split = window.matchMedia('(min-width: 980px)');
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');

function fromHash() {
  const m = /^#([a-z]+)\/(\d+)$/.exec(location.hash || ''); if (!m) return null;
  const ci = LESSONS.findIndex(c => c.id === m[1]), li = +m[2] - 1;
  return ci >= 0 && LESSONS[ci].items[li] ? { ci, li } : null;
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    ['dialect', 'mode', 'ci', 'li'].forEach(k => { if (s[k] != null) st[k] = s[k]; });
    st.solved = s.solved || {};
  } catch (e) { /* storage unavailable */ }
  const h = fromHash(); if (h) { st.ci = h.ci; st.li = h.li; }
  if (!LESSONS[st.ci] || !LESSONS[st.ci].items[st.li]) { st.ci = 0; st.li = 0; }
  if (st.dialect !== 'pg') st.dialect = 'my';
  if (st.mode !== 'quiz') st.mode = 'learn';
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ dialect: st.dialect, mode: st.mode, ci: st.ci, li: st.li, solved: st.solved })); } catch (e) { /* ignore */ }
}
const cur = () => LESSONS[st.ci].items[st.li];
const lid = (c, l) => c.id + '/' + l.t;
const dname = d => d === 'pg' ? 'PostgreSQL' : 'MySQL';
const total = LESSONS.reduce((n, c) => n + c.items.length, 0);
const pad2 = n => (n < 10 ? '0' : '') + n;

/* ----- editor ----- */
const ta = $('sql'), hl = $('hl');
function paint() {
  // one block per line so the gutter numbers stay aligned even when a long line wraps
  const html = Lab.highlight(ta.value, lab && lab.schema).replace(/<span class="([^"]+)">([^<]*)<\/span>/g,
    (m, c, body) => body.indexOf('\n') < 0 ? m : body.split('\n').map(p => '<span class="' + c + '">' + p + '</span>').join('\n'));
  hl.innerHTML = html.split('\n').map(l => '<div class="l">' + l + '</div>').join('');
}
function setSql(v) { ta.value = v; paint(); }
function schedule() { clearTimeout(timer); timer = setTimeout(() => runNow(true), 450); }
function insert(text) {
  const a = ta.selectionStart, b = ta.selectionEnd, v = ta.value;
  ta.value = v.slice(0, a) + text + v.slice(b);
  ta.selectionStart = ta.selectionEnd = a + text.length;
  ta.focus(); paint(); schedule();
}
ta.addEventListener('input', () => { paint(); schedule(); });
ta.addEventListener('keydown', e => {
  if (e.key === 'Tab' && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); insert('  '); }
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); setTab('out'); if (st.mode === 'quiz') checkNow(); else runNow(false); }
});
function buildKeys() {
  const words = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT JOIN', 'ON', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'AND', 'OR', 'AS', 'DISTINCT', 'COUNT(*)', 'IN', 'IS NULL', 'LIKE', 'DESC', '*', ',', '(', ')', "'", '=', ';'];
  $('keys').innerHTML = words.map(w => '<button type="button" data-k="' + esc(w) + '">' + esc(w) + '</button>').join('') +
    Lab.ORDER.map(t => '<button type="button" class="tk" data-k="' + t + '">' + t + '</button>').join('');
  $('keys').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k, before = ta.value.slice(0, ta.selectionStart), tight = /^[,()';]$/.test(k);
    const lead = (!before || /[\s(]$/.test(before) || tight) ? '' : ' ';
    insert(lead + k + (tight && k !== ',' ? '' : ' '));
  });
}

/* ----- tables ----- */
function fmt(v) {
  if (v === null || v === undefined) return '<span class="null">NULL</span>';
  if (typeof v === 'number') return esc(Number.isInteger(v) ? v : parseFloat(v.toFixed(4)));
  return esc(v);
}
const numCls = v => typeof v === 'number' ? ' n' : '';
function grid(columns, rows, o) {
  o = o || {};
  let h = '<div class="scroll"><table class="grid"><thead><tr>';
  columns.forEach((c, i) => { h += '<th class="' + (o.colCls ? o.colCls(c, i) : '') + '">' + esc(c) + '</th>'; });
  h += '</tr></thead><tbody>';
  rows.forEach((r, ri) => {
    const vals = o.vals ? o.vals(r) : r;
    h += '<tr class="' + (o.rowCls ? o.rowCls(r, ri) : '') + '">';
    vals.forEach((v, i) => { h += '<td class="' + ((o.cellCls ? o.cellCls(r, i, columns[i]) : '') + numCls(v)).trim() + '">' + (o.cell ? o.cell(r, i, v) : fmt(v)) + '</td>'; });
    h += '</tr>';
  });
  return h + '</tbody></table></div>';
}
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

/* ----- lesson list ----- */
function renderNav() {
  const f = filter.trim().toLowerCase(); let h = '', solved = 0;
  const wasOpen = new Set(Array.prototype.map.call(document.querySelectorAll('#cats details[open]'), d => +d.dataset.c));
  LESSONS.forEach((c, ci) => {
    const done = c.items.filter(l => st.solved[lid(c, l)]).length; solved += done;
    const items = c.items.map((l, li) => ({ l, li })).filter(x => !f || (x.l.t + ' ' + x.l.q + ' ' + (x.l.sql || '') + ' ' + (x.l.my || '') + ' ' + (x.l.pg || '') + ' ' + c.name).toLowerCase().includes(f));
    if (!items.length) return;
    h += '<details data-c="' + ci + '"' + ((ci === st.ci || f || wasOpen.has(ci)) ? ' open' : '') + (done === c.items.length ? ' class="all-done"' : '') + '><summary>' +
      '<span class="ix">' + pad2(ci + 1) + '</span><span class="nm">' + esc(c.name) + '<em>' + esc(c.blurb) + '</em></span>' +
      '<span class="ct">' + done + '/' + c.items.length + '</span><i class="bar"><b style="width:' + (100 * done / c.items.length) + '%"></b></i></summary><ol>';
    items.forEach(x => {
      const cls = [(ci === st.ci && x.li === st.li) ? 'cur' : '', st.solved[lid(c, x.l)] ? 'done' : ''].join(' ').trim();
      h += '<li><button type="button" class="' + cls + '" data-c="' + ci + '" data-l="' + x.li + '"' + (cls.includes('cur') ? ' aria-current="true"' : '') + '>' +
        '<i class="tick">✓</i><span class="lt">' + esc(x.l.t) + '</span>' + (x.l.my ? '<span class="dq" title="Written differently in MySQL and PostgreSQL">MY·PG</span>' : '') + '</button></li>';
    });
    h += '</ol></details>';
  });
  $('cats').innerHTML = h || '<p class="quiet" style="padding:12px 8px">No lesson matches that search.</p>';
  $('progN').textContent = solved + ' / ' + total;
  $('ring').style.strokeDashoffset = String(125.66 * (1 - solved / total));
}
function openNav(on) { $('nav').classList.toggle('open', on); $('shade').classList.toggle('open', on); }
function revealCurrent() {
  const b = document.querySelector('#cats button.cur'), box = $('cats'); if (!b) return;
  const r = b.getBoundingClientRect(), R = box.getBoundingClientRect();
  if (r.top < R.top + 8 || r.bottom > R.bottom - 8) box.scrollTop += r.top - R.top - R.height / 3;
}

/* ----- lesson card ----- */
function renderLesson() {
  const c = LESSONS[st.ci], l = cur(), quiz = st.mode === 'quiz', other = st.dialect === 'pg' ? 'my' : 'pg';
  const solved = st.solved[lid(c, l)];
  let h = '<div class="l-head"><span class="chip">' + pad2(st.ci + 1) + ' · ' + esc(c.name) + '</span><span>Lesson ' + (st.li + 1) + ' of ' + c.items.length + '</span>' +
    (solved ? '<span class="chip ok">✓ Solved</span>' : '') + '</div>';
  h += '<h1>' + esc(l.t) + '</h1><div class="task"><span class="task-k">' + (quiz ? 'Write a query from memory' : 'The task') + '</span><p>' + esc(l.q) + '</p></div>';
  if (!quiz) {
    h += '<p class="explain">' + esc(l.d) + '</p>';
    if (l.note) h += '<div class="note"><span class="vs"><i class="dot my"></i><i class="dot pg"></i></span><b>MySQL vs PostgreSQL</b><p>' + esc(l.note) + '</p></div>';
    if (l.my && l.pg) h += '<details class="other"><summary>See the ' + dname(other) + ' version</summary><pre class="code">' + Lab.highlight(l[other], lab.schema) + '</pre></details>';
  }
  const first = st.ci === 0 && st.li === 0, last = st.ci === LESSONS.length - 1 && st.li === c.items.length - 1;
  h += '<div class="lessonnav"><button class="btn" id="prevBtn" type="button"' + (first ? ' disabled' : '') + '>← Previous</button><div class="pips" aria-label="Lessons in this chapter">' +
    c.items.map((x, i) => '<button type="button" data-l="' + i + '" class="' + ((i === st.li ? 'cur ' : '') + (st.solved[lid(c, x)] ? 'done' : '')).trim() + '" title="' + esc(x.t) + '" aria-label="' + esc(x.t) + '"></button>').join('') +
    '</div><button class="btn" id="nextBtn" type="button"' + (last ? ' disabled' : '') + '>Next →</button></div>';
  $('lesson').innerHTML = h;
  $('prevBtn').onclick = () => step(-1); $('nextBtn').onclick = () => step(1);
  $('lesson').querySelector('.pips').onclick = e => { const b = e.target.closest('button'); if (b) go(st.ci, +b.dataset.l); };
}
function step(dir) {
  let ci = st.ci, li = st.li + dir;
  if (li < 0) { ci--; if (ci < 0) return; li = LESSONS[ci].items.length - 1; }
  if (li >= LESSONS[ci].items.length) { ci++; if (ci >= LESSONS.length) return; li = 0; }
  go(ci, li);
}
function go(ci, li) {
  st.ci = ci; st.li = li; save(); openLesson();
  window.scrollTo(0, 0); $('colL').scrollTop = 0; $('colR').scrollTop = 0;
  const lesson = $('lesson'); lesson.style.animation = 'none'; void lesson.offsetWidth; lesson.style.animation = '';
}

function syncChrome() {
  const quiz = st.mode === 'quiz', c = LESSONS[st.ci], l = cur();
  document.querySelectorAll('#dialectSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.d === st.dialect)));
  document.querySelectorAll('#modeSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === st.mode)));
  $('dBadge').textContent = quiz ? 'answer.' + (st.dialect === 'pg' ? 'postgres' : 'mysql') + '.sql' : 'query.' + (st.dialect === 'pg' ? 'postgres' : 'mysql') + '.sql';
  $('edDot').className = 'dot ' + st.dialect;
  $('edLabel').textContent = quiz ? 'The result updates as you type' : 'Edit it and watch the result change';
  $('runBtn').hidden = quiz; $('resetBtn').hidden = quiz;
  $('checkBtn').hidden = !quiz; $('hintBtn').hidden = !quiz; $('showBtn').hidden = !quiz;
  ta.placeholder = quiz ? 'Type your ' + dname(st.dialect) + ' query here' : 'Type your SQL here';
  $('crumb').innerHTML = '<b>SQL Lab</b><i>/</i>' + esc(c.name) + '<i>/</i>' + esc(l.t);
  document.title = l.t + ' · SQL Lab';
  const hash = '#' + c.id + '/' + (st.li + 1);
  if (location.hash !== hash) { try { history.replaceState(null, '', hash); } catch (e) { /* file: or sandboxed */ } }
}
function openLesson() {
  const l = cur(), quiz = st.mode === 'quiz';
  st.hint = 0; syncChrome(); renderNav(); renderLesson(); revealCurrent();
  showMsg(''); $('hint').className = 'hintbox'; $('hint').innerHTML = ''; $('hintBtn').disabled = false; $('hintBtn').textContent = 'Hint';
  setSql(quiz ? '' : lab.refSql(l, st.dialect));
  renderTarget();
  runNow(true);
}
function renderTarget() {
  const box = $('target'), l = cur();
  if (st.mode !== 'quiz') { box.hidden = true; return; }
  const exp = lab.expected(l, st.dialect); box.hidden = false;
  if (exp.error || !exp.set) { box.innerHTML = '<p class="quiet">No target preview for this task.</p>'; return; }
  box.innerHTML = '<div class="sec"><h3>' + (l.verify ? 'Target: what the table should hold afterwards' : 'Target result') + '</h3><span class="count">' +
    plural(exp.set.values.length, 'row') + (exp.ordered ? ' · order matters' : '') + '</span></div>' + grid(exp.set.columns, exp.set.values);
}

/* ----- tabs ----- */
function setTab(t) {
  const out = t !== 'db';
  $('tabOut').setAttribute('aria-selected', String(out)); $('tabDb').setAttribute('aria-selected', String(!out));
  $('paneOut').hidden = !out; $('paneDb').hidden = out;
}

/* ----- running ----- */
function showMsg(text, kind) {
  const m = $('msg'); m.className = 'msg' + (text ? ' show ' + (kind || 'err') : ''); m.innerHTML = text ? '<div class="m-t">' + text + '</div>' : '';
}
function runNow(auto) {
  clearTimeout(timer);
  if (!lab) return;
  const sql = ta.value, res = $('results'), vis = $('visual');
  if (!sql.trim()) {
    res.classList.remove('stale');
    res.innerHTML = '<div class="sec"><h3>' + (st.mode === 'quiz' ? 'Your result' : 'Result') + '</h3></div><p class="quiet">' + (st.mode === 'quiz' ? 'Type a query in the editor. Your result appears here as you type, so you can compare it with the target.' : 'The editor is empty. Type a query or press Reset query.') + '</p>';
    vis.hidden = true; if (auto) showMsg(''); return;
  }
  const r = lab.run(sql, st.dialect, cur());
  if (!r.ok) {
    const label = r.kind === 'dialect' ? '<b>Not valid ' + dname(st.dialect) + '.</b> ' : r.kind === 'sandbox' ? '' : '<b>Error.</b> ';
    showMsg(label + esc(r.error), r.kind === 'sql' ? 'err' : r.kind);
    res.classList.add('stale'); vis.classList.add('stale'); return;
  }
  if (!$('msg').classList.contains('ok') || !auto) showMsg('');
  res.classList.remove('stale'); vis.classList.remove('stale');
  if (lastDb) { try { lastDb.close(); } catch (e) { /* closed */ } }
  lastDb = r.db;
  let view; try { view = lab.inspect(r, st.dialect); } catch (e) { view = { mode: 'none' }; }
  let h = '<div class="sec"><h3>' + (st.mode === 'quiz' ? 'Your result' : 'Result') + '</h3>';
  if (!r.results.length) h += '</div><p class="quiet">' + (view.mode === 'change' ? 'The statement ran. See what it changed below.' : 'The query ran and returned 0 rows.') + '</p>';
  else {
    const last = r.results[r.results.length - 1];
    h += '<span class="count">' + plural(last.values.length, 'row') + ' · ' + plural(last.columns.length, 'column') + '</span></div>';
    r.results.forEach((set, i) => { h += '<div class="' + (i ? 'setgap' : '') + '">' + grid(set.columns, set.values) + '</div>'; });
  }
  res.innerHTML = h;
  renderVisual(view);
}
function renderVisual(v) {
  const box = $('visual');
  if (v.mode === 'none' || (v.mode === 'select' && !v.tables.length)) { box.hidden = true; return; }
  box.hidden = false; let h = '';
  if (v.mode === 'select') {
    h += '<div class="sec"><h3>What the query touched</h3><span class="count">the order the database works in</span></div>';
    if (v.pipeline) {
      const max = Math.max.apply(null, v.pipeline.map(s => (/^rows?$/.test(s.unit) && s.n) || 0));
      h += '<div class="pipe" aria-label="Order the database works in">';
      v.pipeline.forEach((s, i) => {
        const rows = /^rows?$/.test(s.unit) && s.n != null && max > 0;
        h += (i ? '<span class="arrow" aria-hidden="true">→</span>' : '') + '<div class="step' + (s.final ? ' final' : '') + '"><b>' + esc(s.k) + '</b>' +
          (s.n == null ? '<strong class="w">' + (s.unit ? esc(s.unit) : 'cut') + '</strong>' : '<strong>' + s.n + '</strong><span>' + esc(s.unit) + '</span>') +
          (rows && !s.final ? '<i class="meter"><u style="width:' + Math.max(4, 100 * s.n / max) + '%"></u></i>' : '') + '</div>';
      });
      h += '</div>';
    }
    h += '<div class="legend"><span><i class="k-out"></i>column returned</span><span><i class="k-used"></i>used to filter, join, group or sort</span><span><i class="k-off"></i>row not picked</span></div>';
    v.tables.forEach(t => {
      const sel = t.selected, known = sel && !t.sub;
      const info = known
        ? '<span class="pick">' + sel.size + ' of ' + t.rows.length + ' rows picked<i class="meter"><u style="width:' + (t.rows.length ? 100 * sel.size / t.rows.length : 0) + '%"></u></i></span>'
        : '<span>' + t.rows.length + ' rows · read inside a subquery or CTE</span>';
      h += '<div class="src"><div class="srchead"><code>' + t.name + '</code>' + info + '</div>' +
        grid(t.columns, t.rows, {
          vals: r => r.vals,
          colCls: c => t.role[c.toLowerCase()] || '',
          rowCls: r => (known && !sel.has(r.rid)) ? 'off' : '',
          cellCls: (r, i, c) => (known && !sel.has(r.rid)) ? '' : (t.role[c.toLowerCase()] || '')
        }) + '</div>';
    });
  } else {
    h += '<div class="sec"><h3>What changed</h3><span class="count">the database resets before every run</span></div>';
    h += '<div class="legend"><span><i class="k-add"></i>row added</span><span><i class="k-out"></i>value changed</span><span><i class="k-del"></i>row removed</span></div>';
    if (!v.changes.length) h += '<p class="quiet">Nothing changed. Every table is exactly as it was.</p>';
    v.changes.forEach(c => {
      if (c.kind === 'dropped') { h += '<div class="src"><div class="srchead"><code>' + esc(c.name) + '</code><span class="tag r">table dropped</span></div></div>'; return; }
      if (c.kind === 'view') { h += '<div class="src"><div class="srchead"><code>' + esc(c.name) + '</code><span class="tag g">view created</span></div></div>'; return; }
      if (c.kind === 'index') { h += '<div class="src"><div class="srchead"><code>' + esc(c.name) + '</code><span class="tag g">index created on ' + esc(c.on) + '</span></div></div>'; return; }
      const n = k => c.rows.filter(r => r.st === k).length;
      const tag = c.kind === 'created' ? '<span class="tag g">new table</span>' : c.kind === 'altered' ? '<span class="tag y">structure changed</span>' : '';
      const bits = c.kind === 'rows' ? [n('added') && plural(n('added'), 'row') + ' added', n('changed') && plural(n('changed'), 'row') + ' changed', n('removed') && plural(n('removed'), 'row') + ' removed'].filter(Boolean).join(', ')
        : c.kind === 'altered' ? [c.newCols.length && 'added ' + c.newCols.join(', '), c.goneCols.length && 'removed ' + c.goneCols.join(', ')].filter(Boolean).join('; ') : plural(c.rows.length, 'row');
      h += '<div class="src"><div class="srchead"><code>' + esc(c.name) + '</code>' + tag + '<span>' + esc(bits) + '</span></div>' +
        grid(c.columns, c.rows, {
          vals: r => r.vals, rowCls: r => (r.st === 'added' || r.st === 'removed') ? r.st : '',
          colCls: col => (c.newCols && c.newCols.includes(col)) ? 'newcol' : '',
          cellCls: (r, i) => (r.old && r.old[i] !== undefined) ? 'changed' : '',
          cell: (r, i, val) => (r.old && r.old[i] !== undefined) ? '<s>' + fmt(r.old[i]) + '</s>' + fmt(val) : fmt(val)
        }) + '</div>';
    });
  }
  box.innerHTML = h;
}

/* ----- quiz ----- */
function celebrate() {
  const m = $('msg');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['var(--mark)', 'var(--good)', 'var(--blue)', 'var(--my)', 'var(--fn)'];
  let h = '<span class="confetti" aria-hidden="true">';
  for (let i = 0; i < 18; i++) {
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
    h += '<i style="--c:' + colors[i % colors.length] + ';--x:' + Math.round(Math.cos(a) * d) + 'px;--y:' + Math.round(Math.sin(a) * d - 20) + 'px;--r:' + Math.round(Math.random() * 540) + 'deg"></i>';
  }
  m.insertAdjacentHTML('afterbegin', h + '</span>');
}
function checkNow() {
  const c = LESSONS[st.ci], l = cur();
  if (!ta.value.trim()) { showMsg('Type a query first.', 'dialect'); return; }
  runNow(false);
  const k = lab.check(l, ta.value, st.dialect);
  if (k.ok) {
    st.solved[lid(c, l)] = 1; save(); renderNav(); renderLesson();
    const last = st.ci === LESSONS.length - 1 && st.li === c.items.length - 1;
    showMsg('<b>Correct.</b> ' + esc(l.d), 'ok');
    $('msg').insertAdjacentHTML('afterbegin', '<span class="stamp" aria-hidden="true">✓</span>');
    if (!last) { $('msg').insertAdjacentHTML('beforeend', '<button class="btn sm" id="okNext" type="button">Next lesson →</button>'); $('okNext').onclick = () => step(1); }
    celebrate();
  } else showMsg('<b>Not yet.</b> ' + esc(k.msg), 'err');
}
function hintNow() {
  const l = cur(), ref = lab.refSql(l, st.dialect), box = $('hint'); st.hint++;
  let h = '<b>This answer uses</b><div class="chips">' + Lab.keywordsOf(ref).map(k => '<span>' + esc(k) + '</span>').join('') + '</div>';
  if (st.hint >= 2) { h += '<p><b>Its shape, with names blanked out</b></p><pre class="code">' + Lab.highlight(Lab.skeleton(ref), lab.schema) + '</pre>'; $('hintBtn').disabled = true; }
  else $('hintBtn').textContent = 'Bigger hint';
  box.innerHTML = h; box.className = 'hintbox show';
}
function setMode(m) { st.mode = m; save(); openLesson(); }

/* ----- database tab ----- */
function renderSchema() {
  $('tbls').innerHTML = Lab.ORDER.map(t => {
    const d = Lab.SCHEMA_DOC[t], n = lab.snap[t].rows.length;
    return '<section class="card tb"><header><h4>' + t + '<small>' + plural(n, 'row') + '</small></h4><p>' + esc(d.about) + '</p></header><ul>' +
      d.cols.map(c => '<li><b>' + c[0] + (c[2] ? '<i class="' + (c[2] === 'PK' ? 'pk' : 'fk') + '">' + esc(c[2] === 'PK' ? 'PK' : c[2].replace(/^FK /, '→ ')) + '</i>' : '') + '</b><span>' + c[1] + '</span></li>').join('') +
      '</ul><details><summary>Browse the ' + plural(n, 'row') + '</summary>' + grid(lab.snap[t].columns, lab.snap[t].rows, { vals: r => r.vals }) + '</details></section>';
  }).join('');
}

/* ----- wiring ----- */
$('menuBtn').onclick = () => { if (wide.matches) document.body.classList.toggle('nav-off'); else openNav(true); };
$('closeNav').onclick = () => openNav(false);
$('shade').onclick = () => openNav(false);
document.addEventListener('keydown', e => { if (e.key === 'Escape') openNav(false); });
$('cats').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (!b || !lab) return; openNav(false); go(+b.dataset.c, +b.dataset.l); });
$('search').addEventListener('input', e => { filter = e.target.value; renderNav(); });
$('dialectSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !lab) return; st.dialect = b.dataset.d; save(); openLesson(); });
$('modeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !lab) return; setMode(b.dataset.m); });
$('tabOut').onclick = () => setTab('out');
$('tabDb').onclick = () => setTab('db');
$('runBtn').onclick = () => { setTab('out'); runNow(false); };
$('checkBtn').onclick = () => { setTab('out'); checkNow(); };
$('hintBtn').onclick = hintNow;
$('showBtn').onclick = () => { setSql(lab.refSql(cur(), st.dialect)); showMsg(''); setTab('out'); runNow(false); };
$('resetBtn').onclick = () => { setSql(lab.refSql(cur(), st.dialect)); runNow(false); };
$('themeBtn').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* ignore */ }
};
window.addEventListener('hashchange', () => { const h = fromHash(); if (h && lab && (h.ci !== st.ci || h.li !== st.li)) go(h.ci, h.li); });
if (isMac) { $('runKbd').textContent = '⌘ ↵'; $('checkKbd').textContent = '⌘ ↵'; }
$('brandSub').textContent = total + ' lessons · runs in your browser';

load(); syncChrome(); renderNav(); buildKeys(); paint();
if (typeof window.initSqlJs !== 'function') {
  $('results').innerHTML = '<p class="quiet">The database engine did not load. Reload the page to try again.</p>';
} else {
  window.initSqlJs().then(SQL => { lab = Lab.createLab(SQL); renderSchema(); openLesson(); })
    .catch(e => { $('results').innerHTML = '<p class="quiet">The database engine failed to start: ' + esc(e.message || e) + '</p>'; });
}
})();
