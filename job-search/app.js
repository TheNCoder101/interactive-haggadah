/* =====================================================
   Application State
   ===================================================== */
const STATE = {
  resumeText: '',
  resumeBase64: null,
  resumeMimeType: null,
  resumeAnalysis: null,

  preferences: {
    role: '',
    location: '',
    workType: [],
    jobType: [],
    salary: '',
    experienceLevel: '',
  },

  jobQueue: [],
  likedJobs: [],
  skippedJobs: [],
  totalSwiped: 0,

  drag: {
    active: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    cardEl: null,
  },

  isFetching: false,
  inputMode: 'paste',
};

/* =====================================================
   Screen Management
   ===================================================== */
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('screen--active'));
  document.getElementById(screenId).classList.add('screen--active');

  const showHeader = ['screenPrefs', 'screenSwipe', 'screenLiked'].includes(screenId);
  document.getElementById('appHeader').classList.toggle('header--visible', showHeader);

  window.scrollTo(0, 0);
}

/* =====================================================
   Screen 1 — Resume Input
   ===================================================== */
function switchInputMode(mode) {
  STATE.inputMode = mode;
  document.getElementById('inputPaste').classList.toggle('input-area--hidden', mode !== 'paste');
  document.getElementById('inputFile').classList.toggle('input-area--hidden', mode !== 'file');
  document.getElementById('togglePaste').classList.toggle('toggle-btn--active', mode === 'paste');
  document.getElementById('toggleFile').classList.toggle('toggle-btn--active', mode === 'file');
  clearError('resumeError');
}

function initFileUpload() {
  const fileInput = document.getElementById('fileInput');
  const dropZone = document.getElementById('fileDropZone');

  fileInput.addEventListener('change', () => {
    if (fileInput.files[0]) handleFileSelect(fileInput.files[0]);
  });

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer?.files[0];
    if (file) handleFileSelect(file);
  });
}

function handleFileSelect(file) {
  clearError('resumeError');

  if (file.type !== 'application/pdf') {
    showError('resumeError', 'Please upload a PDF file.');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    showError('resumeError', 'File is too large. Maximum size is 5MB.');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    // Convert ArrayBuffer to base64
    const bytes = new Uint8Array(e.target.result);
    let binary = '';
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    STATE.resumeBase64 = btoa(binary);
    STATE.resumeMimeType = 'application/pdf';
    document.getElementById('fileSelected').textContent = `✓ ${file.name}`;
  };
  reader.onerror = () => {
    showError('resumeError', 'Could not read file. Try pasting your resume text instead.');
  };
  reader.readAsArrayBuffer(file);
}

async function handleAnalyzeClick() {
  clearError('resumeError');

  const textarea = document.getElementById('resumeTextarea');

  if (STATE.inputMode === 'paste') {
    const text = textarea.value.trim();
    if (!text) {
      showError('resumeError', 'Please paste your resume text first.');
      return;
    }
    STATE.resumeText = text;
    STATE.resumeBase64 = null;
  } else {
    if (!STATE.resumeBase64) {
      showError('resumeError', 'Please select a PDF file first.');
      return;
    }
    STATE.resumeText = '';
  }

  const btn = document.getElementById('btnAnalyze');
  btn.disabled = true;
  btn.textContent = 'Analyzing...';

  try {
    const payload =
      STATE.resumeBase64
        ? { resumeBase64: STATE.resumeBase64, mimeType: STATE.resumeMimeType }
        : { resumeText: STATE.resumeText };

    STATE.resumeAnalysis = await apiAnalyzeResume(payload);
    renderResumeSummary();
    prefillPreferences();
    showScreen('screenPrefs');
  } catch (err) {
    showError('resumeError', err.message || 'Failed to analyze resume. Please try again.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Analyze Resume →';
  }
}

/* =====================================================
   Screen 2 — Preferences
   ===================================================== */
function renderResumeSummary() {
  const a = STATE.resumeAnalysis;
  const initial = (a.name || 'U')[0].toUpperCase();
  const skills = (a.skills || []).slice(0, 8);

  document.getElementById('resumeSummaryCard').innerHTML = `
    <div class="summary-inner">
      <div class="summary-avatar">${initial}</div>
      <div class="summary-info">
        <div class="summary-name">${esc(a.name || 'Your Profile')}</div>
        <div class="summary-title">${esc(a.currentTitle || '')}</div>
        ${a.yearsOfExperience ? `<div class="summary-exp">${a.yearsOfExperience} years experience</div>` : ''}
      </div>
    </div>
    ${skills.length > 0 ? `
    <div class="summary-skills">
      ${skills.map((s) => `<span class="summary-skill">${esc(s)}</span>`).join('')}
    </div>` : ''}
  `;
}

function prefillPreferences() {
  const a = STATE.resumeAnalysis;
  if (a.currentTitle) {
    document.getElementById('prefRole').value = a.currentTitle;
  }
}

function initPillGroups() {
  document.querySelectorAll('.pill-group').forEach((group) => {
    const multi = group.dataset.multi === 'true';
    group.querySelectorAll('.pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        if (!multi) {
          group.querySelectorAll('.pill').forEach((p) => p.classList.remove('pill--selected'));
        }
        pill.classList.toggle('pill--selected');
      });
    });
  });
}

