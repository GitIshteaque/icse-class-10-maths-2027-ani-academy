(async function () {
  const TEACHER_PIN = '2027';
  const KEY_CHK = 'ani_c9_checks_v1';
  const KEY_SCORES = 'ani_c9_scores_v1';
  const KEY_MATRIX = 'ani_c9_matrix_v1';
  const KEY_PIN = 'ani_c9_pin_ok_v1';
  const KEY_THEME = 'ani_maths_theme_v1';

  const res = await fetch('./data/schedule.json?v=1');
  const DATA = await res.json();

  let checks = JSON.parse(localStorage.getItem(KEY_CHK) || '{}');
  let scores = JSON.parse(localStorage.getItem(KEY_SCORES) || '{}');
  let matrix = JSON.parse(localStorage.getItem(KEY_MATRIX) || '{}');
  let pinUnlocked = sessionStorage.getItem(KEY_PIN) === '1';
  let activeTab = 'timeline';
  let dayFilter = 'all';

  const esc = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem(KEY_THEME, t);
    document.getElementById('themeBtn').innerHTML = t === 'dark' ? '&#9790;' : '&#9788;';
  }

  function updatePinBadge() {
    const b = document.getElementById('pinBtn');
    b.textContent = pinUnlocked ? '🔓 Teacher PIN Unlocked' : '🔒 Teacher PIN';
    b.classList.toggle('unlocked', pinUnlocked);
  }

  function ensurePin(url) {
    if (pinUnlocked) { window.open(url, '_blank'); return; }
    const entered = prompt('Enter 4-digit Teacher PIN to view Solution Sheet / Marking Scheme (Default: 2027):');
    if (entered === TEACHER_PIN) {
      pinUnlocked = true;
      sessionStorage.setItem(KEY_PIN, '1');
      updatePinBadge();
      window.open(url, '_blank');
    } else if (entered !== null) {
      alert('Incorrect Teacher PIN. Submit your work to Sir first!');
    }
  }

  function daysUntil(iso) {
    const now = new Date();
    const tgt = new Date(iso + 'T09:00:00+05:30');
    const diff = Math.ceil((tgt - now) / (1000 * 60 * 60 * 24));
    return diff > 0 ? `${diff} days` : (diff === 0 ? 'TODAY!' : 'Completed');
  }

  function renderCountdown() {
    const totalDays = DATA.days.length;
    const doneDays = DATA.days.filter((d) => checks[d.date]?.wb || checks[d.date]?.video).length;
    const pct = Math.round((doneDays / totalDays) * 100);
    document.getElementById('cdExamsStart').textContent = daysUntil(DATA.examsStart);
    document.getElementById('cdMathsExam').textContent = daysUntil(DATA.mathsExam);
    document.getElementById('cdProgress').textContent = `${doneDays} / ${totalDays} days (${pct}%)`;
    document.getElementById('cdProgFill').style.width = pct + '%';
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
          <span class="badge-yellow">TODAY'S MISSION &bull; ${esc(dayObj.day)}</span>
          ${dayObj.liveClass ? `<span class="badge-green" style="margin-left:6px;">Live Class Today</span>` : ''}
          ${test ? `<span class="badge-red" style="margin-left:6px;">Test: ${esc(test.id)} (${esc(test.mode)})</span>` : ''}
        </div>
        <span style="font-family:var(--font-mono);font-size:12.5px;font-weight:700;">Budget: ${esc(dayObj.budget)}</span>
      </div>
      <h2 style="margin:4px 0 8px;font-size:20px;">${esc(dayObj.task)}</h2>
      <div class="mission-grid">
        <div class="m-box">
          <h4>1. Video Assignment (&le; 60m)</h4>
          ${dayObj.video
            ? `<p style="margin:0 0 8px;font-size:13.5px;font-weight:600;">${esc(dayObj.video.title)}</p>
               <a class="btn-inv" href="${esc(dayObj.video.url)}" target="_blank" rel="noopener">&#9654; Watch (${esc(dayObj.video.badge)})</a>`
            : `<p style="margin:0;font-size:13px;color:var(--ink-muted);">No video assigned today — focus on practice &amp; recall.</p>`}
        </div>
        <div class="m-box">
          <h4>2. Daily Workbook</h4>
          ${wb
            ? `<p style="margin:0 0 8px;font-size:13.5px;font-weight:600;">${esc(wb.id)}: ${esc(wb.title)} (${esc(wb.time)})</p>
               <div style="display:flex;gap:6px;flex-wrap:wrap;">
                 <a class="btn-yellow" href="${esc(wb.url)}" target="_blank">Open / Print ${esc(wb.id)}</a>
                 <button class="btn-sec" data-sol="${esc(wb.solUrl)}">&#128274; Solutions</button>
               </div>`
            : `<p style="margin:0;font-size:13px;color:var(--ink-muted);">${dayObj.liveClass ? esc(dayObj.liveClass) : 'Light formula sheet scan only.'}</p>`}
        </div>
        <div class="m-box">
          <h4>3. Pre-Decided Test / Class</h4>
          ${test
            ? `<p style="margin:0 0 8px;font-size:13.5px;font-weight:600;">${esc(test.id)}: ${esc(test.chapters)} (${test.duration}, ${test.marks}M)</p>
               <div style="display:flex;gap:6px;flex-wrap:wrap;">
                 <a class="btn-inv" href="${esc(test.paperUrl)}" target="_blank">Open Test Paper</a>
                 <button class="btn-sec" data-sol="${esc(test.keyUrl)}">&#128274; Marking Key</button>
               </div>`
            : `<p style="margin:0;font-size:13px;color:var(--ink-muted);">${dayObj.liveClass ? esc(dayObj.liveClass) : 'No scheduled test today.'}</p>`}
        </div>
      </div>
      <div class="checklist" data-chk-date="${esc(dayObj.date)}">
        <label class="chk-label"><input type="checkbox" data-chk="video" ${ch.video ? 'checked' : ''}> Video Watched</label>
        <label class="chk-label"><input type="checkbox" data-chk="wb" ${ch.wb ? 'checked' : ''}> Workbook Solved</label>
        <label class="chk-label"><input type="checkbox" data-chk="sub" ${ch.sub ? 'checked' : ''}> Submitted to Sir</label>
        <label class="chk-label"><input type="checkbox" data-chk="doubt" ${ch.doubt ? 'checked' : ''}> Doubts Flagged</label>
      </div>
    `;
  }

  function renderTabContent() {
    const out = document.getElementById('tabContent');

    if (activeTab === 'timeline') {
      const filtered = dayFilter === 'all' ? DATA.days : DATA.days.filter((d) => d.tags.includes(dayFilter));
      out.innerHTML = `
        <div class="filter-row">
          ${[
            ['all', 'All 23 Days'],
            ['weekend', 'Weekend Classes (7)'],
            ['online-test', 'Online Tests (7)'],
            ['in-class-test', 'In-Class Tests (3)'],
            ['exam-week', 'Exam Week (8–14 Jan)']
          ].map(([id, lbl]) => `<button class="f-pill ${dayFilter === id ? 'active' : ''}" data-df="${id}">${lbl}</button>`).join('')}
        </div>
        <div class="grid">
          ${filtered.map((d) => {
            const wb = DATA.workbooks.find((w) => w.id === d.wbId);
            const test = DATA.tests.find((t) => t.id === d.testId);
            return `<article class="card">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                  <span class="badge-yellow">${esc(d.day)}</span>
                  <span style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-muted);">${esc(d.budget)}</span>
                </div>
                ${d.liveClass ? `<div style="font-size:12.5px;font-weight:700;color:var(--success);margin-bottom:4px;">&#9679; ${esc(d.liveClass)}</div>` : ''}
                <div style="font-weight:700;font-size:14px;margin-bottom:4px;">${esc(d.task)}</div>
                ${d.video ? `<div style="font-size:12px;color:var(--ink-muted);">Video: <a href="${esc(d.video.url)}" target="_blank" style="color:var(--accent);text-decoration:underline;">${esc(d.video.title)}</a></div>` : ''}
              </div>
              <div class="card-actions">
                ${wb ? `<a class="btn-yellow" href="${esc(wb.url)}" target="_blank">${esc(wb.id)}</a><button class="btn-sec" data-sol="${esc(wb.solUrl)}">&#128274; Sol</button>` : ''}
                ${test ? `<a class="btn-inv" href="${esc(test.paperUrl)}" target="_blank">${esc(test.id)}</a><button class="btn-sec" data-sol="${esc(test.keyUrl)}">&#128274; Key</button>` : ''}
              </div>
            </article>`;
          }).join('')}
        </div>`;
      return;
    }

    if (activeTab === 'workbooks') {
      out.innerHTML = `<div class="grid">
        ${DATA.workbooks.map((w) => `<article class="card">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span class="badge-yellow">${esc(w.id)}</span>
              <span style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-muted);">${esc(w.chapter)} &bull; ${w.qCount} Qs &bull; ${esc(w.time)}</span>
            </div>
            <div style="font-weight:700;font-size:14.5px;">${esc(w.title)}</div>
          </div>
          <div class="card-actions">
            <a class="btn-inv" href="${esc(w.url)}" target="_blank">Open / Print Workbook</a>
            <button class="btn-sec" data-sol="${esc(w.solUrl)}">&#128274; Solution Sheet</button>
          </div>
        </article>`).join('')}
      </div>`;
      return;
    }

    if (activeTab === 'tests') {
      out.innerHTML = `<div class="tbl-wrap"><table>
        <thead><tr><th>Test ID</th><th>Date</th><th>Mode</th><th>Chapters Covered</th><th>Time / Marks</th><th>Your Score</th><th>Actions</th></tr></thead>
        <tbody>
          ${DATA.tests.map((t) => `<tr>
            <td><b>${esc(t.id)}</b></td>
            <td>${esc(t.dayLabel)}</td>
            <td><span class="${t.mode.includes('In-Class') ? 'badge-red' : 'badge-green'}">${esc(t.mode)}</span></td>
            <td>${esc(t.chapters)}<br><small style="color:var(--ink-muted)">${esc(t.purpose)}</small></td>
            <td style="font-family:var(--font-mono);">${esc(t.duration)} / ${t.marks}M</td>
            <td><input class="score-inp" type="number" min="0" max="${t.marks}" data-score-id="${esc(t.id)}" value="${esc(scores[t.id] ?? '')}" placeholder="0"> / ${t.marks}</td>
            <td style="white-space:nowrap;">
              <a class="btn-inv" href="${esc(t.paperUrl)}" target="_blank">Paper</a>
              <button class="btn-sec" data-sol="${esc(t.keyUrl)}">&#128274; Key</button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table></div>`;
      return;
    }

    if (activeTab === 'matrix') {
      const cols = ['Recap', 'Workbooks', 'T1', 'T2', 'RT'];
      out.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
          <span style="font-size:13.5px;color:var(--ink-muted);">Click any cell to toggle chapter mastery status (saved locally).</span>
          <button class="btn-sec" id="exportMatrixBtn">Export Progress JSON</button>
        </div>
        <div class="tbl-wrap"><table>
          <thead><tr><th>Chapter</th>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
          <tbody>
            ${DATA.chapters.map((ch) => `<tr>
              <td><b>Ch ${ch.num}. ${esc(ch.name)}</b><br><small style="color:var(--ink-muted);">${esc(ch.topics)}</small></td>
              ${cols.map((c) => {
                const k = `${ch.id}_${c}`;
                const done = !!matrix[k];
                return `<td><button class="btn-sec" data-mx="${k}" style="background:${done ? 'var(--success-soft)' : ''};color:${done ? 'var(--success)' : ''};font-weight:700;">${done ? '✔ Done' : '○ Pending'}</button></td>`;
              }).join('')}
            </tr>`).join('')}
          </tbody>
        </table></div>`;
    }
  }

  document.addEventListener('click', (e) => {
    const sol = e.target.closest('[data-sol]');
    if (sol) { ensurePin(sol.getAttribute('data-sol')); return; }
    const tb = e.target.closest('[data-tab]');
    if (tb) {
      activeTab = tb.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === tb));
      renderTabContent();
      return;
    }
    const df = e.target.closest('[data-df]');
    if (df) { dayFilter = df.getAttribute('data-df'); renderTabContent(); return; }
    const mx = e.target.closest('[data-mx]');
    if (mx) {
      const k = mx.getAttribute('data-mx');
      matrix[k] = !matrix[k];
      localStorage.setItem(KEY_MATRIX, JSON.stringify(matrix));
      renderTabContent();
      return;
    }
    if (e.target.id === 'exportMatrixBtn') {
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
      renderCountdown();
    }
    if (e.target.matches('[data-score-id]')) {
      scores[e.target.getAttribute('data-score-id')] = e.target.value;
      localStorage.setItem(KEY_SCORES, JSON.stringify(scores));
    }
  });

  document.getElementById('themeBtn').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });
  document.getElementById('pinBtn').addEventListener('click', () => {
    if (pinUnlocked) {
      pinUnlocked = false;
      sessionStorage.removeItem(KEY_PIN);
      updatePinBadge();
    } else {
      const entered = prompt('Enter 4-digit Teacher PIN (Default: 2027):');
      if (entered === TEACHER_PIN) {
        pinUnlocked = true;
        sessionStorage.setItem(KEY_PIN, '1');
        updatePinBadge();
      } else if (entered !== null) {
        alert('Incorrect PIN.');
      }
    }
  });

  applyTheme(localStorage.getItem(KEY_THEME) || 'light');
  updatePinBadge();
  renderCountdown();
  renderTodayMission();
  renderTabContent();
})();
