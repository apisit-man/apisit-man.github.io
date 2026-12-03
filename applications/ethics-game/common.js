(function () {
  const C = window.ETHICS_GAME_CONFIG || {};
  const ns = 'ethics_game';

  function initFirebase() {
    if (!window.firebase) throw new Error('Firebase SDK ยังไม่ถูกโหลด');
    if (!firebase.apps.length) firebase.initializeApp(C.firebaseConfig);
    return firebase.database();
  }

  function roomRef(db, roomId) { return db.ref(`${ns}/rooms/${roomId}`); }
  function uid(prefix) { return `${prefix || 'id'}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }
  function esc(v) { const d = document.createElement('div'); d.textContent = v == null ? '' : String(v); return d.innerHTML; }
  function csvRows(text) {
    const rows = [], row = [], re = /(?:^|,)(?:"((?:[^"]|"")*)"|([^,\r\n]*))/g;
    let line = '', i = 0;
    text.split(/\r?\n/).forEach(raw => {
      if (!raw.trim()) return;
      const out = [], r = /(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g; let m;
      while ((m = r.exec(raw)) !== null) out.push((m[1] !== undefined ? m[1].replace(/""/g, '"') : m[2]).trim());
      if (out.length) rows.push(out);
    });
    if (!rows.length) return [];
    const headers = rows.shift();
    return rows.map(values => Object.fromEntries(headers.map((h, n) => [h, values[n] || ''])));
  }
  function loadQuestions() {
    return fetch(C.questionsUrl || 'questions.csv', { cache: 'no-store' })
      .then(r => { if (!r.ok) throw new Error('โหลด questions.csv ไม่สำเร็จ'); return r.text(); })
      .then(csvRows)
      .then(rows => rows.slice(0, Math.max(1, Number(C.questionCount) || 10)).map((r, i) => ({
        id: r.id || `Q${String(i + 1).padStart(2, '0')}`,
        principle: r.principle || '',
        seconds: Number(r.seconds) || Number(C.secondsPerQuestion) || 30,
        question: r.question_en || r.question_id || '',
        options: ['a', 'b', 'c', 'd'].map(k => r[`option_${k}_en`] || r[`option_${k}_id`] || ''),
        answer: r.answer || 'A',
        explanation: r.explanation_en || r.explanation_id || ''
      })));
  }
  function roomId() { return new URLSearchParams(location.search).get('room') || ''; }
  function roomUrl(id) { return new URL(`player.html?room=${encodeURIComponent(id)}`, location.href).href; }
  window.EthicsGame = { C, ns, initFirebase, roomRef, uid, esc, loadQuestions, roomId, roomUrl };
})();