function readPrefsForm() {
  STATE.preferences.role = document.getElementById('prefRole').value.trim();
  STATE.preferences.location = document.getElementById('prefLocation').value.trim();
  STATE.preferences.workType = getSelectedPills('prefWorkType');
  STATE.preferences.jobType = getSelectedPills('prefJobType');
  STATE.preferences.salary = getSelectedPills('prefSalary')[0] || '';
  STATE.preferences.experienceLevel = getSelectedPills('prefExperience')[0] || '';
}

function getSelectedPills(groupId) {
  return Array.from(
    document.querySelectorAll(`#${groupId} .pill--selected`)
  ).map((p) => p.dataset.value);
}

async function handleFindJobsClick() {
  readPrefsForm();

  if (!STATE.preferences.role && !STATE.resumeAnalysis?.currentTitle) {
    showError('prefsError', 'Please enter a desired role.');
    return;
  }
  clearError('prefsError');

  showScreen('screenLoading');
  startLoadingAnimation();

  try {
    const jobs = await apiSearchJobs(10);
    if (!Array.isArray(jobs) || jobs.length === 0) {
      throw new Error('No jobs found for your profile. Try broadening your preferences.');
    }
    STATE.jobQueue = jobs;
    updateStats();
    showScreen('screenSwipe');
    renderCardStack();
  } catch (err) {
    showScreen('screenPrefs');
    showError('prefsError', err.message || 'Job search failed. Please try again.');
  }
}

/* =====================================================
   Screen 3 — Loading Animation
   ===================================================== */
function startLoadingAnimation() {
  const steps = ['lstep1', 'lstep2', 'lstep3'];
  steps.forEach((id) => {
    const el = document.getElementById(id);
    el.classList.remove('step--active', 'step--done');
    el.querySelector('.lstep-icon').textContent = '○';
  });

  function activateStep(index) {
    if (index > 0) {
      const prev = document.getElementById(steps[index - 1]);
      prev.classList.remove('step--active');
      prev.classList.add('step--done');
      prev.querySelector('.lstep-icon').textContent = '✓';
    }
    if (index < steps.length) {
      document.getElementById(steps[index]).classList.add('step--active');
    }
  }

  activateStep(0);
  setTimeout(() => activateStep(1), 2000);
  setTimeout(() => activateStep(2), 4000);
}

/* =====================================================
   Card Rendering
   ===================================================== */
function createCardElement(job) {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.jobId = job.id;

  const workTypeClass = `work-type--${(job.workType || 'onsite').toLowerCase()}`;
  const initial = (job.company || '?')[0].toUpperCase();
  const highlights = (job.highlights || []).slice(0, 4);
  const skills = (job.skills || []).slice(0, 6);

  card.innerHTML = `
    <div class="card-header">
      <div class="company-logo">${esc(initial)}</div>
      <div class="card-title-block">
        <h2 class="card-job-title">${esc(job.title || 'Job Title')}</h2>
        <p class="card-company">${esc(job.company || '')}</p>
        <p class="card-location">${esc(job.location || '')}</p>
      </div>
      <span class="work-type-badge ${workTypeClass}">${esc(job.workType || '')}</span>
    </div>

    <div class="card-match">
      <div class="match-label">
        <span>Match score</span>
        <span class="match-pct">${job.matchScore || 0}%</span>
      </div>
      <div class="match-bar">
        <div class="match-fill" style="width: ${job.matchScore || 0}%"></div>
      </div>
    </div>

    <div class="card-salary">${esc(job.salaryRange || 'Salary not listed')}</div>

    <ul class="card-highlights">
      ${highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
    </ul>

    <div class="card-skills">
      ${skills.map((s) => `<span class="skill-tag">${esc(s)}</span>`).join('')}
    </div>

    ${job.applicationUrl ? `<a class="card-apply" href="${esc(safeUrl(job.applicationUrl))}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">View Job Posting →</a>` : ''}

    <div class="card-overlay card-overlay--yes">SAVE</div>
    <div class="card-overlay card-overlay--no">SKIP</div>
  `;

  return card;
}

