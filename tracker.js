/* =====================================================
   CAMPUS JOB BOARD — tracker.js
   ===================================================== */

'use strict';

const API_BASE = 'http://localhost:3001/api';

document.addEventListener('DOMContentLoaded', async () => {

  // ── INITIAL DATASET ─────────────────────────────────
  let applications = [
    {
      id: 'app-1',
      title: 'Research Assistant',
      dept: 'Computer Science Department',
      logoText: 'CS',
      logoBg: 'linear-gradient(135deg, #2563EB, #3B82F6)',
      hours: '15 hrs / week',
      salary: '$14 / hour',
      supervisor: 'Dr. Rachel Kim',
      dateApplied: 'Jul 10, 2024',
      salaryNum: 14,
      status: 'Interview Scheduled',
      timeline: [
        { step: 'Applied', date: 'Jul 10, 2024', desc: 'Application submitted successfully.', status: 'completed' },
        { step: 'Under Review', date: 'Jul 12, 2024', desc: 'Application matches skills checklist. Forwarded to supervising professor.', status: 'completed' },
        { step: 'Interview Scheduled', date: 'Jul 13, 2024', desc: 'Invited for a 20-minute discussion.', status: 'active', isInterview: true, time: '10:00 AM – 10:30 AM, Jul 16', loc: 'Building A, Room 210' }
      ]
    },
    {
      id: 'app-2',
      title: 'Marketing Intern',
      dept: 'Business & Marketing Department',
      logoText: 'MK',
      logoBg: 'linear-gradient(135deg, #14B8A6, #06B6D4)',
      hours: '20 hrs / week',
      salary: '$12 / hour',
      supervisor: 'Prof. Mark Torres',
      dateApplied: 'Jul 8, 2024',
      salaryNum: 12,
      status: 'Under Review',
      timeline: [
        { step: 'Applied', date: 'Jul 8, 2024', desc: 'Application submitted successfully.', status: 'completed' },
        { step: 'Under Review', date: 'Jul 10, 2024', desc: 'Hiring committee is reviewing resume and reference check documents.', status: 'active' }
      ]
    },
    {
      id: 'app-3',
      title: 'Events Coordinator',
      dept: 'Student Affairs Department',
      logoText: 'SA',
      logoBg: 'linear-gradient(135deg, #10B981, #34D399)',
      hours: '8 hrs / week',
      salary: '$10 / hour',
      supervisor: 'Jane Doe',
      dateApplied: 'Jul 5, 2024',
      salaryNum: 10,
      status: 'Selected',
      timeline: [
        { step: 'Applied', date: 'Jul 5, 2024', desc: 'Application submitted successfully.', status: 'completed' },
        { step: 'Under Review', date: 'Jul 6, 2024', desc: 'Review completed. Profile qualified.', status: 'completed' },
        { step: 'Interview Scheduled', date: 'Jul 8, 2024', desc: 'Zoom interview completed successfully.', status: 'completed' },
        { step: 'Offer Selected', date: 'Jul 14, 2024', desc: 'Congratulations! Official job offer issued at $10/hr.', status: 'success-state' }
      ]
    },
    {
      id: 'app-4',
      title: 'Lab Tech Assistant',
      dept: 'Engineering Department',
      logoText: 'EN',
      logoBg: 'linear-gradient(135deg, #EF4444, #F87171)',
      hours: '18 hrs / week',
      salary: '$16 / hour',
      supervisor: 'Dr. James Carter',
      dateApplied: 'Jul 2, 2024',
      salaryNum: 16,
      status: 'Rejected',
      timeline: [
        { step: 'Applied', date: 'Jul 2, 2024', desc: 'Application submitted successfully.', status: 'completed' },
        { step: 'Under Review', date: 'Jul 4, 2024', desc: 'Reviewed by department heads.', status: 'completed' },
        { step: 'Rejected', date: 'Jul 5, 2024', desc: 'Position filled. Thank you for your interest.', status: 'rejected-state' }
      ]
    },
    {
      id: 'app-5',
      title: 'Peer Tutor – Math',
      dept: 'Academic Support Center',
      logoText: 'AS',
      logoBg: 'linear-gradient(135deg, #8B5CF6, #A78BFA)',
      hours: '12 hrs / week',
      salary: '$13 / hour',
      supervisor: 'Prof. Helen Clark',
      dateApplied: 'Jun 28, 2024',
      salaryNum: 13,
      status: 'Applied',
      timeline: [
        { step: 'Applied', date: 'Jun 28, 2024', desc: 'Application submitted. Waiting for department review queues.', status: 'active' }
      ]
    }
  ];

  // Load applications from MongoDB, fall back to defaults if API unreachable
  let apiLoaded = false;
  try {
    const res  = await fetch(`${API_BASE}/applications`);
    const data = await res.json();
    if (data.success && Array.isArray(data.data) && data.data.length > 0) {
      applications = data.data.map(a => ({
        ...a,
        id: a._id          // use MongoDB _id as the app id
      }));
      apiLoaded = true;
    }
  } catch (err) {
    console.warn('API unreachable, using localStorage / defaults:', err.message);
  }

  // If API returned no data, try localStorage then fall back to hardcoded defaults
  if (!apiLoaded) {
    const localApps = localStorage.getItem('cjb-tracker-apps');
    if (localApps) {
      try { applications = JSON.parse(localApps); } catch (e) { /* keep defaults */ }
    }
  }

  // Active filters status
  let searchVal = '';
  let statusFilter = 'All';
  let sortBy = 'recent';

  // ── DOM SELECTORS ───────────────────────────────────
  const trackerGrid = document.getElementById('tracker-grid');
  const noResults = document.getElementById('no-results');
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  const sortSelect = document.getElementById('sort-select');
  const filterChips = document.querySelectorAll('#filter-chips .chip');
  const btnReset = document.getElementById('btn-reset');

  // Stats text content
  const valTotal = document.getElementById('val-total');
  const valInterviews = document.getElementById('val-interviews');
  const valSelected = document.getElementById('val-selected');
  const valReview = document.getElementById('val-review');

  // ── CLOCK & GREETING ────────────────────────────────
  function updateWelcomeClock() {
    const dayEl = document.getElementById('wdc-day');
    const dateEl = document.getElementById('wdc-date');
    const timeEl = document.getElementById('wdc-time');

    if (!dayEl || !dateEl || !timeEl) return;

    const now = new Date();
    const hrs = now.getHours();

    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    dayEl.textContent = days[now.getDay()];

    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    dateEl.textContent = `${months[now.getMonth()]} ${now.getDate()}`;

    let mins = now.getMinutes();
    mins = mins < 10 ? '0' + mins : mins;
    let ampm = hrs >= 12 ? 'PM' : 'AM';
    let displayHrs = hrs % 12;
    displayHrs = displayHrs ? displayHrs : 12;
    timeEl.textContent = `${displayHrs}:${mins} ${ampm}`;
  }
  updateWelcomeClock();
  setInterval(updateWelcomeClock, 1000);

  // ── NAVBAR HAMBURGER TOGGLE ─────────────────────────
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.style.display === 'flex';
      if (isOpen) {
        navLinks.style.display = 'none';
      } else {
        Object.assign(navLinks.style, {
          display: 'flex',
          flexDirection: 'column',
          position: 'absolute',
          top: '64px', left: '0', right: '0',
          background: 'white',
          padding: '16px 24px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          borderTop: '1px solid #E2E8F0',
          zIndex: '999',
        });
      }
    });
  }

  // ── RENDER & STATS MANAGEMENT ───────────────────────
  function updateStats() {
    if (!valTotal || !valInterviews || !valSelected || !valReview) return;

    const total = applications.length;
    const interviews = applications.filter(a => a.status === 'Interview Scheduled').length;
    const selected = applications.filter(a => a.status === 'Selected').length;
    const review = applications.filter(a => a.status === 'Under Review').length;

    valTotal.textContent = total;
    valInterviews.textContent = interviews;
    valSelected.textContent = selected;
    valReview.textContent = review;
  }

  function renderApplications() {
    if (!trackerGrid) return;
    trackerGrid.innerHTML = '';

    // 1. Filter applications
    let filtered = applications.filter(app => {
      // Query match
      const query = searchVal.toLowerCase();
      const matchesSearch = app.title.toLowerCase().includes(query) ||
                            app.dept.toLowerCase().includes(query) ||
                            app.supervisor.toLowerCase().includes(query);

      // Status chip match
      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    // 2. Sort applications
    filtered.sort((a, b) => {
      if (sortBy === 'az') {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === 'salary') {
        return b.salaryNum - a.salaryNum;
      }
      // default: recent (assumes initial dataset index order or date strings)
      return new Date(b.dateApplied) - new Date(a.dateApplied);
    });

    // 3. Toggle Empty State visual representation
    if (filtered.length === 0) {
      trackerGrid.style.display = 'none';
      noResults.style.display = 'block';
      return;
    }

    trackerGrid.style.display = 'grid';
    noResults.style.display = 'none';

    // 4. Render cards
    filtered.forEach(app => {
      const card = document.createElement('article');
      card.className = 'app-card';
      card.id = app.id;

      // Status class mapper
      let badgeClass = 'applied';
      if (app.status === 'Under Review') badgeClass = 'review';
      if (app.status === 'Interview Scheduled') badgeClass = 'interview';
      if (app.status === 'Selected') badgeClass = 'selected';
      if (app.status === 'Rejected') badgeClass = 'rejected';

      const showAcceptBtn = app.status === 'Selected';

      card.innerHTML = `
        <div class="card-header">
          <div class="card-logo" style="background: ${app.logoBg}">${app.logoText}</div>
          <div class="card-title-block">
            <h2 class="card-title">${app.title}</h2>
            <div class="card-dept">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
              <span>${app.dept}</span>
            </div>
          </div>
          <span class="status-badge ${badgeClass}">${app.status}</span>
        </div>

        <div class="card-body">
          <div class="meta-row">
            <div class="meta-item">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <span>${app.hours}</span>
            </div>
            <div class="meta-item">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              <span>${app.salary}</span>
            </div>
          </div>
          <div class="card-supervisor">
            <div class="sup-avatar" style="background: linear-gradient(135deg, #1D4ED8, #7C3AED)">AJ</div>
            <span>Supervisor: <strong>${app.supervisor}</strong></span>
          </div>
        </div>

        <div class="card-actions">
          <a href="job-details.html" class="btn-details">Details</a>
          <button class="btn-toggle-timeline" aria-expanded="false">
            Timeline
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          ${showAcceptBtn ? `<button class="btn-accept-offer">Accept Offer</button>` : ''}
          <button class="btn-withdraw" aria-label="Withdraw application" title="Withdraw application">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>

        <!-- EXPANDABLE TIMELINE PANEL -->
        <div class="timeline-drawer">
          <div class="td-title">Application Progress</div>
          <div class="timeline">
            ${app.timeline.map(step => {
              let tlStateClass = '';
              if (step.status === 'completed') tlStateClass = 'completed';
              if (step.status === 'active') tlStateClass = 'active';
              if (step.status === 'success-state') tlStateClass = 'success-state';
              if (step.status === 'rejected-state') tlStateClass = 'rejected-state';

              return `
                <div class="tl-item ${tlStateClass}">
                  <div class="tl-dot"></div>
                  <div class="tl-content">
                    <div class="tl-header">
                      <h4 class="tl-step">${step.step}</h4>
                      <span class="tl-date">${step.date}</span>
                    </div>
                    <p class="tl-desc">${step.desc}</p>
                    ${step.isInterview ? `
                      <div class="tl-schedule-card">
                        <div class="tl-schedule-item">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                          <span>${step.time}</span>
                        </div>
                        <div class="tl-schedule-item">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                          <span>${step.loc}</span>
                        </div>
                      </div>
                    ` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      // Hook timeline expand click
      const timelineBtn = card.querySelector('.btn-toggle-timeline');
      const drawer = card.querySelector('.timeline-drawer');
      if (timelineBtn && drawer) {
        timelineBtn.addEventListener('click', () => {
          const isOpen = drawer.classList.contains('open');
          drawer.classList.toggle('open', !isOpen);
          timelineBtn.classList.toggle('active', !isOpen);
          timelineBtn.setAttribute('aria-expanded', !isOpen);
        });
      }

      // Hook Withdraw action
      const withdrawBtn = card.querySelector('.btn-withdraw');
      if (withdrawBtn) {
        withdrawBtn.addEventListener('click', () => {
          if (confirm(`Are you sure you want to withdraw your application for ${app.title}?`)) {
            withdrawApplication(app.id);
          }
        });
      }

      // Hook Accept Offer action if applicable
      const acceptBtn = card.querySelector('.btn-accept-offer');
      if (acceptBtn) {
        acceptBtn.addEventListener('click', () => {
          acceptOffer(app.id);
        });
      }

      trackerGrid.appendChild(card);
    });

    updateStats();
  }

  // Withdraw action — DELETE from MongoDB
  async function withdrawApplication(id) {
    const card = document.getElementById(id);
    if (card) {
      card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      card.style.opacity = '0';
      card.style.transform = 'scale(0.9) translateY(12px)';

      setTimeout(async () => {
        try {
          await fetch(`${API_BASE}/applications/${id}`, { method: 'DELETE' });
        } catch (err) {
          console.warn('DELETE /api/applications failed:', err.message);
        }
        applications = applications.filter(a => a.id !== id);
        localStorage.setItem('cjb-tracker-apps', JSON.stringify(applications));
        renderApplications();
        showToast('⚠️ Application withdrawn successfully.');
      }, 400);
    }
  }

  // Accept Offer action — PATCH in MongoDB
  async function acceptOffer(id) {
    applications = applications.map(app => {
      if (app.id === id) {
        app.status = 'Selected';
        if (!app.timeline.some(t => t.step === 'Offer Accepted')) {
          app.timeline = app.timeline.map(t => {
            if (t.status === 'success-state') t.status = 'completed';
            return t;
          });
          app.timeline.push({
            step: 'Offer Accepted',
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            desc: 'You accepted this job offer! The department supervisor has been notified. Official onboarding forms will arrive in your student email.',
            status: 'success-state'
          });
        }
      }
      return app;
    });

    const updated = applications.find(a => a.id === id);
    try {
      await fetch(`${API_BASE}/applications/${id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ status: updated.status, timeline: updated.timeline })
      });
    } catch (err) {
      console.warn('PATCH /api/applications failed:', err.message);
    }

    localStorage.setItem('cjb-tracker-apps', JSON.stringify(applications));
    renderApplications();
    showToast('🎉 Congratulations! You have accepted the job offer!');
  }

  // ── SEARCH & FILTER INVOLVEMENTS ────────────────────
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchVal = searchInput.value.trim();
      if (searchClear) {
        searchClear.style.display = searchVal ? 'flex' : 'none';
      }
      renderApplications();
    });
  }

  if (searchClear) {
    searchClear.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = '';
        searchVal = '';
      }
      searchClear.style.display = 'none';
      renderApplications();
    });
  }

  // Status Filter chips
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      statusFilter = chip.dataset.status;
      renderApplications();
    });
  });

  // Sorting
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      sortBy = sortSelect.value;
      renderApplications();
    });
  }

  // Reset filter button in empty state
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      searchVal = '';
      if (searchClear) searchClear.style.display = 'none';

      filterChips.forEach(c => c.classList.remove('active'));
      const allChip = document.querySelector('#filter-chips .chip[data-status="All"]');
      if (allChip) allChip.classList.add('active');
      statusFilter = 'All';

      if (sortSelect) sortSelect.value = 'recent';
      sortBy = 'recent';

      renderApplications();
    });
  }

  // ── TOAST MESSAGES ─────────────────────────────────
  function showToast(msg) {
    let toast = document.getElementById('cjb-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cjb-toast';
      Object.assign(toast.style, {
        position: 'fixed', bottom: '28px', right: '28px',
        background: '#0F172A', color: 'white',
        padding: '14px 24px', borderRadius: '14px',
        fontSize: '.9rem', fontWeight: '600',
        fontFamily: 'Poppins, sans-serif',
        boxShadow: '0 10px 40px rgba(0,0,0,.25)',
        zIndex: '99999',
        transition: 'all .35s cubic-bezier(.4,0,.2,1)',
        transform: 'translateY(80px)', opacity: '0',
        maxWidth: '360px',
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
    }, 3000);
  }

  // Run initial render
  renderApplications();
});
