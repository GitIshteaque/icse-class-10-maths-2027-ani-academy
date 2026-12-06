(function () {
  const FILES = window.REPO_FILES || [];

  const CATEGORIES = [
    { id: '08_Complete_Revision_eBook', num: '01', short: 'A–Z eBook', title: 'Complete A–Z Handwritten eBook', desc: '42-page Android-friendly handwritten revision eBook covering all 21 chapters.', color: 'var(--p-yellow)' },
    { id: '04_Most_Predicted_Paper_2027', num: '02', short: 'Predicted 2027', title: 'Most Predicted Paper & Solutions (2027)', desc: 'High-probability 2027 board paper with full exam-pad step-by-step solutions.', color: 'var(--p-coral)' },
    { id: '01_Analysis_and_Blueprint', num: '03', short: 'Blueprint', title: 'In-Depth Analysis & Blueprint', desc: 'Chapter-wise weightage, 2023–2026 trend analysis & question pattern blueprint.', color: 'var(--p-blue)' },
    { id: '02_YouTube_Video_Notes', num: '04', short: 'YT Live Notes', title: 'YouTube Live Summary Notes', desc: 'Structured chapter summaries, LaTeX solutions & 2mm ogive graphs from live sessions.', color: 'var(--p-mint)' },
    { id: '03_Chapterwise_Question_Bank', num: '05', short: 'Question Banks', title: 'Chapter-wise Question Banks (Ch 1–21)', desc: 'ML Aggarwal, RD Sharma, S. Chand & PYQ high-probability banks with solutions.', color: 'var(--p-lavender)' },
    { id: '05_Chapterwise_30Mark_Tests', num: '06', short: '30-Mark Tests', title: 'Chapter-wise 30-Mark Practice Tests', desc: '21 timed 30-mark chapter tests modeled on the latest CISCE pattern.', color: 'var(--p-green)' },
    { id: '06_Revision_Test_Papers_RTP', num: '07', short: 'RTP (5 Sets)', title: 'Revision Test Papers (RTP 1–5)', desc: '3 partial-syllabus & 2 full-syllabus revision papers with chapter tags.', color: 'var(--p-orange)' },
    { id: '07_Mock_Test_Papers_MTP', num: '08', short: 'MTP (5 Sets)', title: 'Mock Test Papers (MTP 1–5)', desc: '5 full-length 80-mark ICSE 2027 board simulation papers.', color: 'var(--p-cyan)' },
    { id: '00_Downloaded_PYQs_and_Specimen_Papers', num: '09', short: 'PYQs & Specimen', title: 'Board PYQs & Official Specimen Papers (2023–2027)', desc: 'Downloaded CISCE board papers, improvement papers & official specimens.', color: 'var(--p-pink)' },
    { id: 'RAW_INPUT', num: '10', short: 'Raw Inputs', title: 'Raw & Input Reference Files', desc: 'Original input question papers, school pre-boards, solution PDFs & YouTube links.', color: 'var(--p-tan)' },
  ];

  const FAV_KEY = 'ani_maths_favs_v1';
  const REC_KEY = 'ani_maths_recent_v1';
  const THEME_KEY = 'ani_maths_theme_v1';

  let favorites = new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]'));
  let recent = JSON.parse(localStorage.getItem(REC_KEY) || '[]');
  let viewMode = 'all'; // 'all' | 'favorites' | 'recent'
  let activeCatFilter = 'ALL';

  const fmtSize = (b) => b >= 1048576 ? (b / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  const fmtName = (name) => name.replace(/\.pdf$/i, '').replace(/_/g, ' ');
  const fileExt = (name) => name.split('.').pop().toUpperCase();
  const safeHref = (path) => './' + path.split('/').map(encodeURIComponent).join('/');

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function saveFavs() {
    localStorage.setItem(FAV_KEY, JSON.stringify([...favorites]));
    document.getElementById('favCountBadge').textContent = favorites.size;
  }

  function pushRecent(path) {
    recent = [path, ...recent.filter((p) => p !== path)].slice(0, 20);
    localStorage.setItem(REC_KEY, JSON.stringify(recent));
    document.getElementById('recCountBadge').textContent = recent.length;
  }

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem(THEME_KEY, t);
    document.getElementById('themeToggleBtn').innerHTML = t === 'dark' ? '&#9790;' : '&#9788;';
  }

  function renderSidebarCats() {
    const el = document.getElementById('sbCats');
    el.innerHTML = CATEGORIES.map((c) => {
      const count = FILES.filter((f) => f.folder === c.id).length;
      return `<a class="sb-cat" href="#cat-${c.id}" data-jump="${c.id}">
        <span class="sb-cat-left">
          <span class="sb-cat-dot" style="background:${c.color}">${c.num}</span>
          <span class="sb-cat-name">${esc(c.short)}</span>
        </span>
        <span class="sb-cat-count">${count}</span>
      </a>`;
    }).join('');
  }

  function renderChips() {
    const el = document.getElementById('quickFilterChips');
    const chips = [{ id: 'ALL', label: `All ${FILES.length} Files` }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.short }))];
    el.innerHTML = chips.map((ch) =>
      `<button class="chip ${activeCatFilter === ch.id ? 'active' : ''}" data-chip="${ch.id}">${esc(ch.label)}</button>`
    ).join('');
  }

  function renderBrowseGrid() {
    const el = document.getElementById('browseGrid');
    el.innerHTML = CATEGORIES.map((c) => {
      const count = FILES.filter((f) => f.folder === c.id).length;
      return `<a class="browse-tile" href="#cat-${c.id}" data-jump="${c.id}">
        <div class="browse-top">
          <span class="sb-cat-dot" style="background:${c.color}">${c.num}</span>
          <span class="browse-count">${count}</span>
        </div>
        <div class="browse-name">${esc(c.short)}</div>
      </a>`;
    }).join('');
  }

  function fileCardHTML(f) {
    const isFav = favorites.has(f.path);
    const href = safeHref(f.path);
    return `<article class="file-card">
      <div>
        <div class="fc-top">
          <div class="fc-tags">
            <span class="fc-tag">${fileExt(f.name)}</span>
            <span class="fc-tag">${fmtSize(f.size)}</span>
          </div>
          <button class="fav-btn ${isFav ? 'active' : ''}" data-fav="${esc(f.path)}" title="Save to Favorites">&#9733;</button>
        </div>
        <div class="fc-title" style="margin-top:8px;">${esc(fmtName(f.name))}</div>
        <div class="fc-path" title="${esc(f.path)}">${esc(f.path)}</div>
      </div>
      <div class="fc-actions">
        <button class="btn-view" data-view="${esc(f.path)}">&#128065; View</button>
        <a class="btn-dl" href="${href}" download="${esc(f.name)}" data-dl="${esc(f.path)}">&#11015; Download</a>
      </div>
    </article>`;
  }

  function renderCatalog() {
    const container = document.getElementById('catalogSections');
    const modeTag = document.getElementById('activeModeTag');

    if (viewMode === 'favorites') {
      modeTag.textContent = `Favorites (${favorites.size})`;
      const list = FILES.filter((f) => favorites.has(f.path));
      container.innerHTML = `<section class="cat-section">
        <div class="cat-banner" style="background:var(--p-yellow)">
          <div class="cat-banner-left"><span class="cat-num">&#9733;</span><div><h3>Saved Favorites</h3><p>Your starred PDFs and revision notes stored locally in this browser.</p></div></div>
          <div class="cat-banner-right"><span class="cat-big-count">${list.length}</span></div>
        </div>
        <div class="file-grid">${list.length ? list.map(fileCardHTML).join('') : '<div class="about-card"><p>No favorites yet. Click the ★ icon on any file card to save it here.</p></div>'}</div>
      </section>`;
      return;
    }

    if (viewMode === 'recent') {
      modeTag.textContent = `Recent (${recent.length})`;
      const byPath = Object.fromEntries(FILES.map((f) => [f.path, f]));
      const list = recent.map((p) => byPath[p]).filter(Boolean);
      container.innerHTML = `<section class="cat-section">
        <div class="cat-banner" style="background:var(--p-cyan)">
          <div class="cat-banner-left"><span class="cat-num">&#8635;</span><div><h3>Recently Viewed &amp; Downloaded</h3><p>Quickly reopen your most recent study materials.</p></div></div>
          <div class="cat-banner-right"><span class="cat-big-count">${list.length}</span></div>
        </div>
        <div class="file-grid">${list.length ? list.map(fileCardHTML).join('') : '<div class="about-card"><p>No recent files yet. Open or download any resource to see it here.</p></div>'}</div>
      </section>`;
      return;
    }

    const catsToShow = activeCatFilter === 'ALL' ? CATEGORIES : CATEGORIES.filter((c) => c.id === activeCatFilter);
    modeTag.textContent = activeCatFilter === 'ALL' ? `Showing All ${FILES.length} Files` : `Filtered: ${catsToShow[0]?.short || ''}`;

    container.innerHTML = catsToShow.map((c) => {
      const list = FILES.filter((f) => f.folder === c.id);
      return `<section class="cat-section" id="cat-${c.id}">
        <div class="cat-banner" style="background:${c.color}">
          <div class="cat-banner-left">
            <span class="cat-num">${c.num}</span>
            <div>
              <h3>${esc(c.title)}</h3>
              <p>${esc(c.desc)}</p>
            </div>
          </div>
          <div class="cat-banner-right">
            <span class="cat-big-count">${list.length} ${list.length === 1 ? 'file' : 'files'}</span>
          </div>
        </div>
        <div class="file-grid">${list.map(fileCardHTML).join('')}</div>
      </section>`;
    }).join('');
  }

  async function openViewer(path) {
    const f = FILES.find((x) => x.path === path);
    if (!f) return;
    pushRecent(path);
    const href = safeHref(path);
    document.getElementById('viewerTitle').textContent = fmtName(f.name);
    document.getElementById('viewerNewTabBtn').href = href;
    const dlBtn = document.getElementById('viewerDlBtn');
    dlBtn.href = href;
    dlBtn.setAttribute('download', f.name);

    const body = document.getElementById('viewerBody');
    if (f.name.toLowerCase().endsWith('.txt')) {
      body.innerHTML = '<div class="viewer-text">Loading text…</div>';
      try {
        const res = await fetch(href);
        const txt = await res.text();
        const linked = esc(txt).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline;">$1</a>');
        body.innerHTML = `<div class="viewer-text">${linked}</div>`;
      } catch {
        body.innerHTML = `<div class="viewer-text">Unable to preview inline. Use "Open Tab" or "Download" above.</div>`;
      }
    } else {
      body.innerHTML = `<iframe src="${href}#view=FitH" title="${esc(f.name)}"></iframe>`;
    }
    document.getElementById('viewerModal').classList.add('open');
  }

  function closeViewer() {
    document.getElementById('viewerModal').classList.remove('open');
    document.getElementById('viewerBody').innerHTML = '';
  }

  function openSearch() {
    document.getElementById('searchModal').classList.add('open');
    const inp = document.getElementById('searchInput');
    inp.value = '';
    renderSearchResults('');
    setTimeout(() => inp.focus(), 30);
  }

  function closeSearch() {
    document.getElementById('searchModal').classList.remove('open');
  }

  function renderSearchResults(q) {
    const term = q.trim().toLowerCase();
    const matches = term
      ? FILES.filter((f) => f.name.toLowerCase().includes(term) || f.path.toLowerCase().includes(term))
      : FILES.slice(0, 12);
    const el = document.getElementById('searchResults');
    if (!matches.length) {
      el.innerHTML = '<div style="padding:18px;text-align:center;color:var(--ink-muted);">No matching files found.</div>';
      return;
    }
    el.innerHTML = matches.slice(0, 24).map((f) => {
      const href = safeHref(f.path);
      return `<div class="sr-row">
        <div class="sr-left">
          <div class="sr-name">${esc(fmtName(f.name))}</div>
          <div class="sr-meta">${esc(f.folder)} &bull; ${fmtSize(f.size)}</div>
        </div>
        <div class="sr-btns">
          <button class="btn-view" data-view="${esc(f.path)}">View</button>
          <a class="btn-dl" href="${href}" download="${esc(f.name)}" data-dl="${esc(f.path)}">&#11015;</a>
        </div>
      </div>`;
    }).join('');
  }

  // Event Delegation
  document.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('[data-view], [data-open-path]');
    if (viewBtn) {
      const p = viewBtn.getAttribute('data-view') || viewBtn.getAttribute('data-open-path');
      closeSearch();
      openViewer(p);
      return;
    }
    const dlLink = e.target.closest('[data-dl]');
    if (dlLink) {
      pushRecent(dlLink.getAttribute('data-dl'));
      return;
    }
    const favBtn = e.target.closest('[data-fav]');
    if (favBtn) {
      const p = favBtn.getAttribute('data-fav');
      if (favorites.has(p)) favorites.delete(p); else favorites.add(p);
      saveFavs();
      renderCatalog();
      return;
    }
    const modeBtn = e.target.closest('[data-view-mode]');
    if (modeBtn) {
      viewMode = modeBtn.getAttribute('data-view-mode');
      document.querySelectorAll('.sb-link[data-view-mode]').forEach((b) => b.classList.toggle('active', b === modeBtn));
      renderCatalog();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const chipBtn = e.target.closest('[data-chip]');
    if (chipBtn) {
      viewMode = 'all';
      activeCatFilter = chipBtn.getAttribute('data-chip');
      renderChips();
      renderCatalog();
      return;
    }
    const jumpLink = e.target.closest('[data-jump]');
    if (jumpLink) {
      viewMode = 'all';
      activeCatFilter = 'ALL';
      renderChips();
      renderCatalog();
    }
  });

  document.getElementById('collapseBtn').addEventListener('click', () => {
    document.getElementById('appShell').classList.toggle('collapsed');
  });
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });
  document.getElementById('heroViewEbookBtn').addEventListener('click', () => {
    openViewer('08_Complete_Revision_eBook/ICSE_Class_10_Maths_Complete_Revision_eBook_2027.pdf');
  });

  document.getElementById('sbSearchBtn').addEventListener('click', openSearch);
  document.getElementById('topSearchBtn').addEventListener('click', openSearch);
  document.getElementById('mobileSearchBtn').addEventListener('click', openSearch);
  document.getElementById('searchCloseBtn').addEventListener('click', closeSearch);
  document.getElementById('viewerCloseBtn').addEventListener('click', closeViewer);
  document.getElementById('searchInput').addEventListener('input', (e) => renderSearchResults(e.target.value));

  document.getElementById('viewerModal').addEventListener('click', (e) => {
    if (e.target.id === 'viewerModal') closeViewer();
  });
  document.getElementById('searchModal').addEventListener('click', (e) => {
    if (e.target.id === 'searchModal') closeSearch();
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      closeViewer();
      closeSearch();
    }
  });

  // Init
  applyTheme(localStorage.getItem(THEME_KEY) || 'light');
  document.getElementById('totalFilesPill').textContent = `${FILES.length} Study Resources`;
  document.getElementById('favCountBadge').textContent = favorites.size;
  document.getElementById('recCountBadge').textContent = recent.length;
  renderSidebarCats();
  renderChips();
  renderBrowseGrid();
  renderCatalog();
})();
