/* =====================================================
   CAMPUS JOB BOARD — jobs.js  (Browse Jobs Page)
   ===================================================== */

'use strict';

// ── DOM refs ──────────────────────────────────────────
const searchInput   = document.getElementById('search-input');
const searchClear   = document.getElementById('search-clear');
const sortSelect    = document.getElementById('sort-select');
const jobsGrid      = document.getElementById('jobs-grid');
const noResults     = document.getElementById('no-results');
const countNum      = document.getElementById('count-num');
const clearAllBtn   = document.getElementById('clear-all');
const applyFiltersBtn = document.getElementById('apply-filters');
const mobileFilterBtn = document.getElementById('mobile-filter-btn');
const sidebar       = document.getElementById('sidebar');
const overlay       = document.getElementById('sidebar-overlay');
const filterBadge   = document.getElementById('filter-badge');
const activeFiltersEl = document.getElementById('active-filters');
const afTags        = document.getElementById('af-tags');
const viewGrid      = document.getElementById('view-grid');
const viewList      = document.getElementById('view-list');
const btnReset      = document.getElementById('btn-reset');
const hoursMin      = document.getElementById('hours-min');
const hoursMax      = document.getElementById('hours-max');
const hoursFill     = document.getElementById('hours-fill');
const hoursVal      = document.getElementById('hours-val');
const salaryMin     = document.getElementById('salary-min');
const salaryMax     = document.getElementById('salary-max');
const salaryFill    = document.getElementById('salary-fill');
const salaryVal     = document.getElementById('salary-val');
const skillsSearch  = document.getElementById('skills-search');

// All job cards from DOM
const allCards = Array.from(document.querySelectorAll('.job-card[data-dept]'));

// ── API BASE URL ──────────────────────────────────────────
const API_BASE = 'http://localhost:3001/api';

// ── Inject posted jobs (from MongoDB, fallback to localStorage) ───
async function injectPostedJobs() {
  let posted = [];

  try {
    const res  = await fetch(`${API_BASE}/jobs`);
    const data = await res.json();
    if (data.success && Array.isArray(data.data)) {
      posted = data.data;
    }
  } catch {
    // Server not running — fall back to localStorage
    posted = JSON.parse(localStorage.getItem('cjb-posted-jobs') || '[]');
  }

  if (posted.length === 0) return;

  const deptGradients = {
    'Computer Science':   'linear-gradient(135deg,#2563EB,#14B8A6)',
    'Business & Marketing': 'linear-gradient(135deg,#14B8A6,#06B6D4)',
    'Library Services':   'linear-gradient(135deg,#F59E0B,#FBBF24)',
    'Academic Support':   'linear-gradient(135deg,#8B5CF6,#A78BFA)',
    'Student Affairs':    'linear-gradient(135deg,#10B981,#34D399)',
    'Engineering':        'linear-gradient(135deg,#EF4444,#F87171)',
    'Health & Wellness':  'linear-gradient(135deg,#EC4899,#F472B6)',
  };
  const deptInitials = {
    'Computer Science':   'CS',
    'Business & Marketing': 'MK',
    'Library Services':   'LB',
    'Academic Support':   'AS',
    'Student Affairs':    'SA',
    'Engineering':        'EN',
    'Health & Wellness':  'HW',
  };

  posted.forEach((job, idx) => {
    const skills   = (job.skills || []).slice(0, 3);
    const bgGrad   = deptGradients[job.dept] || 'linear-gradient(135deg,#2563EB,#3B82F6)';
    const initials = deptInitials[job.dept]  || 'JB';
    const cardId   = `jc-posted-${job._id || idx}`;
    const applyId  = `apply-${cardId}`;

    const skillChips = skills.map(s => `<span class="skill-chip">${s}</span>`).join('');

    const article = document.createElement('article');
    article.className = 'job-card';
    article.id = cardId;
    article.dataset.dept   = job.dept   || 'Computer Science';
    article.dataset.type   = job.type   || 'Part-time';
    article.dataset.hours  = job.hours  || 10;
    article.dataset.salary = job.salary || 12;
    article.dataset.skills = skills.join(',');

    article.innerHTML = `
      <div class="new-chip" style="background:${bgGrad}">✨ Newly Posted</div>
      <div class="jc-top">
        <div class="jc-dept-logo" style="background:${bgGrad}">${initials}</div>
        <div class="jc-badges">
          <span class="badge-open">● Open</span>
          <span class="badge-type">${job.type || 'Part-time'}</span>
        </div>
        <button class="bookmark-btn" data-id="${cardId}" aria-label="Bookmark job">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
        </button>
      </div>
      <div class="jc-body">
        <h2 class="jc-title">${job.title}</h2>
        <div class="jc-dept-name">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
          ${job.dept} Department
        </div>
        <div class="jc-meta">
          <div class="jc-meta-item">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            ${job.hours} hrs / week
          </div>
          <div class="jc-meta-item salary">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            $${job.salary} / hour
          </div>
        </div>
        <div class="jc-skills">${skillChips}</div>
      </div>
      <div class="jc-footer">
        <span class="jc-posted">${job.postedTime || 'Just Posted'}</span>
        <a href="#" class="btn-apply-card" id="${applyId}">Apply Now</a>
      </div>
    `;

    jobsGrid.insertBefore(article, jobsGrid.firstChild);
    allCards.unshift(article);
  });

  // Re-init count & bind new apply buttons
  countNum.textContent = allCards.length;
  bindNewApplyButtons();
  restoreSavedBookmarks();
}

