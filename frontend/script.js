// =====================================================================
// BRIGHTPATH CAMPUS UI — STUDENT ACADEMIC SUPPORT & EARLY RISK DETECTION
// =====================================================================

const IS_LOCAL_HOST =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1';

let API_BASE =
  window.location.origin &&
  window.location.origin.startsWith('http') &&
  (!IS_LOCAL_HOST || window.location.port === '5000' || window.location.port === '')
    ? window.location.origin
    : `http://${window.location.hostname === 'localhost' ? 'localhost' : '127.0.0.1'}:5000`;

const DEMO_FACULTY_ACCOUNTS = {
  'advisor@brightpath.edu': {
    pw: 'brightpath2026',
    name: 'Prof. Kavitha Rao',
    role: 'Faculty Advisor',
    department: 'Computer Science',
  },
  'faculty@brightpath.edu': {
    pw: 'faculty2026',
    name: 'Dr. David Chen',
    role: 'Academic Mentor',
    department: 'Mechanical Eng.',
  },
  'head@brightpath.edu': {
    pw: 'campus2026',
    name: 'Dr. Lakshmi Narayana',
    role: 'Department Head',
    department: 'Academic Retention Office',
  },
};

async function apiFetch(path, options) {
  const candidates = [API_BASE];
  if (IS_LOCAL_HOST || !window.location.origin.startsWith('http')) {
    const altBase = API_BASE.includes('127.0.0.1')
      ? 'http://localhost:5000'
      : 'http://127.0.0.1:5000';
    if (!candidates.includes(altBase)) candidates.push(altBase);
  }

  let lastErr = null;
  for (const base of candidates) {
    try {
      const res = await fetch(`${base}${path}`, options);
      API_BASE = base;
      return res;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Backend server unreachable');
}

const SLIDES = [
  {
    index: 0,
    id: 'overview',
    navLabel: 'Overview',
    chapterTitle: '01. Campus Early Warning Overview',
    subtitle: 'Cohort distribution, live risk breakdown, and early-warning visibility',
  },
  {
    index: 1,
    id: 'signals',
    navLabel: 'Signals',
    chapterTitle: '02. Attendance & Engagement Signals',
    subtitle: 'Engagement trajectory trends and interactive Random Forest ML risk simulator',
  },
  {
    index: 2,
    id: 'cohort',
    navLabel: 'Risk Cohort',
    chapterTitle: '03. Live Student Risk Cohort & Triage',
    subtitle: 'Search, filter, benchmark individual students, and log advisor notes',
  },
  {
    index: 3,
    id: 'mentorship',
    navLabel: 'Mentorship',
    chapterTitle: '04. Teacher-Student Intervention Playbook',
    subtitle: 'Flag-to-resolution flow, editable faculty outreach scripts, and active advising plans',
  },
  {
    index: 4,
    id: 'outcomes',
    navLabel: 'Outcomes',
    chapterTitle: '05. Departmental Retention & Module Impact',
    subtitle: 'Cohort engagement retention curves and live module comparison charts',
  },
  {
    index: 5,
    id: 'rollout',
    navLabel: 'Rollout',
    chapterTitle: '06. Faculty Collaboration & Export',
    subtitle: 'Campus rollout readiness, live CSV export, and advisor onboarding',
  },
];

const MENTORSHIP_STAGES = [
  {
    step: '01',
    title: '01. Signal Flagged Early',
    timeframe: 'Week 2–4 of Term',
    summary:
      'Low early VLE active days, portal click drops, or repeat attempts trigger a gentle early-warning notice before midterms arrive.',
    teacherAction: 'Advisor sees the ML primary risk driver in plain language without digging through raw spreadsheets.',
    studentExperience: 'No punitive warnings—just early visibility so faculty can step in empathetically.',
    outreachTemplate:
      'Hi [Student Name], I noticed your early course portal activity dipped over the past week and wanted to check in to see how the semester is going. Are you free for a quick 10-minute chat after Thursday’s class?',
    resolutionRate: '94% acknowledged within 24h',
  },
  {
    step: '02',
    title: '02. Warm Faculty Outreach',
    timeframe: 'Within 48 Hours',
    summary:
      'Teachers initiate a supportive 1-on-1 library or office-hours conversation focused on listening first.',
    teacherAction: 'Advisor logs a tailored check-in plan and student context directly in the Risk Cohort inspector.',
    studentExperience: 'Students feel seen and supported by a mentor rather than judged by an automated alert.',
    outreachTemplate:
      'Thanks for replying, [Student Name]. Let’s meet at the Library North Alcove tomorrow at 2:30 PM—no pressure, we’ll just map out a lighter catch-up schedule together.',
    resolutionRate: '82% attend first check-in',
  },
  {
    step: '03',
    title: '03. Guided Study Plan',
    timeframe: 'Weeks 4–7',
    summary:
      'Together, teacher and student break overdue work into two manageable weekly milestones with peer lab support.',
    teacherAction: 'Assigns specific tutoring hours, VLE resource checklists, and a single focus module.',
    studentExperience: 'Clear, realistic weekly goals replace overwhelm with steady forward momentum.',
    outreachTemplate:
      'Here is our 2-week study plan: review Module Unit 3 by Wednesday and join the peer study group on Thursday at 4 PM. I’ve shared the direct resource links on your portal.',
    resolutionRate: '76% clear pending tasks',
  },
  {
    step: '04',
    title: '04. Progress Review & Recovery',
    timeframe: 'End of Term',
    summary:
      'Bi-weekly follow-ups confirm VLE login stabilization and assessment recovery, moving students back to On Track status.',
    teacherAction: 'Marks intervention resolved and documents what worked for module best practices.',
    studentExperience: 'Stronger academic confidence and lasting connection with faculty mentors.',
    outreachTemplate:
      'Great progress over the past three weeks, [Student Name]! Your weekly portal engagement is steady and your latest assignment scored well. Keep up this great rhythm.',
    resolutionRate: '88% stay retained next term',
  },
];

const WEEKLY_INTERVENTION_FLOW = [
  { week: 'Wk 2', flagged: 14, resolved: 6 },
  { week: 'Wk 4', flagged: 38, resolved: 22 },
  { week: 'Wk 6', flagged: 52, resolved: 41 },
  { week: 'Wk 8', flagged: 44, resolved: 46 },
  { week: 'Wk 10', flagged: 29, resolved: 39 },
  { week: 'Wk 12', flagged: 18, resolved: 34 },
];

// Global App State
const state = {
  activeSlide: 0,
  stats: null,
  analytics: null,
  interventions: [],
  cohortPage: 1,
  cohortPageSize: 10,
  cohortTotalPages: 1,
  cohortTier: 'All',
  cohortModule: 'All',
  cohortSearch: '',
  cohortRecords: [],
  selectedStudent: null,
  selectedPrediction: null,
  hoveredDonutTier: null,
  hoveredSignalIdx: 5,
  showClicksSeries: true,
  showRetentionSeries: true,
  activePlaybookIdx: 0,
  outreachText: MENTORSHIP_STAGES[0].outreachTemplate,
  outcomesView: 'retention',
  hoveredOutcomeIdx: 5,
  simDebounce: null,
  searchDebounce: null,
  selectedLoginRole: 'Faculty Advisor',
  authUser: null,
};

const AUTH_STORAGE_KEY = 'brightpath_faculty_session';

// =====================================================================
// 1. INITIALIZATION, AUTHENTICATION & NAVIGATION
// =====================================================================
document.addEventListener('DOMContentLoaded', () => {
  renderNavigationChrome();
  renderMentorshipPlaybook();
  renderMentorshipChart();
  initKeyboardNav();
  restoreAuthSession();

  checkHealth();
  loadAllBackendData();
  onSimulatorInput();

  setInterval(checkHealth, 20000);
});

function restoreAuthSession() {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY) || localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const user = JSON.parse(raw);
      if (user && user.email) {
        enterAuthenticatedWorkspace(user);
        return;
      }
    }
  } catch {}
  showLoginScreen();
}

function showLoginScreen() {
  state.authUser = null;
  const loginEl = document.getElementById('loginScreen');
  const appEl = document.getElementById('appShell');
  if (loginEl) loginEl.style.display = 'flex';
  if (appEl) appEl.style.display = 'none';
}

function enterAuthenticatedWorkspace(user) {
  state.authUser = user;
  const loginEl = document.getElementById('loginScreen');
  const appEl = document.getElementById('appShell');
  if (loginEl) loginEl.style.display = 'none';
  if (appEl) appEl.style.display = 'flex';

  const pill = document.getElementById('userSessionPill');
  if (pill) {
    pill.textContent = `${user.name} · ${user.role}`;
    pill.classList.add('active-user');
  }
  window.scrollTo({ top: 0 });
}

function selectLoginRole(role, demoEmail, demoPassword) {
  state.selectedLoginRole = role;
  document.querySelectorAll('#loginRolePills .pill-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.role === role);
  });

  const emailEl = document.getElementById('loginEmail');
  const pwEl = document.getElementById('loginPassword');
  if (emailEl && demoEmail) {
    emailEl.placeholder = demoEmail;
    // If already filled with one of the demo emails, swap smoothly to match the chosen role
    if (!emailEl.value.trim() || emailEl.value.endsWith('@brightpath.edu')) {
      emailEl.value = demoEmail;
      if (pwEl && demoPassword) pwEl.value = demoPassword;
    }
  }
}

