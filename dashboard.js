/* =====================================================
   CAMPUS JOB BOARD — dashboard.js
   ===================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  // ── INITIAL STATE ───────────────────────────────────
  let state = {
    appliedCount: 8,
    savedCount: 12,
    interviewsCount: 2,
    offersCount: 1,
    profileProgress: 75,
    chartRange: 'week',
    unreadNotifications: 2,
    savedJobs: [
      { id: 'sv-1', title: 'Data Science Aide', dept: 'Engineering', salary: '$17/hr', skills: ['Python', 'Data Analysis'] },
      { id: 'sv-2', title: 'AI Research Intern', dept: 'Engineering', salary: '$20/hr', skills: ['Python', 'ML', 'Research'] },
      { id: 'sv-3', title: 'Content Creator', dept: 'Marketing', salary: '$11/hr', skills: ['Social Media', 'Design'] },
      { id: 'sv-4', title: 'Writing Center Tutor', dept: 'Academic Support', salary: '$13/hr', skills: ['Communication', 'Research'] }
    ]
  };

  // Restore saved jobs from localStorage if present
  const localSaved = localStorage.getItem('cjb-saved-jobs');
  if (localSaved) {
    try {
      state.savedJobs = JSON.parse(localSaved);
      state.savedCount = state.savedJobs.length;
    } catch (e) {
      console.error('Error parsing saved jobs from localStorage:', e);
    }
  }

  // Restore completed checklist items state
  const completedChecklist = JSON.parse(localStorage.getItem('cjb-profile-checklist') || '{"resume": false, "availability": false}');
  if (completedChecklist.resume) {
    state.profileProgress += 10;
  }
  if (completedChecklist.availability) {
    state.profileProgress += 15;
  }

  // ── NAVBAR SCROLL & MOBILE HAMBURGER ──────────────
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 20);
    }
  });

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

  // ── WELCOME BANNER LIVE CLOCK & GREETING ──────────
  function updateWelcomeClock() {
    const greetingText = document.getElementById('greeting-text');
    const dayEl = document.getElementById('wdc-day');
    const dateEl = document.getElementById('wdc-date');
    const timeEl = document.getElementById('wdc-time');

    if (!greetingText || !dayEl || !dateEl || !timeEl) return;

    const now = new Date();
    const hrs = now.getHours();

    // 1. Time-of-day greeting
    let greeting = 'Good Morning';
    if (hrs >= 12 && hrs < 17) {
      greeting = 'Good Afternoon';
    } else if (hrs >= 17 || hrs < 5) {
      greeting = 'Good Evening';
    }
    greetingText.textContent = greeting;

    // 2. Day of week (e.g., "Monday")
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    dayEl.textContent = days[now.getDay()];

    // 3. Month & Day (e.g., "July 14")
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    dateEl.textContent = `${months[now.getMonth()]} ${now.getDate()}`;

    // 4. Tabular numbers format time (e.g., "10:41 AM")
    let mins = now.getMinutes();
    mins = mins < 10 ? '0' + mins : mins;
    let ampm = hrs >= 12 ? 'PM' : 'AM';
    let displayHrs = hrs % 12;
    displayHrs = displayHrs ? displayHrs : 12; // 0 should be 12
    timeEl.textContent = `${displayHrs}:${mins} ${ampm}`;
  }
  updateWelcomeClock();
  setInterval(updateWelcomeClock, 1000);

  // ── STATS CARDS COUNTER ANIMATIONS ────────────────
  function animateCounter(el, target, duration = 1500) {
    let start = 0;
    const step = target / (duration / 16);
    const tick = () => {
      start = Math.min(start + step, target);
      el.textContent = Math.floor(start);
      if (start < target) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target;
      }
    };
    tick();
  }

  // Hook into IntersectionObserver for stats row elements
  const statCards = document.querySelectorAll('.stat-card');
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const valEl = entry.target.querySelector('.sc-val');
        if (valEl && !valEl.dataset.animated) {
          valEl.dataset.animated = 'true';
          const target = parseInt(valEl.dataset.target || '0');
          // If state holds a fresh count, override the HTML target attribute
          let activeTarget = target;
          if (entry.target.id === 'stat-applied') activeTarget = state.appliedCount;
          if (entry.target.id === 'stat-saved') activeTarget = state.savedCount;
          if (entry.target.id === 'stat-interviews') activeTarget = state.interviewsCount;
          if (entry.target.id === 'stat-offers') activeTarget = state.offersCount;

          animateCounter(valEl, activeTarget);
        }
      }
    });
  }, { threshold: 0.1 });

  statCards.forEach(card => statsObserver.observe(card));

  // Helper to instantly update a stat counter with bounce animation
  function updateStatCounter(cardId, newCount) {
    const card = document.getElementById(cardId);
    if (!card) return;
    const valEl = card.querySelector('.sc-val');
    if (valEl) {
      valEl.textContent = newCount;
      valEl.classList.add('pulse-anim');
      setTimeout(() => valEl.classList.remove('pulse-anim'), 400);
    }
  }

  // Inject animation helper style for stat bump
  const bounceStyle = document.createElement('style');
  bounceStyle.textContent = `
    .pulse-anim { animation: pulse 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) both; }
    @keyframes pulse {
      0% { transform: scale(1); }
      50% { transform: scale(1.2); color: var(--blue); }
      100% { transform: scale(1); }
    }
  `;
  document.head.appendChild(bounceStyle);

  // ── PROFILE COMPLETION RING & CHECKLIST ───────────
  const ringProgress = document.getElementById('ring-progress');
  const ringPctText = document.getElementById('ring-pct');
  const profileBadge = document.querySelector('.dc-badge.good');

  function updateProfileRing() {
    if (!ringProgress || !ringPctText) return;

    // Radius: 58, Circumference: 2 * Math.PI * r = 364.42
    const circumference = 364.42;
    const pct = state.profileProgress;
    const offset = circumference - (circumference * pct / 100);

    ringProgress.style.strokeDashoffset = offset;
    ringPctText.textContent = `${pct}%`;

    if (profileBadge) {
      profileBadge.textContent = `${pct}% Complete`;
      if (pct === 100) {
        profileBadge.className = 'dc-badge good';
        profileBadge.style.background = 'rgba(16, 185, 129, 0.15)';
        profileBadge.style.color = 'var(--green)';
        profileBadge.textContent = '🎉 Profile Perfect!';
      }
    }
  }

  // Wire profile checklists interactions
  const checkItems = document.querySelectorAll('.profile-checklist .check-item');
  checkItems.forEach((item, idx) => {
    const checkAction = item.querySelector('.check-action');
    if (!checkAction) return;

    // Handle Upload Resume and Set Availability simulated dialogs
    checkAction.addEventListener('click', (e) => {
      e.preventDefault();
      const taskText = item.querySelector('span').textContent;

      if (taskText.includes('Resume')) {
        if (completedChecklist.resume) return;

        // Simulate Resume Upload Action
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.pdf,.doc,.docx';
        input.onchange = (evt) => {
          const file = evt.target.files[0];
          if (file) {
            completedChecklist.resume = true;
            localStorage.setItem('cjb-profile-checklist', JSON.stringify(completedChecklist));

            // Visual check off
            item.classList.remove('pending');
            item.classList.add('done');
            const checkIcon = item.querySelector('.check-icon');
            checkIcon.className = 'check-icon done';
            checkIcon.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>';
            checkAction.style.display = 'none';

            // Update percentage and animate
            state.profileProgress += 10;
            updateProfileRing();
            showToast(`📄 Resume "${file.name}" uploaded. Profile boosted!`);
          }
        };
        input.click();
      }

      if (taskText.includes('Availability')) {
        if (completedChecklist.availability) return;

        // Prompt input for Availability
        const inputAvail = prompt('Enter your weekly availability slots (e.g. MWF 9am-12pm, TTh 2pm-5pm):', 'Mon/Wed/Fri mornings');
        if (inputAvail && inputAvail.trim() !== '') {
          completedChecklist.availability = true;
          localStorage.setItem('cjb-profile-checklist', JSON.stringify(completedChecklist));

          // Visual check off
          item.classList.remove('pending');
          item.classList.add('done');
          const checkIcon = item.querySelector('.check-icon');
          checkIcon.className = 'check-icon done';
          checkIcon.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>';
          checkAction.style.display = 'none';

          // Update percentage and animate
          state.profileProgress += 15;
          updateProfileRing();
          showToast(`🗓️ Availability set to: "${inputAvail}". Profile boosted!`);
        }
      }
    });
  });

  // Restore checks visually on load if completed
  if (completedChecklist.resume) {
    const resumeItem = checkItems[3]; // 4th item
    if (resumeItem) {
      resumeItem.classList.remove('pending');
      resumeItem.classList.add('done');
      const checkIcon = resumeItem.querySelector('.check-icon');
      if (checkIcon) {
        checkIcon.className = 'check-icon done';
        checkIcon.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>';
      }
      const checkAction = resumeItem.querySelector('.check-action');
      if (checkAction) checkAction.style.display = 'none';
    }
  }
  if (completedChecklist.availability) {
    const availItem = checkItems[4]; // 5th item
    if (availItem) {
      availItem.classList.remove('pending');
      availItem.classList.add('done');
      const checkIcon = availItem.querySelector('.check-icon');
      if (checkIcon) {
        checkIcon.className = 'check-icon done';
        checkIcon.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>';
      }
      const checkAction = availItem.querySelector('.check-action');
      if (checkAction) checkAction.style.display = 'none';
    }
  }

  // Kick off initial ring status with small delay for transition impact
  setTimeout(updateProfileRing, 300);

  // ── APPLICATION ACTIVITY CHART TOGGLE ──────────────
  const chartToggleButtons = document.querySelectorAll('.chart-toggle .ct-btn');
  const chartBarsContainer = document.getElementById('chart-bars');

  const datasets = {
    week: [
      { label: 'Mon', applied: 2, saved: 1, appliedPct: '40%', savedPct: '20%' },
      { label: 'Tue', applied: 3, saved: 2, appliedPct: '60%', savedPct: '40%' },
      { label: 'Wed', applied: 1, saved: 3, appliedPct: '20%', savedPct: '60%' },
      { label: 'Thu', applied: 4, saved: 2, appliedPct: '80%', savedPct: '40%' },
      { label: 'Fri', applied: 2, saved: 4, appliedPct: '40%', savedPct: '80%' },
      { label: 'Sat', applied: 5, saved: 3, appliedPct: '100%', savedPct: '60%' },
      { label: 'Sun', applied: 1, saved: 1, appliedPct: '20%', savedPct: '20%' }
    ],
    month: [
      { label: 'Wk 1', applied: 3, saved: 2, appliedPct: '60%', savedPct: '40%' },
      { label: 'Wk 2', applied: 5, saved: 3, appliedPct: '100%', savedPct: '60%' },
      { label: 'Wk 3', applied: 2, saved: 4, appliedPct: '40%', savedPct: '80%' },
      { label: 'Wk 4', applied: 4, saved: 1, appliedPct: '80%', savedPct: '20%' }
    ]
  };

  function renderChart(range) {
    if (!chartBarsContainer) return;
    chartBarsContainer.innerHTML = '';
    const data = datasets[range];

    data.forEach(item => {
      const barGroup = document.createElement('div');
      barGroup.className = 'bar-group';

      const appliedBar = document.createElement('div');
      appliedBar.className = 'bar';
      appliedBar.style.setProperty('--h', '0%'); // Initial height for animation
      appliedBar.setAttribute('data-val', item.applied);
      appliedBar.innerHTML = '<div class="bar-fill applied"></div>';

      const savedBar = document.createElement('div');
      savedBar.className = 'bar';
      savedBar.style.setProperty('--h', '0%'); // Initial height for animation
      savedBar.setAttribute('data-val', item.saved);
      savedBar.innerHTML = '<div class="bar-fill saved"></div>';

      const label = document.createElement('span');
      label.className = 'bar-label';
      label.textContent = item.label;

      barGroup.appendChild(appliedBar);
      barGroup.appendChild(savedBar);
      barGroup.appendChild(label);
      chartBarsContainer.appendChild(barGroup);

      // Trigger vertical expansion animation
      requestAnimationFrame(() => {
        setTimeout(() => {
          appliedBar.style.setProperty('--h', item.appliedPct);
          savedBar.style.setProperty('--h', item.savedPct);
        }, 50);
      });
    });
  }

  chartToggleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      chartToggleButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const range = btn.dataset.range;
      if (range && range !== state.chartRange) {
        state.chartRange = range;
        renderChart(range);
      }
    });
  });

  // Render initial week view
  renderChart('week');

  // ── SAVED JOBS ACTIONS ──────────────────────────────
  const savedGrid = document.getElementById('saved-grid');
  const cardSavedContainer = document.getElementById('card-saved');

  function renderSavedJobs() {
    if (!savedGrid) return;
    savedGrid.innerHTML = '';

    if (state.savedJobs.length === 0) {
      savedGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 40px var(--radius-lg); color: var(--gray-400); font-weight: 500;">
          📂 No saved jobs remaining. Explore the <a href="jobs.html" style="color: var(--blue); font-weight: 700;">Jobs Board</a> to add some!
        </div>
      `;
      // Update Saved Jobs Header stats
      const headerCount = cardSavedContainer ? cardSavedContainer.querySelector('.dc-count') : null;
      if (headerCount) headerCount.textContent = '0 saved';
      updateStatCounter('stat-saved', 0);
      return;
    }

    state.savedJobs.forEach(job => {
      const card = document.createElement('div');
      card.className = 'saved-card';
      card.id = job.id;

      // Make a clean gradient background logo matching the title
      const initials = job.title.split(' ').map(n => n[0]).join('').substring(0, 2);

      card.innerHTML = `
        <div class="sv-top">
          <div class="sv-logo" style="background: linear-gradient(135deg, var(--blue), var(--teal))">${initials}</div>
          <button class="sv-unsave" aria-label="Remove" title="Remove from saved">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="sv-title">${job.title}</div>
        <div class="sv-dept">${job.dept} · ${job.salary}</div>
        <div class="sv-skills">
          ${job.skills.map(skill => `<span>${skill}</span>`).join('')}
        </div>
        <a href="job-details.html" class="sv-apply">Apply Now</a>
      `;

      // Wire unsave button
      const unsaveBtn = card.querySelector('.sv-unsave');
      if (unsaveBtn) {
        unsaveBtn.addEventListener('click', (e) => {
          e.preventDefault();
          unsaveJob(job.id);
        });
      }

      savedGrid.appendChild(card);
    });

    // Update count labels
    const headerCount = cardSavedContainer ? cardSavedContainer.querySelector('.dc-count') : null;
    if (headerCount) headerCount.textContent = `${state.savedJobs.length} saved`;
    updateStatCounter('stat-saved', state.savedJobs.length);
  }

  function unsaveJob(jobId) {
    const card = document.getElementById(jobId);
    if (card) {
      card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      card.style.opacity = '0';
      card.style.transform = 'scale(0.9) translateY(10px)';

      setTimeout(() => {
        state.savedJobs = state.savedJobs.filter(j => j.id !== jobId);
        localStorage.setItem('cjb-saved-jobs', JSON.stringify(state.savedJobs));
        state.savedCount = state.savedJobs.length;
        renderSavedJobs();
        showToast('🔖 Job removed from saved list.');
      }, 400);
    }
  }

  // Render saved list on load
  renderSavedJobs();

  // ── RECOMMENDED JOBS (APPLY ACTIONS) ───────────────
  const recGrid = document.getElementById('rec-grid');
  const appliedTableBody = document.querySelector('#applied-table tbody');
  const cardApplied = document.getElementById('card-applied');

  function updateAppliedTableCount() {
    if (cardApplied) {
      const headerCount = cardApplied.querySelector('.dc-count');
      if (headerCount) {
        headerCount.textContent = `${state.appliedCount} total`;
      }
    }
    updateStatCounter('stat-applied', state.appliedCount);
  }

  const recApplyButtons = document.querySelectorAll('.rec-apply');
  recApplyButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.rec-card');
      if (!card) return;

      const title = card.querySelector('.rec-title').textContent;
      const deptDetails = card.querySelector('.rec-dept').textContent;
      const [dept, salaryPart] = deptDetails.split('·').map(s => s.trim());
      const initials = title.split(' ').map(n => n[0]).join('').substring(0, 2);

      // Disable button to prevent double-applying
      btn.style.pointerEvents = 'none';
      btn.textContent = 'Applying…';
      btn.style.background = 'var(--gray-300)';
      btn.style.color = 'var(--gray-600)';

      setTimeout(() => {
        // 1. Visual change to "Applied"
        btn.textContent = 'Applied ✓';
        btn.style.background = 'rgba(16, 185, 129, 0.15)';
        btn.style.color = 'var(--green)';

        // 2. Increment state
        state.appliedCount++;
        updateAppliedTableCount();

        // 3. Insert row into applied table at the top with entry animation
        if (appliedTableBody) {
          const row = document.createElement('tr');
          row.style.opacity = '0';
          row.style.transform = 'translateY(-10px)';
          row.style.transition = 'opacity 0.4s ease, transform 0.4s ease';

          const formattedDate = new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          });

          row.innerHTML = `
            <td>
              <div class="at-job">
                <div class="at-logo" style="background: linear-gradient(135deg, var(--green), var(--teal))">${initials}</div>
                <div><div class="at-name">${title}</div><div class="at-meta">${salaryPart}</div></div>
              </div>
            </td>
            <td>${dept}</td>
            <td>${formattedDate}</td>
            <td><span class="status-badge review">Under Review</span></td>
            <td><a href="job-details.html" class="at-action">View →</a></td>
          `;

          // Add to beginning of table
          appliedTableBody.insertBefore(row, appliedTableBody.firstChild);

          // Trigger drop animation
          requestAnimationFrame(() => {
            setTimeout(() => {
              row.style.opacity = '1';
              row.style.transform = 'translateY(0)';
            }, 50);
          });
        }

        // 4. Trigger Toast Feedback
        showToast(`🎉 Applied successfully to ${title}!`);

        // 5. Add to Timeline log
        addTimelineItem(`✅ Application Submitted`, `${title} — ${dept}`);
      }, 1200);
    });
  });

  // Dynamic Timeline logger
  function addTimelineItem(title, desc) {
    const timeline = document.getElementById('timeline');
    if (!timeline) return;

    const item = document.createElement('div');
    item.className = 'tl-item';
    item.style.opacity = '0';
    item.style.transform = 'translateX(-15px)';
    item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';

    item.innerHTML = `
      <div class="tl-dot" style="background: linear-gradient(135deg, var(--blue), var(--teal))"></div>
      <div class="tl-line"></div>
      <div class="tl-content">
        <div class="tl-time">Just Now</div>
        <div class="tl-title">${title}</div>
        <div class="tl-desc">${desc}</div>
      </div>
    `;

    // Connect timeline connector line on previous item
    const lastItemLine = timeline.querySelector('.tl-item:first-child .tl-line');
    if (lastItemLine) {
      lastItemLine.style.display = 'block';
    }

    timeline.insertBefore(item, timeline.firstChild);

    requestAnimationFrame(() => {
      setTimeout(() => {
        item.style.opacity = '1';
        item.style.transform = 'translateX(0)';
      }, 50);
    });
  }

  // ── RECENT NOTIFICATIONS PANEL ────────────────────
  const markReadBtn = document.getElementById('mark-read');
  const notifItems = document.querySelectorAll('.notif-item');
  const notifBtnDot = document.querySelector('.notif-btn .notif-dot');

  function updateNotifBadges() {
    if (notifBtnDot) {
      notifBtnDot.style.display = state.unreadNotifications > 0 ? 'block' : 'none';
    }
  }

  // Click handler on individual notification items
  notifItems.forEach(item => {
    item.addEventListener('click', () => {
      if (item.classList.contains('unread')) {
        item.classList.remove('unread');
        const dot = item.querySelector('.notif-dot');
        if (dot) {
          dot.style.transition = 'opacity 0.3s ease';
          dot.style.opacity = '0';
          setTimeout(() => dot.remove(), 300);
        }

        if (state.unreadNotifications > 0) {
          state.unreadNotifications--;
          updateNotifBadges();
        }
      }
    });
  });

  // Click handler on "Mark all read"
  if (markReadBtn) {
    markReadBtn.addEventListener('click', () => {
      let markedCount = 0;
      notifItems.forEach(item => {
        if (item.classList.contains('unread')) {
          item.classList.remove('unread');
          const dot = item.querySelector('.notif-dot');
          if (dot) dot.remove();
          markedCount++;
        }
      });

      if (markedCount > 0) {
        state.unreadNotifications = 0;
        updateNotifBadges();
        showToast('🔕 All notifications marked as read.');
      }
    });
  }

  updateNotifBadges();

  // ── INTERVIEW COUNTDOWN TIMER ──────────────────────
  const countdownDays = document.getElementById('cd-days');
  const interviewDate = new Date();
  interviewDate.setDate(interviewDate.getDate() + 2); // Set it 2 days from now
  interviewDate.setHours(10, 0, 0, 0); // 10:00 AM

  function updateInterviewCountdown() {
    if (!countdownDays) return;

    const diff = interviewDate.getTime() - new Date().getTime();
    if (diff <= 0) {
      countdownDays.textContent = '0';
      const label = countdownDays.nextElementSibling;
      if (label) label.textContent = 'now!';
      return;
    }

    const daysLeft = Math.ceil(diff / (1000 * 60 * 60 * 24));
    countdownDays.textContent = daysLeft;
  }
  updateInterviewCountdown();
  // Update once an hour
  setInterval(updateInterviewCountdown, 3600000);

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
});