// Trigger async inject and then re-run filters
injectPostedJobs().then(() => filterAndRender());


// ── State ─────────────────────────────────────────────
const state = {
  search: '',
  depts: new Set(),
  skills: new Set(),
  type: '',
  hoursMin: 1,
  hoursMax: 25,
  salaryMin: 8,
  salaryMax: 22,
  sort: 'recent',
};

// ── Navbar scroll ─────────────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  nav && nav.classList.toggle('scrolled', window.scrollY > 10);
});

// ── Hamburger ─────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');
hamburger && hamburger.addEventListener('click', () => {
  const open = navLinks.style.display === 'flex';
  Object.assign(navLinks.style, {
    display: open ? 'none' : 'flex',
    flexDirection: 'column',
    position: 'absolute',
    top: '60px', left: 0, right: 0,
    background: 'white',
    padding: '16px 24px',
    boxShadow: '0 10px 30px rgba(0,0,0,.1)',
    borderTop: '1px solid #E2E8F0',
    zIndex: 999,
  });
});

// ── Filter Groups (accordion) ─────────────────────────
document.querySelectorAll('.filter-group-toggle').forEach(toggle => {
  toggle.addEventListener('click', () => {
    const targetId = toggle.dataset.target;
    const options  = document.getElementById(targetId);
    const chevron  = toggle.querySelector('.chevron');
    if (!options) return;
    const isOpen = options.classList.contains('open');
    options.classList.toggle('open', !isOpen);
    chevron && chevron.classList.toggle('rotated', isOpen);
  });
});

// ── Search ────────────────────────────────────────────
searchInput.addEventListener('input', () => {
  state.search = searchInput.value.trim().toLowerCase();
  searchClear.style.display = state.search ? 'flex' : 'none';
  filterAndRender();
});

searchClear.addEventListener('click', () => {
  searchInput.value = '';
  state.search = '';
  searchClear.style.display = 'none';
  filterAndRender();
});

// ── Sort ──────────────────────────────────────────────
sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  filterAndRender();
});

// ── Checkboxes (departments & skills) ─────────────────
document.querySelectorAll('.filter-check').forEach(label => {
  label.addEventListener('click', () => {
    const input  = label.querySelector('input');
    const filter = label.dataset.filter;
    const val    = label.dataset.val;
    // Toggle checkbox
    input.checked = !input.checked;
    const set = filter === 'dept' ? state.depts : state.skills;
    input.checked ? set.add(val) : set.delete(val);
  });
});

// ── Radio (job type) ──────────────────────────────────
document.querySelectorAll('.filter-radio').forEach(label => {
  label.addEventListener('click', () => {
    const input = label.querySelector('input');
    input.checked = true;
    state.type = label.dataset.val;
  });
});

// ── Skills text search ────────────────────────────────
skillsSearch && skillsSearch.addEventListener('input', () => {
  const query = skillsSearch.value.toLowerCase();
  document.querySelectorAll('#skills-options .filter-check').forEach(el => {
    const label = el.querySelector('.check-label').textContent.toLowerCase();
    el.style.display = label.includes(query) ? '' : 'none';
  });
});