function fillDemoCredentials() {
  const roleMap = {
    'Faculty Advisor': ['advisor@brightpath.edu', 'brightpath2026'],
    'Academic Mentor': ['faculty@brightpath.edu', 'faculty2026'],
    'Department Head': ['head@brightpath.edu', 'campus2026'],
  };
  const [email, pw] = roleMap[state.selectedLoginRole] || roleMap['Faculty Advisor'];
  document.getElementById('loginEmail').value = email;
  document.getElementById('loginPassword').value = pw;
  const errEl = document.getElementById('loginErrorMsg');
  if (errEl) errEl.style.display = 'none';
}

function togglePasswordVisibility() {
  const pwEl = document.getElementById('loginPassword');
  const btn = document.getElementById('togglePwBtn');
  if (!pwEl || !btn) return;
  const isHidden = pwEl.type === 'password';
  pwEl.type = isHidden ? 'text' : 'password';
  btn.textContent = isHidden ? 'Hide' : 'Show';
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const remember = document.getElementById('loginRemember').checked;
  const errEl = document.getElementById('loginErrorMsg');
  const btn = document.getElementById('loginSubmitBtn');

  errEl.style.display = 'none';
  if (!email || !password) {
    errEl.textContent = 'Please enter your institutional email and password.';
    errEl.style.display = 'block';
    return;
  }

  btn.disabled = true;
  const origHtml = btn.innerHTML;
  btn.textContent = 'Signing in...';

  try {
    let userObj = null;
    try {
      const res = await apiFetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          role: state.selectedLoginRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }
      userObj = data.user;
    } catch (netErr) {
      // If server returned a validation/auth message, rethrow it
      if (netErr && netErr.message && !/fetch|network|reach/i.test(netErr.message)) {
        throw netErr;
      }
      // Graceful fallback when running standalone Live Server without Flask running
      const demo = DEMO_FACULTY_ACCOUNTS[email.toLowerCase()];
      if (!demo || demo.pw !== password) {
        throw new Error('Invalid institutional email or password.');
      }
      userObj = {
        email: email.toLowerCase(),
        name: demo.name,
        role: state.selectedLoginRole || demo.role,
        department: demo.department,
      };
      loadOfflineFallbackPresentationData();
    }

    const userJson = JSON.stringify(userObj);
    sessionStorage.setItem(AUTH_STORAGE_KEY, userJson);
    if (remember) {
      localStorage.setItem(AUTH_STORAGE_KEY, userJson);
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }

    enterAuthenticatedWorkspace(userObj);
    loadAllBackendData();
    onSimulatorInput();
  } catch (err) {
    errEl.textContent = err.message || 'Unable to sign in.';
    errEl.style.display = 'block';
  } finally {
    btn.disabled = false;
    btn.innerHTML = origHtml;
  }
}

async function handleLogout() {
  try {
    await apiFetch(`/api/logout`, { method: 'POST' });
  } catch {}
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_STORAGE_KEY);

  const pill = document.getElementById('userSessionPill');
  if (pill) {
    pill.textContent = '';
    pill.classList.remove('active-user');
  }
  const pwEl = document.getElementById('loginPassword');
  if (pwEl) pwEl.value = '';
  const errEl = document.getElementById('loginErrorMsg');
  if (errEl) errEl.style.display = 'none';

  showLoginScreen();
}

function initKeyboardNav() {
  window.addEventListener('keydown', (e) => {
    if (!state.authUser) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight' && state.activeSlide < SLIDES.length - 1) {
      selectSlide(state.activeSlide + 1);
    } else if (e.key === 'ArrowLeft' && state.activeSlide > 0) {
      selectSlide(state.activeSlide - 1);
    }
  });
}

function renderNavigationChrome() {
  // Header 5 links
  const headerNav = document.getElementById('headerNav');
  headerNav.innerHTML = SLIDES.slice(0, 5)
    .map(
      (s) => `
      <button type="button" class="nav-link ${state.activeSlide === s.index ? 'active' : ''}" onclick="selectSlide(${s.index})">
        ${s.navLabel}
      </button>`
    )
    .join('');

  // Slide Tabs
  const slideTabs = document.getElementById('slideTabs');
  slideTabs.innerHTML = SLIDES.map(
    (s) => `
      <button type="button" role="tab" aria-selected="${state.activeSlide === s.index}" class="slide-tab-btn ${state.activeSlide === s.index ? 'active' : ''}" onclick="selectSlide(${s.index})">
        <span class="slide-tab-num">0${s.index + 1}</span>${s.navLabel}
      </button>`
  ).join('');

  // Footer Links
  const footerLinks = document.getElementById('footerSlideLinks');
  footerLinks.innerHTML = SLIDES.map(
    (s) => `
      <button type="button" class="footer-link-btn ${state.activeSlide === s.index ? 'active' : ''}" onclick="selectSlide(${s.index})">
        0${s.index + 1}. ${s.navLabel}
      </button>`
  ).join('');

  // Slide counters & buttons
  const current = SLIDES[state.activeSlide];
  document.getElementById('slideCounter').textContent = `Slide 0${state.activeSlide + 1} / 0${SLIDES.length}`;
  document.getElementById('bottomChapterTitle').textContent = current.chapterTitle;
  document.getElementById('bottomChapterSubtitle').textContent = current.subtitle;

  document.getElementById('topPrevBtn').disabled = state.activeSlide === 0;
  document.getElementById('botPrevBtn').disabled = state.activeSlide === 0;
  document.getElementById('topNextBtn').disabled = state.activeSlide === SLIDES.length - 1;
  document.getElementById('botNextBtn').disabled = state.activeSlide === SLIDES.length - 1;
}

