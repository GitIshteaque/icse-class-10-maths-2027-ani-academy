(async function () {
  const TEACHER_PIN = '2027';
  const KEY_CHK = 'ani_c9_checks_v1';
  const KEY_SCORES = 'ani_c9_scores_v1';
  const KEY_MATRIX = 'ani_c9_matrix_v1';
  const KEY_PIN = 'ani_c9_pin_ok_v1';
  const KEY_THEME = 'ani_maths_theme_v1';

  const res = await fetch('./data/schedule.json?v=3');
  const DATA = await res.json();

  const LEVELS = [
    { num: 1, title: 'Level 1: Algebra Core', sub: '27–29 Dec • Logarithms & Simultaneous Linear Equations + Boss: Test 1A', color: '#f6dc84', start: 0, end: 3 },
    { num: 2, title: 'Level 2: Statistics & Trigonometry Foundations', sub: '30 Dec – 1 Jan • Statistics & Trigonometry + Boss: Test 1B', color: '#aee3c6', start: 3, end: 6 },
    { num: 3, title: 'Level 3: Word Problems & Test 1 Mastery', sub: '2–6 Jan • Word Problems + Mistake Drills + Bosses: Test 1C, Test 1D, Test 2A', color: '#a9b5ef', start: 6, end: 11 },
    { num: 4, title: 'Level 4: Exam-Week Sprint & Revision Test 1', sub: '7–14 Jan • Light Maintenance + Bosses: Test 2B, Test 2C, Revision Test 1', color: '#f4c79a', start: 11, end: 19 },
    { num: 5, title: 'Level 5: Final Mock & 95+ Arena', sub: '15–18 Jan • Top-15 Must-Do + Error Audit + Final Boss: Full Mock Test', color: '#f3b1a8', start: 19, end: 23 },
  ];

  let checks = JSON.parse(localStorage.getItem(KEY_CHK) || '{}');
  let scores = JSON.parse(localStorage.getItem(KEY_SCORES) || '{}');
  let matrix = JSON.parse(localStorage.getItem(KEY_MATRIX) || '{}');
  let pinUnlocked = sessionStorage.getItem(KEY_PIN) === '1';
  let activeTab = 'levels';

  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem(KEY_THEME, t);
    document.getElementById('themeBtn').innerHTML = t === 'dark' ? '&#9790;' : '&#9788;';
  }

  function updatePinUI() {
    const b = document.getElementById('pinBtn');
    b.textContent = pinUnlocked ? '🔓 Teacher Unlocked' : '🔒 Teacher Marks';
    b.classList.toggle('unlocked', pinUnlocked);
  }

  function openPinModal() {
    document.getElementById('pinErr').textContent = '';
    const inp = document.getElementById('pinInput');
    inp.value = '';
    document.getElementById('pinModal').classList.add('open');
    setTimeout(() => inp.focus(), 40);
  }

  function closePinModal() {
    document.getElementById('pinModal').classList.remove('open');
  }

  function daysUntil(iso) {
    const now = new Date();
    const tgt = new Date(iso + 'T09:00:00+05:30');
    const diff = Math.ceil((tgt - now) / (1000 * 60 * 60 * 24));
    return diff > 0 ? `${diff} days` : (diff === 0 ? 'TODAY!' : 'Done');
  }

  function calcXP() {
    let xp = 0;
    let quests = 0;
    for (const d of DATA.days) {
      const c = checks[d.date] || {};
      if (c.video) xp += 25;
      if (c.wb) { xp += 50; quests++; }
      if (c.sub) xp += 25;
    }
    const maxXp = DATA.days.length * 100;
    let rank = 'Level 1: Apprentice';
    if (xp >= 1600) rank = 'Level 5: ICSE 95+ Legend';
    else if (xp >= 1100) rank = 'Level 4: Strategist';
    else if (xp >= 650) rank = 'Level 3: Challenger';
    else if (xp >= 250) rank = 'Level 2: Explorer';
    return { xp, maxXp, quests, rank };
  }

  function renderHUD() {
    const { xp, maxXp, quests, rank } = calcXP();
    const pct = Math.min(100, Math.round((xp / maxXp) * 100));
    document.getElementById('playerRank').textContent = rank;
    document.getElementById('playerXp').textContent = `${xp} XP`;
    document.getElementById('playerSub').textContent = `${quests} / ${DATA.workbooks.length} Workbooks Cleared (${pct}% XP)`;
    document.getElementById('cdProgFill').style.width = pct + '%';
    document.getElementById('cdExamsStart').textContent = daysUntil(DATA.examsStart);
    document.getElementById('cdMathsExam').textContent = daysUntil(DATA.mathsExam);
  }

  function renderTodayMission() {
    const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const dayObj = DATA.days.find((d) => d.date === todayIso) || DATA.days[0];
    const wb = DATA.workbooks.find((w) => w.id === dayObj.wbId);
    const test = DATA.tests.find((t) => t.id === dayObj.testId);
    const ch = checks[dayObj.date] || {};

    document.getElementById('missionCard').innerHTML = `
      <div class="mission-top">
        <div>
          <span class="badge-yellow">TODAY'S QUEST &bull; ${esc(dayObj.day)}</span>
          ${dayObj.liveClass ? `<span class="badge-green" style="margin-left:6px;">Live Class</span>` : ''}
          ${test ? `<span class="badge-red" style="margin-left:6px;">Boss Test: ${esc(test.label || test.id)}</span>` : ''}
        </div>
        <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;">Budget: ${esc(dayObj.budget)}</span>
      </div>
      <h2 style="margin:4px 0 8px;font-size:19px;">${esc(dayObj.task)}</h2>
      <div class="mission-grid">
        <div class="m-box">
          <h4>1. Video (+25 XP)</h4>
          ${dayObj.video
            ? `<p style="margin:0 0 8px;font-size:13px;font-weight:600;">${esc(dayObj.video.title)}</p>
               <a class="btn-inv" href="${esc(dayObj.video.url)}" target="_blank" rel="noopener">&#9654; Watch (${esc(dayObj.video.badge)})</a>`
            : `<p style="margin:0;font-size:13px;color:var(--ink-muted);">No video today — practice &amp; recall!</p>`}
        </div>
        <div class="m-box">
          <h4>2. Daily Workbook (+50 XP)</h4>
          ${wb
            ? `<p style="margin:0 0 8px;font-size:13px;font-weight:600;">${esc(wb.id)}: ${esc(wb.title)}</p>
               <div style="display:flex;gap:6px;flex-wrap:wrap;">
                 <a class="btn-yellow" href="${esc(wb.url)}" target="_blank">Open ${esc(wb.id)}</a>
                 <a class="btn-sec" href="${esc(wb.solUrl)}" target="_blank">Solutions</a>
               </div>`
            : `<p style="margin:0;font-size:13px;color:var(--ink-muted);">${dayObj.liveClass ? esc(dayObj.liveClass) : 'Formula glance only.'}</p>`}
        </div>
        <div class="m-box">
          <h4>3. Test / Boss Battle</h4>
          ${test
            ? `<p style="margin:0 0 8px;font-size:13px;font-weight:600;">${esc(test.label || test.id)}: ${esc(test.chapters)} (${test.marks}M)</p>
               <div style="display:flex;gap:6px;flex-wrap:wrap;">
                 <a class="btn-inv" href="${esc(test.paperUrl)}" target="_blank">Open Test</a>
                 <a class="btn-sec" href="${esc(test.keyUrl)}" target="_blank">Marking Key</a>
               </div>`
            : `<p style="margin:0;font-size:13px;color:var(--ink-muted);">${dayObj.liveClass ? esc(dayObj.liveClass) : 'No test scheduled today.'}</p>`}
        </div>
      </div>
      <div class="checklist" data-chk-date="${esc(dayObj.date)}">
        <label class="chk-label"><input type="checkbox" data-chk="video" ${ch.video ? 'checked' : ''}> Video (+25 XP)</label>
        <label class="chk-label"><input type="checkbox" data-chk="wb" ${ch.wb ? 'checked' : ''}> Workbook (+50 XP)</label>
        <label class="chk-label"><input type="checkbox" data-chk="sub" ${ch.sub ? 'checked' : ''}> Submitted (+25 XP)</label>
      </div>
    `;
  }

  function renderTabContent() {
    const out = document.getElementById('tabContent');

    if (activeTab === 'levels') {
      out.innerHTML = LEVELS.map((lv) => {
        const slice = DATA.days.slice(lv.start, lv.end);
        const cleared = slice.filter((d) => checks[d.date]?.wb).length;
        return `<section class="level-card" id="lv-${lv.num}">
          <div class="level-head" style="background:${lv.color}" data-toggle-lv>
            <div>
              <h3>${esc(lv.title)}</h3>
              <p>${esc(lv.sub)}</p>
            </div>
            <span class="badge-yellow" style="background:rgba(255,255,255,0.85);">${cleared}/${slice.length} Days</span>
          </div>
          <div class="level-body">
            ${slice.map((d) => {
              const wb = DATA.workbooks.find((w) => w.id === d.wbId);
              const test = DATA.tests.find((t) => t.id === d.testId);
              const ch = checks[d.date] || {};
              return `<article class="card">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                    <span class="badge-yellow">${esc(d.day)}</span>
                    <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);">${esc(d.budget)}</span>
                  </div>
                  ${d.liveClass ? `<div style="font-size:12px;font-weight:700;color:var(--success);margin-bottom:4px;">&#9679; ${esc(d.liveClass)}</div>` : ''}
                  <div style="font-weight:700;font-size:14px;margin-bottom:4px;">${esc(d.task)}</div>
                  ${d.video ? `<div style="font-size:12px;color:var(--ink-muted);">Video: <a href="${esc(d.video.url)}" target="_blank" style="color:var(--accent);text-decoration:underline;">${esc(d.video.title)}</a></div>` : ''}
                  <div class="checklist" data-chk-date="${esc(d.date)}" style="margin-top:8px;padding-top:8px;">
                    <label class="chk-label" style="font-size:11.5px;padding:4px 8px;"><input type="checkbox" data-chk="video" ${ch.video ? 'checked' : ''}> Vid</label>
                    <label class="chk-label" style="font-size:11.5px;padding:4px 8px;"><input type="checkbox" data-chk="wb" ${ch.wb ? 'checked' : ''}> WB</label>
                    <label class="chk-label" style="font-size:11.5px;padding:4px 8px;"><input type="checkbox" data-chk="sub" ${ch.sub ? 'checked' : ''}> Sub</label>
                  </div>
                </div>
                <div class="card-actions">
                  ${wb ? `<a class="btn-yellow" href="${esc(wb.url)}" target="_blank">${esc(wb.id)}</a><a class="btn-sec" href="${esc(wb.solUrl)}" target="_blank">Solutions</a>` : ''}
                  ${test ? `<a class="btn-inv" href="${esc(test.paperUrl)}" target="_blank">${esc(test.label || test.id)}</a><a class="btn-sec" href="${esc(test.keyUrl)}" target="_blank">Key</a>` : ''}
                </div>
              </article>`;
            }).join('')}
          </div>
        </section>`;
      }).join('');
      return;
    }

    if (activeTab === 'workbooks') {
      out.innerHTML = `<div class="grid">
        ${DATA.workbooks.map((w) => `<article class="card">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span class="badge-yellow">${esc(w.id)}</span>
              <span style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-muted);">${esc(w.chapter)} &bull; ${w.qCount} Qs</span>
            </div>
            <div style="font-weight:700;font-size:14.5px;">${esc(w.title)}</div>
          </div>
          <div class="card-actions">
            <a class="btn-inv" href="${esc(w.url)}" target="_blank">Open Workbook</a>
            <a class="btn-sec" href="${esc(w.solUrl)}" target="_blank">Open Solutions</a>
          </div>
        </article>`).join('')}
      </div>`;
      return;
    }

    if (activeTab === 'tests') {
      const tableHtml = `<div class="tbl-wrap"><table>
        <thead><tr><th>Test ID</th><th>Date</th><th>Mode</th><th>Chapters</th><th>Marks</th><th>Score (Teacher Only)</th><th>Actions</th></tr></thead>
        <tbody>
          ${DATA.tests.map((t) => `<tr>
            <td><b>${esc(t.id)}</b></td>
            <td>${esc(t.dayLabel)}</td>
            <td><span class="${t.mode.includes('In-Class') ? 'badge-red' : 'badge-green'}">${esc(t.mode)}</span></td>
            <td>${esc(t.chapters)}</td>
            <td style="font-family:var(--font-mono);">${t.marks}M</td>
            <td><input class="score-inp" type="number" min="0" max="${t.marks}" data-score-id="${esc(t.id)}" value="${esc(scores[t.id] ?? '')}" placeholder="0"> / ${t.marks}</td>
            <td style="white-space:nowrap;">
              <a class="btn-inv" href="${esc(t.paperUrl)}" target="_blank">Paper</a>
              <a class="btn-sec" href="${esc(t.keyUrl)}" target="_blank">Key</a>
            </td>
          </tr>`).join('')}
        </tbody>
      </table></div>`;

      out.innerHTML = wrapWithBlurLock('Pre-Decided Test Results & Marks Input', tableHtml);
      return;
    }

    if (activeTab === 'matrix') {
      const cols = ['Recap', 'Workbooks', 'T1', 'T2', 'RT'];
      const matrixHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
          <span style="font-size:13.5px;color:var(--ink-muted);">Teacher Mastery Tracker (saved locally).</span>
          <button class="btn-sec" id="exportMatrixBtn">Export Progress JSON</button>
        </div>
        <div class="tbl-wrap"><table>
          <thead><tr><th>Chapter</th>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
          <tbody>
            ${DATA.chapters.map((ch) => `<tr>
              <td><b>Ch ${ch.num}. ${esc(ch.name)}</b></td>
              ${cols.map((c) => {
                const k = `${ch.id}_${c}`;
                const done = !!matrix[k];
                return `<td><button class="btn-sec" data-mx="${k}" style="background:${done ? 'var(--success-soft)' : ''};color:${done ? 'var(--success)' : ''};font-weight:700;">${done ? '✔ Done' : '○ Pending'}</button></td>`;
              }).join('')}
            </tr>`).join('')}
          </tbody>
        </table></div>`;

      out.innerHTML = wrapWithBlurLock('Chapter Mastery Matrix', matrixHtml);
    }
  }

  function wrapWithBlurLock(title, innerHtml) {
    if (pinUnlocked) return innerHtml;
    return `<div class="lock-wrap">
      <div class="locked-blur">${innerHtml}</div>
      <div class="lock-overlay">
        <div class="lock-box">
          <h3>&#128274; ${esc(title)}</h3>
          <p>This section is password-protected for Teacher Marks &amp; Mastery evaluation.</p>
          <button class="btn-yellow" data-open-pin>Unlock with Teacher Password</button>
        </div>
      </div>
    </div>`;
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-pin]') || e.target.id === 'pinBtn') {
      if (pinUnlocked && e.target.id === 'pinBtn') {
        pinUnlocked = false;
        sessionStorage.removeItem(KEY_PIN);
        updatePinUI();
        renderTabContent();
      } else {
        openPinModal();
      }
      return;
    }
    const lh = e.target.closest('[data-toggle-lv]');
    if (lh) {
      lh.closest('.level-card').classList.toggle('collapsed');
      return;
    }
    const tb = e.target.closest('[data-tab]');
    if (tb) {
      activeTab = tb.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === tb));
      renderTabContent();
      return;
    }
    const mx = e.target.closest('[data-mx]');
    if (mx && pinUnlocked) {
      const k = mx.getAttribute('data-mx');
      matrix[k] = !matrix[k];
      localStorage.setItem(KEY_MATRIX, JSON.stringify(matrix));
      renderTabContent();
      return;
    }
    if (e.target.id === 'exportMatrixBtn' && pinUnlocked) {
      const blob = new Blob([JSON.stringify({ checks, scores, matrix }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ani-class9-progress.json';
      a.click();
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-chk]')) {
      const wrap = e.target.closest('[data-chk-date]');
      const d = wrap.getAttribute('data-chk-date');
      checks[d] = checks[d] || {};
      checks[d][e.target.getAttribute('data-chk')] = e.target.checked;
      localStorage.setItem(KEY_CHK, JSON.stringify(checks));
      renderHUD();
    }
    if (e.target.matches('[data-score-id]') && pinUnlocked) {
      scores[e.target.getAttribute('data-score-id')] = e.target.value;
      localStorage.setItem(KEY_SCORES, JSON.stringify(scores));
    }
  });

  document.getElementById('pinForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('pinInput').value.trim();
    if (val === TEACHER_PIN) {
      pinUnlocked = true;
      sessionStorage.setItem(KEY_PIN, '1');
      closePinModal();
      updatePinUI();
      renderTabContent();
    } else {
      document.getElementById('pinErr').textContent = 'Incorrect password. Please try again.';
    }
  });
  document.getElementById('pinCancelBtn').addEventListener('click', closePinModal);
  document.getElementById('pinModal').addEventListener('click', (e) => {
    if (e.target.id === 'pinModal') closePinModal();
  });
  document.getElementById('themeBtn').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('duoNav').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-jump]');
    if (!btn) return;
    const tgt = btn.dataset.jump;
    if (tgt === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (tgt === 'bottom') { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); return; }
    if (activeTab !== 'levels') {
      activeTab = 'levels';
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'levels'));
      renderTabContent();
    }
    const el = document.getElementById(tgt);
    if (el) {
      el.classList.remove('collapsed');
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  applyTheme(localStorage.getItem(KEY_THEME) || 'light');
  updatePinUI();
  renderHUD();
  renderTodayMission();
  renderTabContent();
})();