function renderCardStack() {
  const stack = document.getElementById('cardStack');
  stack.innerHTML = '';

  if (STATE.jobQueue.length === 0) {
    if (STATE.isFetching) {
      stack.innerHTML = `
        <div class="card-empty">
          <div class="card-empty-icon">🔍</div>
          <p>Finding more matches...</p>
        </div>`;
    } else if (STATE.totalSwiped === 0) {
      // Came from preferences but got 0 jobs somehow — shouldn't happen, but safety net
      stack.innerHTML = `
        <div class="card-empty">
          <div class="card-empty-icon">🤔</div>
          <p>No matching jobs found.</p>
          <button onclick="showScreen('screenPrefs')" style="
            margin-top:12px;padding:8px 18px;background:var(--brand);color:white;
            border-radius:8px;font-weight:600;font-size:.875rem;border:none;cursor:pointer;">
            ← Adjust Preferences
          </button>
        </div>`;
    } else {
      stack.innerHTML = `
        <div class="card-empty">
          <div class="card-empty-icon">🎉</div>
          <p>You've seen all available jobs!</p>
          <p style="font-size:.8rem;color:var(--text-muted);margin-top:4px">Check your saved jobs above</p>
        </div>`;
    }
    return;
  }

  // Render back card first (z-index 1), then front card (z-index 2)
  if (STATE.jobQueue.length > 1) {
    const backCard = createCardElement(STATE.jobQueue[1]);
    backCard.classList.add('card--back');
    stack.appendChild(backCard);
  }

  const frontCard = createCardElement(STATE.jobQueue[0]);
  frontCard.classList.add('card--front');
  stack.appendChild(frontCard);
  attachDragListeners(frontCard);
}

/* =====================================================
   Drag / Swipe System
   ===================================================== */
function getPointerX(e) {
  return e.type.startsWith('touch') ? e.touches[0].clientX : e.clientX;
}

function attachDragListeners(card) {
  card.addEventListener('mousedown', onDragStart);
  card.addEventListener('touchstart', onDragStart, { passive: true });
}

function onDragStart(e) {
  // Don't hijack clicks on the apply link
  if (e.target.closest('.card-apply')) return;

  STATE.drag.active = true;
  STATE.drag.startX = getPointerX(e);
  STATE.drag.currentX = 0;
  STATE.drag.cardEl = e.currentTarget;

  document.addEventListener('mousemove', onDragMove);
  document.addEventListener('mouseup', onDragEnd);
  document.addEventListener('touchmove', onDragMove, { passive: false });
  document.addEventListener('touchend', onDragEnd);
}

function onDragMove(e) {
  if (!STATE.drag.active) return;
  if (e.type === 'touchmove') e.preventDefault();

  const dx = getPointerX(e) - STATE.drag.startX;
  STATE.drag.currentX = dx;

  const card = STATE.drag.cardEl;
  const rotate = dx * 0.08;
  card.style.transform = `translateX(${dx}px) rotate(${rotate}deg)`;

  const ratio = Math.min(Math.abs(dx) / 150, 1);
  const yesOverlay = card.querySelector('.card-overlay--yes');
  const noOverlay = card.querySelector('.card-overlay--no');

  if (dx > 0) {
    yesOverlay.style.opacity = ratio;
    noOverlay.style.opacity = 0;
  } else {
    noOverlay.style.opacity = ratio;
    yesOverlay.style.opacity = 0;
  }
}

function onDragEnd() {
  if (!STATE.drag.active) return;
  STATE.drag.active = false;

  document.removeEventListener('mousemove', onDragMove);
  document.removeEventListener('mouseup', onDragEnd);
  document.removeEventListener('touchmove', onDragMove);
  document.removeEventListener('touchend', onDragEnd);

  const dx = STATE.drag.currentX;
  const card = STATE.drag.cardEl;
  const THRESHOLD = 120;

  if (dx > THRESHOLD) {
    confirmSwipe('right', card);
  } else if (dx < -THRESHOLD) {
    confirmSwipe('left', card);
  } else {
    // Snap back
    card.style.transition = 'transform 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    card.style.transform = '';
    card.querySelector('.card-overlay--yes').style.opacity = 0;
    card.querySelector('.card-overlay--no').style.opacity = 0;
    setTimeout(() => {
      card.style.transition = '';
    }, 250);
  }
}

function confirmSwipe(direction, card) {
  if (STATE.jobQueue.length === 0) return;

  const job = STATE.jobQueue[0];

  if (direction === 'right') {
    STATE.likedJobs.push(job);
    card.classList.add('card--fly-right');
    card.querySelector('.card-overlay--yes').style.opacity = 1;
  } else {
    STATE.skippedJobs.push(job);
    card.classList.add('card--fly-left');
    card.querySelector('.card-overlay--no').style.opacity = 1;
  }

  STATE.totalSwiped++;
  updateStats();

  card.addEventListener('animationend', () => {
    card.remove();
    STATE.jobQueue.shift();
    updateStats();
    renderCardStack();
    if (STATE.jobQueue.length < 3 && !STATE.isFetching) {
      prefetchMoreJobs();
    }
  }, { once: true });
}