function selectSlide(idx) {
  const clamped = Math.max(0, Math.min(SLIDES.length - 1, idx));
  if (clamped === state.activeSlide) return;

  document.querySelectorAll('.slide-panel').forEach((el) => el.classList.remove('active'));
  const target = document.getElementById(`slide-${clamped}`);
  if (target) target.classList.add('active');

  state.activeSlide = clamped;
  renderNavigationChrome();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function prevSlide() {
  selectSlide(state.activeSlide - 1);
}

function nextSlide() {
  selectSlide(state.activeSlide + 1);
}

function jumpToCohortAndAssess() {
  selectSlide(2);
}

// =====================================================================
// 2. BACKEND DATA LOADING
// =====================================================================
async function checkHealth() {
  const dots = [document.getElementById('apiStatusDot'), document.getElementById('loginApiDot')];
  const labels = [document.getElementById('apiStatusLabel'), document.getElementById('loginApiLabel')];
  try {
    const res = await apiFetch('/api/health');
    if (res.ok) {
      dots.forEach((d) => { if (d) d.className = 'api-dot online'; });
      labels.forEach((l) => { if (l) l.textContent = 'ML Live'; });
      if (!state.stats) loadAllBackendData();
    } else {
      throw new Error();
    }
  } catch {
    dots.forEach((d) => { if (d) d.className = 'api-dot offline'; });
    labels.forEach((l) => { if (l) l.textContent = 'Demo Mode'; });
    if (!state.stats) loadOfflineFallbackPresentationData();
  }
}

function loadOfflineFallbackPresentationData() {
  const fallbackStats = {
    total_enrollments: 32593,
    unique_students: 28785,
    high_priority_count: 6799,
    watchlist_count: 9489,
    on_track_count: 16305,
    avg_active_days: 12.8,
    modules: ['AAA', 'BBB', 'CCC', 'DDD', 'EEE', 'FFF', 'GGG'],
    interventions_summary: { active: 2, resolved: 3 },
    priority_queue: [
      { id_student: '316061', student_name: 'Student #316061', code_module: 'CCC', code_presentation: '2014B', risk_score: 99, risk_tier: 'High Priority', primary_signal: 'Very low early active days in VLE', early_total_clicks: 12, early_active_days: 2, highest_education: 'Lower Than A Level', studied_credits: 120, num_of_prev_attempts: 1, early_resources_accessed: 3 },
      { id_student: '682142', student_name: 'Student #682142', code_module: 'DDD', code_presentation: '2014J', risk_score: 96, risk_tier: 'High Priority', primary_signal: 'Low portal click engagement drop', early_total_clicks: 24, early_active_days: 3, highest_education: 'A Level or Equivalent', studied_credits: 90, num_of_prev_attempts: 1, early_resources_accessed: 5 },
      { id_student: '680374', student_name: 'Student #680374', code_module: 'BBB', code_presentation: '2014J', risk_score: 94, risk_tier: 'High Priority', primary_signal: 'Prior course repeat history (1 prev)', early_total_clicks: 38, early_active_days: 4, highest_education: 'Lower Than A Level', studied_credits: 60, num_of_prev_attempts: 1, early_resources_accessed: 6 },
      { id_student: '573510', student_name: 'Student #573510', code_module: 'FFF', code_presentation: '2013J', risk_score: 64, risk_tier: 'Watchlist', primary_signal: 'Minimal course resource access', early_total_clicks: 145, early_active_days: 9, highest_education: 'A Level or Equivalent', studied_credits: 60, num_of_prev_attempts: 0, early_resources_accessed: 9 },
      { id_student: '11391', student_name: 'Student #11391', code_module: 'AAA', code_presentation: '2013J', risk_score: 38, risk_tier: 'On Track', primary_signal: 'Consistent early engagement rhythm', early_total_clicks: 401, early_active_days: 18, highest_education: 'HE Qualification', studied_credits: 240, num_of_prev_attempts: 0, early_resources_accessed: 32 },
    ],
  };
  state.stats = fallbackStats;
  document.getElementById('heroCohortBtn').textContent = 'Open Student Cohort (32,593)';
  document.getElementById('statUniqueStudents').textContent = '28,785';
  document.getElementById('statAvgEngagement').textContent = '12.8 d';
  renderOverviewDonut();
  document.getElementById('queueSubtitle').textContent = '6,799 high-priority · 9,489 watchlist students across cohort';
  renderPriorityQueue(fallbackStats.priority_queue);
  document.getElementById('rolloutHighCount').textContent = '6,799';
  document.getElementById('rolloutWatchCount').textContent = '9,489';
  document.getElementById('rolloutOkCount').textContent = '16,305';
  if (!state.analytics) {
    state.analytics = {
      engagement_trend: [
        { days_bucket: '0-3d', total: 6812, risk_rate: 83.4, retention_rate: 16.6, avg_clicks: 24 },
        { days_bucket: '4-7d', total: 5420, risk_rate: 67.2, retention_rate: 32.8, avg_clicks: 92 },
        { days_bucket: '8-12d', total: 6150, risk_rate: 51.5, retention_rate: 48.5, avg_clicks: 218 },
        { days_bucket: '13-18d', total: 6410, risk_rate: 36.8, retention_rate: 63.2, avg_clicks: 410 },
        { days_bucket: '19-25d', total: 4890, risk_rate: 28.4, retention_rate: 71.6, avg_clicks: 690 },
        { days_bucket: '26+d', total: 2911, risk_rate: 24.8, retention_rate: 75.2, avg_clicks: 980 },
      ],
      modules: [
        { code_module: 'AAA', total: 748, at_risk: 217, avg_clicks: 520, avg_days: 16.2, risk_rate: 29.0, retention_rate: 71.0 },
        { code_module: 'BBB', total: 7909, at_risk: 4152, avg_clicks: 265, avg_days: 11.4, risk_rate: 52.5, retention_rate: 47.5 },
        { code_module: 'CCC', total: 4434, at_risk: 2758, avg_clicks: 248, avg_days: 10.1, risk_rate: 62.2, retention_rate: 37.8 },
        { code_module: 'DDD', total: 6272, at_risk: 3663, avg_clicks: 280, avg_days: 11.8, risk_rate: 58.4, retention_rate: 41.6 },
        { code_module: 'EEE', total: 2934, at_risk: 1285, avg_clicks: 390, avg_days: 14.3, risk_rate: 43.8, retention_rate: 56.2 },
        { code_module: 'FFF', total: 7762, at_risk: 4114, avg_clicks: 335, avg_days: 13.5, risk_rate: 53.0, retention_rate: 47.0 },
        { code_module: 'GGG', total: 2534, at_risk: 1021, avg_clicks: 295, avg_days: 12.1, risk_rate: 40.3, retention_rate: 59.7 },
      ],
    };
    renderSignalsTrajectoryChart();
    renderOutcomesSection();
  }
  if (!state.cohortRecords.length) {
    state.cohortRecords = fallbackStats.priority_queue;
    document.getElementById('cohortTableBody').innerHTML = state.cohortRecords
      .map((s) => `<tr class="clickable-row" onclick="onSelectCohortRow('${s.id_student}', '${s.code_module}', '${s.code_presentation}')"><td><div style="font-weight:600;color:#1A2220;">${s.student_name}</div><div class="font-mono-tabular" style="font-size:0.75rem;color:#6E7A76;">ID ${s.id_student} &middot; ${s.code_presentation}</div></td><td style="color:#52605C;">Module ${s.code_module}</td><td class="text-right font-mono-tabular">${s.early_total_clicks} / ${s.early_active_days}d</td><td class="text-right font-mono-tabular" style="font-weight:600;">${s.risk_score}</td><td>${tierBadgeHtml(s.risk_tier)}</td></tr>`)
      .join('');
    document.getElementById('cohortPageInfo').textContent = 'Showing 1–5 of 5 (Demo Mode)';
    if (!state.selectedPrediction) {
      const s = state.cohortRecords[0];
      renderStudentDetailPanel({
        student_id: s.id_student,
        student_name: s.student_name,
        module: s.code_module,
        presentation: s.code_presentation,
        risk_status: 'At Risk',
        risk_probability: s.risk_score,
        risk_score: s.risk_score,
        risk_tier: s.risk_tier,
        primary_driver: s.primary_signal,
        profile: s,
        recommendations: ['Schedule a 15-minute 1-on-1 faculty mentoring session within 48 hours and build a 2-week recovery plan.'],
        notes: [],
      });
    }
  }
}

async function loadAllBackendData() {
  await Promise.all([loadStats(), loadAnalytics(), loadCohortStudents(), loadInterventions()]);
}

async function loadStats() {
  try {
    const res = await apiFetch('/api/stats');
    if (!res.ok) return;
    const stats = await res.json();
    state.stats = stats;

    // Slide 01 Proof Strip & CTA
    document.getElementById('heroCohortBtn').textContent = `Open Student Cohort (${Number(stats.total_enrollments).toLocaleString()})`;
    document.getElementById('statUniqueStudents').textContent = Number(stats.unique_students).toLocaleString();
    document.getElementById('statAvgEngagement').textContent = `${stats.avg_active_days} d`;

    // Donut
    renderOverviewDonut();

    // Priority Queue
    const queue = stats.priority_queue || [];
    document.getElementById('queueSubtitle').textContent = `${Number(stats.high_priority_count).toLocaleString()} high-priority · ${Number(stats.watchlist_count).toLocaleString()} watchlist students across cohort`;
    renderPriorityQueue(queue);

    // Module Dropdowns
    if (Array.isArray(stats.modules)) {
      const modSel = document.getElementById('cohortModuleFilter');
      const cur = modSel.value;
      modSel.innerHTML =
        `<option value="All">All Modules</option>` +
        stats.modules.map((m) => `<option value="${m}">Module ${m}</option>`).join('');
      modSel.value = cur || 'All';
    }

    // Slide 04 & Slide 06 Counts
    const intv = stats.interventions_summary || { active: 0, resolved: 0 };
    document.getElementById('mentorshipActiveCount').textContent = intv.active;
    document.getElementById('mentorshipResolvedCount').textContent = intv.resolved;

    document.getElementById('rolloutHighCount').textContent = Number(stats.high_priority_count).toLocaleString();
    document.getElementById('rolloutWatchCount').textContent = Number(stats.watchlist_count).toLocaleString();
    document.getElementById('rolloutOkCount').textContent = Number(stats.on_track_count).toLocaleString();
  } catch (err) {
    console.error('Stats error:', err);
  }
}

// =====================================================================
// 3. SLIDE 01: DONUT CHART & PRIORITY CHECK-IN QUEUE
// =====================================================================
function renderOverviewDonut() {
  const container = document.getElementById('overviewDonutContainer');
  if (!container || !state.stats) return;

  const high = state.stats.high_priority_count || 0;
  const watch = state.stats.watchlist_count || 0;
  const ok = state.stats.on_track_count || 0;
  const total = Math.max(1, high + watch + ok);

  const segments = [
    { label: 'High Priority', count: high, color: '#C2410C', pct: Math.round((high / total) * 100) },
    { label: 'Watchlist', count: watch, color: '#D97706', pct: Math.round((watch / total) * 100) },
    { label: 'On Track', count: ok, color: '#0F6B5D', pct: Math.round((ok / total) * 100) },
  ];

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  const hoveredSeg = state.hoveredDonutTier
    ? segments.find((s) => s.label === state.hoveredDonutTier)
    : null;

  const circlesSvg = segments
    .map((seg) => {
      const dash = (seg.count / total) * circumference;
      const dashOffset = -offsetAcc;
      offsetAcc += dash;
      const strokeW = state.hoveredDonutTier === seg.label ? 21 : 18;
      return `<circle cx="70" cy="70" r="${radius}" fill="none" stroke="${seg.color}" stroke-width="${strokeW}" stroke-dasharray="${dash} ${circumference}" stroke-dashoffset="${dashOffset}" style="cursor:pointer; transition: stroke-width 0.15s;" onmouseenter="setDonutHover('${seg.label}')" onmouseleave="setDonutHover(null)" onclick="filterCohortFromOverview('${seg.label}')" />`;
    })
    .join('');

  const legendHtml = segments
    .map(
      (seg) => `
      <div class="donut-legend-row" onmouseenter="setDonutHover('${seg.label}')" onmouseleave="setDonutHover(null)" onclick="filterCohortFromOverview('${seg.label}')">
        <div class="legend-left">
          <span class="swatch-sq" style="background-color: ${seg.color};"></span>
          <span>${seg.label}</span>
        </div>
        <div class="legend-right font-mono-tabular">
          <strong style="color:#1A2220;">${seg.count.toLocaleString()}</strong> (${seg.pct}%)
        </div>
      </div>`
    )
    .join('');

  container.innerHTML = `
    <div class="donut-svg-box">
      <svg viewBox="0 0 140 140" role="img" aria-label="Student risk tier distribution">
        <circle cx="70" cy="70" r="${radius}" fill="none" stroke="#EFECE6" stroke-width="18" />
        ${circlesSvg}
      </svg>
      <div class="donut-center">
        <span class="donut-center-val font-mono-tabular">${(hoveredSeg ? hoveredSeg.count : total).toLocaleString()}</span>
        <span class="donut-center-lbl">${hoveredSeg ? hoveredSeg.label : 'Enrollments'}</span>
      </div>
    </div>
    <div class="donut-legend">${legendHtml}</div>
  `;
}

function setDonutHover(tier) {
  state.hoveredDonutTier = tier;
  renderOverviewDonut();
}

function filterCohortFromOverview(tier) {
  setCohortTier(tier);
  selectSlide(2);
}

function tierBadgeHtml(tier) {
  if (tier === 'High Priority') {
    return `<span class="tier-label tier-high"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg> High Priority</span>`;
  }
  if (tier === 'Watchlist') {
    return `<span class="tier-label tier-watch"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> Watchlist</span>`;
  }
  return `<span class="tier-label tier-ok"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> On Track</span>`;
}

function renderPriorityQueue(queue) {
  const list = document.getElementById('priorityQueueList');
  if (!queue.length) {
    list.innerHTML = `<p class="body-muted">No students currently queued.</p>`;
    return;
  }

  list.innerHTML = queue
    .map(
      (s) => `
      <div class="queue-row" onclick="inspectFromQueue('${s.id_student}', '${s.code_module}', '${s.code_presentation}')">
        <div>
          <p class="queue-student-name">
            ${escapeHtml(s.student_name)}
            <span class="queue-student-meta font-mono-tabular">&middot; Module ${s.code_module} &middot; ${s.code_presentation}</span>
          </p>
          <p class="queue-signal-text">${escapeHtml(s.primary_signal)}</p>
        </div>
        <div class="queue-right">
          <span class="queue-score font-mono-tabular">Index ${s.risk_score}/100</span>
          ${tierBadgeHtml(s.risk_tier)}
        </div>
      </div>`
    )
    .join('');
}

function inspectFromQueue(id, mod, pres) {
  selectSlide(2);
  selectAndPredictStudent({ id_student: id, code_module: mod, code_presentation: pres });
}

// =====================================================================
// 4. ANALYTICS CHARTS (SLIDE 02 & SLIDE 05)
// =====================================================================
async function loadAnalytics() {
  try {
    const res = await apiFetch('/api/analytics');
    if (!res.ok) return;
    state.analytics = await res.json();

    renderSignalsTrajectoryChart();
    renderOutcomesSection();
  } catch (err) {
    console.error('Analytics error:', err);
  }
}

function renderSignalsTrajectoryChart() {
  const container = document.getElementById('signalsChartContainer');
  if (!container || !state.analytics) return;

  const series = state.analytics.engagement_trend || [];
  if (!series.length) return;

  const w = 580;
  const h = 215;
  const padX = 44;
  const padY = 24;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;

  const activeIdx = Math.min(state.hoveredSignalIdx, series.length - 1);
  const activeDatum = series[activeIdx];

  const mapPts = (vals) =>
    vals.map((v, idx) => ({
      x: padX + (idx / Math.max(1, vals.length - 1)) * innerW,
      y: padY + ((100 - v) / 100) * innerH,
      val: v,
    }));

  const retPts = mapPts(series.map((d) => Number(d.retention_rate || 0)));
  const riskPts = mapPts(series.map((d) => Number(d.risk_rate || 0)));
  const clickPctPts = mapPts(series.map((d) => Math.min(100, Math.round((Number(d.avg_clicks || 0) / 800) * 100))));

  const areaPath = `${retPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')} L ${retPts[retPts.length - 1].x} ${h - padY} L ${retPts[0].x} ${h - padY} Z`;

  container.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:14px;">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
        <div>
          <p style="font-size:0.75rem; font-weight:600; color:#1A2220;">
            Early Active-Day Cohorts: Retention vs. Risk &amp; VLE Clicks
          </p>
          <p class="font-mono-tabular" style="font-size:0.75rem; color:#52605C; margin-top:2px;">
            ${activeDatum.days_bucket}: Retention ${activeDatum.retention_rate}% &middot; Risk ${activeDatum.risk_rate}% &middot; Avg Clicks ${activeDatum.avg_clicks}
          </p>
        </div>
        <div style="display:flex; align-items:center; gap:12px; font-size:0.75rem;">
          <span style="display:inline-flex; align-items:center; gap:5px; font-weight:600; color:#0F6B5D;">
            <span class="swatch-sq" style="background:#0F6B5D;"></span> Retention %
          </span>
          <button type="button" onclick="toggleSignalSeries('risk')" style="background:none; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:5px; font-weight:600; color:${state.showRetentionSeries ? '#C2410C' : '#94a3b8'}; text-decoration:${state.showRetentionSeries ? 'none' : 'line-through'};">
            <span class="swatch-sq" style="background:#C2410C;"></span> Risk Rate %
          </button>
          <button type="button" onclick="toggleSignalSeries('clicks')" style="background:none; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:5px; font-weight:600; color:${state.showClicksSeries ? '#3AAFA9' : '#94a3b8'}; text-decoration:${state.showClicksSeries ? 'none' : 'line-through'};">
            <span class="swatch-sq" style="background:#3AAFA9;"></span> VLE Activity
          </button>
        </div>
      </div>

      <svg viewBox="0 0 ${w} ${h}" style="width:100%;" role="img" aria-label="Early active days signal trajectory chart">
        <defs>
          <linearGradient id="retFillGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0F6B5D" stop-opacity="0.18" />
            <stop offset="100%" stop-color="#0F6B5D" stop-opacity="0.01" />
          </linearGradient>
        </defs>
        ${[0, 25, 50, 75, 100]
          .map((tick) => {
            const y = padY + ((100 - tick) / 100) * innerH;
            return `<g><line x1="${padX}" y1="${y}" x2="${w - padX}" y2="${y}" stroke="#E7E2DA" stroke-dasharray="3 3" /><text x="${padX - 8}" y="${y + 3}" text-anchor="end" fill="#6E7A76" font-size="10">${tick}%</text></g>`;
          })
          .join('')}
        <path d="${areaPath}" fill="url(#retFillGrad)" />
        ${
          state.showRetentionSeries
            ? `<polyline fill="none" stroke="#C2410C" stroke-width="2" stroke-dasharray="4 3" points="${riskPts.map((p) => `${p.x},${p.y}`).join(' ')}" />`
            : ''
        }
        ${
          state.showClicksSeries
            ? `<polyline fill="none" stroke="#3AAFA9" stroke-width="2.2" points="${clickPctPts.map((p) => `${p.x},${p.y}`).join(' ')}" />`
            : ''
        }
        <polyline fill="none" stroke="#0F6B5D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" points="${retPts.map((p) => `${p.x},${p.y}`).join(' ')}" />
        <line x1="${retPts[activeIdx].x}" y1="${padY}" x2="${retPts[activeIdx].x}" y2="${h - padY}" stroke="#CFC8BC" stroke-width="1" stroke-dasharray="2 2" />
        ${retPts
          .map(
            (pt, i) => `
          <g style="cursor:pointer;" onmouseenter="setSignalHover(${i})">
            <rect x="${pt.x - 24}" y="${padY}" width="48" height="${innerH}" fill="transparent" />
            <circle cx="${pt.x}" cy="${pt.y}" r="${activeIdx === i ? 5 : 3.2}" fill="#0F6B5D" stroke="#FFFFFF" stroke-width="1.5" />
            ${state.showRetentionSeries ? `<circle cx="${riskPts[i].x}" cy="${riskPts[i].y}" r="${activeIdx === i ? 4.2 : 2.8}" fill="#C2410C" />` : ''}
            <text x="${pt.x}" y="${h - 4}" text-anchor="middle" font-size="10" font-weight="${activeIdx === i ? '600' : '400'}" fill="${activeIdx === i ? '#0F6B5D' : '#6E7A76'}">${series[i].days_bucket}</text>
          </g>`
          )
          .join('')}
      </svg>
    </div>
  `;
}

function setSignalHover(idx) {
  state.hoveredSignalIdx = idx;
  renderSignalsTrajectoryChart();
}

function toggleSignalSeries(name) {
  if (name === 'risk') state.showRetentionSeries = !state.showRetentionSeries;
  if (name === 'clicks') state.showClicksSeries = !state.showClicksSeries;
  renderSignalsTrajectoryChart();
}

// =====================================================================
// 5. SLIDE 02: INTERACTIVE ML RISK SIMULATOR
// =====================================================================
function applySimulatorPreset(preset) {
  document.querySelectorAll('.sim-header .pill-btn').forEach((b) => b.classList.remove('active'));
  const idx = preset === 'healthy' ? 0 : preset === 'watchlist' ? 1 : 2;
  const btns = document.querySelectorAll('.sim-header .pill-btn');
  if (btns[idx]) btns[idx].classList.add('active');

  if (preset === 'healthy') {
    document.getElementById('simDays').value = 24;
    document.getElementById('simClicks').value = 540;
    document.getElementById('simAttempts').value = 0;
    document.getElementById('simCredits').value = 60;
    document.getElementById('simEducation').value = 'HE Qualification';
  } else if (preset === 'watchlist') {
    document.getElementById('simDays').value = 10;
    document.getElementById('simClicks').value = 180;
    document.getElementById('simAttempts').value = 1;
    document.getElementById('simCredits').value = 90;
    document.getElementById('simEducation').value = 'A Level or Equivalent';
  } else {
    document.getElementById('simDays').value = 2;
    document.getElementById('simClicks').value = 20;
    document.getElementById('simAttempts').value = 2;
    document.getElementById('simCredits').value = 120;
    document.getElementById('simEducation').value = 'Lower Than A Level';
  }
  onSimulatorInput();
}

function onSimulatorInput() {
  const days = Number(document.getElementById('simDays').value);
  const clicks = Number(document.getElementById('simClicks').value);
  const attempts = Number(document.getElementById('simAttempts').value);
  const credits = Number(document.getElementById('simCredits').value);
  const mod = document.getElementById('simModule').value;
  const edu = document.getElementById('simEducation').value;

  document.getElementById('simDaysVal').textContent = `${days} days`;
  document.getElementById('simClicksVal').textContent = `${clicks} clicks`;
  document.getElementById('simAttemptsVal').textContent = `${attempts} ${attempts === 1 ? 'attempt' : 'attempts'}`;
  document.getElementById('simCreditsVal').textContent = `${credits} cr`;

  clearTimeout(state.simDebounce);
  state.simDebounce = setTimeout(() => {
    runCustomMlSimulation({
      code_module: mod,
      highest_education: edu,
      studied_credits: credits,
      num_of_prev_attempts: attempts,
      early_total_clicks: clicks,
      early_active_days: days,
      early_resources_accessed: Math.max(2, Math.round(clicks / 12)),
    });
  }, 120);
}

async function runCustomMlSimulation(payload) {
  let data = null;
  try {
    const res = await apiFetch('/api/predict-custom', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) data = await res.json();
  } catch {}

  if (!data) {
    // Graceful local approximation when backend is offline
    const daysPts = Math.round(Math.max(0, (20 - Math.min(20, payload.early_active_days)) * 1.8));
    const clicksPts = Math.round(Math.max(0, (350 - Math.min(350, payload.early_total_clicks)) / 12));
    const attPts = Math.round(Math.min(25, payload.num_of_prev_attempts * 11));
    const loadPts = Math.round(Math.max(0, (payload.studied_credits - 60) / 8));
    const estProb = Math.min(97, Math.max(8, 22 + daysPts * 1.2 + clicksPts * 0.9 + attPts * 1.1 + loadPts * 0.6));
    const tier = estProb >= 70 ? 'High Priority' : estProb >= 45 ? 'Watchlist' : 'On Track';
    data = {
      risk_probability: Number(estProb.toFixed(2)),
      risk_tier: tier,
      factor_contributions: [
        { label: 'Low Active Days', pts: daysPts, max: 36, color: '#0F6B5D' },
        { label: 'VLE Click Gap', pts: clicksPts, max: 30, color: '#C2410C' },
        { label: 'Previous Attempts', pts: attPts, max: 25, color: '#D97706' },
        { label: 'Credit & Resource Load', pts: loadPts, max: 30, color: '#2B7A78' },
      ],
      primary_driver: payload.early_active_days <= 5 ? 'Very low early active days in VLE' : payload.early_total_clicks < 100 ? 'Low portal click engagement drop' : 'Balanced early engagement pattern',
      recommended_action: tier === 'High Priority' ? 'Schedule a 15-minute 1-on-1 faculty mentoring session within 48 hours.' : tier === 'Watchlist' ? 'Send a warm advisor check-in message and offer lab tutoring.' : 'Continue standard bi-weekly advisor check-ins.',
    };
  }

  const prob = Math.round(data.risk_probability);
  document.getElementById('simScoreNum').textContent = `${data.risk_probability}%`;

  const badge = document.getElementById('simTierBadge');
  const bar = document.getElementById('simProgressBar');
  badge.innerHTML = tierBadgeHtml(data.risk_tier);

  bar.style.width = `${prob}%`;
  bar.className = `progress-fill-md ${
    data.risk_tier === 'High Priority' ? 'bg-high' : data.risk_tier === 'Watchlist' ? 'bg-amber' : 'bg-emerald'
  }`;

  const barsEl = document.getElementById('simFactorBars');
  const factors = data.factor_contributions || [];
  barsEl.innerHTML = factors
    .map((f) => {
      const w = Math.min(100, Math.round((f.pts / Math.max(1, f.max)) * 100));
      return `
      <div>
        <div class="factor-item-head">
          <span style="color:#52605C;">${f.label}</span>
          <span class="font-mono-tabular" style="font-weight:600; color:#1A2220;">+${f.pts} pts</span>
        </div>
        <div class="progress-track-sm">
          <div class="progress-fill-sm" style="width:${w}%; background-color:${f.color};"></div>
        </div>
      </div>`;
    })
    .join('');

  document.getElementById('simPrimaryDriver').textContent = data.primary_driver || 'Engaged pattern';
  document.getElementById('simRecommendedAction').textContent = data.recommended_action || '';
}

// =====================================================================
// 6. SLIDE 03: COHORT TRIAGE TABLE & LIVE ML DETAIL INSPECTOR
// =====================================================================
async function loadCohortStudents() {
  const tbody = document.getElementById('cohortTableBody');
  const params = new URLSearchParams({
    page: state.cohortPage,
    page_size: state.cohortPageSize,
    tier: state.cohortTier,
    module: state.cohortModule,
    search: state.cohortSearch,
    sort_by: 'risk_score',
  });

  try {
    const res = await apiFetch(`/api/students?${params.toString()}`);
    if (!res.ok) throw new Error();
    const data = await res.json();

    state.cohortRecords = data.records || [];
    state.cohortTotalPages = data.total_pages || 1;

    if (!state.cohortRecords.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="empty-cell">No students match the current filter. <button type="button" class="link-emerald" onclick="resetCohortFilters()">Reset filters</button></td></tr>`;
    } else {
      // Auto select first if none selected
      if (!state.selectedStudent && state.cohortRecords[0]) {
        selectAndPredictStudent(state.cohortRecords[0]);
      }

      tbody.innerHTML = state.cohortRecords
        .map((s) => {
          const isSel =
            state.selectedStudent &&
            state.selectedStudent.id_student === s.id_student &&
            state.selectedStudent.code_module === s.code_module;
          return `
          <tr class="clickable-row ${isSel ? 'selected-row' : ''}" onclick="onSelectCohortRow('${s.id_student}', '${s.code_module}', '${s.code_presentation}')">
            <td>
              <div style="font-weight:600; color:#1A2220;">${escapeHtml(s.student_name)}</div>
              <div class="font-mono-tabular" style="font-size:0.75rem; color:#6E7A76;">ID ${s.id_student} &middot; ${s.code_presentation}</div>
            </td>
            <td style="color:#52605C;">Module ${s.code_module}</td>
            <td class="text-right font-mono-tabular" style="color:#1A2220;">${s.early_total_clicks} / ${s.early_active_days}d</td>
            <td class="text-right font-mono-tabular" style="font-weight:600; color:#1A2220;">${s.risk_score}</td>
            <td>${tierBadgeHtml(s.risk_tier)}</td>
          </tr>`;
        })
        .join('');
    }

    const start = data.total_records === 0 ? 0 : (data.page - 1) * data.page_size + 1;
    const end = Math.min(data.page * data.page_size, data.total_records);
    document.getElementById('cohortPageInfo').textContent = `Showing ${start.toLocaleString()}–${end.toLocaleString()} of ${data.total_records.toLocaleString()}`;
    document.getElementById('cohortPageBadge').textContent = `${data.page} / ${data.total_pages}`;
    document.getElementById('cohortPrevBtn').disabled = data.page <= 1;
    document.getElementById('cohortNextBtn').disabled = data.page >= data.total_pages;
  } catch (err) {
    if (!state.cohortRecords.length) {
      loadOfflineFallbackPresentationData();
    }
  }
}

