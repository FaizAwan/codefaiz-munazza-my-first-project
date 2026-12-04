/* =====================================================================
   app.js  -  Shared UI code used by every page.
   Handles: login session, role guard, sidebar menu, topbar, helpers,
   search filtering, flash messages and print helpers.
   ===================================================================== */

const App = (() => {
  const SESSION_KEY = 'codefaiz_school_session';

  // Menus per role. Each role ONLY sees its own links.
  const MENUS = {
    admin: [
      ['dashboard.html', 'Dashboard', '🏠'],
      ['students.html', 'Admissions', '🎓'],
      ['classes.html', 'Classes', '🏫'],
      ['attendance.html', 'Attendance', '📅'],
      ['fees.html', 'Fees & Challans', '💳'],
      ['exams.html', 'Exams', '📝'],
      ['results.html', 'Results', '📊'],
      ['users.html', 'Users', '👥'],
      ['backup.html', 'Backup / Restore', '💾'],
    ],
    teacher: [
      ['dashboard.html', 'Dashboard', '🏠'],
      ['attendance.html', 'Attendance', '📅'],
      ['exams.html', 'Exams', '📝'],
      ['results.html', 'Results', '📊'],
    ],
    student: [
      ['dashboard.html', 'My Dashboard', '🏠'],
      ['my-attendance.html', 'My Attendance', '📅'],
      ['my-fees.html', 'My Fees', '💳'],
      ['my-results.html', 'My Result Card', '📊'],
    ],
    parent: [
      ['dashboard.html', 'Dashboard', '🏠'],
      ['child.html', 'My Child', '👧'],
      ['child-attendance.html', 'Attendance', '📅'],
      ['child-fees.html', 'Fees & Challans', '💳'],
      ['child-results.html', 'Result Cards', '📊'],
    ],
  };

  // ---------- session ----------
  function getUser() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
  }
  function setUser(user) { sessionStorage.setItem(SESSION_KEY, JSON.stringify(user)); }
  function logout() { sessionStorage.removeItem(SESSION_KEY); location.href = 'login.html'; }

  // Call at the top of every protected page: redirects to login or blocks wrong roles.
  function requireRole(...roles) {
    const user = getUser();
    if (!user) { location.href = 'login.html'; return null; }
    if (!roles.includes(user.role)) {
      document.body.innerHTML = '<div class="content"><div class="card"><h2>Access denied</h2><p>You do not have permission to view this page.</p><a class="btn" href="dashboard.html">Go to your dashboard</a></div></div>';
      return null;
    }
    return user;
  }

  // ---------- layout ----------
  // Returns the current page file name. Folder URLs (e.g. /school/) map to dashboard.html.
  function currentPage() {
    const name = location.pathname.split('/').pop();
    return name && name.indexOf('.html') !== -1 ? name : 'index.html';
  }

  // Builds the sidebar + topbar and wraps the page's own content.
  function renderLayout(pageTitle) {
    const user = getUser();
    const current = currentPage();
    const links = (MENUS[user.role] || []).map(([href, label, icon]) =>
      `<a href="${href}" class="${href === current ? 'active' : ''}"><span>${icon}</span> ${label}</a>`).join('');

    const shell = document.getElementById('app');
    shell.innerHTML = `
      <div class="layout">
        <aside class="sidebar" id="sidebar">
          <div class="brand">🏫 CodeFaiz School</div>
          <nav>${links}</nav>
          <button class="logout" onclick="App.logout()">⏻ Logout</button>
        </aside>
        <div class="main">
          <header class="topbar">
            <button class="menu-btn" onclick="document.getElementById('sidebar').classList.toggle('open')" aria-label="Menu">☰</button>
            <h1>${escapeHtml(pageTitle)}</h1>
            <div class="user-chip"><strong>${escapeHtml(user.name)}</strong><span class="role">${cap(user.role)}</span></div>
          </header>
          <main class="content" id="page"></main>
        </div>
      </div>`;
    return document.getElementById('page');
  }

  // ---------- small helpers ----------
  function escapeHtml(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function money(n) { return 'PKR ' + Number(n || 0).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function badge(status) { return `<span class="badge badge-${escapeHtml(status)}">${cap(escapeHtml(status))}</span>`; }
  function qs(name) { return new URLSearchParams(location.search).get(name); }
  function goto(url) { location.href = url; }

  // Flash message stored for the next page (like PHP flash()).
  function flash(message, type = 'success') { sessionStorage.setItem('codefaiz_flash', JSON.stringify({ message, type })); }
  function showFlash(container) {
    const raw = sessionStorage.getItem('codefaiz_flash');
    if (!raw) return;
    sessionStorage.removeItem('codefaiz_flash');
    const f = JSON.parse(raw);
    container.insertAdjacentHTML('afterbegin', `<div class="alert alert-${f.type === 'danger' ? 'danger' : 'success'}">${escapeHtml(f.message)}</div>`);
  }

  // Confirm before delete.
  function confirmDelete(message) { return confirm(message || 'Are you sure you want to delete this record?'); }

  // Filter table rows by search text (client-side search).
  function filterTable(input, tbodyId) {
    const q = input.value.trim().toLowerCase();
    document.querySelectorAll('#' + tbodyId + ' tr').forEach(tr => {
      tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  }

  // Open a printable page with the given HTML (uses the same CSS).
  function printHtml(title, bodyHtml) {
    const w = window.open('', '_blank');
    w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${escapeHtml(title)}</title>
      <link rel="stylesheet" href="css/style.css"><style>body{padding:20px;background:#fff}</style></head>
      <body><div class="no-print" style="margin-bottom:16px"><button class="btn" onclick="window.print()">🖨 Print</button>
      <button class="btn btn-light" onclick="window.close()">Close</button></div>
      <h2>CodeFaiz School - ${escapeHtml(title)}</h2><p class="muted">Generated on ${new Date().toLocaleString()}</p>
      ${bodyHtml}</body></html>`);
    w.document.close();
  }

  // Login a user (stores only safe fields in the session, never the password hash).
  function login(user) {
    setUser({ id: user.id, name: user.name, email: user.email, role: user.role });
  }

  // Shared result table (used by results page, student card, parent card).
  function resultTable(rows) {
    let sumObt = 0, sumTot = 0, failed = 0;
    const body = rows.map(r => {
      const pct = DB.percent(r.marks_obtained, r.total_marks);
      const pass = r.marks_obtained >= r.passing_marks;
      sumObt += Number(r.marks_obtained); sumTot += Number(r.total_marks); if (!pass) failed++;
      return `<tr><td>${escapeHtml(r.title)}</td><td>${escapeHtml(r.subject)}</td>
        <td class="num">${r.total_marks}</td><td class="num">${r.passing_marks}</td>
        <td class="num">${r.marks_obtained}</td><td class="num">${pct}%</td>
        <td><strong>${escapeHtml(r.grade)}</strong></td>
        <td>${pass ? '<span class="badge badge-pass">Pass</span>' : '<span class="badge badge-fail">Fail</span>'}</td></tr>`;
    }).join('');
    const overall = DB.percent(sumObt, sumTot);
    const foot = rows.length ? `<tfoot><tr><td colspan="2">Overall</td><td class="num">${sumTot}</td><td></td>
      <td class="num">${sumObt}</td><td class="num">${overall}%</td><td><strong>${DB.gradeFor(overall)}</strong></td>
      <td>${failed ? failed + ' failed' : 'All passed'}</td></tr></tfoot>` : '';
    return `<div class="table-wrap"><table>
      <thead><tr><th>Exam</th><th>Subject</th><th class="num">Total</th><th class="num">Pass</th><th class="num">Obtained</th><th class="num">%</th><th>Grade</th><th>Result</th></tr></thead>
      <tbody>${body || '<tr><td colspan="8" class="muted">No results yet.</td></tr>'}</tbody>${foot}</table></div>`;
  }

  return {
    getUser, setUser, logout, requireRole, renderLayout, escapeHtml, cap, money, badge,
    qs, goto, flash, showFlash, confirmDelete, filterTable, printHtml, login, resultTable,
    currentPage,
  };
})();