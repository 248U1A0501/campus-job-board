/* =====================================================
   CAMPUS JOB BOARD — post-job.js
   ===================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  // ── DOM ELEMENTS ────────────────────────────────────
  const form = document.getElementById('post-job-form');
  const btnReset = document.getElementById('btn-reset');

  // Input Fields
  const inputTitle = document.getElementById('j-title');
  const selectDept = document.getElementById('j-dept');
  const inputHours = document.getElementById('j-hours');
  const inputSalary = document.getElementById('j-salary');
  const inputLocation = document.getElementById('j-location');
  const inputDeadline = document.getElementById('j-deadline');
  const inputSupervisor = document.getElementById('j-supervisor');
  const inputEmail = document.getElementById('j-email');
  const inputSkills = document.getElementById('j-skills');
  const textareaDesc = document.getElementById('j-description');
  const textareaResp = document.getElementById('j-responsibilities');

  // Preview elements
  const previewTitle = document.getElementById('preview-title');
  const previewDept = document.getElementById('preview-dept');
  const previewLogo = document.getElementById('preview-logo');
  const previewType = document.getElementById('preview-type');
  const previewHours = document.getElementById('preview-hours');
  const previewSalary = document.getElementById('preview-salary');
  const previewSkills = document.getElementById('preview-skills');

  // Department Logo initials & color configurations
  const deptConfigs = {
    'Computer Science': { text: 'CS', bg: 'linear-gradient(135deg, #2563EB, #3B82F6)' },
    'Business & Marketing': { text: 'MK', bg: 'linear-gradient(135deg, #14B8A6, #06B6D4)' },
    'Library Services': { text: 'LB', bg: 'linear-gradient(135deg, #F59E0B, #FBBF24)' },
    'Academic Support': { text: 'AS', bg: 'linear-gradient(135deg, #8B5CF6, #A78BFA)' },
    'Student Affairs': { text: 'SA', bg: 'linear-gradient(135deg, #10B981, #34D399)' },
    'Engineering': { text: 'EN', bg: 'linear-gradient(135deg, #EF4444, #F87171)' },
    'Health & Wellness': { text: 'HW', bg: 'linear-gradient(135deg, #EC4899, #F43F5E)' }
  };

  // ── PREVIEW SYNC LOGIC ──────────────────────────────
  function updatePreview() {
    // 1. Title
    previewTitle.textContent = inputTitle.value.trim() || 'Job Title';

    // 2. Department
    const deptVal = selectDept.value;
    if (deptVal && deptConfigs[deptVal]) {
      previewDept.textContent = deptVal + ' Department';
      previewLogo.textContent = deptConfigs[deptVal].text;
      previewLogo.style.background = deptConfigs[deptVal].bg;
    } else {
      previewDept.textContent = 'Select Department';
      previewLogo.textContent = 'JB';
      previewLogo.style.background = 'linear-gradient(135deg, #2563EB, #14B8A6)';
    }

    // 3. Job Type
    const checkedType = document.querySelector('input[name="j-type"]:checked');
    previewType.textContent = checkedType ? checkedType.value : 'Part-time';

    // 4. Hours
    const hoursVal = inputHours.value;
    previewHours.textContent = hoursVal ? `${hoursVal} hrs / week` : '0 hrs / week';

    // 5. Salary
    const salaryVal = inputSalary.value;
    previewSalary.textContent = salaryVal ? `$${salaryVal} / hour` : '$0 / hour';

    // 6. Skills chips
    const skillsVal = inputSkills.value.trim();
    previewSkills.innerHTML = '';
    if (skillsVal) {
      const skillsArray = skillsVal.split(',').map(s => s.trim()).filter(s => s !== '');
      skillsArray.forEach(skill => {
        const chip = document.createElement('span');
        chip.className = 'skill-chip';
        chip.textContent = skill;
        previewSkills.appendChild(chip);
      });
    } else {
      previewSkills.innerHTML = `
        <span class="skill-chip">Skill 1</span>
        <span class="skill-chip">Skill 2</span>
      `;
    }
  }

  // Bind input listeners for live updates
  [inputTitle, selectDept, inputHours, inputSalary, inputSkills].forEach(el => {
    el.addEventListener('input', updatePreview);
  });

  const typeRadios = document.querySelectorAll('input[name="j-type"]');
  typeRadios.forEach(radio => {
    radio.addEventListener('change', updatePreview);
  });

  // Run initial preview
  updatePreview();

  // ── RESET BUTTON CLICK ──────────────────────────────
  btnReset.addEventListener('click', () => {
    form.reset();
    // Reset invalid statuses
    const invalidGroups = document.querySelectorAll('.form-group.invalid');
    invalidGroups.forEach(group => {
      group.classList.remove('invalid');
      const err = group.querySelector('.error-msg');
      if (err) err.remove();
    });
    updatePreview();
    showToast('🧹 Form entries cleared.');
  });

  // ── API BASE URL ────────────────────────────────────────
  const API_BASE = 'http://localhost:3001/api';

  // ── SUBMISSION LOGIC ────────────────────────────────────────
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // 1. Validation check
    let isValid = true;
    const requiredInputs = form.querySelectorAll('[required]');

    requiredInputs.forEach(input => {
      const group = input.closest('.form-group');
      if (!group) return;

      // Reset previous error
      group.classList.remove('invalid');
      const oldErr = group.querySelector('.error-msg');
      if (oldErr) oldErr.remove();

      let val = input.value.trim();
      let inputInvalid = false;

      if (!val) {
        inputInvalid = true;
      } else if (input.type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(val)) {
          inputInvalid = true;
        }
      } else if (input.type === 'number') {
        const num = parseFloat(val);
        const min = parseFloat(input.min);
        const max = parseFloat(input.max);
        if (isNaN(num) || (min !== undefined && num < min) || (max !== undefined && num > max)) {
          inputInvalid = true;
        }
      }

      if (inputInvalid) {
        isValid = false;
        group.classList.add('invalid');
        const errMsg = document.createElement('span');
        errMsg.className = 'error-msg';
        
        if (!val) {
          errMsg.textContent = 'This field is required';
        } else if (input.type === 'email') {
          errMsg.textContent = 'Please enter a valid email address';
        } else {
          errMsg.textContent = `Please enter a value between ${input.min} and ${input.max}`;
        }
        group.appendChild(errMsg);
      }
    });

    if (!isValid) {
      showToast('⚠️ Please correct form errors before submitting.');
      // Scroll to first invalid field
      const firstInvalid = document.querySelector('.form-group.invalid');
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // 2. Build Job Object
    const jobObj = {
      title:            inputTitle.value.trim(),
      dept:             selectDept.value,
      type:             document.querySelector('input[name="j-type"]:checked').value,
      hours:            parseInt(inputHours.value),
      salary:           parseInt(inputSalary.value),
      location:         inputLocation.value.trim(),
      deadline:         formatDate(inputDeadline.value),
      supervisor:       inputSupervisor.value.trim(),
      email:            inputEmail.value.trim(),
      skills:           inputSkills.value.split(',').map(s => s.trim()).filter(s => s !== ''),
      description:      textareaDesc.value.trim(),
      responsibilities: textareaResp.value.split('\n').map(r => r.trim()).filter(r => r !== ''),
      postedTime:       'Just Posted'
    };

    // 3. Save to MongoDB via API
    const btnSubmit = document.getElementById('btn-submit');
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Posting Job…';

    try {
      const response = await fetch(`${API_BASE}/jobs`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(jobObj)
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Server error');
      }

      // Also keep a lightweight localStorage copy for backward-compat (jobs.html fallback)
      const existingJobs = JSON.parse(localStorage.getItem('cjb-posted-jobs') || '[]');
      existingJobs.unshift({ ...jobObj, _id: result.data._id });
      localStorage.setItem('cjb-posted-jobs', JSON.stringify(existingJobs));

      showToast('🎉 Job posted successfully! Redirecting...');
      setTimeout(() => { window.location.href = 'jobs.html'; }, 1500);

    } catch (err) {
      console.error('Failed to post job:', err);
      showToast(`❌ Failed to post job: ${err.message}. Check that the server is running.`);
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Post Job
      `;
    }
  });

  // Date formatter (e.g., "2024-08-15" -> "Aug 15, 2024")
  function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00'); // Prevent timezone offset issues
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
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
});