function setCohortTier(tier) {
  state.cohortTier = tier;
  state.cohortPage = 1;
  document.querySelectorAll('#cohortTierPills .pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tier === tier);
  });
  loadCohortStudents();
}

function onCohortSearch() {
  clearTimeout(state.searchDebounce);
  state.searchDebounce = setTimeout(() => {
    state.cohortSearch = document.getElementById('cohortSearchInput').value.trim();
    state.cohortPage = 1;
    loadCohortStudents();
  }, 220);
}

function onCohortFilterChange() {
  state.cohortModule = document.getElementById('cohortModuleFilter').value;
  state.cohortPage = 1;
  loadCohortStudents();
}

function resetCohortFilters() {
  state.cohortTier = 'All';
  state.cohortModule = 'All';
  state.cohortSearch = '';
  state.cohortPage = 1;
  document.getElementById('cohortSearchInput').value = '';
  document.getElementById('cohortModuleFilter').value = 'All';
  document.querySelectorAll('#cohortTierPills .pill-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tier === 'All');
  });
  loadCohortStudents();
}

function changeCohortPage(delta) {
  state.cohortPage = Math.max(1, Math.min(state.cohortTotalPages, state.cohortPage + delta));
  loadCohortStudents();
}

function onSelectCohortRow(id, mod, pres) {
  const found = state.cohortRecords.find(
    (s) => s.id_student === id && s.code_module === mod && s.code_presentation === pres
  );
  selectAndPredictStudent(found || { id_student: id, code_module: mod, code_presentation: pres });
}

