/* VPC Vault v4.0 — Modular SPA Engine */
(() => {
  'use strict';

  const STORE_KEY = 'vpc_vault_v4_state';
  const defaultState = {
    theme: 'light',
    route: 'dashboard',
    subTab: { schedule: 'week', cd0: '0.1', cd1: 'boards', cd2: 'problems' },
    selectedWeek: 0,
    checkedTasks: {},
    customTasks: {}, // dayKey -> [{id,time,text}]
    probStatus: {},  // id -> 'todo' | 'stuck' | 'done'
    probNotes: {},   // id -> string
    fcKnown: {},     // id -> bool
    mistakes: [],    // [{id,code,tag,text,resolved,date}]
    customExams: [], // [{title,cat,year,type,summary,url}]
    boardMode: 'img', // 'img' | 'iframe'
    aiModel: 'gemini-2.5-pro',
    aiCustomModel: '',
    aiApiKey: '',
    aiHistory: [],
    currentCtxText: '',
    currentCtxLabel: 'Dashboard'
  };

  let state = loadState();
  let lbList = [];
  let lbIndex = 0;
  let lbMode = 'img';
  let timerSec = 45 * 60;
  let timerInt = null;
  let dbPromise = null;
  let simRaf = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return structuredClone(defaultState);
      return Object.assign(structuredClone(defaultState), JSON.parse(raw));
    } catch { return structuredClone(defaultState); }
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {}
    updateBadges();
  }

  // IndexedDB for user-uploaded local whiteboard images
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open('vpc_vault_v4_imgs', 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore('images', { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }
  async function saveLocalImg(scope, title, dataUrl) {
    const db = await openDB();
    return new Promise((res, rej) => {
      const tx = db.transaction('images', 'readwrite');
      tx.objectStore('images').put({ id: 'loc-' + Date.now() + '-' + Math.random().toString(36).slice(2,6), scope, title, dataUrl, time: new Date().toLocaleString('vi-VN') });
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }
  async function getLocalImgs(scope) {
    try {
      const db = await openDB();
      return new Promise((res) => {
        const tx = db.transaction('images', 'readonly');
        const req = tx.objectStore('images').getAll();
        req.onsuccess = () => res((req.result || []).filter(i => i.scope === scope));
        req.onerror = () => res([]);
      });
    } catch { return []; }
  }
  async function deleteLocalImg(id) {
    const db = await openDB();
    return new Promise((res) => {
      const tx = db.transaction('images', 'readwrite');
      tx.objectStore('images').delete(id);
      tx.oncomplete = () => res();
    });
  }

  // Helpers
  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  }
  function mdLight(text) {
    let s = esc(text ?? '');
    // Preserve $$...$$ and $...$ math without mangling * or _
    const mathBlocks = [];
    s = s.replace(/\$\$[\s\S]*?\$\$/g, m => { mathBlocks.push(m); return `%%MATH${mathBlocks.length-1}%%`; });
    s = s.replace(/\$[^$\n]+?\$/g, m => { mathBlocks.push(m); return `%%MATH${mathBlocks.length-1}%%`; });
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*(?!\s)(.+?)(?<!\s)\*/g, '<em>$1</em>');
    s = s.replace(/`([^`]+)`/g, '<code style="font-family:var(--mono);font-size:0.9em;background:var(--bg-soft);padding:1px 5px;border-radius:4px;">$1</code>');
    s = s.replace(/%%MATH(\d+)%%/g, (_, i) => mathBlocks[+i]);
    return s;
  }
  function renderMath(el) {
    if (!el || typeof renderMathInElement !== 'function') return;
    try {
      renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    } catch {}
  }
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), 2400);
  }
  function driveThumb(id) { return `https://drive.google.com/thumbnail?id=${id}&sz=w1600`; }
  function drivePreview(id) { return `https://drive.google.com/file/d/${id}/preview`; }
  function driveView(id) { return `https://drive.google.com/file/d/${id}/view?usp=drivesdk`; }
  function lvClass(lv) {
    if (/Cơ bản/i.test(lv)) return 'lv-cb';
    if (/Khá/i.test(lv)) return 'lv-kha';
    if (/Tỉnh/i.test(lv)) return 'lv-tinh';
    return 'lv-qg';
  }
  function allProblems() {
    const arr = [];
    VPC_CD0.lessons.forEach(l => l.problems.forEach(p => arr.push({ ...p, section: 'CĐ 0 · ' + l.id, route: 'cd0:' + l.id })));
    VPC_CD1.problems.forEach(p => arr.push({ ...p, section: 'CĐ 1', route: 'cd1:problems' }));
    VPC_CD2.problems.forEach(p => arr.push({ ...p, section: 'CĐ 2', route: 'cd2:problems' }));
    VPC_HSGQG.questions.forEach(p => arr.push({ ...p, section: 'HSGQG 26–27 (N1)', route: 'hsgqg' }));
    return arr;
  }
  function countDone(list) { return list.filter(p => state.probStatus[p.id] === 'done').length; }
  function daysLeft() {
    const target = new Date('2027-10-06T07:30:00+07:00');
    const diff = Math.ceil((target - new Date()) / 86400000);
    return Math.max(0, diff);
  }

  function updateBadges() {
    const cd0All = VPC_CD0.lessons.flatMap(l => l.problems);
    document.getElementById('pill-week').textContent = 'T' + state.selectedWeek;
    document.getElementById('pill-cd0').textContent = `${countDone(cd0All)}/${cd0All.length}`;
    document.getElementById('pill-cd1').textContent = `${countDone(VPC_CD1.problems)}/${VPC_CD1.problems.length}`;
    document.getElementById('pill-cd2').textContent = `${countDone(VPC_CD2.problems)}/${VPC_CD2.problems.length}`;
    document.getElementById('pill-qg').textContent = `${countDone(VPC_HSGQG.questions)}/${VPC_HSGQG.questions.length}`;
    document.getElementById('pill-bank').textContent = VPC_BANK.length + state.customExams.length;
    const fcDone = VPC_EXTRAS.flashcards.filter(f => state.fcKnown[f.id]).length;
    document.getElementById('pill-fc').textContent = `${fcDone}/${VPC_EXTRAS.flashcards.length}`;
    const errOpen = state.mistakes.filter(m => !m.resolved).length;
    document.getElementById('pill-err').textContent = errOpen;

    const total = allProblems();
    const done = countDone(total);
    const pct = total.length ? Math.round((done / total.length) * 100) : 0;
    document.getElementById('sidebar-pct').textContent = `${pct}% (${done}/${total.length})`;
    document.getElementById('sidebar-bar').style.width = pct + '%';
    document.getElementById('sidebar-countdown').textContent = `Còn ${daysLeft()} ngày → 06/10/2027`;
  }

  // Router
  window.navigate = function(target) {
    if (simRaf) { cancelAnimationFrame(simRaf); simRaf = null; }
    let [route, sub] = String(target).split(':');
    if (!route) route = 'dashboard';
    state.route = route;
    if (sub && ['schedule','cd0','cd1','cd2'].includes(route)) state.subTab[route] = sub;
    saveState();

    document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.route === route));
    toggleSidebar(false);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.setSubTab = function(route, tab) {
    if (simRaf) { cancelAnimationFrame(simRaf); simRaf = null; }
    state.subTab[route] = tab;
    saveState();
    render();
  };

  window.toggleSidebar = function(show) {
    document.getElementById('sidebar').classList.toggle('open', !!show);
    document.getElementById('sidebar-backdrop').classList.toggle('hidden', !show);
  };

  window.toggleTheme = function() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    document.getElementById('theme-btn').textContent = state.theme === 'dark' ? '☀' : '☾';
    saveState();
  };

  function setBreadcrumb(text) {
    document.getElementById('breadcrumb').textContent = text;
    state.currentCtxLabel = text;
    const el = document.getElementById('ai-ctx-label');
    if (el) el.textContent = text;
  }

  // Render dispatch
  function render() {
    const root = document.getElementById('content');
    switch (state.route) {
      case 'dashboard': setBreadcrumb('Dashboard'); renderDashboard(root); break;
      case 'schedule': setBreadcrumb('Lịch học & Tuần'); renderSchedule(root); break;
      case 'cd0': setBreadcrumb('CĐ 0: Toán cho Vật lý'); renderCD0(root); break;
      case 'cd1': setBreadcrumb('CĐ 1: Hệ tọa độ & Bán kính cong'); renderCD1(root); break;
      case 'cd2': setBreadcrumb('CĐ 2: Cơ học chất điểm (Descartes)'); renderCD2(root); break;
      case 'hsgqg': setBreadcrumb('HSGQG 2026–2027 (Ngày 1)'); renderHSGQG(root); break;
      case 'bank': setBreadcrumb('Kho đề HSG & VPhO'); renderBank(root); break;
      case 'formulas': setBreadcrumb('Sổ tay Công thức'); renderFormulas(root); break;
      case 'flashcards': setBreadcrumb('Flashcard & Bẫy HSGQG'); renderFlashcards(root); break;
      case 'mistakes': setBreadcrumb('Sổ Lỗi sai'); renderMistakes(root); break;
      default: renderDashboard(root);
    }
    renderMath(root);
    updateBadges();
  }

  // 1. DASHBOARD
  function renderDashboard(el) {
    const total = allProblems();
    const done = countDone(total);
    const stuck = total.filter(p => state.probStatus[p.id] === 'stuck').length;
    const wk = VPC_SCHEDULE.weeks[state.selectedWeek] || VPC_SCHEDULE.weeks[0];
    const allWkTasks = wk.days.flatMap(d => [...d.tasks, ...(state.customTasks[d.key] || [])]);
    const doneWkTasks = allWkTasks.filter(t => state.checkedTasks[t.id]).length;
    const goalPct = Math.round((21.25 / 40) * 100);
    const tgtPct = Math.round((35 / 40) * 100);

    el.innerHTML = `
      <div class="page-head">
        <h1 class="page-title">Xin chào Đạt — Sẵn sàng chiến HSGQG 2026–2027</h1>
        <p class="page-sub">Kiến trúc module sạch · Trích nguyên văn đủ đề CĐ 0, CĐ 1, CĐ 2 &amp; HSGQG Ngày 1 · 31 ảnh bảng viết gốc + lịch học ngay trong web</p>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Đếm ngược Gia Lai 06/10/2027</div>
          <div class="kpi-val">${daysLeft()} <span style="font-size:14px;font-weight:600;color:var(--text-muted)">ngày</span></div>
          <div class="kpi-note">Mục tiêu: ≥ Giải Nhì Tỉnh → ĐTQG</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Bài đã trình bày sạch</div>
          <div class="kpi-val">${done}/${total.length}</div>
          <div class="kpi-note">${stuck} bài đang bí cần gỡ</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Checklist ${esc(wk.phase)} · Tuần ${wk.num}</div>
          <div class="kpi-val">${doneWkTasks}/${allWkTasks.length}</div>
          <div class="kpi-note">${esc(wk.range)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Bảng viết &amp; Flashcard</div>
          <div class="kpi-val">31 <span style="font-size:13px;color:var(--text-muted)">ảnh</span></div>
          <div class="kpi-note">CĐ 1 (14) + CĐ 2 (17) · 16 thẻ bẫy</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <strong>Thanh mục tiêu điểm HSG Tỉnh Gia Lai</strong>
            <span class="ver-badge">21,25 → 35+ / 40</span>
          </div>
          <svg viewBox="0 0 420 56" style="width:100%;height:auto">
            <rect x="0" y="18" width="420" height="18" rx="9" fill="var(--bg-soft)" stroke="var(--border-strong)"/>
            <rect x="0" y="18" width="${Math.round(4.2*goalPct)}" height="18" rx="9" fill="#2563eb"/>
            <line x1="${Math.round(4.2*tgtPct)}" y1="8" x2="${Math.round(4.2*tgtPct)}" y2="46" stroke="#10b981" stroke-width="2.5" stroke-dasharray="4,2"/>
            <text x="8" y="50" font-size="11" fill="var(--text-muted)">0</text>
            <text x="${Math.round(4.2*goalPct)-18}" y="12" font-size="11" font-weight="700" fill="#2563eb">21,25đ (KK)</text>
            <text x="${Math.round(4.2*tgtPct)-24}" y="12" font-size="11" font-weight="700" fill="#10b981">35đ (Nhì/Nhất)</text>
            <text x="398" y="50" font-size="11" fill="var(--text-muted)">40</text>
          </svg>
          <p class="hint-note">Nhịp đề xuất: <strong>4 CĐ/tuần</strong> trong học kỳ, tăng lên <strong>5–5,5 CĐ/tuần</strong> dịp hè T6–T8/2027, và bật chế độ luyện đề 180p từ tháng 9.</p>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <strong>Hôm nay học gì? (${esc(wk.title)})</strong>
            <button class="link-btn" onclick="navigate('schedule:week')">Mở lịch đầy đủ →</button>
          </div>
          <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:8px">${esc(wk.focus)}</div>
          <div style="display:flex;flex-direction:column;gap:6px">
            ${wk.days.slice(0,2).map(d => `
              <div class="task-row" style="align-items:center;justify-content:space-between">
                <div><span class="task-time">${esc(d.label)} · ${esc(d.date)}</span><span class="task-text">${esc(d.tasks[0]?.text || '')}</span></div>
                ${d.tasks[0]?.go ? `<button class="btn btn-ghost btn-sm" onclick="navigate('${d.tasks[0].go}')">Học</button>` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <h3 style="margin:22px 0 6px;font-size:15px">Lối tắt 1 chạm</h3>
      <div class="shortcut-grid">
        <button class="shortcut-card" onclick="navigate('cd0:0.1')"><div class="sc-title">∑ CĐ 0: Toán cho Lý</div><div class="sc-sub">Đủ 16 câu + sửa lỗi PDF Buổi 1</div></button>
        <button class="shortcut-card" onclick="navigate('cd1:boards')"><div class="sc-title">◩ Bảng viết CĐ 1 (14 ảnh)</div><div class="sc-sub">Ảnh gốc Drive + giải mã từng bước</div></button>
        <button class="shortcut-card" onclick="navigate('cd2:problems')"><div class="sc-title">↗ CĐ 2: Đủ 14/14 câu</div><div class="sc-sub">Đề nguyên văn + ảnh Đề/ĐA + 17 bảng</div></button>
        <button class="shortcut-card" onclick="navigate('hsgqg')"><div class="sc-title">★ HSGQG 26–27 (Ngày 1)</div><div class="sc-sub">5 câu nguyên văn + giải cực sâu + 5 SVG</div></button>
        <button class="shortcut-card" onclick="navigate('schedule:timetable')"><div class="sc-title">◫ TKB tuần chuẩn</div><div class="sc-sub">Khung giờ Sáng/Chiều/Tối × T2→CN</div></button>
        <button class="shortcut-card" onclick="navigate('flashcards')"><div class="sc-title">▣ Flashcard 3D (16 thẻ)</div><div class="sc-sub">Bẫy dấu PDF &amp; tuyệt chiêu HSGQG</div></button>
      </div>
    `;
  }

  // 2. SCHEDULE
  function renderSchedule(el) {
    const tab = state.subTab.schedule || 'week';
    let inner = `
      <div class="page-head">
        <h1 class="page-title">Lịch học &amp; Lộ trình Tuần tự (07/01 → 06/10/2027)</h1>
        <p class="page-sub">Tích hợp trực tiếp trong web — không cần mở link ngoài. Tick việc xong tự lưu trên máy!</p>
      </div>
      <div class="res-bar">
        <a class="res-link" href="${VPC_SCHEDULE.pdfUrl}" target="_blank" rel="noopener">📄 PDF Thời khóa biểu gốc ↗</a>
        <a class="res-link" href="${VPC_SCHEDULE.sheetUrl}" target="_blank" rel="noopener">📊 Google Sheet Chương trình GĐ 1 ↗</a>
      </div>
      <div class="tabs">
        <button class="tab-btn ${tab==='week'?'active':''}" onclick="setSubTab('schedule','week')">Học gì tuần này (T0–T38)</button>
        <button class="tab-btn ${tab==='timetable'?'active':''}" onclick="setSubTab('schedule','timetable')">Thời khóa biểu tuần chuẩn</button>
        <button class="tab-btn ${tab==='roadmap'?'active':''}" onclick="setSubTab('schedule','roadmap')">Lộ trình 5 chặng</button>
      </div>
    `;
    if (tab === 'week') {
      const wk = VPC_SCHEDULE.weeks[state.selectedWeek] || VPC_SCHEDULE.weeks[0];
      inner += `
        <div class="week-bar">
          <button class="btn btn-ghost btn-sm" onclick="changeWeek(-1)" ${wk.num<=0?'disabled':''}>← Tuần trước</button>
          <select class="input" style="max-width:360px" onchange="stateSelectWeek(this.value)">
            ${VPC_SCHEDULE.weeks.map(w => `<option value="${w.num}" ${w.num===wk.num?'selected':''}>${esc(w.title)} (${esc(w.range)})</option>`).join('')}
          </select>
          <button class="btn btn-ghost btn-sm" onclick="changeWeek(1)" ${wk.num>=38?'disabled':''}>Tuần sau →</button>
          <span class="badge lv-kha">${esc(wk.phase)}</span>
        </div>
        <div class="card" style="margin-bottom:14px;padding:12px 16px">
          <strong>Trọng tâm Tuần ${wk.num}:</strong> ${esc(wk.focus)}
        </div>
        <div class="week-grid">
          ${wk.days.map(d => {
            const items = [...d.tasks, ...(state.customTasks[d.key] || [])];
            return `
              <div class="day-card">
                <div class="day-head">
                  <span class="day-title">${esc(d.label)}</span>
                  <span class="day-date">${esc(d.date)}</span>
                </div>
                <div>${d.fixed.map(f => `<span class="fixed-pill">${esc(f)}</span>`).join('')}</div>
                <div style="display:flex;flex-direction:column;gap:7px">
                  ${items.map(t => {
                    const done = !!state.checkedTasks[t.id];
                    const isCustom = !d.tasks.some(dt => dt.id === t.id);
                    return `
                      <div class="task-row ${done?'done':''}">
                        <input type="checkbox" ${done?'checked':''} onchange="toggleTask('${t.id}')" style="margin-top:3px;cursor:pointer" />
                        <div style="flex:1;min-width:0">
                          <span class="task-time">${esc(t.time)}</span>
                          <span class="task-text">${esc(t.text)}</span>
                          <div style="margin-top:4px;display:flex;gap:8px;align-items:center">
                            ${t.go ? `<button class="link-btn" onclick="navigate('${t.go}')">Mở bài học →</button>` : ''}
                            ${isCustom ? `<button class="link-btn" style="color:var(--danger)" onclick="delCustomTask('${d.key}','${t.id}')">Xóa</button>` : ''}
                          </div>
                        </div>
                      </div>`;
                  }).join('')}
                </div>
                <button class="btn btn-ghost btn-sm" style="margin-top:auto" onclick="openAddTaskModal('${d.key}','${esc(d.label)} ${esc(d.date)}')">+ Thêm việc ngày này</button>
              </div>`;
          }).join('')}
        </div>
      `;
    } else if (tab === 'timetable') {
      const tt = VPC_SCHEDULE.timetable;
      inner += `
        <div class="card tt-wrap" style="margin-bottom:16px">
          <table class="tt-table">
            <thead><tr>${tt.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
            <tbody>
              ${tt.rows.map(r => `<tr>
                <td class="tt-slot">${esc(r.slot)}</td>
                ${r.cells.map(c => `<td class="tt-cell-${c.type}">
                  <div class="tt-cell-title">${esc(c.title)}</div>
                  ${c.detail ? `<div class="tt-cell-detail">${esc(c.detail)}</div>` : ''}
                </td>`).join('')}
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="grid-3">
          ${VPC_SCHEDULE.principles.map(p => `<div class="card"><strong>${esc(p.title)}</strong><p style="margin:6px 0 0;font-size:13px;color:var(--text-2)">${esc(p.desc)}</p></div>`).join('')}
        </div>
      `;
    } else {
      inner += `<div style="display:flex;flex-direction:column;gap:12px">
        ${VPC_SCHEDULE.roadmap.map((r, i) => `
          <div class="card" style="border-left:4px solid ${['#2563eb','#7c3aed','#f59e0b','#10b981','#64748b'][i%5]}">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-bottom:6px">
              <strong>${esc(r.phase)} · ${esc(r.time)}</strong>
              <span class="ver-badge">${esc(r.pace)}</span>
            </div>
            <div style="font-size:13.5px;margin-bottom:4px"><strong>Nội dung:</strong> ${esc(r.content)}</div>
            <div style="font-size:13px;color:var(--text-muted)"><strong>Mục tiêu:</strong> ${esc(r.target)}</div>
          </div>`).join('')}
      </div>`;
    }
    el.innerHTML = inner;
  }
  window.changeWeek = d => { state.selectedWeek = Math.max(0, Math.min(38, state.selectedWeek + d)); saveState(); render(); };
  window.stateSelectWeek = v => { state.selectedWeek = +v; saveState(); render(); };
  window.toggleTask = id => { state.checkedTasks[id] = !state.checkedTasks[id]; saveState(); render(); };
  window.delCustomTask = (dk, id) => { state.customTasks[dk] = (state.customTasks[dk]||[]).filter(t => t.id !== id); saveState(); render(); };
  window.openAddTaskModal = (dayKey, label) => {
    openModal(`
      <h3 style="margin:0 0 10px">Thêm việc cho ${esc(label)}</h3>
      <label class="field-label">Khung giờ</label>
      <input id="m-task-time" class="input" value="21h00–22h00" />
      <label class="field-label">Nội dung cần học</label>
      <input id="m-task-text" class="input" placeholder="VD: Làm lại Câu 6 CĐ 0 không nhìn ĐA" />
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">
        <button class="btn btn-ghost" onclick="closeModal()">Hủy</button>
        <button class="btn btn-primary" onclick="confirmAddTask('${dayKey}')">Lưu việc</button>
      </div>
    `);
  };
  window.confirmAddTask = (dk) => {
    const time = document.getElementById('m-task-time').value.trim() || 'Tự chọn';
    const text = document.getElementById('m-task-text').value.trim();
    if (!text) return toast('Nhập nội dung việc trước đã!');
    if (!state.customTasks[dk]) state.customTasks[dk] = [];
    state.customTasks[dk].push({ id: 'ct-' + Date.now(), time, text });
    saveState(); closeModal(); render(); toast('Đã thêm vào lịch!');
  };

  // Problem card renderer (shared by CD0, CD1, CD2, HSGQG)
  function renderProblemCard(p, showImgButtons = false) {
    const st = state.probStatus[p.id] || 'todo';
    const note = state.probNotes[p.id] || '';
    const extraCalc = p.customWidget === 'hsgqg-c3b-calc' ? `
      <div class="calc-widget">
        <strong>🧮 Máy tính nhanh Câu 3.2b (đọc Hình 3c từ file gốc rồi nhập 2 điểm):</strong>
        <div class="calc-row">
          <label>w tại h=22% (%) <input id="c3-w1" type="number" step="0.01" class="input" style="width:105px" placeholder="VD: 1.0" /></label>
          <label>w tại h=100% (%) <input id="c3-w2" type="number" step="0.01" class="input" style="width:105px" placeholder="VD: 3.5" /></label>
          <button class="btn btn-primary btn-sm" onclick="calcC32b()">Tính w (C₀ = 1,16 nF)</button>
          <span id="c3-out" style="font-family:var(--mono);font-weight:700;font-size:13px"></span>
        </div>
      </div>` : '';

    const imgBar = (showImgButtons && ((p.qImgs && p.qImgs.length) || (p.aImgs && p.aImgs.length))) ? `
      <div class="inline-img-bar">
        <span>📎 Đối chiếu ảnh gốc:</span>
        ${(p.qImgs||[]).map((id, idx) => `<button class="inline-img-chip" onclick="openSingleDriveImg('${id}','${esc(p.code)} — Ảnh đề ${idx+1}')">Ảnh đề ${idx+1}</button>`).join('')}
        ${(p.aImgs||[]).map((id, idx) => `<button class="inline-img-chip ans" onclick="openSingleDriveImg('${id}','${esc(p.code)} — Ảnh ĐA ${idx+1}')">Ảnh ĐA ${idx+1}</button>`).join('')}
      </div>` : '';

    return `
      <article class="prob-card status-${st}" id="card-${p.id}">
        <div class="prob-head">
          <div class="prob-title-row">
            <span class="prob-code">${esc(p.code)}</span>
            <h3 class="prob-title">${esc(p.title)}</h3>
            <span class="badge ${lvClass(p.level)}">${esc(p.level)}</span>
            ${(p.tags||[]).map(t => `<span class="badge">#${esc(t)}</span>`).join('')}
          </div>
          <div class="prob-controls">
            <select class="status-select" onchange="setProbStatus('${p.id}', this.value)">
              <option value="todo" ${st==='todo'?'selected':''}>○ Chưa làm</option>
              <option value="stuck" ${st==='stuck'?'selected':''}>◐ Đang bí</option>
              <option value="done" ${st==='done'?'selected':''}>● Đã làm sạch</option>
            </select>
            <button class="btn btn-ghost btn-sm" onclick="pushMistakeFromProb('${p.id}')">+ Lỗi sai</button>
            <button class="btn btn-pro btn-sm" onclick="copyProbPrompt('${p.id}')">📋 Copy hỏi Gemini Pro</button>
          </div>
        </div>

        <div class="prob-statement">${mdLight(p.statement)}</div>
        ${p.svg ? `<div class="diagram-wrap">${p.svg}</div>` : ''}
        ${imgBar}

        <div class="acc-item">
          <button class="acc-btn" onclick="toggleAcc(this)"><span>1. Gợi ý &amp; Tư duy hướng giải</span><span>▾</span></button>
          <div class="acc-body hidden">${mdLight(p.hint || '')}</div>
        </div>
        <div class="acc-item">
          <button class="acc-btn ans-btn" onclick="toggleAcc(this)"><span>2. Đáp số nhanh</span><span>▾</span></button>
          <div class="acc-body hidden">${mdLight(p.answer || '')}</div>
        </div>
        <div class="acc-item">
          <button class="acc-btn sol-btn" onclick="toggleAcc(this)"><span>3. Lời giải siêu chi tiết từng bước</span><span>▾</span></button>
          <div class="acc-body hidden">${mdLight(p.solution || '')}${extraCalc}</div>
        </div>
        ${p.errata ? `
          <div class="acc-item">
            <button class="acc-btn errata-btn" onclick="toggleAcc(this)"><span>4. Bẫy trượt dấu &amp; Soát lỗi gốc</span><span>▾</span></button>
            <div class="acc-body hidden">${mdLight(p.errata)}</div>
          </div>` : ''}

        <div class="note-box">
          <textarea placeholder="Ghi chú riêng / chỗ mình hay sai ở bài này…" oninput="saveProbNote('${p.id}', this.value)">${esc(note)}</textarea>
        </div>
      </article>
    `;
  }

  window.calcC32b = function() {
    const w1 = parseFloat(document.getElementById('c3-w1').value);
    const w2 = parseFloat(document.getElementById('c3-w2').value);
    const out = document.getElementById('c3-out');
    if (isNaN(w1) || isNaN(w2)) { out.textContent = 'Nhập đủ w₁ và w₂!'; return; }
    const ratio = (Math.cbrt(1.16) - Math.cbrt(1.00)) / (Math.cbrt(1.41) - Math.cbrt(1.00));
    const w = w1 + ratio * (w2 - w1);
    out.textContent = `tỉ lệ = ${ratio.toFixed(4)} ⇒ w ≈ ${w.toFixed(3)}% (giờ tra Hình 3c tìm h tương ứng!)`;
  };

  window.toggleAcc = function(btn) {
    const body = btn.nextElementSibling;
    const willOpen = body.classList.contains('hidden');
    body.classList.toggle('hidden', !willOpen);
    btn.lastElementChild.textContent = willOpen ? '▴' : '▾';
    if (willOpen) renderMath(body);
  };
  window.expandAllAcc = function(open) {
    document.querySelectorAll('.acc-body').forEach(b => {
      b.classList.toggle('hidden', !open);
      const btn = b.previousElementSibling;
      if (btn && btn.lastElementChild) btn.lastElementChild.textContent = open ? '▴' : '▾';
      if (open) renderMath(b);
    });
  };
  window.setProbStatus = (id, v) => {
    state.probStatus[id] = v; saveState();
    const card = document.getElementById('card-' + id);
    if (card) { card.classList.remove('status-todo','status-stuck','status-done'); card.classList.add('status-' + v); }
  };
  window.saveProbNote = (id, v) => { state.probNotes[id] = v; saveState(); };

  function findProbById(id) { return allProblems().find(p => p.id === id); }
  window.copyProbPrompt = async function(id) {
    const p = findProbById(id);
    if (!p) return;
    const note = state.probNotes[id] || '';
    const prompt = `Bạn là gia sư Vật lý HSGQG (kèm 1-1). Hãy giảng chi tiết từng bước (không nhảy cóc, soát lỗi dấu & điều kiện biên) bài sau:\n\n[${p.section} · ${p.code}] ${p.title}\nĐề bài:\n${p.statement}\n\n${note ? 'Ghi chú/chỗ mình đang bí: ' + note : 'Mình muốn hiểu rõ tại sao chọn cách tiếp cận này và từng bước biến đổi.'}`;
    try { await navigator.clipboard.writeText(prompt); toast('Đã copy đề + ngữ cảnh! Dán vào Gemini Pro là xong.'); }
    catch { toast('Trình duyệt chặn copy tự động — hãy dùng ô chat Gemini Pro bên phải.'); }
    state.currentCtxText = prompt;
  };

  // 3. CĐ 0
  function renderCD0(el) {
    const tab = state.subTab.cd0 || '0.1';
    const lesson = VPC_CD0.lessons.find(l => l.id === tab);
    let html = `
      <div class="page-head">
        <h1 class="page-title">${esc(VPC_CD0.title)}</h1>
        <p class="page-sub">${esc(VPC_CD0.subtitle)}</p>
      </div>
      <div class="res-bar">
        ${VPC_CD0.resources.map(r => `<a class="res-link" href="${r.url}" target="_blank" rel="noopener">↗ ${esc(r.label)}</a>`).join('')}
      </div>
      <div class="tabs">
        ${VPC_CD0.lessons.map(l => `<button class="tab-btn ${tab===l.id?'active':''}" onclick="setSubTab('cd0','${l.id}')">Bài ${l.id}</button>`).join('')}
        <button class="tab-btn ${tab==='theory'?'active':''}" onclick="setSubTab('cd0','theory')">Lý thuyết 15 mục &amp; ND 1–5</button>
        <div class="tabs-spacer"></div>
        ${lesson ? `<button class="btn btn-ghost btn-sm" onclick="expandAllAcc(true)">Mở hết lời giải</button><button class="btn btn-ghost btn-sm" onclick="expandAllAcc(false)">Thu gọn</button>` : ''}
      </div>
    `;
    if (lesson) {
      state.currentCtxText = lesson.title + ' — ' + lesson.problems.map(p => p.code + ': ' + p.title).join('; ');
      html += `<p style="color:var(--text-muted);margin:0 0 14px">${esc(lesson.desc)}</p>`;
      html += lesson.problems.map(p => renderProblemCard(p, false)).join('');
    } else {
      html += `
        <div class="card" style="margin-bottom:16px">
          <h3 style="margin:0 0 10px">Bảng tóm tắt 15 mục Lý thuyết Buổi 1 (đã sửa lỗi dấu Mục 14)</h3>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${VPC_CD0.theory.map(t => `<div style="padding:10px 12px;border-radius:8px;background:${t.n===14?'var(--warn-soft)':'var(--bg-soft)'};border:1px solid var(--border)">
              <strong>${t.n}. ${esc(t.name)}</strong><div style="font-size:13.5px;margin-top:3px">${mdLight(t.content)}</div>
            </div>`).join('')}
          </div>
        </div>
        <div class="card">
          <h3 style="margin:0 0 10px">5 thư mục tiếp theo trong 1.Lớp nền tảng toán cho vật lí 2010</h3>
          <div class="res-bar">${VPC_CD0.nextFolders.map(f => `<a class="res-link" href="${f.url}" target="_blank" rel="noopener">📁 ${esc(f.name)} ↗</a>`).join('')}</div>
        </div>`;
    }
    el.innerHTML = html;
  }

  // Gallery Helper (CĐ 1 & CĐ 2 whiteboards + IndexedDB uploads)
  async function renderBoardsInto(containerId, scope, driveBoards) {
    const locals = await getLocalImgs(scope);
    const merged = [
      ...driveBoards.map(b => ({ ...b, isLocal: false })),
      ...locals.map((l, i) => ({ idx: driveBoards.length + i + 1, id: l.id, time: l.time, title: l.title, decode: 'Ảnh tự tải lên từ máy (lưu bền vững trong IndexedDB).', isLocal: true, dataUrl: l.dataUrl }))
    ];
    window['__boards_' + scope] = merged;
    const target = document.getElementById(containerId);
    if (!target) return;
    target.innerHTML = merged.map((b, i) => {
      const media = b.isLocal
        ? `<img src="${b.dataUrl}" alt="${esc(b.title)}" loading="lazy" onclick="openLightbox('${scope}', ${i})" />`
        : (state.boardMode === 'iframe'
            ? `<iframe src="${drivePreview(b.id)}" loading="lazy" allow="autoplay"></iframe>`
            : `<img src="${driveThumb(b.id)}" alt="${esc(b.title)}" loading="lazy" onclick="openLightbox('${scope}', ${i})" onerror="boardImgErr(this,'${b.id}')" />`);
      return `
        <div class="board-card">
          <div class="board-media">${media}</div>
          <div class="board-body">
            <div class="board-meta">
              <span>${esc(b.time)}</span>
              <span style="display:flex;gap:8px">
                ${b.isLocal ? `<button class="link-btn" style="color:var(--danger)" onclick="removeLocalBoard('${scope}','${b.id}')">Xóa</button>` : `<a href="${driveView(b.id)}" target="_blank" rel="noopener">Mở gốc ↗</a>`}
                <button class="link-btn" onclick="openLightbox('${scope}', ${i})">Phóng to</button>
              </span>
            </div>
            <div class="board-title">${esc(b.title)}</div>
            <div class="board-decode">${mdLight(b.decode)}</div>
          </div>
        </div>`;
    }).join('');
    renderMath(target);
  }
  window.setBoardMode = m => { state.boardMode = m; saveState(); render(); };
  window.uploadLocalBoard = async (scope, ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      await saveLocalImg(scope, file.name, reader.result);
      toast('Đã lưu ảnh vào IndexedDB trên máy!');
      render();
    };
    reader.readAsDataURL(file);
  };
  window.removeLocalBoard = async (scope, id) => {
    await deleteLocalImg(id);
    toast('Đã xóa ảnh cục bộ.');
    render();
  };

  function galleryToolbar(scope, count) {
    return `
      <div class="gallery-toolbar">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
          <button class="btn ${state.boardMode==='img'?'btn-primary':'btn-ghost'} btn-sm" onclick="setBoardMode('img')">Chế độ ảnh (${count})</button>
          <button class="btn ${state.boardMode==='iframe'?'btn-primary':'btn-ghost'} btn-sm" onclick="setBoardMode('iframe')">Chế độ nhúng iframe Drive</button>
        </div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-ghost btn-sm" onclick="document.getElementById('up-${scope}').click()">+ Tải ảnh từ máy (IndexedDB)</button>
          <input type="file" id="up-${scope}" accept="image/*" class="hidden" onchange="uploadLocalBoard('${scope}', event)" />
        </div>
      </div>
      <p class="hint-note" style="margin:0 0 12px">Mẹo: nếu đang mở trên máy chưa đăng nhập Google Drive hoặc ảnh bị chặn xem nhanh, bấm nút <strong>Chế độ nhúng iframe Drive</strong> hoặc mở link gốc ở từng thẻ.</p>
    `;
  }

  // Lightbox
  window.openLightbox = (scope, idx) => {
    lbList = window['__boards_' + scope] || [];
    lbIndex = idx;
    lbMode = state.boardMode;
    renderLightbox();
    document.getElementById('lightbox').classList.remove('hidden');
  };
  window.openSingleDriveImg = (id, title) => {
    lbList = [{ id, title, decode: 'Ảnh đối chiếu gốc từ thư mục Google Drive CĐ 2.', isLocal: false }];
    lbIndex = 0; lbMode = state.boardMode;
    renderLightbox();
    document.getElementById('lightbox').classList.remove('hidden');
  };
  function renderLightbox() {
    const item = lbList[lbIndex];
    if (!item) return;
    document.getElementById('lb-title').textContent = `${item.title} (${lbIndex+1}/${lbList.length})`;
    const link = document.getElementById('lb-drive-link');
    const modeBtn = document.getElementById('lb-mode-btn');
    const stage = document.getElementById('lb-stage');
    if (item.isLocal) {
      link.classList.add('hidden'); modeBtn.classList.add('hidden');
      stage.innerHTML = `<img src="${item.dataUrl}" alt="${esc(item.title)}" />`;
    } else {
      link.classList.remove('hidden'); modeBtn.classList.remove('hidden');
      link.href = driveView(item.id);
      modeBtn.textContent = lbMode === 'img' ? 'Đổi sang iframe Drive' : 'Đổi sang chế độ Ảnh';
      stage.innerHTML = lbMode === 'iframe'
        ? `<iframe src="${drivePreview(item.id)}" allow="autoplay"></iframe>`
        : `<img src="${driveThumb(item.id)}" alt="${esc(item.title)}" onerror="lbMode='iframe';window.__rerenderLB();" />`;
    }
    const dec = document.getElementById('lb-decode');
    dec.innerHTML = mdLight(item.decode || '');
    renderMath(dec);
  }
  window.__rerenderLB = renderLightbox;
  window.toggleLightboxMode = () => { lbMode = lbMode === 'img' ? 'iframe' : 'img'; renderLightbox(); };
  window.stepLightbox = d => { if (!lbList.length) return; lbIndex = (lbIndex + d + lbList.length) % lbList.length; renderLightbox(); };
  window.closeLightbox = () => document.getElementById('lightbox').classList.add('hidden');

  // 4. CĐ 1
  function renderCD1(el) {
    const tab = state.subTab.cd1 || 'boards';
    let html = `
      <div class="page-head">
        <h1 class="page-title">${esc(VPC_CD1.title)}</h1>
        <p class="page-sub">${esc(VPC_CD1.subtitle)}</p>
      </div>
      <div class="res-bar">
        <a class="res-link" href="${VPC_CD1.folderUrl}" target="_blank" rel="noopener">📁 Thư mục CĐ 1 ↗</a>
        <a class="res-link" href="${VPC_CD1.boardsFolderUrl}" target="_blank" rel="noopener">◩ Bảng viết gốc (14 PNG) ↗</a>
      </div>
      <div class="tabs">
        <button class="tab-btn ${tab==='boards'?'active':''}" onclick="setSubTab('cd1','boards')">14 Bảng viết (Ảnh + Chữ)</button>
        <button class="tab-btn ${tab==='problems'?'active':''}" onclick="setSubTab('cd1','problems')">4 Bài tập chi tiết</button>
        <button class="tab-btn ${tab==='sim'?'active':''}" onclick="setSubTab('cd1','sim')">Mô phỏng Chó đuổi người</button>
        <div class="tabs-spacer"></div>
        ${tab==='problems' ? `<button class="btn btn-ghost btn-sm" onclick="expandAllAcc(true)">Mở hết lời giải</button><button class="btn btn-ghost btn-sm" onclick="expandAllAcc(false)">Thu gọn</button>` : ''}
      </div>
    `;
    if (tab === 'boards') {
      html += galleryToolbar('cd1', VPC_CD1.boards.length) + `<div id="boards-cd1" class="board-grid"></div>`;
      el.innerHTML = html;
      renderBoardsInto('boards-cd1', 'cd1', VPC_CD1.boards);
    } else if (tab === 'problems') {
      html += VPC_CD1.problems.map(p => renderProblemCard(p, false)).join('');
      el.innerHTML = html;
    } else {
      html += `
        <div class="sim-box">
          <div class="sim-controls">
            <label>Tỉ số tốc độ k = v / v₀: <input type="range" id="sim-k" min="0.8" max="2.5" step="0.05" value="1.5" oninput="drawPursuit()" /> <span id="sim-k-val" style="font-family:var(--mono)">1.50</span></label>
            <span id="sim-pursuit-info" class="ver-badge"></span>
          </div>
          <canvas id="canvas-pursuit" class="sim-canvas" width="760" height="360"></canvas>
          <p class="hint-note">Đường xanh: quỹ đạo con chó luôn hướng về người. Đường cam đứt nét: người đi dọc Ox. Thử kéo <strong>k = 1.00</strong> để thấy chó chạy mãi vẫn cách người đúng $L/2$!</p>
        </div>`;
      el.innerHTML = html;
      setTimeout(drawPursuit, 20);
    }
  }
  window.drawPursuit = function() {
    const cv = document.getElementById('canvas-pursuit');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const k = parseFloat(document.getElementById('sim-k').value);
    document.getElementById('sim-k-val').textContent = k.toFixed(2);
    const info = document.getElementById('sim-pursuit-info');
    if (k > 1) info.textContent = `Bắt kịp tại t = ${(k/(k*k-1)).toFixed(2)} L/v₀`;
    else if (Math.abs(k-1)<0.01) info.textContent = `Không bắt kịp — tiệm cận r∞ = 0.50 L`;
    else info.textContent = `v < v₀ — chó tụt lại dần!`;

    const isDark = state.theme === 'dark';
    ctx.clearRect(0, 0, cv.width, cv.height);
    const padX = 50, baseY = cv.height - 45, scale = 120; // L = 2*scale? use L=1 => 240px height
    const L = 1.0, pxPerUnit = 240;
    // Grid
    ctx.strokeStyle = isDark ? '#1e293b' : '#e2e8f0';
    ctx.lineWidth = 1;
    for (let x=padX; x<cv.width; x+=60) { ctx.beginPath(); ctx.moveTo(x,20); ctx.lineTo(x,baseY); ctx.stroke(); }
    for (let y=baseY; y>20; y-=60) { ctx.beginPath(); ctx.moveTo(padX,y); ctx.lineTo(cv.width-20,y); ctx.stroke(); }
    // Axis
    ctx.strokeStyle = isDark ? '#64748b' : '#334155'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padX, baseY); ctx.lineTo(cv.width-20, baseY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(padX, baseY); ctx.lineTo(padX, 20); ctx.stroke();

    // RK/Euler pursuit simulation
    let dx = 0, dy = L, px = 0, t = 0;
    const dt = 0.002;
    const maxT = k > 1 ? Math.min(8, k/(k*k-1) + 0.05) : 3.2;
    ctx.beginPath(); ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3;
    ctx.moveTo(padX + dx*pxPerUnit, baseY - dy*pxPerUnit);
    for (let step=0; step < maxT/dt; step++) {
      const rx = px - dx, ry = -dy;
      const dist = Math.hypot(rx, ry);
      if (dist < 0.008) break;
      dx += k * (rx/dist) * dt;
      dy += k * (ry/dist) * dt;
      px += dt;
      t += dt;
      const sx = padX + dx*pxPerUnit, sy = baseY - dy*pxPerUnit;
      if (sx > cv.width - 10) break;
      ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    // Person path
    ctx.setLineDash([6,4]); ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(padX, baseY); ctx.lineTo(Math.min(cv.width-20, padX + px*pxPerUnit), baseY); ctx.stroke();
    ctx.setLineDash([]);
    // Labels
    ctx.fillStyle = isDark ? '#e2e8f0' : '#0f172a';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('M₀ (0, L)', padX + 8, baseY - L*pxPerUnit + 4);
    ctx.fillText('O (người)', padX + 6, baseY + 18);
    if (k > 1 && padX + px*pxPerUnit < cv.width - 40) {
      ctx.fillStyle = '#10b981';
      ctx.beginPath(); ctx.arc(padX + px*pxPerUnit, baseY, 6, 0, Math.PI*2); ctx.fill();
      ctx.fillText('Bắt kịp!', padX + px*pxPerUnit - 24, baseY - 12);
    }
  };

  // 5. CĐ 2
  function renderCD2(el) {
    const tab = state.subTab.cd2 || 'problems';
    let html = `
      <div class="page-head">
        <h1 class="page-title">${esc(VPC_CD2.title)}</h1>
        <p class="page-sub">${esc(VPC_CD2.subtitle)}</p>
      </div>
      <div class="res-bar">
        <a class="res-link" href="${VPC_CD2.folderUrl}" target="_blank" rel="noopener">📁 Thư mục CĐ 2 ↗</a>
        <a class="res-link" href="${VPC_CD2.exercisesFolderUrl}" target="_blank" rel="noopener">📄 Đề gốc (12 ảnh) ↗</a>
        <a class="res-link" href="${VPC_CD2.answersFolderUrl}" target="_blank" rel="noopener">✅ Đáp án gốc ↗</a>
        <a class="res-link" href="${VPC_CD2.boardsFolderUrl}" target="_blank" rel="noopener">◩ Bảng viết (17 ảnh) ↗</a>
      </div>
      <div class="tabs">
        <button class="tab-btn ${tab==='problems'?'active':''}" onclick="setSubTab('cd2','problems')">14/14 Bài tập (Đề + Giải)</button>
        <button class="tab-btn ${tab==='boards'?'active':''}" onclick="setSubTab('cd2','boards')">17 Bảng viết (Ảnh + Chữ)</button>
        <button class="tab-btn ${tab==='sim'?'active':''}" onclick="setSubTab('cd2','sim')">Mô phỏng Ném xiên &amp; Đường bao</button>
        <div class="tabs-spacer"></div>
        ${tab==='problems' ? `<button class="btn btn-ghost btn-sm" onclick="expandAllAcc(true)">Mở hết lời giải</button><button class="btn btn-ghost btn-sm" onclick="expandAllAcc(false)">Thu gọn</button>` : ''}
      </div>
    `;
    if (tab === 'problems') {
      html += VPC_CD2.problems.map(p => renderProblemCard(p, true)).join('');
      el.innerHTML = html;
    } else if (tab === 'boards') {
      html += galleryToolbar('cd2', VPC_CD2.boards.length) + `<div id="boards-cd2" class="board-grid"></div>`;
      el.innerHTML = html;
      renderBoardsInto('boards-cd2', 'cd2', VPC_CD2.boards);
    } else {
      html += `
        <div class="sim-box">
          <div class="sim-controls">
            <label>Vận tốc v₀ (m/s): <input type="range" id="sim-v0" min="10" max="35" value="22" oninput="drawProjectile()" /> <span id="sim-v0-val" style="font-family:var(--mono)">22</span></label>
            <label>Góc bắn α (°): <input type="range" id="sim-ang" min="15" max="80" value="50" oninput="drawProjectile()" /> <span id="sim-ang-val" style="font-family:var(--mono)">50°</span></label>
            <label><input type="checkbox" id="sim-env" checked onchange="drawProjectile()" /> Hiện đường bao an toàn</label>
            <label><input type="checkbox" id="sim-dome" onchange="drawProjectile()" /> Hiện vòm cầu (R = 8 m)</label>
          </div>
          <canvas id="canvas-proj" class="sim-canvas" width="760" height="360"></canvas>
          <p class="hint-note" id="sim-proj-info"></p>
        </div>`;
      el.innerHTML = html;
      setTimeout(drawProjectile, 20);
    }
  }
  window.drawProjectile = function() {
    const cv = document.getElementById('canvas-proj');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const v0 = +document.getElementById('sim-v0').value;
    const deg = +document.getElementById('sim-ang').value;
    const showEnv = document.getElementById('sim-env').checked;
    const showDome = document.getElementById('sim-dome').checked;
    document.getElementById('sim-v0-val').textContent = v0;
    document.getElementById('sim-ang-val').textContent = deg + '°';
    const g = 9.81, a = deg*Math.PI/180;
    const isDark = state.theme === 'dark';
    ctx.clearRect(0,0,cv.width,cv.height);
    const padX = 45, baseY = cv.height - 38, s = 5.6; // px per m

    ctx.strokeStyle = isDark ? '#475569' : '#334155'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padX, baseY); ctx.lineTo(cv.width-20, baseY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(padX, baseY); ctx.lineTo(padX, 20); ctx.stroke();

    // Envelope y = v0^2/(2g) - g x^2 / (2 v0^2)
    if (showEnv) {
      ctx.beginPath(); ctx.setLineDash([7,5]); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
      for (let x=0; x<=v0*v0/g; x+=1) {
        const y = v0*v0/(2*g) - g*x*x/(2*v0*v0);
        const sx = padX + x*s, sy = baseY - y*s;
        if (x===0) ctx.moveTo(sx,sy); else ctx.lineTo(sx,sy);
      }
      ctx.stroke(); ctx.setLineDash([]);
    }
    // Optional family of light arcs
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(100,116,139,0.22)'; ctx.lineWidth = 1;
    for (let d2=20; d2<=75; d2+=15) {
      const ar = d2*Math.PI/180; const R = v0*v0*Math.sin(2*ar)/g;
      ctx.beginPath();
      for (let x=0; x<=R; x+=1.5) {
        const y = x*Math.tan(ar) - g*x*x/(2*v0*v0*Math.cos(ar)**2);
        const sx = padX + x*s, sy = baseY - y*s;
        if (x===0) ctx.moveTo(sx,sy); else ctx.lineTo(sx,sy);
      }
      ctx.stroke();
    }
    // Active trajectory
    const Rmax = v0*v0*Math.sin(2*a)/g;
    const Hmax = (v0*Math.sin(a))**2/(2*g);
    ctx.beginPath(); ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3;
    for (let x=0; x<=Rmax; x+=0.8) {
      const y = x*Math.tan(a) - g*x*x/(2*v0*v0*Math.cos(a)**2);
      const sx = padX + x*s, sy = baseY - y*s;
      if (x===0) ctx.moveTo(sx,sy); else ctx.lineTo(sx,sy);
    }
    ctx.stroke();

    if (showDome) {
      const R = 8, cx = padX + 35*s, cy = baseY - R*s;
      ctx.beginPath(); ctx.fillStyle = 'rgba(124,58,237,0.18)'; ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2;
      ctx.arc(cx, cy, R*s, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    }
    document.getElementById('sim-proj-info').textContent = `Tầm xa L = ${Rmax.toFixed(1)} m · Độ cao H = ${Hmax.toFixed(1)} m · Đỉnh đường bao y₀ = ${(v0*v0/(2*g)).toFixed(1)} m (g = 9,81 m/s²).`;
  };

  // 6. HSGQG 2026-2027 Day 1
  function renderHSGQG(el) {
    el.innerHTML = `
      <div class="page-head">
        <h1 class="page-title">${esc(VPC_HSGQG.title)}</h1>
        <p class="page-sub">${esc(VPC_HSGQG.meta)}</p>
      </div>
      <div class="res-bar">
        <a class="res-link" href="${VPC_HSGQG.docUrl}" target="_blank" rel="noopener">📄 Mở file gốc Vat Li Ngay 1.docx trên Drive ↗</a>
        <button class="btn btn-ghost btn-sm" onclick="expandAllAcc(true)">Mở hết lời giải 5 câu</button>
        <button class="btn btn-ghost btn-sm" onclick="expandAllAcc(false)">Thu gọn</button>
      </div>
      ${VPC_HSGQG.questions.map(q => renderProblemCard(q, false)).join('')}
    `;
  }

  // 7. BANK
  let bankCat = 'Tất cả';
  let bankSearch = '';
  function renderBank(el) {
    const all = [...VPC_BANK, ...state.customExams];
    const cats = ['Tất cả', 'HSGQG', 'VPhO Tuyển tập', 'HSG Tỉnh', 'Trại hè & Thi thử', 'Sách & Chuyên đề', 'DHBB / 30/4'];
    const filtered = all.filter(b => (bankCat==='Tất cả' || b.cat===bankCat) && (!bankSearch || (b.title+' '+b.summary+' '+b.year).toLowerCase().includes(bankSearch.toLowerCase())));
    el.innerHTML = `
      <div class="page-head">
        <h1 class="page-title">Kho đề HSG Tỉnh, HSGQG &amp; VPhO</h1>
        <p class="page-sub">Toàn bộ ${all.length} liên kết Drive thật đã kiểm chứng — kèm ô lọc kỳ thi và nút thêm đề mới (DHBB, 30/4…)</p>
      </div>
      <div class="filter-row">
        <input class="input" style="max-width:280px" placeholder="Tìm tên đề, hiện tượng, năm…" value="${esc(bankSearch)}" oninput="onBankSearch(this.value)" />
        <button class="btn btn-primary btn-sm" onclick="openAddExamModal()">+ Thêm đề mới</button>
      </div>
      <div class="filter-row">
        ${cats.map(c => `<button class="chip ${bankCat===c?'active':''}" onclick="setBankCat('${c}')">${esc(c)}</button>`).join('')}
      </div>
      <div class="bank-grid">
        ${filtered.map(b => `
          <div class="bank-card ${b.featured?'featured':''}">
            <div style="display:flex;justify-content:space-between;gap:6px">
              <span class="badge ${b.cat==='HSGQG'?'lv-qg':'lv-cb'}">${esc(b.cat)}</span>
              <span style="font-family:var(--mono);font-size:11px;color:var(--text-muted)">${esc(b.year)} · ${esc(b.type)}</span>
            </div>
            <div class="bank-title">${esc(b.title)}</div>
            <div class="bank-sum">${esc(b.summary)}</div>
            <div class="bank-foot">
              ${b.go ? `<button class="btn btn-primary btn-sm" onclick="navigate('${b.go}')">Mở đề &amp; Giải chi tiết →</button>` : ''}
              ${b.url ? `<a class="btn btn-ghost btn-sm" href="${b.url}" target="_blank" rel="noopener">Mở Drive ↗</a>` : `<button class="btn btn-ghost btn-sm" onclick="openAddExamModal('${esc(b.cat)}')">+ Nạp link đề</button>`}
            </div>
          </div>`).join('')}
      </div>
    `;
  }
  window.setBankCat = c => { bankCat = c; render(); };
  window.onBankSearch = v => { bankSearch = v; render(); };
  window.openAddExamModal = (cat='DHBB / 30/4') => {
    openModal(`
      <h3 style="margin:0 0 10px">Thêm đề / tài liệu mới vào Kho đề</h3>
      <label class="field-label">Tên đề</label><input id="e-title" class="input" placeholder="VD: DHBB 2026 — Vật lý 11" />
      <label class="field-label">Nhóm kỳ thi</label>
      <select id="e-cat" class="input">
        <option ${cat==='DHBB / 30/4'?'selected':''}>DHBB / 30/4</option>
        <option ${cat==='HSGQG'?'selected':''}>HSGQG</option>
        <option ${cat==='VPhO Tuyển tập'?'selected':''}>VPhO Tuyển tập</option>
        <option ${cat==='HSG Tỉnh'?'selected':''}>HSG Tỉnh</option>
        <option ${cat==='Trại hè & Thi thử'?'selected':''}>Trại hè &amp; Thi thử</option>
      </select>
      <label class="field-label">Tóm tắt câu hay</label><input id="e-sum" class="input" placeholder="VD: Cơ thiên thể, khí thực, quang..." />
      <label class="field-label">Link Google Drive</label><input id="e-url" class="input" placeholder="https://drive.google.com/..." />
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">
        <button class="btn btn-ghost" onclick="closeModal()">Hủy</button>
        <button class="btn btn-primary" onclick="confirmAddExam()">Lưu đề</button>
      </div>
    `);
  };
  window.confirmAddExam = () => {
    const title = document.getElementById('e-title').value.trim();
    if (!title) return toast('Nhập tên đề trước đã!');
    state.customExams.unshift({
      title,
      cat: document.getElementById('e-cat').value,
      year: 'Tự thêm',
      type: 'Drive',
      summary: document.getElementById('e-sum').value.trim() || 'Tài liệu bổ sung cá nhân.',
      url: document.getElementById('e-url').value.trim()
    });
    saveState(); closeModal(); render(); toast('Đã thêm đề vào kho!');
  };

  // 8. FORMULAS
  let fSearch = '';
  function renderFormulas(el) {
    el.innerHTML = `
      <div class="page-head">
        <h1 class="page-title">Sổ tay Công thức cốt lõi</h1>
        <p class="page-sub">Bảng tra nhanh theo chủ đề từ Toán Lý đến HSGQG 2026–2027</p>
      </div>
      <div class="filter-row"><input class="input" style="max-width:340px" placeholder="Lọc công thức (VD: Binet, Cauchy, Fourier)…" value="${esc(fSearch)}" oninput="fSearch=this.value;render();" /></div>
      ${VPC_EXTRAS.formulas.map(g => {
        const items = g.items.filter(i => !fSearch || (g.group + ' ' + i.name).toLowerCase().includes(fSearch.toLowerCase()));
        if (!items.length) return '';
        return `<div class="formula-group"><h3 style="margin:0 0 8px;font-size:15px">${esc(g.group)}</h3>
          <div class="formula-grid">${items.map(i => `<div class="formula-card"><div class="formula-name">${esc(i.name)}</div><div style="overflow-x:auto">$$${i.tex}$$</div></div>`).join('')}</div>
        </div>`;
      }).join('')}
    `;
  }

  // 9. FLASHCARDS
  let fcFilter = 'all';
  function renderFlashcards(el) {
    const list = VPC_EXTRAS.flashcards.filter(f => fcFilter === 'all' || (fcFilter === 'todo' ? !state.fcKnown[f.id] : !!state.fcKnown[f.id]));
    el.innerHTML = `
      <div class="page-head">
        <h1 class="page-title">Flashcard &amp; Bẫy HSGQG (16 thẻ lật 3D)</h1>
        <p class="page-sub">Bấm vào từng thẻ để lật xem đáp án — gom đủ mọi lỗi PDF &amp; bẫy dấu đề HSGQG!</p>
      </div>
      <div class="filter-row">
        <button class="chip ${fcFilter==='all'?'active':''}" onclick="fcFilter='all';render();">Tất cả (${VPC_EXTRAS.flashcards.length})</button>
        <button class="chip ${fcFilter==='todo'?'active':''}" onclick="fcFilter='todo';render();">Chưa thuộc</button>
        <button class="chip ${fcFilter==='done'?'active':''}" onclick="fcFilter='done';render();">Đã thuộc</button>
      </div>
      <div class="fc-grid">
        ${list.map(f => {
          const known = !!state.fcKnown[f.id];
          return `
            <div>
              <div class="fc-scene" onclick="this.firstElementChild.classList.toggle('flipped');renderMath(this)">
                <div class="fc-card">
                  <div class="fc-face">
                    <div style="display:flex;justify-content:space-between"><span class="badge lv-kha">${esc(f.tag)}</span><span style="font-size:11px;color:var(--text-muted)">Bấm để lật ↻</span></div>
                    <div style="font-weight:700;font-size:14px;line-height:1.6">${mdLight(f.front)}</div>
                    <div style="font-size:11.5px;color:var(--text-muted)">${known?'✓ Đã thuộc':'Chưa thuộc'}</div>
                  </div>
                  <div class="fc-face fc-back">
                    <span class="badge lv-cb">Đáp án / Giải thích</span>
                    <div style="font-size:13.3px;line-height:1.6">${mdLight(f.back)}</div>
                    <div></div>
                  </div>
                </div>
              </div>
              <div class="fc-actions">
                <button class="btn ${known?'btn-success':'btn-ghost'} btn-sm" style="flex:1" onclick="toggleFcKnown('${f.id}')">${known?'✓ Đã thuộc':'Đánh dấu đã thuộc'}</button>
              </div>
            </div>`;
        }).join('')}
      </div>
    `;
  }
  window.toggleFcKnown = id => { state.fcKnown[id] = !state.fcKnown[id]; saveState(); render(); };

  // 10. MISTAKES
  let errFilter = 'Tất cả';
  function renderMistakes(el) {
    const tags = ['Tất cả', 'Trượt dấu', 'Quên ĐK biên', 'Sai tích phân', 'Nhầm HQC', 'Đọc nhầm đề'];
    const items = state.mistakes.filter(m => errFilter === 'Tất cả' || m.tag === errFilter);
    el.innerHTML = `
      <div class="page-head">
        <h1 class="page-title">Sổ Lỗi sai cá nhân</h1>
        <p class="page-sub">Trị tận gốc các lỗi dấu, điều kiện biên và nhầm HQC trước ngày thi 06/10/2027</p>
      </div>
      <div class="filter-row">
        ${tags.map(t => `<button class="chip ${errFilter===t?'active':''}" onclick="errFilter='${t}';render();">${t}</button>`).join('')}
        <button class="btn btn-primary btn-sm" onclick="openAddMistakeModal()">+ Ghi lỗi mới</button>
      </div>
      ${items.length ? items.map(m => `
        <div class="err-row ${m.resolved?'resolved':''}">
          <div style="flex:1;min-width:220px">
            <div style="display:flex;gap:8px;align-items:center;margin-bottom:3px">
              <span class="badge lv-qg">${esc(m.tag)}</span>
              <strong>${esc(m.code)}</strong>
              <span style="font-size:11px;color:var(--text-muted);font-family:var(--mono)">${esc(m.date)}</span>
            </div>
            <div style="font-size:13.5px">${esc(m.text)}</div>
          </div>
          <div style="display:flex;gap:6px">
            <button class="btn ${m.resolved?'btn-success':'btn-ghost'} btn-sm" onclick="toggleErrResolved('${m.id}')">${m.resolved?'✓ Đã trị dứt':'Đánh dấu đã sửa'}</button>
            <button class="btn btn-danger btn-sm" onclick="delErr('${m.id}')">Xóa</button>
          </div>
        </div>`).join('') : `<div class="card" style="text-align:center;color:var(--text-muted);padding:36px">Chưa có lỗi nào trong mục này — bấm nút <strong>+ Lỗi sai</strong> ngay trên từng thẻ bài tập để ghi nhanh!</div>`}
    `;
  }
  window.pushMistakeFromProb = (id) => { const p = findProbById(id); openAddMistakeModal(p ? (p.code + ': ' + p.title) : ''); };
  window.boardImgErr = (imgEl, id) => {
    imgEl.outerHTML = `<div class="img-fallback">Không tải được ảnh xem nhanh (có thể trình duyệt chưa đăng nhập Google).<br/><br/><button class="btn btn-primary btn-sm" onclick="setBoardMode('iframe')">Đổi sang chế độ iframe Drive</button> &nbsp; <a class="btn btn-ghost btn-sm" style="color:#fff;border-color:#64748b" target="_blank" rel="noopener" href="${driveView(id)}">Mở gốc ↗</a></div>`;
  };
  window.openAddMistakeModal = (presetCode='') => {
    openModal(`
      <h3 style="margin:0 0 10px">Ghi lỗi sai mới</h3>
      <label class="field-label">Bài / Đề</label><input id="err-code" class="input" value="${esc(presetCode)}" placeholder="VD: HSGQG C1.4" />
      <label class="field-label">Loại lỗi</label>
      <select id="err-tag" class="input"><option>Trượt dấu</option><option>Quên ĐK biên</option><option>Sai tích phân</option><option>Nhầm HQC</option><option>Đọc nhầm đề</option></select>
      <label class="field-label">Mô tả ngắn &amp; cách tránh lặp lại</label><textarea id="err-text" class="input" rows="3" placeholder="VD: Tưởng D là cận điểm nên đặt θ=0 thay vì θ=π+130°"></textarea>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">
        <button class="btn btn-ghost" onclick="closeModal()">Hủy</button>
        <button class="btn btn-primary" onclick="confirmAddMistake()">Lưu vào sổ</button>
      </div>
    `);
  };
  window.confirmAddMistake = () => {
    const text = document.getElementById('err-text').value.trim();
    if (!text) return toast('Mô tả lỗi ngắn gọn nhé!');
    state.mistakes.unshift({
      id: 'err-' + Date.now(),
      code: document.getElementById('err-code').value.trim() || 'Chung',
      tag: document.getElementById('err-tag').value,
      text, resolved: false, date: new Date().toLocaleDateString('vi-VN')
    });
    saveState(); closeModal(); render(); toast('Đã lưu vào Sổ Lỗi sai!');
  };
  window.toggleErrResolved = id => { const m = state.mistakes.find(x => x.id === id); if (m) m.resolved = !m.resolved; saveState(); render(); };
  window.delErr = id => { state.mistakes = state.mistakes.filter(x => x.id !== id); saveState(); render(); };

  // Timer (Pomodoro & 180m Exam)
  function fmtTimer(s) {
    const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), sec = s%60;
    return h > 0 ? `${h}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}` : `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  }
  function updateTimerUI() {
    document.getElementById('timer-display').textContent = fmtTimer(timerSec);
    document.getElementById('timer-dot').classList.toggle('running', !!timerInt);
    document.getElementById('timer-start-btn').textContent = timerInt ? 'Tạm dừng' : 'Bắt đầu';
  }
  function beep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(); o.connect(ctx.destination);
      o.frequency.value = 660; o.start(); setTimeout(() => o.stop(), 450);
    } catch {}
  }
  window.toggleTimerPopover = () => {
    document.getElementById('timer-popover').classList.toggle('hidden');
    document.getElementById('export-menu').classList.add('hidden');
  };
  window.setTimer = mins => { clearInterval(timerInt); timerInt = null; timerSec = mins*60; updateTimerUI(); };
  window.startStopTimer = () => {
    if (timerInt) { clearInterval(timerInt); timerInt = null; }
    else {
      timerInt = setInterval(() => {
        if (timerSec > 0) { timerSec--; updateTimerUI(); }
        else { clearInterval(timerInt); timerInt = null; updateTimerUI(); beep(); toast('⏰ Hết giờ phiên học!'); }
      }, 1000);
    }
    updateTimerUI();
  };
  window.resetTimer = () => setTimer(45);

  // Menus & Modals
  window.toggleExportMenu = () => {
    document.getElementById('export-menu').classList.toggle('hidden');
    document.getElementById('timer-popover').classList.add('hidden');
  };
  window.openModal = html => { document.getElementById('generic-modal-body').innerHTML = html; document.getElementById('generic-modal').classList.remove('hidden'); };
  window.closeModal = () => document.getElementById('generic-modal').classList.add('hidden');
  window.openRepoInfo = () => {
    document.getElementById('export-menu').classList.add('hidden');
    openModal(`
      <h3 style="margin:0 0 8px">Cách cập nhật bản VPC Vault mới lên GitHub/Vercel</h3>
      <ol style="padding-left:18px;font-size:13.5px;line-height:1.75;margin:0">
        <li>Giải nén file <code>vpc-vault-v4.zip</code> ra máy tính.</li>
        <li>Mở <code>github.com/Datthieuna/vpc-vault</code> → bấm <strong>Add file → Upload files</strong>.</li>
        <li>Kéo toàn bộ các file bên trong (<code>index.html</code>, <code>styles.css</code>, <code>app.js</code>, <code>data-*.js</code>) thả vào nhánh <code>main</code> rồi bấm <strong>Commit changes</strong>.</li>
        <li>Đợi ~30–60 giây rồi mở lại link <code>.vercel.app</code> cũ, ấn <strong>Ctrl + Shift + R</strong> là xong!</li>
      </ol>
      <div style="text-align:right;margin-top:14px"><button class="btn btn-primary btn-sm" onclick="closeModal()">Đã hiểu</button></div>
    `);
  };

  window.exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `vpc-vault-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    toast('Đã xuất file backup .json!');
    document.getElementById('export-menu').classList.add('hidden');
  };
  window.importBackup = ev => {
    const f = ev.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(r.result);
        state = Object.assign(structuredClone(defaultState), parsed);
        saveState(); render(); toast('Đã khôi phục toàn bộ tiến độ!');
      } catch { toast('File backup không hợp lệ!'); }
    };
    r.readAsText(f);
  };
  window.resetAllData = () => {
    if (!confirm('Xóa toàn bộ tiến độ, ghi chú, sổ lỗi sai trên máy này? (Nên xuất Backup .json trước)')) return;
    localStorage.removeItem(STORE_KEY);
    state = structuredClone(defaultState);
    saveState(); render(); toast('Đã đặt lại dữ liệu.');
  };

  // Command Palette
  window.openCmd = () => { document.getElementById('cmd-modal').classList.remove('hidden'); const i = document.getElementById('cmd-input'); i.value = ''; i.focus(); renderCmdResults(); };
  window.closeCmd = () => document.getElementById('cmd-modal').classList.add('hidden');
  window.renderCmdResults = () => {
    const q = (document.getElementById('cmd-input').value || '').toLowerCase().trim();
    const index = [
      ...allProblems().map(p => ({ label: `${p.code} — ${p.title}`, tag: p.section, go: p.route })),
      ...VPC_BANK.map(b => ({ label: b.title, tag: b.cat, url: b.url, go: b.go })),
      ...VPC_EXTRAS.flashcards.map(f => ({ label: f.tag + ': ' + f.front.replace(/\$/g,'').slice(0,60), tag: 'Flashcard', go: 'flashcards' })),
      ...VPC_EXTRAS.formulas.flatMap(g => g.items.map(i => ({ label: i.name, tag: g.group, go: 'formulas' })))
    ];
    const hits = index.filter(it => !q || (it.label + ' ' + it.tag).toLowerCase().includes(q)).slice(0, 18);
    document.getElementById('cmd-results').innerHTML = hits.map(h => `
      <button class="cmd-row" onclick="cmdJump('${h.go||''}','${h.url||''}')">
        <span>${esc(h.label)}</span><span class="cmd-tag">${esc(h.tag)}</span>
      </button>`).join('') || '<div style="padding:14px;color:var(--text-muted);text-align:center">Không thấy kết quả phù hợp.</div>';
  };
  window.cmdJump = (go, url) => {
    closeCmd();
    if (go) navigate(go);
    else if (url) window.open(url, '_blank', 'noopener');
  };

  // Gemini Pro AI Drawer
  function activeModel() { return state.aiModel === 'custom' ? (state.aiCustomModel.trim() || 'gemini-2.5-pro') : state.aiModel; }
  function renderAIUI() {
    document.getElementById('ai-model-select').value = state.aiModel;
    document.getElementById('ai-model-custom').value = state.aiCustomModel;
    document.getElementById('ai-model-custom').classList.toggle('hidden', state.aiModel !== 'custom');
    document.getElementById('ai-api-key').value = state.aiApiKey;
    document.getElementById('ai-model-badge').textContent = `${activeModel()} · Suy luận sâu HSGQG`;
    const box = document.getElementById('ai-messages');
    if (!state.aiHistory.length) {
      box.innerHTML = `<div class="msg ai">Chào Đạt! Mình là trợ giảng <strong>Gemini Pro</strong> (${esc(activeModel())}).\n\n• Có API Key (từ <code>aistudio.google.com</code>): bấm bánh răng ⚙ góc trên để dán vào và chat trực tiếp ngay tại đây.\n• Chưa có API Key: bấm <strong>📋 Copy đề đang mở</strong> hoặc nút copy dưới mỗi bài để dán thẳng vào gói Gemini Pro sẵn có của bạn!</div>`;
    } else {
      box.innerHTML = state.aiHistory.map(m => `<div class="msg ${m.role==='user'?'user':'ai'}">${mdLight(m.text)}</div>`).join('');
      renderMath(box);
      box.scrollTop = box.scrollHeight;
    }
  }
  window.toggleAI = open => { document.getElementById('ai-drawer').classList.toggle('open', !!open); if (open) renderAIUI(); };
  window.toggleAISettings = () => document.getElementById('ai-settings').classList.toggle('hidden');
  window.onAIModelChange = () => { state.aiModel = document.getElementById('ai-model-select').value; saveAISettings(); };
  window.saveAISettings = () => {
    state.aiCustomModel = document.getElementById('ai-model-custom').value;
    state.aiApiKey = document.getElementById('ai-api-key').value.trim();
    saveState(); renderAIUI();
  };
  window.sendQuickPrompt = text => { document.getElementById('ai-input').value = text; sendAIMessage(); };
  window.clearAIChat = () => { state.aiHistory = []; saveState(); renderAIUI(); };
  window.copyCurrentContextPrompt = async () => {
    const txt = `Bạn là gia sư Vật lý HSGQG. Mình đang mở mục [${state.currentCtxLabel}].\n${state.currentCtxText ? state.currentCtxText + '\n' : ''}Hãy giải thích từng bước thật cặn kẽ, không nhảy cóc, kèm soát lỗi dấu & điều kiện biên!`;
    try { await navigator.clipboard.writeText(txt); toast('Đã copy! Dán vào chat Gemini Pro nhé.'); } catch { toast('Không tự copy được.'); }
  };
  window.sendAIMessage = async function() {
    const inp = document.getElementById('ai-input');
    const q = inp.value.trim();
    if (!q) return;
    inp.value = '';
    const attach = document.getElementById('ai-attach-ctx').checked;
    const fullUser = attach && state.currentCtxLabel ? `[Đang học: ${state.currentCtxLabel}]\n${q}` : q;
    state.aiHistory.push({ role: 'user', text: q });
    saveState(); renderAIUI();

    if (!state.aiApiKey) {
      state.aiHistory.push({ role: 'ai', text: 'Bạn chưa nhập Gemini API Key cá nhân (bấm ⚙ góc trên để dán key từ aistudio.google.com). Hoặc bấm nút "📋 Copy đề đang mở sang chat Gemini Pro" ngay bên dưới để dùng miễn phí trên gói Pro sẵn có!' });
      saveState(); renderAIUI(); return;
    }

    const sendBtn = document.getElementById('ai-send-btn');
    sendBtn.disabled = true; sendBtn.textContent = '…';
    try {
      const model = activeModel();
      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(state.aiApiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: 'Bạn là giảng viên bồi dưỡng Vật lý HSGQG Việt Nam kèm 1-1 cho học sinh lớp 11. Trình bày tiếng Việt rõ ràng, từng bước không nhảy cóc, công thức bọc trong $...$ hoặc $$...$$, luôn kiểm tra thứ nguyên, dấu và điều kiện biên.' }] },
          contents: [{ role: 'user', parts: [{ text: fullUser + (attach && state.currentCtxText ? '\n\nNgữ cảnh tham khảo:\n' + state.currentCtxText.slice(0, 1500) : '') }] }]
        })
      });
      const data = await resp.json();
      const ans = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || ('Lỗi API: ' + (data?.error?.message || 'Không có phản hồi.'));
      state.aiHistory.push({ role: 'ai', text: ans });
    } catch (e) {
      state.aiHistory.push({ role: 'ai', text: 'Lỗi kết nối Gemini API: ' + e.message });
    }
    sendBtn.disabled = false; sendBtn.textContent = 'Gửi';
    saveState(); renderAIUI();
  };

  // Global keyboard shortcuts
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); }
    if (e.key === 'Escape') { closeCmd(); closeModal(); closeLightbox(); }
    if (!document.getElementById('lightbox').classList.contains('hidden')) {
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    }
  });

  // Boot
  document.documentElement.setAttribute('data-theme', state.theme);
  document.getElementById('theme-btn').textContent = state.theme === 'dark' ? '☀' : '☾';
  updateTimerUI();
  render();
  // Re-render math after deferred KaTeX finishes loading
  window.addEventListener('load', () => renderMath(document.getElementById('content')));
})();