/* =====================================================
   Queue Management & Prefetch
   ===================================================== */
async function prefetchMoreJobs() {
  STATE.isFetching = true;
  document.getElementById('statFetching').style.display = 'inline';

  try {
    const jobs = await apiSearchJobs(3);
    STATE.jobQueue.push(...jobs);
    updateStats();
    // Re-render if stack was empty while waiting
    const stack = document.getElementById('cardStack');
    if (stack.querySelector('.card-empty')) {
      renderCardStack();
    }
  } catch (err) {
    console.error('Prefetch error:', err);
    showErrorBanner('Could not load more jobs. Will try again on next swipe.');
  } finally {
    STATE.isFetching = false;
    document.getElementById('statFetching').style.display = 'none';
    updateStats();
  }
}

/* =====================================================
   Stats Update
   ===================================================== */
function updateStats() {
  document.getElementById('queueCount').textContent = STATE.jobQueue.length;
  document.getElementById('swipeLikedCount').textContent = STATE.likedJobs.length;
  document.getElementById('likedCount').textContent = STATE.likedJobs.length;
}

/* =====================================================
   Screen 5 — Liked Jobs
   ===================================================== */
function renderLikedJobs() {
  const list = document.getElementById('likedList');
  const empty = document.getElementById('likedEmpty');
  document.getElementById('likedListCount').textContent = STATE.likedJobs.length;

  if (STATE.likedJobs.length === 0) {
    list.innerHTML = '';
    empty.style.display = 'flex';
    return;
  }

  empty.style.display = 'none';
  list.innerHTML = STATE.likedJobs
    .map(
      (job) => `
    <div class="liked-card">
      <div class="liked-card-logo">${esc((job.company || '?')[0].toUpperCase())}</div>
      <div class="liked-card-info">
        <div class="liked-card-title">${esc(job.title || '')}</div>
        <div class="liked-card-company">${esc(job.company || '')} · ${esc(job.location || '')}</div>
        <div class="liked-card-meta">
          <span class="tag tag--type">${esc(job.jobType || '')}</span>
          <span class="tag tag--work">${esc(job.workType || '')}</span>
          <span class="liked-card-salary">${esc(job.salaryRange || '')}</span>
        </div>
      </div>
      <div class="liked-card-right">
        <div class="liked-card-score">${job.matchScore || 0}%</div>
        ${job.applicationUrl ? `<a class="liked-card-apply" href="${esc(safeUrl(job.applicationUrl))}" target="_blank" rel="noopener noreferrer">Apply →</a>` : ''}
      </div>
    </div>
  `
    )
    .join('');
}

/* =====================================================
   API Calls
   ===================================================== */
async function apiAnalyzeResume(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30_000);
  try {
    const res = await fetch('/api/analyze-resume', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to analyze resume');
    }
    return res.json();
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Analysis timed out. Please try again.');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function apiSearchJobs(count = 10) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90_000);
  try {
    const res = await fetch('/api/search-jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resumeAnalysis: STATE.resumeAnalysis,
        preferences: STATE.preferences,
        likedJobs: STATE.likedJobs.slice(-10),
        skippedJobs: STATE.skippedJobs.slice(-10),
        count,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Job search failed');
    }
    return res.json();
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('Job search timed out. Please try again.');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/* =====================================================
   Utilities
   ===================================================== */
function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function safeUrl(url) {
  if (typeof url !== 'string') return '#';
  const trimmed = url.trim();
  return trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : '#';
}

function showError(elementId, message) {
  const el = document.getElementById(elementId);
  if (el) el.textContent = message;
}

function clearError(elementId) {
  const el = document.getElementById(elementId);
  if (el) el.textContent = '';
}

function showErrorBanner(message) {
  const banner = document.createElement('div');
  banner.style.cssText = `
    position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
    background: #1f2937; color: white; padding: 12px 20px; border-radius: 10px;
    font-size: .875rem; font-weight: 500; z-index: 9999;
    box-shadow: 0 4px 16px rgba(0,0,0,.2); max-width: calc(100vw - 40px);
    text-align: center;
  `;
  banner.textContent = message;
  document.body.appendChild(banner);
  setTimeout(() => banner.remove(), 5000);
}

/* =====================================================
   Initialization
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initFileUpload();
  initPillGroups();

  document.getElementById('btnYes').addEventListener('click', () => {
    const card = document.querySelector('#cardStack .card--front');
    if (card && !STATE.drag.active) confirmSwipe('right', card);
  });

  document.getElementById('btnNo').addEventListener('click', () => {
    const card = document.querySelector('#cardStack .card--front');
    if (card && !STATE.drag.active) confirmSwipe('left', card);
  });

  document.getElementById('btnShowLiked').addEventListener('click', () => {
    renderLikedJobs();
    showScreen('screenLiked');
  });
});