async function selectAndPredictStudent(studentObj) {
  state.selectedStudent = studentObj;
  // Re-highlight rows smoothly without extra fetch
  document.querySelectorAll('#cohortTableBody tr').forEach((tr) => tr.classList.remove('selected-row'));
  loadCohortStudentsHighlightOnly();

  const panel = document.getElementById('studentDetailPanel');
  panel.innerHTML = `<p class="body-muted">Running Random Forest model for Student #${studentObj.id_student}...</p>`;

  try {
    const res = await apiFetch(`/api/predict?id_student=${encodeURIComponent(studentObj.id_student)}&code_module=${encodeURIComponent(studentObj.code_module || '')}&code_presentation=${encodeURIComponent(studentObj.code_presentation || '')}`);
    if (!res.ok) throw new Error('Prediction lookup failed');
    const pred = await res.json();
    state.selectedPrediction = pred;
    renderStudentDetailPanel(pred);
  } catch (err) {
    panel.innerHTML = `<p class="error-text">${err.message}</p>`;
  }
}

function loadCohortStudentsHighlightOnly() {
  const rows = document.querySelectorAll('#cohortTableBody tr.clickable-row');
  rows.forEach((tr, i) => {
    const rec = state.cohortRecords[i];
    if (
      rec &&
      state.selectedStudent &&
      rec.id_student === state.selectedStudent.id_student &&
      rec.code_module === state.selectedStudent.code_module
    ) {
      tr.classList.add('selected-row');
    }
  });
}

