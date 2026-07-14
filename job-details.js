/* =====================================================
   CAMPUS JOB BOARD — job-details.js
   ===================================================== */

'use strict';

// ── DOM Refs ──────────────────────────────────────────
const modalOverlay = document.getElementById('modal-overlay');
const applyModal   = document.getElementById('apply-modal');
const modalClose   = document.getElementById('modal-close');
const modalCancel  = document.getElementById('modal-cancel');
const applyForm    = document.getElementById('apply-form');

// All apply buttons
const applyBtns = [
  document.getElementById('apply-btn-hero'),
  document.getElementById('apply-btn-main'),
  document.getElementById('apply-btn-side'),
];

// All save buttons
const saveBtns = [
  document.getElementById('save-btn-hero'),
  document.getElementById('save-btn-main'),
  document.getElementById('save-btn-side'),
];

const shareBtn = document.getElementById('share-btn');

// ── Navbar scroll ─────────────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
});

// ── Hamburger ─────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');
if (hamburger) {
  hamburger.addEventListener('click', () => {
    const open = navLinks.style.display === 'flex';
    if (open) {
      navLinks.style.display = 'none';
    } else {
      Object.assign(navLinks.style, {
        display: 'flex',
        flexDirection: 'column',
        position: 'absolute',
        top: '60px', left: '0', right: '0',
        background: 'white',
        padding: '16px 24px',
        boxShadow: '0 10px 30px rgba(0,0,0,.1)',
        borderTop: '1px solid #E2E8F0',
        zIndex: '999',
      });
    }
  });
}

// ── Apply Modal ───────────────────────────────────────
function openModal() {
  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  // Focus first input after animation
  setTimeout(() => {
    const firstInput = applyForm.querySelector('input');
    if (firstInput) firstInput.focus();
  }, 300);
}

function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

applyBtns.forEach(btn => {
  if (btn) btn.addEventListener('click', openModal);
});

if (modalClose)  modalClose.addEventListener('click', closeModal);
if (modalCancel) modalCancel.addEventListener('click', closeModal);

// Close on overlay click (not on modal itself)
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('open')) {
    closeModal();
  }
});

// ── Form Submission ───────────────────────────────────
applyForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const submitBtn = document.getElementById('btn-submit');
  submitBtn.classList.add('loading');
  submitBtn.textContent = 'Submitting…';

  // Simulate submission
  setTimeout(() => {
    closeModal();
    applyForm.reset();
    submitBtn.classList.remove('loading');
    submitBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M22 2L11 13"/><path d="M22 2L15 22l-4-9-9-4z"/>
      </svg>
      Submit Application
    `;
    showToast('🎉 Application submitted successfully!');
  }, 1500);
});

// ── File Drop Zone ────────────────────────────────────
const fileDrop = document.getElementById('file-drop');
const fileInput = document.getElementById('f-resume');

if (fileDrop) {
  ['dragenter', 'dragover'].forEach(evt => {
    fileDrop.addEventListener(evt, (e) => {
      e.preventDefault();
      fileDrop.style.borderColor = '#2563EB';
      fileDrop.style.background = 'rgba(37,99,235,.06)';
    });
  });

  ['dragleave', 'drop'].forEach(evt => {
    fileDrop.addEventListener(evt, (e) => {
      e.preventDefault();
      fileDrop.style.borderColor = '';
      fileDrop.style.background = '';
    });
  });

  fileDrop.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  });

  fileDrop.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) {
      handleFile(fileInput.files[0]);
    }
  });
}

function handleFile(file) {
  const validTypes = ['application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

  if (!validTypes.includes(file.type)) {
    showToast('⚠️ Please upload a PDF or Word document');
    return;
  }

  fileDrop.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
    <span style="color:#10B981;font-weight:600">${file.name}</span>
    <span style="font-size:.72rem;color:#94A3B8">${(file.size / 1024).toFixed(1)} KB</span>
  `;
}

// ── Save / Bookmark ───────────────────────────────────
let isSaved = localStorage.getItem('cjb-saved-research') === 'true';

function updateSaveState() {
  saveBtns.forEach(btn => {
    if (!btn) return;
    if (isSaved) {
      btn.classList.add('saved');
      // Update text for buttons that have text
      const svg = btn.querySelector('svg').outerHTML;
      if (btn.id === 'save-btn-hero' || btn.id === 'save-btn-main') {
        btn.innerHTML = svg + ' Saved';
      } else {
        btn.innerHTML = svg + ' Saved';
      }
    } else {
      btn.classList.remove('saved');
      const svg = btn.querySelector('svg').outerHTML;
      btn.innerHTML = svg + ' Save Job';
    }
  });
}

saveBtns.forEach(btn => {
  if (!btn) return;
  btn.addEventListener('click', () => {
    isSaved = !isSaved;
    localStorage.setItem('cjb-saved-research', isSaved);
    updateSaveState();
    showToast(isSaved ? '🔖 Job saved to your list!' : 'Removed from saved jobs');
  });
});

// Restore on load
updateSaveState();

// ── Share Button ──────────────────────────────────────
if (shareBtn) {
  shareBtn.addEventListener('click', () => {
    if (navigator.share) {
      navigator.share({
        title: 'Research Assistant – Campus Job Board',
        text: 'Check out this campus job: Research Assistant at CS Department ($14/hr)',
        url: window.location.href,
      }).catch(() => {});
    } else {
      // Fallback: copy URL
      navigator.clipboard.writeText(window.location.href).then(() => {
        showToast('🔗 Link copied to clipboard!');
      }).catch(() => {
        showToast('🔗 Share this page: ' + window.location.href);
      });
    }
  });
}

// ── Scroll-triggered card animations ──────────────────
const animObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.animationDelay = `${i * 80}ms`;
      entry.target.style.animationPlayState = 'running';
      animObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.content-card, .side-card, .benefit-card, .step').forEach(el => {
  el.style.animationPlayState = 'paused';
  animObserver.observe(el);
});

