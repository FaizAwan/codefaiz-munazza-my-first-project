/* =====================================================================
   db.js  -  The "database" layer, written in plain JavaScript.
   Data is stored in the browser's localStorage as JSON tables, which
   behave like MySQL tables: each table has an auto-increment "id".
   Passwords are hashed with SHA-256 + a random salt (Web Crypto API).
   ===================================================================== */

const DB = (() => {
  const KEY = 'codefaiz_school_db_v1';

  // Table names (same as the MySQL tables requested).
  const TABLES = ['users', 'classes', 'students', 'attendance', 'fees', 'exams', 'results'];

  // ---------- low level read / write ----------
  function emptyDb() {
    const db = { _seq: {} };
    TABLES.forEach(t => { db[t] = []; db._seq[t] = 0; });
    return db;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return emptyDb();
      const db = JSON.parse(raw);
      TABLES.forEach(t => { if (!db[t]) db[t] = []; if (!db._seq[t]) db._seq[t] = 0; });
      return db;
    } catch (e) {
      return emptyDb();
    }
  }

  function save(db) {
    localStorage.setItem(KEY, JSON.stringify(db));
  }

  // ---------- generic CRUD helpers (like SQL INSERT/SELECT/UPDATE/DELETE) ----------
  function insert(table, row) {
    const db = load();
    db._seq[table] += 1;
    const record = { id: db._seq[table], ...row, created_at: row.created_at || new Date().toISOString() };
    db[table].push(record);
    save(db);
    return record;
  }

  function all(table) {
    return load()[table];
  }

  function find(table, id) {
    return all(table).find(r => r.id === Number(id)) || null;
  }

  function where(table, predicate) {
    return all(table).filter(predicate);
  }

  function update(table, id, changes) {
    const db = load();
    const row = db[table].find(r => r.id === Number(id));
    if (!row) return false;
    Object.assign(row, changes);
    save(db);
    return true;
  }

  function remove(table, id) {
    const db = load();
    db[table] = db[table].filter(r => r.id !== Number(id));
    save(db);
    return true;
  }

  function exportJson() {
    return JSON.stringify(load(), null, 2);
  }

  function importJson(text) {
    const parsed = JSON.parse(text);
    TABLES.forEach(t => { if (!Array.isArray(parsed[t])) throw new Error('Invalid backup: missing ' + t); });
    save(parsed);
  }

  function reset() {
    localStorage.removeItem(KEY);
  }

  // ---------- password hashing (SHA-256 + random salt) ----------
  function randomSalt() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  }

  async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
  }

  // Hash = SHA-256(salt + password). Stored as "salt$hash". Plain text is never stored.
  async function hashPassword(password) {
    const salt = randomSalt();
    const hash = await sha256Hex(salt + password);
    return salt + '$' + hash;
  }

  async function verifyPassword(password, stored) {
    if (!stored || stored.indexOf('$') === -1) return false;
    const [salt, hash] = stored.split('$');
    return (await sha256Hex(salt + password)) === hash;
  }

  // ---------- calculations (fees, attendance, marks) ----------
  function feeStatus(amount, paid) {
    if (paid <= 0) return 'unpaid';
    if (paid >= amount) return 'paid';
    return 'partial';
  }

  function percent(obtained, total) {
    return total > 0 ? Math.round((obtained / total) * 10000) / 100 : 0;
  }

  function attendancePercent(attended, totalDays) {
    return totalDays > 0 ? Math.round((attended / totalDays) * 10000) / 100 : 0;
  }

  function gradeFor(p) {
    if (p >= 90) return 'A+';
    if (p >= 80) return 'A';
    if (p >= 70) return 'B';
    if (p >= 60) return 'C';
    if (p >= 50) return 'D';
    if (p >= 33) return 'E';
    return 'F';
  }

  // ---------- seed demo data (runs once, when the database is empty) ----------
  async function seed() {
    if (all('users').length > 0) return;
    const today = new Date();
    const pick = d => new Date(today.getFullYear(), today.getMonth(), d).toISOString().slice(0, 10);

    insert('users', { name: 'Principal Admin', email: 'admin@school.test', password_hash: await hashPassword('Admin@123'), role: 'admin' });
    const teacher = insert('users', { name: 'Ms. Sara Ahmed', email: 'teacher@school.test', password_hash: await hashPassword('Teacher@123'), role: 'teacher' });
    const parent = insert('users', { name: 'Mr. Ali Khan', email: 'parent@school.test', password_hash: await hashPassword('Parent@123'), role: 'parent' });
    const studentUser = insert('users', { name: 'Hamza Khan', email: 'student@school.test', password_hash: await hashPassword('Student@123'), role: 'student' });

    const c1 = insert('classes', { name: 'Grade 5', section: 'A', teacher_id: teacher.id, room: 'Room 101' });
    const c2 = insert('classes', { name: 'Grade 6', section: 'B', teacher_id: teacher.id, room: 'Room 204' });

    const s1 = insert('students', { admission_no: 'ADM-2024-001', full_name: 'Hamza Khan', gender: 'Male', date_of_birth: '2013-04-12', class_id: c1.id, user_id: studentUser.id, parent_user_id: parent.id, phone: '0300-1111111', address: 'Lahore', admission_date: '2024-04-01', status: 'active' });
    const s2 = insert('students', { admission_no: 'ADM-2024-002', full_name: 'Ayesha Noor', gender: 'Female', date_of_birth: '2013-07-20', class_id: c1.id, user_id: null, parent_user_id: null, phone: '0300-2222222', address: 'Karachi', admission_date: '2024-04-01', status: 'active' });
    const s3 = insert('students', { admission_no: 'ADM-2024-003', full_name: 'Bilal Raza', gender: 'Male', date_of_birth: '2012-01-05', class_id: c2.id, user_id: null, parent_user_id: null, phone: '0300-3333333', address: 'Islamabad', admission_date: '2024-04-02', status: 'active' });

    // Attendance: Hamza 4/5 = 80%, Ayesha 4/5 = 80%, Bilal 3/5 = 60%.
    const att = [
      [s1, c1, 1, 'present'], [s1, c1, 2, 'present'], [s1, c1, 3, 'absent'], [s1, c1, 4, 'late'], [s1, c1, 5, 'present'],
      [s2, c1, 1, 'present'], [s2, c1, 2, 'present'], [s2, c1, 3, 'present'], [s2, c1, 4, 'present'], [s2, c1, 5, 'leave'],
      [s3, c2, 1, 'absent'], [s3, c2, 2, 'absent'], [s3, c2, 3, 'present'], [s3, c2, 4, 'present'], [s3, c2, 5, 'present'],
    ];
    att.forEach(([s, c, d, st]) => insert('attendance', { student_id: s.id, class_id: c.id, att_date: pick(d), status: st, remarks: '' }));

    // Fees: status is always calculated from the amounts.
    const fees = [
      [s1, 'CH-1001', 'Tuition', 5000, 5000, 10],
      [s1, 'CH-1002', 'Transport', 1500, 500, 20],
      [s2, 'CH-1003', 'Tuition', 5000, 0, 10],
      [s3, 'CH-1004', 'Tuition', 5500, 5500, 10],
    ];
    fees.forEach(([s, no, type, amt, paid, d]) =>
      insert('fees', { student_id: s.id, challan_no: no, fee_type: type, amount: amt, paid_amount: paid, due_date: pick(d), status: feeStatus(amt, paid) }));

    const e1 = insert('exams', { class_id: c1.id, title: 'Midterm', subject: 'Mathematics', exam_date: '2025-01-20', total_marks: 100, passing_marks: 33 });
    const e2 = insert('exams', { class_id: c1.id, title: 'Midterm', subject: 'English', exam_date: '2025-01-21', total_marks: 100, passing_marks: 33 });
    const e3 = insert('exams', { class_id: c2.id, title: 'Midterm', subject: 'Science', exam_date: '2025-01-22', total_marks: 100, passing_marks: 33 });

    [[e1, s1, 78], [e2, s1, 91], [e1, s2, 64], [e2, s2, 85], [e3, s3, 28]].forEach(([ex, s, m]) =>
      insert('results', { exam_id: ex.id, student_id: s.id, marks_obtained: m, grade: gradeFor(percent(m, 100)) }));
  }

  return {
    TABLES, insert, all, find, where, update, remove, reset,
    exportJson, importJson, hashPassword, verifyPassword,
    feeStatus, percent, attendancePercent, gradeFor, seed,
  };
})();