function renderStudentDetailPanel(pred) {
  const panel = document.getElementById('studentDetailPanel');
  const p = pred.profile || {};
  const notes = pred.notes || [];

  // Build realistic 6-point engagement trend from student's active days
  const baseDays = Math.min(100, Math.round((Number(p.early_active_days || 5) / 25) * 100));
  const sparkVals = [
    Math.min(100, baseDays + 18),
    Math.min(100, baseDays + 12),
    Math.min(100, baseDays + 7),
    Math.min(100, baseDays + 3),
    Math.max(10, baseDays),
    Math.max(8, baseDays - (pred.risk_score >= 65 ? 6 : -4)),
  ];

  const sw = 180;
  const sh = 50;
  const ptsStr = sparkVals
    .map((v, idx) => {
      const x = (idx / 5) * (sw - 14) + 7;
      const y = sh - (v / 100) * (sh - 14) - 7;
      return `${x},${y}`;
    })
    .join(' ');
  const circlesStr = sparkVals
    .map((v, idx) => {
      const x = (idx / 5) * (sw - 14) + 7;
      const y = sh - (v / 100) * (sh - 14) - 7;
      return `<circle cx="${x}" cy="${y}" r="2.8" fill="#0F6B5D" />`;
    })
    .join('');

  // Cohort benchmarks
  const benchmarks = [
    { label: 'Early Active Days', pct: Math.min(100, Math.round((Number(p.early_active_days || 0) / 25) * 100)), target: 70 },
    { label: 'VLE Portal Clicks', pct: Math.min(100, Math.round((Number(p.early_total_clicks || 0) / 600) * 100)), target: 65 },
    { label: 'Resources Accessed', pct: Math.min(100, Math.round((Number(p.early_resources_accessed || 0) / 40) * 100)), target: 60 },
    { label: 'Prior Course Standing', pct: Math.max(10, 100 - Number(p.num_of_prev_attempts || 0) * 30), target: 85 },
  ];

  panel.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:14px;">
      <div class="detail-header">
        <div>
          <p class="font-mono-tabular" style="font-size:0.75rem; color:#6E7A76;">
            ID ${pred.student_id} &middot; Module ${pred.module} (${pred.presentation})
          </p>
          <h3 class="detail-name font-display">${escapeHtml(pred.student_name)}</h3>
          <p style="font-size:0.75rem; color:#52605C; margin-top:2px;">
            ${escapeHtml(p.highest_education || 'Unknown')} &middot; ${p.studied_credits || 60} credits &middot; ${p.num_of_prev_attempts || 0} prev attempts
          </p>
        </div>
        ${tierBadgeHtml(pred.risk_tier)}
      </div>

      <div class="detail-signal-band">
        <div>
          <p class="callout-label">Primary ML Risk Signal</p>
          <p style="font-size:0.875rem; font-weight:600; color:#1A2220; margin-top:2px;">${escapeHtml(pred.primary_driver)}</p>
          <p class="font-mono-tabular" style="font-size:0.75rem; color:#0F6B5D; font-weight:600; margin-top:4px;">
            ML Risk Score: ${pred.risk_probability}% (${pred.risk_status})
          </p>
        </div>
        <div class="sparkline-box">
          <p style="font-size:0.6875rem; color:#6E7A76; margin-bottom:2px;">Engagement Rhythm</p>
          <svg viewBox="0 0 ${sw} ${sh}" style="width:160px; height:48px;" role="img" aria-label="Engagement trend">
            <polyline fill="none" stroke="#0F6B5D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${ptsStr}" />
            ${circlesStr}
          </svg>
        </div>
      </div>

      <div class="benchmark-section">
        <div style="display:flex; justify-content:space-between; font-size:0.6875rem; color:#6E7A76;">
          <span style="font-weight:600; color:#1A2220;">Student vs. Cohort Benchmark</span>
          <span>Marker = target</span>
        </div>
        ${benchmarks
          .map(
            (b) => `
          <div>
            <div style="display:flex; justify-content:space-between; font-size:0.75rem; margin-bottom:3px;">
              <span style="color:#52605C;">${b.label}</span>
              <span class="font-mono-tabular" style="font-weight:600; color:#1A2220;">${b.pct}%</span>
            </div>
            <div class="benchmark-track">
              <div class="benchmark-fill" style="width:${b.pct}%; background-color:${b.pct >= b.target ? '#0F6B5D' : '#D97706'};"></div>
              <div class="benchmark-marker" style="left:${b.target}%;" title="Target ${b.target}%"></div>
            </div>
          </div>`
          )
          .join('')}
      </div>

      <div class="recs-box">
        <p style="font-weight:600; color:#0F6B5D;">Suggested Academic Support Actions</p>
        <ul>
          ${(pred.recommendations || []).map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
        </ul>
      </div>

      <div>
        <p style="font-size:0.75rem; font-weight:600; color:#1A2220; margin-bottom:6px;">
          Recent Faculty Check-Ins (${notes.length})
        </p>
        ${
          notes.length === 0
            ? `<p style="font-size:0.75rem; color:#6E7A76;">No check-in notes logged yet for this student.</p>`
            : `<div class="notes-list">${notes
                .map(
                  (n) => `
              <div class="note-card">
                <div class="note-top">
                  <strong style="color:#1A2220;">${escapeHtml(n.advisor)}</strong>
                  <span>${escapeHtml(n.date)}</span>
                </div>
                <p style="margin-top:4px; color:#52605C;">${escapeHtml(n.notes)}</p>
                <p style="margin-top:3px; font-weight:600; color:#0F6B5D;">Action: ${escapeHtml(n.action_type)}</p>
              </div>`
                )
                .join('')}</div>`
        }
      </div>

      <form onsubmit="submitInlineNote(event, '${pred.student_id}')" class="note-form">
        <p style="font-size:0.75rem; font-weight:600; color:#1A2220;">Log Teacher Check-In</p>
        <input type="text" id="inlineNoteObs" required placeholder="Observation (e.g., low VLE clicks, met after lab)" class="note-input" />
        <div class="note-row-flex">
          <input type="text" id="inlineNoteAction" placeholder="Support action (e.g., peer tutoring Thursday)" class="note-input" />
          <button type="submit" class="btn-dark">Save Note</button>
        </div>
        <p id="inlineNoteSuccess" style="display:none; font-size:0.75rem; font-weight:600; color:#0F6B5D;">Check-in saved to advisor log.</p>
      </form>
    </div>
  `;
}

async function submitInlineNote(e, studentId) {
  e.preventDefault();
  const obs = document.getElementById('inlineNoteObs').value.trim();
  const action = document.getElementById('inlineNoteAction').value.trim() || '1-on-1 Advising Check-In';
  if (!obs) return;

  try {
    const res = await apiFetch(`/api/interventions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_id: studentId,
        advisor: 'Faculty Advisor',
        action_type: action,
        notes: obs,
      }),
    });
    if (res.ok) {
      await loadInterventions();
      await loadStats();
      await selectAndPredictStudent(state.selectedStudent);
      const msg = document.getElementById('inlineNoteSuccess');
      if (msg) msg.style.display = 'block';
    }
  } catch (err) {
    console.error(err);
  }
}

