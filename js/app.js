// ============================================================
// CMC Smart Learning Hub — App Logic V2
// Dark Mode · Notifications · AI Chat · Profile · Course Detail
// ============================================================

(function () {
  'use strict';

  // --- DOM Helpers ---
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  // --- State ---
  const state = {
    currentScreen: 'login',
    loggedInUser: null,
    onboardingIndex: 0,
    flowStep: 0,
    selectedCourse: null,
    darkMode: localStorage.getItem('cmc-dark') === 'true',
    chatReplyIndex: 0,
    chatOpen: false,
  };

  // ============================================================
  // DARK MODE
  // ============================================================
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.darkMode ? 'dark' : 'light');
    const icon = state.darkMode ? '☀️' : '🌙';
    $$('.theme-toggle, .login-theme-toggle').forEach(btn => { if (btn) btn.textContent = icon; });
    localStorage.setItem('cmc-dark', state.darkMode);
  }

  function toggleTheme() {
    state.darkMode = !state.darkMode;
    applyTheme();
  }

  // ============================================================
  // SCREEN MANAGEMENT
  // ============================================================
  function showScreen(id) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    const target = $(`#screen-${id}`);
    if (target) {
      target.classList.add('active');
      state.currentScreen = id;
    }
    // Bottom nav visibility
    const nav = $('#bottom-nav');
    const chatFab = $('#chat-fab');
    const showNav = ['dashboard', 'profile', 'course-detail', 'analytics'].includes(id);
    nav.classList.toggle('visible', showNav);
    if (chatFab) chatFab.classList.toggle('hidden', !showNav && id !== 'flow');
    // Update bottom nav active
    $$('.bottom-nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.nav === id || (id === 'dashboard' && item.dataset.nav === 'dashboard'));
    });
  }

  // ============================================================
  // TOAST
  // ============================================================
  function showToast(msg, type = 'info') {
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    const container = $('#toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || ''}</span><span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(-10px)'; }, 2800);
    setTimeout(() => toast.remove(), 3200);
  }

  // ============================================================
  // LOGIN
  // ============================================================
  function initLogin() {
    const form = $('#login-form');
    const emailInput = $('#login-email');
    const passInput = $('#login-password');
    const togglePw = $('#toggle-password');

    togglePw.addEventListener('click', () => {
      const type = passInput.type === 'password' ? 'text' : 'password';
      passInput.type = type;
      togglePw.textContent = type === 'password' ? '👁️' : '🙈';
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      // Clear errors
      $('#login-email-error').textContent = '';
      $('#login-password-error').textContent = '';
      emailInput.classList.remove('input-error');
      passInput.classList.remove('input-error');

      let valid = true;
      if (!emailInput.value.trim()) {
        $('#login-email-error').textContent = 'Vui lòng nhập email.';
        emailInput.classList.add('input-error'); valid = false;
      }
      if (!passInput.value) {
        $('#login-password-error').textContent = 'Vui lòng nhập mật khẩu.';
        passInput.classList.add('input-error'); valid = false;
      }
      if (!valid) return;

      const btn = $('#login-btn');
      btn.disabled = true;
      btn.innerHTML = '<span class="btn-spinner"></span> Đang đăng nhập...';
      btn.classList.add('btn-loading');

      const res = await MockAPI.login(emailInput.value.trim(), passInput.value);
      btn.disabled = false;
      btn.innerHTML = '<span class="btn-text">Đăng nhập</span>';
      btn.classList.remove('btn-loading');

      if (res.success) {
        state.loggedInUser = res.user;
        showToast(`Xin chào, ${res.user.name}! 🎉`, 'success');
        showScreen('onboarding');
      } else {
        showToast(res.message, 'error');
      }
    });

    $('#btn-microsoft-login').addEventListener('click', async () => {
      showToast('Đang kết nối Microsoft...', 'info');
      await MockAPI.delay(1500);
      state.loggedInUser = MOCK_USER;
      showToast('Đăng nhập thành công! 🎉', 'success');
      showScreen('onboarding');
    });

    // Forgot password
    $('#forgot-link').addEventListener('click', (e) => {
      e.preventDefault();
      $('#forgot-modal').classList.add('active');
    });
    $('#forgot-cancel').addEventListener('click', () => {
      $('#forgot-modal').classList.remove('active');
    });
    $('#forgot-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = $('#forgot-email').value.trim();
      if (!email) { $('#forgot-email-error').textContent = 'Nhập email.'; return; }
      const res = await MockAPI.resetPassword(email);
      showToast(res.message, res.success ? 'success' : 'error');
      if (res.success) $('#forgot-modal').classList.remove('active');
    });
  }

  // ============================================================
  // ONBOARDING
  // ============================================================
  function initOnboarding() {
    const slides = $$('.onboarding-slide');
    const dots = $$('.onboarding-dots .dot');

    function goToSlide(i) {
      state.onboardingIndex = i;
      slides.forEach(s => s.classList.remove('active'));
      dots.forEach(d => d.classList.remove('active'));
      slides[i]?.classList.add('active');
      dots[i]?.classList.add('active');
      const btn = $('#onboarding-next');
      btn.textContent = i === slides.length - 1 ? 'Bắt đầu 🚀' : 'Tiếp theo →';
    }

    $('#onboarding-next').addEventListener('click', () => {
      if (state.onboardingIndex < slides.length - 1) {
        goToSlide(state.onboardingIndex + 1);
      } else {
        initDashboard();
        showScreen('dashboard');
      }
    });
    $('#onboarding-skip').addEventListener('click', () => {
      initDashboard();
      showScreen('dashboard');
    });
    dots.forEach(d => d.addEventListener('click', () => goToSlide(parseInt(d.dataset.dot))));
  }

  // ============================================================
  // DASHBOARD (Enhanced V3)
  // ============================================================
  function initDashboard() {
    // Greeting
    const user = state.loggedInUser || MOCK_USER;
    const initials = user.name.split(' ').map(w => w[0]).join('').slice(-2).toUpperCase();
    $('#greeting-text').textContent = `Chào, ${user.name}! 👋`;
    const days = ['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'];
    const now = new Date();
    $('#greeting-date').textContent = `${days[now.getDay()]}, ${now.getDate()}/${now.getMonth()+1}/${now.getFullYear()}`;
    $('#btn-go-profile').textContent = initials;

    // ── Enhanced Widgets ──
    const completed = MOCK_RECORDS.filter(r => r.status === 'completed').length;
    const inProgress = MOCK_RECORDS.filter(r => r.status === 'in_progress').length;
    const totalRecords = MOCK_RECORDS.length;
    const completionPct = Math.round((completed / totalRecords) * 100);
    const widgetContainer = $('#dashboard-widgets');
    widgetContainer.innerHTML = `
      <div class="widget widget-accent">
        <div class="widget-title">📚 Môn học</div>
        <div class="widget-value">${MOCK_COURSES.length}</div>
        <div class="widget-sub">Đang theo học</div>
      </div>
      <div class="widget widget-warning">
        <div class="widget-title">⏰ Deadline</div>
        <div class="widget-value">${MOCK_DEADLINES.length}</div>
        <div class="widget-sub">Sắp tới</div>
      </div>
      <div class="widget widget-success">
        <div class="widget-title">✅ Hoàn thành</div>
        <div class="widget-value">${completed}<span style="font-size:0.9rem;font-weight:400;color:var(--text-muted)">/${totalRecords}</span></div>
        <div class="mini-progress"><div class="mini-progress-fill" style="width:${completionPct}%;background:var(--success)"></div></div>
      </div>
      <div class="widget widget-danger">
        <div class="widget-title">🔥 Streak</div>
        <div class="widget-value">${MOCK_ANALYTICS.streakDays} <span style="font-size:0.8rem;font-weight:600">ngày</span></div>
        <div class="widget-sub">Liên tục học tập</div>
      </div>
    `;

    // ── Inline Notification Feed ──
    const feedContainer = $('#dashboard-notif-feed');
    const recentNotifs = MOCK_NOTIFICATIONS_V2.filter(n => n.unread).slice(0, 4);
    feedContainer.innerHTML = recentNotifs.map(n => `
      <div class="notif-feed-item ${n.unread ? 'feed-unread' : ''}">
        <span class="notif-feed-icon">${n.icon}</span>
        <div>
          <div class="notif-feed-text">${n.text}</div>
          <div class="notif-feed-time">${n.time}</div>
        </div>
      </div>
    `).join('') || '<p style="color:var(--text-muted);font-size:0.85rem;padding:0.5rem">Không có thông báo mới.</p>';

    // ── Schedule with Deep-link Actions ──
    const scheduleList = $('#schedule-list');
    scheduleList.innerHTML = MOCK_SCHEDULE.map(s => `
      <div class="schedule-item-v3">
        <div class="sch-top">
          <div>
            <div class="course-name">${s.course}</div>
            <div class="room">📍 ${s.room} · ${s.type}</div>
          </div>
          <div class="time">${s.time}</div>
        </div>
        <div class="item-actions">
          <a class="action-link action-lms" href="${s.lmsUrl}" onclick="event.preventDefault();showToast('Đang mở LMS...','info')">📖 Mở LMS</a>
          <a class="action-link action-view" href="${s.meetUrl}" onclick="event.preventDefault();showToast('Tham gia phòng học...','info')">🎥 Vào lớp</a>
        </div>
      </div>
    `).join('');

    // ── Deadlines with Color-coded Countdown & Actions ──
    const deadlineList = $('#deadline-list');
    deadlineList.innerHTML = MOCK_DEADLINES.map(d => {
      const due = new Date(d.due);
      const diff = Math.ceil((due - now) / 86400000);
      let countdownClass, label;
      if (diff <= 0) { countdownClass = 'overdue'; label = '⚠️ Quá hạn!'; }
      else if (diff <= 2) { countdownClass = 'urgent'; label = `🔥 Còn ${diff} ngày`; }
      else if (diff <= 5) { countdownClass = 'soon'; label = `⏳ Còn ${diff} ngày`; }
      else { countdownClass = 'normal'; label = `✅ Còn ${diff} ngày`; }
      return `
        <div class="deadline-item-v3">
          <div class="dl-top">
            <div>
              <div class="dl-title">${d.title}</div>
              <div class="dl-course">${d.course}</div>
            </div>
            <span class="countdown-badge ${countdownClass}">${label}</span>
          </div>
          <div class="item-actions">
            <a class="action-link action-submit" href="${d.submitUrl}" onclick="event.preventDefault();showToast('Mở trang nộp bài...','info')">📤 Nộp bài</a>
            <a class="action-link action-lms" href="${d.lmsUrl}" onclick="event.preventDefault();showToast('Đang mở LMS...','info')">📖 Xem đề</a>
          </div>
        </div>`;
    }).join('');

    // Records (recent 5)
    renderRecords();

    // CTA
    $('#cta-start').addEventListener('click', () => {
      initFlow();
      showScreen('flow');
    });
  }

  // Global toast accessor for inline onclick handlers
  window.showToast = showToast;

  function renderRecords() {
    const recordsList = $('#records-list');
    if (!recordsList) return;
    const recent = MOCK_RECORDS.slice(0, 5);
    recordsList.innerHTML = recent.map(r => {
      const statusMap = { completed: 'Hoàn thành', in_progress: 'Đang làm', pending: 'Chờ xử lý' };
      const d = new Date(r.created_at);
      return `
        <div class="record-item">
          <div>
            <div class="rec-title">${r.title}</div>
            <div class="rec-desc">${r.description}</div>
          </div>
          <div style="text-align:right">
            <span class="badge badge-${r.status}">${statusMap[r.status]}</span>
            <div class="rec-date">${d.getDate()}/${d.getMonth()+1}</div>
          </div>
        </div>`;
    }).join('');
  }

  // ============================================================
  // FLOW (4-step)
  // ============================================================
  function initFlow() {
    state.flowStep = 0;
    state.selectedCourse = null;
    updateFlowStep();
    renderCourseGrid();
    // Clear inputs
    if ($('#goal-title')) $('#goal-title').value = '';
    if ($('#goal-desc')) $('#goal-desc').value = '';
    if ($('#goal-deadline')) $('#goal-deadline').value = '';
    if ($('#result-area')) $('#result-area').innerHTML = '';
  }

  function updateFlowStep() {
    $$('.flow-screen').forEach(s => s.classList.remove('active'));
    $$('.progress-step').forEach((s, i) => {
      s.classList.remove('active', 'done');
      if (i < state.flowStep) s.classList.add('done');
      if (i === state.flowStep) s.classList.add('active');
    });
    const target = $(`.flow-screen[data-flow="${state.flowStep}"]`);
    if (target) target.classList.add('active');
  }

  function renderCourseGrid() {
    const grid = $('#course-grid');
    if (!grid) return;
    grid.innerHTML = MOCK_COURSES.map(c => `
      <div class="course-card" data-id="${c.id}">
        <div class="cc-code">${c.code}</div>
        <div class="cc-name">${c.name}</div>
        <div class="cc-info">${c.credits} tín chỉ · ${c.instructor}</div>
      </div>
    `).join('');
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('.course-card');
      if (!card) return;
      $$('.course-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      state.selectedCourse = MOCK_COURSES.find(c => c.id === card.dataset.id);
      $('#course-error').textContent = '';
    });
  }

  function initFlowListeners() {
    // Step 1 → 2
    $('#flow-next-1')?.addEventListener('click', () => {
      if (!state.selectedCourse) { $('#course-error').textContent = 'Vui lòng chọn môn học.'; return; }
      state.flowStep = 1; updateFlowStep();
    });
    // Step 2 → 3
    $('#flow-next-2')?.addEventListener('click', () => {
      const title = $('#goal-title').value.trim();
      if (!title) { $('#goal-title-error').textContent = 'Vui lòng nhập tiêu đề.'; $('#goal-title').classList.add('input-error'); return; }
      $('#goal-title-error').textContent = ''; $('#goal-title').classList.remove('input-error');
      renderPreview();
      state.flowStep = 2; updateFlowStep();
    });
    // Step 3 → 4
    $('#flow-next-3')?.addEventListener('click', () => submitGoal());
    // Back buttons
    $('#flow-back-1')?.addEventListener('click', () => { state.flowStep = 0; updateFlowStep(); });
    $('#flow-back-2')?.addEventListener('click', () => { state.flowStep = 1; updateFlowStep(); });
    $('#flow-back-dashboard')?.addEventListener('click', () => showScreen('dashboard'));
  }

  function renderPreview() {
    const body = $('#preview-body');
    if (!body || !state.selectedCourse) return;
    body.innerHTML = `
      <div class="preview-row"><span class="pr-label">Môn học</span><span class="pr-value">${state.selectedCourse.name}</span></div>
      <div class="preview-row"><span class="pr-label">Mã môn</span><span class="pr-value">${state.selectedCourse.code}</span></div>
      <div class="preview-row"><span class="pr-label">Tiêu đề</span><span class="pr-value">${$('#goal-title').value.trim()}</span></div>
      <div class="preview-row"><span class="pr-label">Mô tả</span><span class="pr-value">${$('#goal-desc').value.trim() || '—'}</span></div>
      <div class="preview-row"><span class="pr-label">Thời hạn</span><span class="pr-value">${$('#goal-deadline').value || 'Không đặt'}</span></div>
    `;
  }

  async function submitGoal() {
    const btn = $('#flow-next-3');
    btn.disabled = true;
    btn.innerHTML = '<span class="btn-spinner"></span> Đang xử lý...';
    btn.classList.add('btn-loading');

    const res = await MockAPI.submitGoal({
      title: $('#goal-title').value.trim(),
      description: $('#goal-desc').value.trim(),
    });
    btn.disabled = false;
    btn.innerHTML = 'Xác nhận ✓';
    btn.classList.remove('btn-loading');

    state.flowStep = 3; updateFlowStep();
    const area = $('#result-area');
    if (res.success) {
      area.innerHTML = `
        <div class="result-wrapper">
          <div class="result-icon success">🎉</div>
          <h2>Tạo mục tiêu thành công!</h2>
          <p>Mục tiêu "<strong>${res.record.title}</strong>" đã được thêm vào danh sách. AI sẽ giúp bạn theo dõi tiến độ.</p>
          <button class="btn btn-primary btn-lg" id="result-back">Về Dashboard</button>
        </div>`;
      showToast('Mục tiêu mới đã được tạo!', 'success');
    } else {
      area.innerHTML = `
        <div class="result-wrapper">
          <div class="result-icon error">😔</div>
          <h2>Có lỗi xảy ra</h2>
          <p>Vui lòng thử lại sau.</p>
          <button class="btn btn-primary btn-lg" id="result-back">Thử lại</button>
        </div>`;
    }
    area.querySelector('#result-back')?.addEventListener('click', () => {
      renderRecords();
      showScreen('dashboard');
    });
  }

  // ============================================================
  // NOTIFICATIONS PANEL
  // ============================================================
  function initNotifications() {
    const panel = $('#notif-panel');
    const backdrop = $('#notif-backdrop');

    function openNotif() {
      panel.classList.add('open');
      backdrop.classList.add('open');
      renderNotifications();
    }
    function closeNotif() {
      panel.classList.remove('open');
      backdrop.classList.remove('open');
    }

    $('#btn-open-notif')?.addEventListener('click', openNotif);
    $('#btn-close-notif')?.addEventListener('click', closeNotif);
    backdrop?.addEventListener('click', closeNotif);
  }

  function renderNotifications() {
    const body = $('#notif-body');
    if (!body) return;
    const groups = { deadline: '⏰ Deadline', system: '🔔 Hệ thống', ai: '🤖 Gợi ý AI' };
    let html = '';
    for (const [key, label] of Object.entries(groups)) {
      const items = MOCK_NOTIFICATIONS_V2.filter(n => n.group === key);
      if (items.length) {
        html += `<div class="notif-group-title">${label}</div>`;
        items.forEach(n => {
          html += `
            <div class="notif-item ${n.unread ? 'unread' : ''}">
              <span class="notif-icon">${n.icon}</span>
              <div>
                <div class="notif-text">${n.text}</div>
                <div class="notif-time">${n.time}</div>
              </div>
            </div>`;
        });
      }
    }
    body.innerHTML = html;
  }

  // ============================================================
  // AI CHAT WIDGET
  // ============================================================
  function initChat() {
    const fab = $('#chat-fab');
    const panel = $('#chat-panel');
    const input = $('#chat-input');
    const sendBtn = $('#chat-send');
    const messages = $('#chat-messages');

    function toggleChat() {
      state.chatOpen = !state.chatOpen;
      panel.classList.toggle('open', state.chatOpen);
      fab.classList.toggle('hidden', state.chatOpen);
      if (state.chatOpen) input.focus();
    }

    fab?.addEventListener('click', toggleChat);
    $('#chat-close')?.addEventListener('click', toggleChat);

    function sendMessage() {
      const text = input.value.trim();
      if (!text) return;
      // User message
      const userMsg = document.createElement('div');
      userMsg.className = 'chat-msg user';
      userMsg.textContent = text;
      messages.appendChild(userMsg);
      input.value = '';
      messages.scrollTop = messages.scrollHeight;

      // Typing indicator
      const typing = document.createElement('div');
      typing.className = 'chat-typing';
      typing.innerHTML = '<span></span><span></span><span></span>';
      messages.appendChild(typing);
      messages.scrollTop = messages.scrollHeight;

      // Bot reply after delay
      setTimeout(() => {
        typing.remove();
        const botMsg = document.createElement('div');
        botMsg.className = 'chat-msg bot';
        const reply = MOCK_CHAT_REPLIES[state.chatReplyIndex % MOCK_CHAT_REPLIES.length];
        botMsg.innerHTML = reply.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
        state.chatReplyIndex++;
        messages.appendChild(botMsg);
        messages.scrollTop = messages.scrollHeight;
      }, 1200 + Math.random() * 800);
    }

    sendBtn?.addEventListener('click', sendMessage);
    input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(); });
  }

  // ============================================================
  // PROFILE SCREEN
  // ============================================================
  function initProfile() {
    $('#btn-go-profile')?.addEventListener('click', () => {
      renderProfile();
      showScreen('profile');
      // Highlight bottom nav
      $$('.bottom-nav-item').forEach(i => i.classList.remove('active'));
      $(`.bottom-nav-item[data-nav="profile"]`)?.classList.add('active');
    });
    $('#profile-back')?.addEventListener('click', () => showScreen('dashboard'));
  }

  function renderProfile() {
    const p = MOCK_STUDENT_PROFILE;
    const initials = p.name.split(' ').map(w => w[0]).join('').slice(-2).toUpperCase();
    const container = $('#profile-content');
    if (!container) return;
    container.innerHTML = `
      <div class="profile-header">
        <div class="profile-avatar-lg">${initials}</div>
        <h2>${p.name}</h2>
        <p>${p.department} · ${p.year}</p>
      </div>

      <div class="profile-section">
        <div class="profile-section-title">📋 Thông tin sinh viên</div>
        <div class="card">
          <div class="profile-info-row"><span class="profile-info-label">MSSV</span><span class="profile-info-value">${p.studentId}</span></div>
          <div class="profile-info-row"><span class="profile-info-label">Email</span><span class="profile-info-value">${p.email}</span></div>
          <div class="profile-info-row"><span class="profile-info-label">GPA</span><span class="profile-info-value" style="color:var(--success)">${p.gpa}</span></div>
          <div class="profile-info-row"><span class="profile-info-label">Tín chỉ</span><span class="profile-info-value">${p.totalCredits}/120</span></div>
        </div>
      </div>

      <div class="profile-section">
        <div class="profile-section-title">🏆 Huy hiệu</div>
        <div class="profile-badges">
          ${p.badges.map(b => `<div class="profile-badge-item"><span>${b.icon}</span>${b.label}</div>`).join('')}
        </div>
      </div>

      <div class="profile-section">
        <div class="profile-section-title">⚙️ Cài đặt</div>
        <div class="card">
          <div class="settings-toggle-row">
            <span class="settings-toggle-label">Dark Mode</span>
            <button class="toggle-switch ${state.darkMode ? 'on' : ''}" id="profile-dark-toggle"></button>
          </div>
          <div class="settings-toggle-row">
            <span class="settings-toggle-label">Thông báo push</span>
            <button class="toggle-switch on" id="profile-notif-toggle"></button>
          </div>
          <div class="settings-toggle-row">
            <span class="settings-toggle-label">Gợi ý AI</span>
            <button class="toggle-switch on" id="profile-ai-toggle"></button>
          </div>
        </div>
      </div>

      <button class="btn btn-danger btn-full mt-3" id="btn-logout">🚪 Đăng xuất</button>
    `;

    // Dark mode toggle in profile
    container.querySelector('#profile-dark-toggle')?.addEventListener('click', function () {
      toggleTheme();
      this.classList.toggle('on', state.darkMode);
    });
    // Other toggles
    container.querySelectorAll('.toggle-switch:not(#profile-dark-toggle)').forEach(btn => {
      btn.addEventListener('click', function () { this.classList.toggle('on'); });
    });
    // Logout
    container.querySelector('#btn-logout')?.addEventListener('click', () => {
      showConfirm('🚪', 'Đăng xuất?', 'Bạn có chắc muốn đăng xuất khỏi hệ thống?', () => {
        state.loggedInUser = null;
        showScreen('login');
        showToast('Đã đăng xuất.', 'info');
      });
    });
  }

  // ============================================================
  // COURSE DETAIL SCREEN
  // ============================================================
  function initCourseDetail() {
    $('#course-detail-back')?.addEventListener('click', () => showScreen('dashboard'));
  }

  // ============================================================
  // STUDY ANALYTICS SCREEN
  // ============================================================
  function initAnalytics() {
    $('#analytics-back')?.addEventListener('click', () => showScreen('dashboard'));
  }

  function renderAnalytics() {
    const a = MOCK_ANALYTICS;
    const p = MOCK_STUDENT_PROFILE;
    const container = $('#analytics-content');
    if (!container) return;

    // Progress ring helper
    const circumference = 2 * Math.PI * 42; // r=42
    function ringOffset(pct) { return circumference - (pct / 100) * circumference; }

    // Activity heatmap
    const heatmapCells = a.activityHeatmap.map(lvl => `<div class="heatmap-cell ${lvl ? 'l'+lvl : ''}"></div>`).join('');

    // GPA bar chart (max GPA = 4.0)
    const maxGPA = 4.0;
    const gpaBarH = 120; // chart height in px
    const gpaBars = a.gpaTrend.map(g => {
      const h = Math.round((g.gpa / maxGPA) * gpaBarH);
      return `
        <div class="bar-col">
          <div class="bar" style="height:${h}px;background:var(--brand-gradient)">
            <div class="bar-value">${g.gpa}</div>
          </div>
          <div class="bar-label">${g.semester}</div>
        </div>`;
    }).join('');

    // Weekly hours bar chart
    const maxHrs = Math.max(...a.weeklyHours.map(w => w.hours));
    const weekBars = a.weeklyHours.map(w => {
      const h = Math.round((w.hours / maxHrs) * gpaBarH);
      return `
        <div class="bar-col">
          <div class="bar" style="height:${h}px;background:var(--brand-accent)">
            <div class="bar-value">${w.hours}h</div>
          </div>
          <div class="bar-label">${w.day}</div>
        </div>`;
    }).join('');

    // Subject performance sparklines
    const sparklines = a.subjectPerformance.map(s => `
      <div class="sparkline-row">
        <div class="sparkline-label">${s.subject}</div>
        <div class="sparkline-track">
          <div class="sparkline-fill" style="width:${s.pct}%;background:${s.color}"></div>
        </div>
        <div class="sparkline-value" style="color:${s.color}">${s.pct}%</div>
      </div>
    `).join('');

    container.innerHTML = `
      <div class="analytics-header">
        <h2>📊 Thống kê học tập</h2>
        <p>${p.name} · ${p.department} · ${p.year}</p>
      </div>

      <!-- Quick Stats -->
      <div class="analytics-quick-stats">
        <div class="aq-stat">
          <div class="aq-icon">🎯</div>
          <div class="aq-value">${p.gpa}</div>
          <div class="aq-label">GPA</div>
        </div>
        <div class="aq-stat">
          <div class="aq-icon">⏱️</div>
          <div class="aq-value">${a.totalStudyHours}</div>
          <div class="aq-label">Giờ học</div>
        </div>
        <div class="aq-stat">
          <div class="aq-icon">📋</div>
          <div class="aq-value">${p.totalCredits}<span style="font-size:0.8rem;color:var(--text-muted)">/120</span></div>
          <div class="aq-label">Tín chỉ</div>
        </div>
      </div>

      <!-- Progress Rings -->
      <div class="chart-card">
        <div class="chart-card-title">📈 Tiến độ tổng quan</div>
        <div class="progress-ring-container">
          <div class="progress-ring-item">
            <div class="progress-ring">
              <svg width="100" height="100">
                <circle class="ring-bg" cx="50" cy="50" r="42" stroke-dasharray="${circumference}" />
                <circle class="ring-fill green" cx="50" cy="50" r="42" stroke-dasharray="${circumference}" stroke-dashoffset="${ringOffset(a.attendanceRate)}" />
              </svg>
              <div class="progress-ring-value">${a.attendanceRate}%</div>
            </div>
            <div class="progress-ring-label">Chuyên cần</div>
          </div>
          <div class="progress-ring-item">
            <div class="progress-ring">
              <svg width="100" height="100">
                <circle class="ring-bg" cx="50" cy="50" r="42" stroke-dasharray="${circumference}" />
                <circle class="ring-fill" cx="50" cy="50" r="42" stroke-dasharray="${circumference}" stroke-dashoffset="${ringOffset(a.completionRate)}" />
              </svg>
              <div class="progress-ring-value">${a.completionRate}%</div>
            </div>
            <div class="progress-ring-label">Hoàn thành</div>
          </div>
          <div class="progress-ring-item">
            <div class="progress-ring">
              <svg width="100" height="100">
                <circle class="ring-bg" cx="50" cy="50" r="42" stroke-dasharray="${circumference}" />
                <circle class="ring-fill purple" cx="50" cy="50" r="42" stroke-dasharray="${circumference}" stroke-dashoffset="${ringOffset(Math.round(p.totalCredits/120*100))}" />
              </svg>
              <div class="progress-ring-value">${Math.round(p.totalCredits/120*100)}%</div>
            </div>
            <div class="progress-ring-label">Tín chỉ</div>
          </div>
        </div>
      </div>

      <!-- GPA Trend -->
      <div class="chart-card">
        <div class="chart-card-title">📈 GPA theo học kỳ</div>
        <div class="bar-chart">${gpaBars}</div>
      </div>

      <!-- Weekly Study Hours -->
      <div class="chart-card">
        <div class="chart-card-title">⏱️ Giờ học trong tuần</div>
        <div class="bar-chart">${weekBars}</div>
      </div>

      <!-- Subject Performance -->
      <div class="chart-card">
        <div class="chart-card-title">📚 Hiệu suất theo môn</div>
        ${sparklines}
      </div>

      <!-- Activity Heatmap -->
      <div class="chart-card">
        <div class="chart-card-title">🗓️ Hoạt động 28 ngày qua</div>
        <div class="heatmap-grid">${heatmapCells}</div>
        <div class="heatmap-legend">
          Ít <span style="background:var(--border-color)"></span>
          <span class="l1" style="background:rgba(99,102,241,0.2)"></span>
          <span class="l2" style="background:rgba(99,102,241,0.4)"></span>
          <span class="l3" style="background:rgba(99,102,241,0.65)"></span>
          <span style="background:var(--brand-primary)"></span> Nhiều
        </div>
      </div>
    `;
  }

  function renderCourseDetail() {
    const c = MOCK_COURSE_DETAIL;
    const container = $('#course-detail-content');
    if (!container) return;
    container.innerHTML = `
      <div class="course-detail-header">
        <h2>${c.code} – ${c.name}</h2>
        <p>Giảng viên: ${c.instructor}</p>
        <div class="course-meta">
          <span>📚 ${c.credits} tín chỉ</span>
          <span>📅 ${c.schedule}</span>
          <span>📍 ${c.room}</span>
        </div>
      </div>

      <div class="course-tabs">
        <button class="course-tab active" data-tab="docs">📄 Tài liệu</button>
        <button class="course-tab" data-tab="assignments">📝 Bài tập</button>
        <button class="course-tab" data-tab="grades">📊 Điểm</button>
      </div>

      <div class="course-tab-content active" data-tab-content="docs">
        ${c.documents.map(d => `
          <div class="doc-item">
            <span class="doc-icon">${d.icon}</span>
            <div>
              <div class="doc-name">${d.name}</div>
              <div class="doc-size">${d.size}</div>
            </div>
          </div>`).join('')}
      </div>

      <div class="course-tab-content" data-tab-content="assignments">
        ${c.assignments.map(a => {
          const statusMap = { completed: 'Hoàn thành', in_progress: 'Đang làm', pending: 'Chờ nộp' };
          return `
            <div class="record-item" style="margin-bottom:0.5rem">
              <div>
                <div class="rec-title">${a.title}</div>
                <div class="rec-desc">Hạn: ${a.due}</div>
                <div class="item-actions">
                  ${a.status !== 'completed' ? `<a class="action-link action-submit" href="${a.submitUrl}" onclick="event.preventDefault();showToast('Mở trang nộp bài...','info')">📤 Nộp bài</a>` : ''}
                  <a class="action-link action-lms" href="${a.lmsUrl}" onclick="event.preventDefault();showToast('Đang mở LMS...','info')">📖 Xem LMS</a>
                </div>
              </div>
              <div style="text-align:right">
                <span class="badge badge-${a.status}">${statusMap[a.status]}</span>
                ${a.grade ? `<div style="font-weight:700;color:var(--brand-primary);margin-top:0.25rem">${a.grade}</div>` : ''}
              </div>
            </div>`;
        }).join('')}
      </div>

      <div class="course-tab-content" data-tab-content="grades">
        <div class="card">
          ${c.grades.map(g => `
            <div class="grade-row">
              <span class="grade-label">${g.label}</span>
              <span class="grade-value">${g.value}</span>
            </div>`).join('')}
        </div>
      </div>
    `;

    // Tab switching
    container.querySelectorAll('.course-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        container.querySelectorAll('.course-tab').forEach(t => t.classList.remove('active'));
        container.querySelectorAll('.course-tab-content').forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        container.querySelector(`[data-tab-content="${tab.dataset.tab}"]`)?.classList.add('active');
      });
    });
  }

  // ============================================================
  // BOTTOM NAVIGATION
  // ============================================================
  function initBottomNav() {
    $$('.bottom-nav-item').forEach(item => {
      item.addEventListener('click', () => {
        const nav = item.dataset.nav;
        $$('.bottom-nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        switch (nav) {
          case 'dashboard':
            showScreen('dashboard');
            break;
          case 'courses':
            renderCourseDetail();
            showScreen('course-detail');
            break;
          case 'analytics':
            renderAnalytics();
            showScreen('analytics');
            break;
          case 'chat':
            // Open AI chat
            if (!state.chatOpen) {
              state.chatOpen = true;
              $('#chat-panel')?.classList.add('open');
              $('#chat-fab')?.classList.add('hidden');
              $('#chat-input')?.focus();
            }
            break;
          case 'profile':
            renderProfile();
            showScreen('profile');
            break;
        }
      });
    });
  }

  // ============================================================
  // CONFIRM POPUP
  // ============================================================
  function showConfirm(icon, title, message, onConfirm) {
    const overlay = $('#confirm-overlay');
    const box = $('#confirm-box');
    box.innerHTML = `
      <div class="confirm-icon">${icon}</div>
      <h3>${title}</h3>
      <p>${message}</p>
      <div class="confirm-actions">
        <button class="btn btn-secondary" id="confirm-cancel">Hủy</button>
        <button class="btn btn-danger" id="confirm-ok">Xác nhận</button>
      </div>
    `;
    overlay.classList.add('active');
    box.querySelector('#confirm-cancel').addEventListener('click', () => overlay.classList.remove('active'));
    box.querySelector('#confirm-ok').addEventListener('click', () => {
      overlay.classList.remove('active');
      onConfirm();
    });
  }

  // ============================================================
  // THEME TOGGLE LISTENERS
  // ============================================================
  function initThemeToggles() {
    $('#login-theme-toggle')?.addEventListener('click', toggleTheme);
    $('#dashboard-theme-toggle')?.addEventListener('click', toggleTheme);
  }

  // ============================================================
  // BOOT
  // ============================================================
  function boot() {
    applyTheme();
    initThemeToggles();
    initLogin();
    initOnboarding();
    initFlowListeners();
    initNotifications();
    initChat();
    initProfile();
    initCourseDetail();
    initAnalytics();
    initBottomNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