// ── Skill level bars animation ────────────────────────
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const fills = entry.target.querySelectorAll('.level-fill');
      fills.forEach(fill => {
        const width = fill.style.width;
        fill.style.width = '0%';
        requestAnimationFrame(() => {
          setTimeout(() => { fill.style.width = width; }, 200);
        });
      });
      skillObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

const skillsCard = document.getElementById('card-skills');
if (skillsCard) skillObserver.observe(skillsCard);

// ── Process step entrance ─────────────────────────────
const stepObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateX(0)';
      }, i * 150);
      stepObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.step').forEach((step, i) => {
  step.style.opacity = '0';
  step.style.transform = 'translateX(-20px)';
  step.style.transition = `opacity .45s ease ${i * 100}ms, transform .45s cubic-bezier(.4,0,.2,1) ${i * 100}ms`;
  stepObserver.observe(step);
});

// ── Benefit card stagger ──────────────────────────────
const benObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, i * 100);
      benObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.benefit-card').forEach((card, i) => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(20px)';
  card.style.transition = `opacity .45s ease ${i * 80}ms, transform .45s cubic-bezier(.4,0,.2,1) ${i * 80}ms`;
  benObserver.observe(card);
});

// ── Skill item hover ripple ───────────────────────────
document.querySelectorAll('.skill-item').forEach(item => {
  item.addEventListener('mouseenter', () => {
    item.style.borderColor = '#2563EB33';
  });
  item.addEventListener('mouseleave', () => {
    item.style.borderColor = '';
  });
});

// ── Similar job hover ─────────────────────────────────
document.querySelectorAll('.sim-job').forEach(job => {
  job.addEventListener('click', (e) => {
    e.preventDefault();
    showToast('📋 Opening job details…');
  });
});

// ── Apply button ripple effect ────────────────────────
document.querySelectorAll('.btn-apply-hero, .btn-apply-main, .btn-apply-side, .btn-submit').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const ripple = document.createElement('span');
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    Object.assign(ripple.style, {
      position: 'absolute', borderRadius: '50%',
      width: size + 'px', height: size + 'px',
      background: 'rgba(255,255,255,.3)',
      left: (e.clientX - rect.left - size / 2) + 'px',
      top: (e.clientY - rect.top - size / 2) + 'px',
      transform: 'scale(0)',
      animation: 'ripple .5s linear',
      pointerEvents: 'none',
    });
    if (!document.getElementById('ripple-css')) {
      const s = document.createElement('style');
      s.id = 'ripple-css';
      s.textContent = '@keyframes ripple{to{transform:scale(2.5);opacity:0}}';
      document.head.appendChild(s);
    }
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);
  });
});

// ── Toast ─────────────────────────────────────────────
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
      zIndex: '9999',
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

// ── Quick stats counter animation ─────────────────────
const qsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.qs-val').forEach(val => {
        const text = val.textContent;
        // Only animate pure numbers
        const num = parseInt(text);
        if (!isNaN(num) && text === String(num)) {
          val.textContent = '0';
          animateNum(val, num, 1200);
        }
      });
      qsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const quickStats = document.querySelector('.quick-stats');
if (quickStats) qsObserver.observe(quickStats);

function animateNum(el, target, duration) {
  let start = 0;
  const step = target / (duration / 16);
  const tick = () => {
    start = Math.min(start + step, target);
    el.textContent = Math.floor(start);
    if (start < target) requestAnimationFrame(tick);
    else el.textContent = target;
  };
  tick();
}

// ── Parallax hero blobs ───────────────────────────────
window.addEventListener('scroll', () => {
  const sy = window.scrollY;
  document.querySelectorAll('.hero-blob').forEach((blob, i) => {
    blob.style.transform = `translateY(${sy * (i + 1) * 0.12}px)`;
  });
});

// ── Log ───────────────────────────────────────────────
console.log('%c🎓 Campus Job Board — Job Details', 'color:#2563EB;font-size:14px;font-weight:800');