// ── Range Sliders ─────────────────────────────────────
function updateRange(minEl, maxEl, fillEl, valEl, prefix, suffix) {
  let minV = parseInt(minEl.value);
  let maxV = parseInt(maxEl.value);
  if (minV > maxV) { [minV, maxV] = [maxV, minV]; minEl.value = minV; maxEl.value = maxV; }

  const total = parseInt(minEl.max) - parseInt(minEl.min);
  const left  = ((minV - parseInt(minEl.min)) / total) * 100;
  const right = ((maxV - parseInt(minEl.min)) / total) * 100;
  fillEl.style.left  = left + '%';
  fillEl.style.width = (right - left) + '%';
  valEl.textContent  = `${prefix}${minV}${suffix} – ${prefix}${maxV}${suffix}`;
  return [minV, maxV];
}

[hoursMin, hoursMax].forEach(el => {
  el.addEventListener('input', () => {
    const [mn, mx] = updateRange(hoursMin, hoursMax, hoursFill, hoursVal, '', ' hrs');
    state.hoursMin = mn; state.hoursMax = mx;
  });
});

[salaryMin, salaryMax].forEach(el => {
  el.addEventListener('input', () => {
    const [mn, mx] = updateRange(salaryMin, salaryMax, salaryFill, salaryVal, '$', '');
    state.salaryMin = mn; state.salaryMax = mx;
  });
});

// Initialize range fills
updateRange(hoursMin, hoursMax, hoursFill, hoursVal, '', ' hrs');
updateRange(salaryMin, salaryMax, salaryFill, salaryVal, '$', '');

// ── Salary Presets ────────────────────────────────────
document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const mn = parseInt(btn.dataset.min);
    const mx = parseInt(btn.dataset.max);
    salaryMin.value = mn; salaryMax.value = mx;
    const [a, b2] = updateRange(salaryMin, salaryMax, salaryFill, salaryVal, '$', '');
    state.salaryMin = a; state.salaryMax = b2;
  });
});

// ── Apply Filters ─────────────────────────────────────
applyFiltersBtn.addEventListener('click', () => {
  filterAndRender();
  // Close mobile sidebar if open
  sidebar.classList.remove('open');
  overlay.classList.remove('active');
});

// ── Clear All ─────────────────────────────────────────
function clearAll() {
  // Search
  searchInput.value = ''; state.search = '';
  searchClear.style.display = 'none';

  // Checkboxes
  document.querySelectorAll('.filter-check input').forEach(cb => { cb.checked = false; });
  state.depts.clear(); state.skills.clear();

  // Radio
  document.querySelector('.filter-radio input[type="radio"]').checked = true;
  state.type = '';

  // Ranges
  hoursMin.value = 1; hoursMax.value = 25;
  updateRange(hoursMin, hoursMax, hoursFill, hoursVal, '', ' hrs');
  state.hoursMin = 1; state.hoursMax = 25;

  salaryMin.value = 8; salaryMax.value = 22;
  updateRange(salaryMin, salaryMax, salaryFill, salaryVal, '$', '');
  state.salaryMin = 8; state.salaryMax = 22;

  // Sort
  sortSelect.value = 'recent'; state.sort = 'recent';

  // Presets
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));

  filterAndRender();
}

clearAllBtn.addEventListener('click', clearAll);
btnReset && btnReset.addEventListener('click', () => { clearAll(); noResults.style.display = 'none'; });

// ── View Toggle ───────────────────────────────────────
viewGrid.addEventListener('click', () => {
  jobsGrid.classList.remove('list-view');
  viewGrid.classList.add('active');
  viewList.classList.remove('active');
});
viewList.addEventListener('click', () => {
  jobsGrid.classList.add('list-view');
  viewList.classList.add('active');
  viewGrid.classList.remove('active');
});

// ── Mobile Sidebar ────────────────────────────────────
mobileFilterBtn.addEventListener('click', () => {
  sidebar.classList.add('open');
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
});
overlay.addEventListener('click', () => {
  sidebar.classList.remove('open');
  overlay.classList.remove('active');
  document.body.style.overflow = '';
});

