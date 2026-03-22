/* ════════════════════════════════════════════
   LENNY TAURINES — PORTFOLIO  main.js
   ════════════════════════════════════════════ */

/* ── Project data ──────────────────────────── */
const PROJECTS = [
  {
    id: 'ocr',
    nameKey:  'p1_name', shortKey: 'p1_short', descKey: 'p1_desc', teamKey: 'p1_team',
    tags: ['C', 'Custom CNN', 'OCR pipeline', 'Puzzle solver'], tagsAccent: ['Custom CNN'],
    files: 32, lines: '6 716',
    run: 'git clone https://github.com/Lennyspace/epita-ocr.git\ncd epita-ocr/Projet\nmake\n./main',
  },
  {
    id: 'make',
    nameKey:  'p2_name', shortKey: 'p2_short', descKey: 'p2_desc', teamKey: 'p2_team',
    tags: ['C99', 'Parser', 'Build system'], tagsAccent: ['Build system'],
    files: 20, lines: '1 929',
    run: 'git clone https://github.com/Lennyspace/minimake.git\ncd minimake/minimake\nmake\n./minimake',
  },
  {
    id: 'malloc',
    nameKey:  'p3_name', shortKey: 'p3_short', descKey: 'p3_desc', teamKey: 'p3_team',
    tags: ['C99', 'Memory allocator', 'Bucket system', 'mmap'], tagsAccent: ['Memory allocator'],
    files: 5, lines: '450',
    run: 'git clone https://github.com/Lennyspace/libmalloc.git\ncd libmalloc/malloc\nmake\nLD_PRELOAD=./libmalloc.so ./your_program',
  },
  {
    id: 'httpd',
    nameKey:  'p4_name', shortKey: 'p4_short', descKey: 'p4_desc', teamKey: 'p4_team',
    tags: ['C99', 'HTTP/1.1', 'POSIX daemon', 'Static server'], tagsAccent: ['HTTP/1.1'],
    files: 11, lines: '1 018',
    run: 'git clone https://github.com/Lennyspace/httpd.git\ncd httpd/httpd\nmake\n./httpd -c config.txt',
  },
  {
    id: 'sh',
    nameKey:  'p5_name', shortKey: 'p5_short', descKey: 'p5_desc', teamKey: 'p5_team',
    tags: ['C99', 'Lexer / Parser', 'AST', 'POSIX shell'], tagsAccent: ['Lexer / Parser'],
    files: 93, lines: '8 466',
    run: 'git clone https://github.com/Lennyspace/42sh.git\ncd 42sh\nautoreconf -i && ./configure\nmake\n./42sh',
  },
  {
    id: 'yaka',
    nameKey:  'p6_name', shortKey: 'p6_short', descKey: 'p6_desc', teamKey: 'p6_team',
    tags: ['Java 21', 'Quarkus', 'REST API', 'PostgreSQL'], tagsAccent: ['Java 21'],
    files: 69, lines: '2 712',
    run: 'git clone https://github.com/Lennyspace/yakamon-jws.git\ncd yakamon-jws\ndocker-compose up -d\n./mvnw quarkus:dev',
  },
  {
    id: 'drl',
    nameKey:  'p7_name', shortKey: 'p7_short', descKey: 'p7_desc', teamKey: 'p7_team',
    tags: ['Python', 'Deep RL', 'MCTS', 'Theorem proving'], tagsAccent: ['Deep RL'],
    files: null, lines: null,
    wip: true,
  },
  {
    id: 'ping',
    nameKey:  'p8_name', shortKey: 'p8_short', descKey: 'p8_desc', teamKey: 'p8_team',
    tags: ['Design Thinking', 'UX research', 'Prototype', 'Product'],
    tagsAccent: ['Design Thinking'],
    files: null, lines: null,
    wip: true,
  },
];

/* ── Boot ──────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  applyLang();
  renderProjects();
  initNav();
  initReveal();
  document.getElementById('lang-toggle').addEventListener('click', () => {
    setLang(currentLang === 'en' ? 'fr' : 'en');
  });
  document.addEventListener('langchange', () => applyLang());
});

/* ── Nav scroll ────────────────────────────── */
function initNav() {
  const nav = document.getElementById('nav');
  const update = () => nav.style.borderBottomColor =
    window.scrollY > 40 ? 'rgba(26,22,20,0.14)' : 'rgba(26,22,20,0.10)';
  window.addEventListener('scroll', update, { passive: true });
}

/* ── Scroll reveal ─────────────────────────── */
function initReveal() {
  const obs = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
    { threshold: 0.08 }
  );
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

/* ── Render projects ───────────────────────── */
function renderProjects() {
  const list = document.getElementById('projects-list');
  list.innerHTML = '';

  PROJECTS.forEach((p, i) => {
    const row = document.createElement('div');
    row.className = 'proj-row' + (p.wip ? ' proj-wip' : '');
    row.dataset.id = p.id;

    const tags = p.tags.map(tag =>
      `<span class="proj-tag${p.tagsAccent.includes(tag) ? ' accent' : ''}">${tag}</span>`
    ).join('');

    const metaStats = (p.files || p.lines) ? `
      <span class="proj-stat">${p.files} files</span>
      <span class="proj-stat">${p.lines} lines</span>` : '';

    const wipBadge = p.wip
      ? `<span class="wip-badge" data-i18n="wip_label">In progress</span>` : '';

    const runBlock = p.run ? `
      <div class="run-wrap" id="run-${p.id}">
        <button class="run-toggle" data-target="run-${p.id}" aria-expanded="false">
          <span class="run-icon">▶</span>
          <span data-i18n="run_label">How to run</span>
        </button>
        <div class="run-block" hidden>
          <pre class="run-code">${p.run}</pre>
          <button class="run-copy" data-cmd="${encodeURIComponent(p.run)}" data-i18n="run_copy">Copy</button>
        </div>
      </div>` : '';

    row.innerHTML = `
      <div class="proj-num">${String(i + 1).padStart(2, '0')}</div>
      <div class="proj-body">
        <div class="proj-header">
          <span class="proj-name" data-i18n="${p.nameKey}"></span>
          ${wipBadge}
          <span class="proj-short" data-i18n="${p.shortKey}"></span>
        </div>
        <p class="proj-desc" data-i18n="${p.descKey}"></p>
        <div class="proj-meta">
          ${tags}
          <span class="proj-team">
            <span class="proj-team-icon">↳</span>
            <span data-i18n="${p.teamKey}"></span>
          </span>
          ${metaStats}
        </div>
        ${runBlock}
      </div>
    `;
    list.appendChild(row);
  });

  applyLang();

  // "How to run" toggle
  document.querySelectorAll('.run-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const block = btn.nextElementSibling;
      const open  = block.hidden;
      block.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('.run-icon').textContent = open ? '▼' : '▶';
    });
  });

  // Copy command
  document.querySelectorAll('.run-copy').forEach(btn => {
    btn.addEventListener('click', () => {
      const cmd = decodeURIComponent(btn.dataset.cmd);
      navigator.clipboard.writeText(cmd).then(() => {
        const orig = btn.textContent;
        btn.textContent = '✓ Copied';
        setTimeout(() => { btn.setAttribute('data-i18n', 'run_copy'); applyLang(); }, 1800);
      });
    });
  });
}