// =====================================================================
// 7. MODAL: ASSESS NEW STUDENT OR LOOKUP EXISTING ID
// =====================================================================
function openAssessModal() {
  document.getElementById('assessModal').style.display = 'flex';
}

function closeAssessModal() {
  document.getElementById('assessModal').style.display = 'none';
}

function switchModalMode(mode) {
  document.getElementById('modalTabNewBtn').classList.toggle('active', mode === 'new');
  document.getElementById('modalTabLookupBtn').classList.toggle('active', mode === 'lookup');
  document.getElementById('assessNewForm').style.display = mode === 'new' ? 'flex' : 'none';
  document.getElementById('assessLookupForm').style.display = mode === 'lookup' ? 'flex' : 'none';
}

async function submitNewStudent(e) {
  e.preventDefault();
  const payload = {
    name: document.getElementById('newStuName').value.trim(),
    code_module: document.getElementById('newStuModule').value,
    highest_education: document.getElementById('newStuEdu').value,
    studied_credits: Number(document.getElementById('newStuCredits').value),
    early_active_days: Number(document.getElementById('newStuDays').value),
    early_total_clicks: Number(document.getElementById('newStuClicks').value),
    early_resources_accessed: Number(document.getElementById('newStuResources').value),
    num_of_prev_attempts: Number(document.getElementById('newStuAttempts').value),
  };

  try {
    const res = await apiFetch(`/api/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return;
    const data = await res.json();
    closeAssessModal();
    document.getElementById('newStuName').value = '';
    resetCohortFilters();
    await loadStats();
    selectAndPredictStudent(data.student);
  } catch (err) {
    console.error(err);
  }
}

async function submitLookupStudent(e) {
  e.preventDefault();
  const sid = document.getElementById('lookupStuId').value.trim();
  const mod = document.getElementById('lookupStuMod').value.trim();
  const errEl = document.getElementById('lookupErrorMsg');
  errEl.style.display = 'none';

  try {
    const res = await apiFetch(`/api/predict?id_student=${encodeURIComponent(sid)}&code_module=${encodeURIComponent(mod)}`);
    const data = await res.json();
    if (!res.ok) {
      errEl.textContent = data.error || 'Student record not found.';
      errEl.style.display = 'block';
      return;
    }
    closeAssessModal();
    state.selectedStudent = data.profile;
    state.selectedPrediction = data;
    renderStudentDetailPanel(data);
  } catch (err) {
    errEl.textContent = 'Lookup failed.';
    errEl.style.display = 'block';
  }
}

// =====================================================================
// 8. SLIDE 04: MENTORSHIP PLAYBOOK & INTERVENTIONS LOG
// =====================================================================
function renderMentorshipPlaybook() {
  const stepsGrid = document.getElementById('playbookStepsGrid');
  stepsGrid.innerHTML = MENTORSHIP_STAGES.map(
    (st, idx) => `
    <button type="button" class="step-card-btn ${idx === state.activePlaybookIdx ? 'active' : ''}" onclick="selectPlaybookStage(${idx})">
      <p class="step-num font-mono-tabular">Step ${st.step}</p>
      <p class="step-title">${st.title.replace(/^\d+\.\s*/, '')}</p>
    </button>`
  ).join('');

  const stage = MENTORSHIP_STAGES[state.activePlaybookIdx];
  const detail = document.getElementById('playbookStageDetail');
  detail.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:8px; border-bottom:1px solid #E7E2DA; padding-bottom:14px;">
      <div>
        <h3 class="card-title-display font-display">${stage.title}</h3>
        <p style="font-size:0.75rem; font-weight:600; color:#0F6B5D; margin-top:2px;">Outcome benchmark: ${stage.resolutionRate}</p>
      </div>
      <span style="font-size:0.75rem; font-weight:600; color:#B45309;">Target Window: ${stage.timeframe}</span>
    </div>

    <p class="body-muted">${stage.summary}</p>

    <div class="two-col-cards">
      <div class="white-mini-card">
        <p class="callout-label">Faculty Workflow</p>
        <p style="margin-top:6px; font-size:0.875rem; color:#1A2220;">${stage.teacherAction}</p>
      </div>
      <div class="white-mini-card">
        <p class="callout-label">Student Experience</p>
        <p style="margin-top:6px; font-size:0.875rem; color:#1A2220;">${stage.studentExperience}</p>
      </div>
    </div>

    <div style="border-top:1px solid #E7E2DA; padding-top:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <label for="outreachScriptBox" style="font-size:0.75rem; font-weight:600; color:#1A2220;">Editable Faculty Outreach Message</label>
        <button type="button" id="copyScriptBtn" class="btn-outline-xs" onclick="copyOutreachScript()">Copy Message</button>
      </div>
      <textarea id="outreachScriptBox" rows="3" class="outreach-textarea" oninput="state.outreachText = this.value">${escapeHtml(state.outreachText)}</textarea>
    </div>
  `;
}

function selectPlaybookStage(idx) {
  state.activePlaybookIdx = idx;
  state.outreachText = MENTORSHIP_STAGES[idx].outreachTemplate;
  renderMentorshipPlaybook();
}

async function copyOutreachScript() {
  try {
    await navigator.clipboard.writeText(state.outreachText);
  } catch {}
  const btn = document.getElementById('copyScriptBtn');
  if (btn) {
    btn.textContent = '✓ Copied';
    setTimeout(() => {
      btn.textContent = 'Copy Message';
    }, 2000);
  }
}

function renderMentorshipChart() {
  const el = document.getElementById('mentorshipChartContainer');
  if (!el) return;
  const maxVal = 60;

  el.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:10px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px;">
        <p style="font-size:0.75rem; font-weight:600; color:#1A2220;">Weekly Early Flags vs. Resolved Mentoring Cases</p>
        <div style="display:flex; gap:14px; font-size:0.75rem; color:#52605C;">
          <span style="display:inline-flex; align-items:center; gap:5px;"><span class="swatch-sq" style="background:#D97706;"></span> New Flags</span>
          <span style="display:inline-flex; align-items:center; gap:5px;"><span class="swatch-sq" style="background:#0F6B5D;"></span> Resolved</span>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:repeat(6, 1fr); align-items:end; gap:10px; border-radius:12px; border:1px solid #E7E2DA; background:#FAF8F5; padding:20px 14px 12px;">
        ${WEEKLY_INTERVENTION_FLOW.map((item) => {
          const fh = Math.round((item.flagged / maxVal) * 105);
          const rh = Math.round((item.resolved / maxVal) * 105);
          return `
            <div style="display:flex; flex-direction:column; align-items:center; gap:6px;">
              <div style="display:flex; align-items:end; gap:5px; height:112px;">
                <div style="display:flex; flex-direction:column; align-items:center; gap:3px;">
                  <span class="font-mono-tabular" style="font-size:10px; color:#52605C;">${item.flagged}</span>
                  <div style="width:14px; height:${fh}px; background:#D97706; border-radius:3px 3px 0 0;"></div>
                </div>
                <div style="display:flex; flex-direction:column; align-items:center; gap:3px;">
                  <span class="font-mono-tabular" style="font-size:10px; color:#52605C;">${item.resolved}</span>
                  <div style="width:14px; height:${rh}px; background:#0F6B5D; border-radius:3px 3px 0 0;"></div>
                </div>
              </div>
              <span class="font-mono-tabular" style="font-size:11px; font-weight:500; color:#52605C;">${item.week}</span>
            </div>`;
        }).join('')}
      </div>
    </div>
  `;
}

async function loadInterventions() {
  try {
    const res = await apiFetch(`/api/interventions`);
    if (!res.ok) return;
    const data = await res.json();
    state.interventions = data.interventions || [];
    renderInterventionsTable();
  } catch (err) {
    console.error('Interventions error:', err);
  }
}

function renderInterventionsTable() {
  const tbody = document.getElementById('interventionsTableBody');
  if (!tbody) return;
  if (!state.interventions.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">No advisor check-ins logged yet. Select a student in Slide 03 to log a note.</td></tr>`;
    return;
  }

  tbody.innerHTML = state.interventions
    .map((item) => {
      const isRes = item.status === 'Resolved';
      return `
      <tr>
        <td class="font-mono-tabular" style="font-size:0.75rem; color:#52605C;">${escapeHtml(item.date)}</td>
        <td class="font-mono-tabular" style="font-weight:600; color:#1A2220;">#${escapeHtml(item.student_id)}</td>
        <td>${escapeHtml(item.advisor)}</td>
        <td><span style="font-size:0.75rem; font-weight:600; color:#0F6B5D;">${escapeHtml(item.action_type)}</span></td>
        <td style="max-width:280px; color:#52605C;">${escapeHtml(item.notes)}</td>
        <td>${isRes ? `<span class="tier-label tier-ok">Resolved</span>` : `<span class="tier-label tier-high">Active</span>`}</td>
        <td>
          ${
            isRes
              ? `<span style="font-size:0.75rem; color:#0F6B5D; font-weight:600;">&#10003; Done</span>`
              : `<button type="button" class="btn-outline-xs" onclick="resolveIntervention('${item.id}')">Resolve</button>`
          }
        </td>
      </tr>`;
    })
    .join('');
}

async function resolveIntervention(id) {
  try {
    const res = await apiFetch(`/api/interventions/${encodeURIComponent(id)}/resolve`, { method: 'POST' });
    if (res.ok) {
      await loadInterventions();
      await loadStats();
    }
  } catch (err) {
    console.error(err);
  }
}

// =====================================================================
// 9. SLIDE 05: MODULE OUTCOMES & RETENTION CURVES
// =====================================================================
function switchOutcomesView(view) {
  state.outcomesView = view;
  document.getElementById('outcomesTabCurve').classList.toggle('active', view === 'retention');
  document.getElementById('outcomesTabModules').classList.toggle('active', view === 'modules');
  renderOutcomesChart();
}

function renderOutcomesSection() {
  renderOutcomesChart();
  renderOutcomesTable();
}

function renderOutcomesChart() {
  const box = document.getElementById('outcomesChartBox');
  if (!box || !state.analytics) return;

  if (state.outcomesView === 'modules') {
    const mods = state.analytics.modules || [];
    box.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:14px;">
        <p style="font-size:0.75rem; font-weight:600; color:#1A2220;">Retention Rate vs. At-Risk Share Across Course Modules</p>
        ${mods
          .map(
            (m) => `
          <div style="display:flex; flex-direction:column; gap:5px;">
            <div style="display:flex; justify-content:space-between; font-size:0.75rem;">
              <span style="font-weight:600; color:#1A2220;">Module ${m.code_module}</span>
              <span class="font-mono-tabular" style="color:#52605C;">
                <strong style="color:#0F6B5D;">${m.retention_rate}% retained</strong> &middot; ${m.risk_rate}% at-risk (${m.total.toLocaleString()} students)
              </span>
            </div>
            <div style="position:relative; height:10px; width:100%; border-radius:9999px; background:#ECE7DF; overflow:hidden;">
              <div style="height:100%; width:${m.retention_rate}%; background:#0F6B5D; border-radius:9999px;"></div>
            </div>
          </div>`
          )
          .join('')}
      </div>
    `;
    return;
  }

  // Engagement Retention Curve SVG
  const trend = state.analytics.engagement_trend || [];
  if (!trend.length) return;
  const activeIdx = Math.min(state.hoveredOutcomeIdx, trend.length - 1);
  const active = trend[activeIdx];

  const cw = 540;
  const ch = 205;
  const padX = 42;
  const padY = 24;
  const iw = cw - padX * 2;
  const ih = ch - padY * 2;

  const retCoords = trend.map((d, i) => ({
    x: padX + (i / Math.max(1, trend.length - 1)) * iw,
    y: padY + ((100 - Number(d.retention_rate)) / 100) * ih,
  }));
  const riskCoords = trend.map((d, i) => ({
    x: padX + (i / Math.max(1, trend.length - 1)) * iw,
    y: padY + ((100 - Number(d.risk_rate)) / 100) * ih,
  }));

  box.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:12px;">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px;">
        <p class="font-mono-tabular" style="font-size:0.75rem; color:#52605C;">
          ${active.days_bucket}: <strong style="color:#0F6B5D;">${active.retention_rate}%</strong> retention vs <strong style="color:#C2410C;">${active.risk_rate}%</strong> risk (${active.total.toLocaleString()} students)
        </p>
        <div style="display:flex; gap:14px; font-size:0.75rem; color:#52605C;">
          <span style="display:inline-flex; align-items:center; gap:5px;"><span class="swatch-sq" style="background:#0F6B5D;"></span> Pass / Retained</span>
          <span style="display:inline-flex; align-items:center; gap:5px;"><span class="swatch-sq" style="background:#A8A29E;"></span> At-Risk Share</span>
        </div>
      </div>

      <svg viewBox="0 0 ${cw} ${ch}" style="width:100%;" role="img" aria-label="Engagement retention curve">
        ${[0, 25, 50, 75, 100]
          .map((t) => {
            const y = padY + ((100 - t) / 100) * ih;
            return `<g><line x1="${padX}" y1="${y}" x2="${cw - padX}" y2="${y}" stroke="#E7E2DA" stroke-dasharray="3 3" /><text x="${padX - 8}" y="${y + 4}" text-anchor="end" fill="#6E7A76" font-size="10">${t}%</text></g>`;
          })
          .join('')}
        <polyline fill="none" stroke="#A8A29E" stroke-width="2.2" stroke-dasharray="5 4" points="${riskCoords.map((p) => `${p.x},${p.y}`).join(' ')}" />
        <polyline fill="none" stroke="#0F6B5D" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${retCoords.map((p) => `${p.x},${p.y}`).join(' ')}" />
        ${retCoords
          .map(
            (pt, i) => `
          <g style="cursor:pointer;" onmouseenter="setOutcomeHover(${i})">
            <rect x="${pt.x - 24}" y="${padY}" width="48" height="${ih}" fill="transparent" />
            <circle cx="${pt.x}" cy="${pt.y}" r="${activeIdx === i ? 5 : 3.5}" fill="#0F6B5D" stroke="#FFFFFF" stroke-width="1.5" />
            <circle cx="${riskCoords[i].x}" cy="${riskCoords[i].y}" r="3" fill="#A8A29E" />
            <text x="${pt.x}" y="${ch - 4}" text-anchor="middle" font-size="10" font-weight="${activeIdx === i ? '600' : '400'}" fill="${activeIdx === i ? '#0F6B5D' : '#6E7A76'}">${trend[i].days_bucket}</text>
          </g>`
          )
          .join('')}
      </svg>
    </div>
  `;
}

function setOutcomeHover(idx) {
  state.hoveredOutcomeIdx = idx;
  renderOutcomesChart();
}

function renderOutcomesTable() {
  const tbody = document.getElementById('outcomesModuleTableBody');
  const mods = (state.analytics && state.analytics.modules) || [];
  if (!tbody || !mods.length) return;

  tbody.innerHTML = mods
    .map(
      (m) => `
    <tr>
      <td style="font-weight:600; color:#1A2220;">Module ${m.code_module}</td>
      <td class="text-right font-mono-tabular" style="color:#52605C;">${m.total.toLocaleString()}</td>
      <td class="text-right font-mono-tabular" style="color:#52605C;">${m.avg_clicks}</td>
      <td class="text-right font-mono-tabular" style="color:#1A2220;">${m.avg_days} d</td>
      <td class="text-right font-mono-tabular" style="color:#B45309; font-weight:500;">${m.at_risk.toLocaleString()}</td>
      <td class="text-right font-mono-tabular" style="color:#0F6B5D; font-weight:600;">${m.retention_rate}%</td>
    </tr>`
    )
    .join('');
}

// =====================================================================
// 10. SLIDE 06: CSV EXPORT & DEPARTMENT WALKTHROUGH
// =====================================================================
function exportCohortCsv() {
  const params = new URLSearchParams({
    tier: state.cohortTier,
    module: state.cohortModule,
  });
  const link = document.createElement('a');
  link.href = `${API_BASE}/api/students/export.csv?${params.toString()}`;
  link.download = 'student-academic-support-cohort.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function submitWalkthrough(e) {
  e.preventDefault();
  const facultyName = document.getElementById('wtFacultyName').value.trim();
  const email = document.getElementById('wtEmail').value.trim();
  const department = document.getElementById('wtDepartment').value;
  const errEl = document.getElementById('wtErrorMsg');
  const btn = document.getElementById('wtSubmitBtn');

  errEl.style.display = 'none';
  if (facultyName.length < 2) {
    errEl.textContent = 'Please enter your full name.';
    errEl.style.display = 'block';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errEl.textContent = 'Please enter a valid institutional email address.';
    errEl.style.display = 'block';
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Submitting...';

  try {
    const res = await apiFetch(`/api/walkthrough`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ facultyName, email, department }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Submission failed');

    document.getElementById('walkthroughFormContainer').innerHTML = `
      <div class="stack-md" style="padding:20px 0;">
        <div class="tier-label tier-ok" style="font-size:1.125rem;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          <span class="font-display" style="color:#1A2220;">Onboarding Kit Reserved</span>
        </div>
        <p class="body-muted">
          Thank you, <strong style="color:#1A2220;">${escapeHtml(facultyName)}</strong>. A setup guide for
          <strong style="color:#1A2220;">${escapeHtml(department)}</strong> has been prepared for
          <span class="font-mono-tabular" style="color:#1A2220;">${escapeHtml(email)}</span>.
        </p>
        <div style="display:flex; gap:10px; padding-top:8px;">
          <button type="button" class="btn-outline btn-sm-pad" onclick="resetWalkthroughForm()">Submit Another Request</button>
          <button type="button" class="btn-primary btn-sm-pad" onclick="selectSlide(0)">Back to Slide 01</button>
        </div>
      </div>
    `;
  } catch (err) {
    errEl.textContent = err.message;
    errEl.style.display = 'block';
    btn.disabled = false;
    btn.textContent = 'Request Onboarding Kit';
  }
}

function resetWalkthroughForm() {
  window.location.reload();
}

// =====================================================================
// UTILITIES
// =====================================================================
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