// ── Active Filters Display ────────────────────────────
function renderActiveFilters() {
  const chips = [];

  state.depts.forEach(d => chips.push({ label: d, clear: () => { state.depts.delete(d); document.querySelectorAll(`.filter-check[data-filter="dept"][data-val="${d}"] input`).forEach(i => i.checked = false); } }));
  state.skills.forEach(s => chips.push({ label: s, clear: () => { state.skills.delete(s); document.querySelectorAll(`.filter-check[data-filter="skill"][data-val="${s}"] input`).forEach(i => i.checked = false); } }));
  if (state.type) chips.push({ label: state.type, clear: () => { state.type = ''; document.querySelector('.filter-radio input').checked = true; } });
  if (state.search) chips.push({ label: `"${state.search}"`, clear: () => { state.search = ''; searchInput.value = ''; searchClear.style.display = 'none'; } });

  // Badge count
  const count = chips.length;
  filterBadge.textContent = count;
  filterBadge.style.display = count > 0 ? 'flex' : 'none';

  if (count === 0) { activeFiltersEl.style.display = 'none'; return; }

  afTags.innerHTML = '';
  chips.forEach(chip => {
    const tag = document.createElement('span');
    tag.className = 'af-tag';
    tag.innerHTML = `${chip.label} <button aria-label="Remove filter">×</button>`;
    tag.querySelector('button').addEventListener('click', () => {
      chip.clear(); filterAndRender();
    });
    afTags.appendChild(tag);
  });
  activeFiltersEl.style.display = 'flex';
}

// ── Filter & Sort Logic ───────────────────────────────
function filterAndRender() {
  renderActiveFilters();

  let visible = allCards.filter(card => {
    const dept    = card.dataset.dept;
    const type    = card.dataset.type;
    const hours   = parseInt(card.dataset.hours);
    const salary  = parseInt(card.dataset.salary);
    const skills  = card.dataset.skills.split(',').map(s => s.trim());
    const title   = card.querySelector('.jc-title').textContent.toLowerCase();
    const deptName = card.querySelector('.jc-dept-name').textContent.toLowerCase();

    // Search
    if (state.search) {
      const q = state.search;
      const matchTitle  = title.includes(q);
      const matchDept   = deptName.includes(q);
      const matchSkill  = skills.some(s => s.toLowerCase().includes(q));
      if (!matchTitle && !matchDept && !matchSkill) return false;
    }

    // Dept
    if (state.depts.size > 0 && !state.depts.has(dept)) return false;

    // Skills
    if (state.skills.size > 0) {
      const hasAll = [...state.skills].some(sel => skills.includes(sel));
      if (!hasAll) return false;
    }

    // Type
    if (state.type && type !== state.type) return false;

    // Hours
    if (hours < state.hoursMin || hours > state.hoursMax) return false;

    // Salary
    if (salary < state.salaryMin || salary > state.salaryMax) return false;

    return true;
  });

  // Sort
  visible = sortCards(visible, state.sort);

  // Show/hide cards
  allCards.forEach(card => { card.style.display = 'none'; });
  visible.forEach((card, i) => {
    card.style.display = '';
    card.style.animationDelay = `${i * 50}ms`;
  });

  // Count
  countNum.textContent = visible.length;

  // No results
  noResults.style.display = visible.length === 0 ? 'block' : 'none';
}

function sortCards(cards, method) {
  return [...cards].sort((a, b) => {
    const salA = parseInt(a.dataset.salary);
    const salB = parseInt(b.dataset.salary);
    const hrA  = parseInt(a.dataset.hours);
    const hrB  = parseInt(b.dataset.hours);
    const titA = a.querySelector('.jc-title').textContent;
    const titB = b.querySelector('.jc-title').textContent;
    switch (method) {
      case 'salary-high': return salB - salA;
      case 'salary-low':  return salA - salB;
      case 'hours-low':   return hrA - hrB;
      case 'hours-high':  return hrB - hrA;
      case 'alpha':       return titA.localeCompare(titB);
      default: return 0; // recent — preserve DOM order
    }
  });
}

// ── Bookmark Toggle ───────────────────────────────────
function bindBookmarkButtons() {
  document.querySelectorAll('.bookmark-btn').forEach(btn => {
    if (btn._bookmarkBound) return;
    btn._bookmarkBound = true;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      btn.classList.toggle('saved');
      const id = btn.dataset.id;
      const saved = JSON.parse(localStorage.getItem('cjb-saved') || '[]');
      const idx   = saved.indexOf(id);
      if (idx === -1) saved.push(id); else saved.splice(idx, 1);
      localStorage.setItem('cjb-saved', JSON.stringify(saved));
      showToast(btn.classList.contains('saved') ? '🔖 Job saved!' : 'Removed from saved');
    });
  });
}

function restoreSavedBookmarks() {
  const saved = JSON.parse(localStorage.getItem('cjb-saved') || '[]');
  saved.forEach(id => {
    const btn = document.querySelector(`.bookmark-btn[data-id="${id}"]`);
    if (btn) btn.classList.add('saved');
  });
}

// Bind on initial page load (static cards)
bindBookmarkButtons();
restoreSavedBookmarks();

// ── Apply button — navigate to job details ────────────
function bindNewApplyButtons() {
  document.querySelectorAll('.btn-apply-card').forEach(btn => {
    if (btn._applyBound) return;
    btn._applyBound = true;
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      // Ripple animation
      const ripple = document.createElement('span');
      const rect   = this.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height);
      Object.assign(ripple.style, {
        position: 'absolute', borderRadius: '50%',
        width: size + 'px', height: size + 'px',
        background: 'rgba(255,255,255,0.3)',
        left: (e.clientX - rect.left - size / 2) + 'px',
        top:  (e.clientY - rect.top  - size / 2) + 'px',
        transform: 'scale(0)', animation: 'ripple .5s linear',
        pointerEvents: 'none',
      });
      if (!document.getElementById('ripple-css')) {
        const s = document.createElement('style');
        s.id = 'ripple-css';
        s.textContent = '@keyframes ripple{to{transform:scale(2.5);opacity:0}}';
        document.head.appendChild(s);
      }
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 500);
      // Store context for the job-details page
      const card = this.closest('.job-card');
      if (card) {
        const jobTitle  = card.querySelector('.jc-title')     ? card.querySelector('.jc-title').textContent.trim()     : '';
        const jobDept   = card.querySelector('.jc-dept-name') ? card.querySelector('.jc-dept-name').textContent.trim() : '';
        const jobHours  = card.dataset.hours  || '';
        const jobSalary = card.dataset.salary || '';
        const jobType   = card.dataset.type   || '';
        const jobSkills = card.dataset.skills || '';
        sessionStorage.setItem('cjb-selected-job', JSON.stringify({
          title: jobTitle, dept: jobDept, hours: jobHours,
          salary: jobSalary, type: jobType, skills: jobSkills
        }));
      }
      showToast('🚀 Opening job details…');
      setTimeout(() => { window.location.href = 'job-details.html'; }, 400);
    });
  });
}

// Bind on initial page load (static cards)
bindNewApplyButtons();

// ── Toast Notification ────────────────────────────────
function showToast(msg) {
  let toast = document.getElementById('cjb-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'cjb-toast';
    Object.assign(toast.style, {
      position: 'fixed', bottom: '28px', right: '28px',
      background: '#0F172A', color: 'white',
      padding: '12px 22px', borderRadius: '12px',
      fontSize: '.88rem', fontWeight: '600',
      fontFamily: 'Poppins, sans-serif',
      boxShadow: '0 10px 40px rgba(0,0,0,.25)',
      zIndex: '9999', transition: 'all .3s ease',
      transform: 'translateY(80px)', opacity: '0',
    });
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.transform = 'translateY(0)';
  toast.style.opacity = '1';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.style.transform = 'translateY(80px)';
    toast.style.opacity = '0';
  }, 2500);
}

// ── Pagination (UI only) ──────────────────────────────
document.querySelectorAll('.page-btn[data-page]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.page-btn[data-page]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('prev-page').disabled = btn.dataset.page === '1';
    window.scrollTo({ top: document.getElementById('jobs-layout').offsetTop - 90, behavior: 'smooth' });
  });
});

document.getElementById('next-page').addEventListener('click', () => {
  const activePage = document.querySelector('.page-btn.active[data-page]');
  const next = activePage && activePage.nextElementSibling;
  if (next && next.dataset.page) next.click();
});

document.getElementById('prev-page').addEventListener('click', () => {
  const activePage = document.querySelector('.page-btn.active[data-page]');
  const prev = activePage && activePage.previousElementSibling;
  if (prev && prev.dataset.page) prev.click();
});

// ── Intersection Observer card animations ─────────────
const cardObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      cardObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

allCards.forEach((card, i) => {
  card.style.opacity    = '0';
  card.style.transform  = 'translateY(24px)';
  card.style.transition = `opacity .45s ease ${i * 60}ms, transform .45s cubic-bezier(.4,0,.2,1) ${i * 60}ms`;
  cardObserver.observe(card);
});

// ── Init count ────────────────────────────────────────
countNum.textContent = allCards.length;

console.log('%c🎓 Campus Job Board — Browse Jobs', 'color:#2563EB;font-size:14px;font-weight:800');
