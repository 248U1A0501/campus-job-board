/* =====================================================
   CAMPUS JOB BOARD — script.js
   ===================================================== */

// ── Navbar scroll effect ──
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ── Active nav link on scroll ──
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const observerOptions = { root: null, rootMargin: '-40% 0px -55% 0px', threshold: 0 };

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${entry.target.id}`) {
          link.classList.add('active');
        }
      });
    }
  });
}, observerOptions);

sections.forEach(section => sectionObserver.observe(section));

// ── Hamburger Menu ──
const hamburger = document.getElementById('hamburger');
const navLinksEl = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  const isOpen = navLinksEl.style.display === 'flex';
  navLinksEl.style.display = isOpen ? 'none' : 'flex';
  navLinksEl.style.flexDirection = 'column';
  navLinksEl.style.position = 'absolute';
  navLinksEl.style.top = '64px';
  navLinksEl.style.left = '0';
  navLinksEl.style.right = '0';
  navLinksEl.style.background = 'white';
  navLinksEl.style.padding = '16px 24px';
  navLinksEl.style.boxShadow = '0 10px 30px rgba(0,0,0,0.1)';
  navLinksEl.style.borderTop = '1px solid #E2E8F0';
});

// ── Animated counter for stats ──
function animateCounter(el, target, duration = 1800) {
  let start = 0;
  const step = target / (duration / 16);
  const tick = () => {
    start = Math.min(start + step, target);
    el.textContent = Math.floor(start).toLocaleString();
    if (start < target) requestAnimationFrame(tick);
    else el.textContent = target.toLocaleString();
  };
  tick();
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const numEl = entry.target.querySelector('.stat-number');
      if (numEl && !numEl.dataset.animated) {
        numEl.dataset.animated = 'true';
        animateCounter(numEl, parseInt(numEl.dataset.target));
      }
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.stat-card').forEach(card => statsObserver.observe(card));

// ── Card entrance animations ──
const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }, i * 80);
      cardObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.feature-card, .job-card, .stat-card').forEach(card => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'opacity .5s ease, transform .5s cubic-bezier(.4,0,.2,1)';
  cardObserver.observe(card);
});

// ── Smooth scroll for nav links ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
      // Close mobile menu
      if (window.innerWidth <= 700) {
        navLinksEl.style.display = 'none';
      }
    }
  });
});

// ── Apply button ripple effect ──
document.querySelectorAll('.btn-apply, .btn').forEach(btn => {
  btn.addEventListener('click', function (e) {
    const ripple = document.createElement('span');
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.cssText = `
      position:absolute; border-radius:50%;
      width:${size}px; height:${size}px;
      background:rgba(255,255,255,0.35);
      left:${e.clientX - rect.left - size/2}px;
      top:${e.clientY - rect.top - size/2}px;
      transform:scale(0); animation:ripple .6s linear;
      pointer-events:none;
    `;
    if (!document.getElementById('ripple-style')) {
      const style = document.createElement('style');
      style.id = 'ripple-style';
      style.textContent = '@keyframes ripple{to{transform:scale(2);opacity:0}}';
      document.head.appendChild(style);
    }
    this.style.position = 'relative';
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

// ── Parallax on hero shapes ──
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  const shapes = document.querySelectorAll('.shape');
  shapes.forEach((shape, i) => {
    const speed = (i + 1) * 0.15;
    shape.style.transform = `translateY(${scrollY * speed}px)`;
  });
});

// ── Job card skill tag hover tint ──
document.querySelectorAll('.skill-tag').forEach(tag => {
  tag.addEventListener('mouseenter', function () {
    this.style.background = 'rgba(37,99,235,0.1)';
    this.style.color = '#2563EB';
    this.style.borderColor = 'rgba(37,99,235,0.2)';
  });
  tag.addEventListener('mouseleave', function () {
    this.style.background = '';
    this.style.color = '';
    this.style.borderColor = '';
  });
});

console.log('%c🎓 Campus Job Board', 'color:#2563EB;font-size:18px;font-weight:800;');
console.log('%cPowered by talent, built for students.', 'color:#14B8A6;font-size:12px;');

// ── LOGIN MODAL LOGIC ──────────────────────────────────
const loginModal = document.getElementById('login-modal');

// Close modal on backdrop click
if (loginModal) {
  loginModal.addEventListener('click', (e) => {
    if (e.target === loginModal) closeModal();
  });
}

// Close button
const modalCloseBtn = document.getElementById('modal-close');
if (modalCloseBtn) {
  modalCloseBtn.addEventListener('click', closeModal);
}

// Escape key to close
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && loginModal && loginModal.classList.contains('open')) {
    closeModal();
  }
});

function closeModal() {
  if (loginModal) {
    loginModal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// Open modal and lock scroll
const loginBtn = document.getElementById('login-btn');
if (loginBtn) {
  loginBtn.addEventListener('click', () => {
    if (loginModal) {
      loginModal.classList.add('open');
      document.body.style.overflow = 'hidden';
      // Focus first input
      setTimeout(() => {
        const firstInput = document.getElementById('signin-email');
        if (firstInput) firstInput.focus();
      }, 400);
    }
  });
}

// Tab switching
function switchTab(tab) {
  const signinForm = document.getElementById('form-signin');
  const signupForm = document.getElementById('form-signup');
  const tabSignin  = document.getElementById('tab-signin');
  const tabSignup  = document.getElementById('tab-signup');

  if (tab === 'signin') {
    signinForm.style.display = 'block';
    signupForm.style.display = 'none';
    tabSignin.classList.add('active');
    tabSignup.classList.remove('active');
  } else {
    signinForm.style.display = 'none';
    signupForm.style.display = 'block';
    tabSignup.classList.add('active');
    tabSignin.classList.remove('active');
  }
}

// Password visibility toggle
function togglePw(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isText = input.type === 'text';
  input.type = isText ? 'password' : 'text';
  btn.style.color = isText ? '#94A3B8' : '#2563EB';
}

// Google login (placeholder)
function googleLogin() {
  showLoginToast('🚧 Google login coming soon! Use demo credentials.', '#F59E0B');
}

// ── Sign In Form Submit ────────────────────────────────
const signinForm = document.getElementById('form-signin');
if (signinForm) {
  signinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email    = document.getElementById('signin-email').value.trim();
    const password = document.getElementById('signin-password').value.trim();
    const errEl    = document.getElementById('signin-error');
    const btnText  = document.getElementById('signin-btn-text');
    const spinner  = document.getElementById('signin-spinner');

    errEl.style.display = 'none';

    // Basic validation
    if (!email || !password) {
      errEl.textContent = '⚠️ Please fill in both email and password.';
      errEl.style.display = 'block';
      return;
    }
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRx.test(email)) {
      errEl.textContent = '⚠️ Please enter a valid email address.';
      errEl.style.display = 'block';
      return;
    }
    if (password.length < 6) {
      errEl.textContent = '⚠️ Password must be at least 6 characters.';
      errEl.style.display = 'block';
      return;
    }

    // Simulate loading
    btnText.style.display = 'none';
    spinner.style.display = 'inline';

    setTimeout(() => {
      // Accept any valid email/password since we don't have a user database yet
      const validEmail = email.includes('@');
      const validPass  = password.length >= 6;

      if (validEmail && validPass) {
        // Success — save session and redirect
        // Extract a display name from the email (e.g. name@domain.com -> "Name")
        const namePart = email.split('@')[0];
        const displayName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
        
        localStorage.setItem('cjb-user', JSON.stringify({ name: displayName, email: email, dept: 'Student' }));
        showLoginToast('✅ Logged in successfully! Redirecting...', '#10B981');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 1200);
      } else {
        // Wrong credentials format
        btnText.style.display = 'inline';
        spinner.style.display = 'none';
        errEl.textContent = '❌ Invalid email or password.';
        errEl.style.display = 'block';
        document.getElementById('signin-password').classList.add('error');
        document.getElementById('signin-email').classList.add('error');
      }
    }, 1000);
  });
}

// ── Sign Up Form Submit ────────────────────────────────
const signupForm = document.getElementById('form-signup');
if (signupForm) {
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const fname    = document.getElementById('signup-fname').value.trim();
    const lname    = document.getElementById('signup-lname').value.trim();
    const email    = document.getElementById('signup-email').value.trim();
    const dept     = document.getElementById('signup-dept').value;
    const password = document.getElementById('signup-password').value;
    const errEl    = document.getElementById('signup-error');

    errEl.style.display = 'none';

    if (!fname || !lname || !email || !dept || !password) {
      errEl.textContent = '⚠️ Please fill in all fields.';
      errEl.style.display = 'block';
      return;
    }
    if (password.length < 8) {
      errEl.textContent = '⚠️ Password must be at least 8 characters.';
      errEl.style.display = 'block';
      return;
    }

    // Save new user
    const newUser = { name: `${fname} ${lname}`, email, dept };
    localStorage.setItem('cjb-user', JSON.stringify(newUser));
    showLoginToast('🎉 Account created! Welcome to CampusJobs!', '#10B981');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1400);
  });
}

// Clear error highlights on input
['signin-email', 'signin-password'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => el.classList.remove('error'));
});

// Toast inside modal
function showLoginToast(msg, color = '#0F172A') {
  let t = document.getElementById('login-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'login-toast';
    Object.assign(t.style, {
      position: 'fixed', bottom: '28px', left: '50%',
      transform: 'translateX(-50%) translateY(80px)',
      background: color, color: 'white',
      padding: '12px 24px', borderRadius: '12px',
      fontSize: '.88rem', fontWeight: '700',
      fontFamily: 'Poppins, sans-serif',
      boxShadow: '0 10px 40px rgba(0,0,0,.25)',
      zIndex: '99999', transition: 'all .3s ease',
      opacity: '0', whiteSpace: 'nowrap',
    });
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.background = color;
  t.style.transform = 'translateX(-50%) translateY(0)';
  t.style.opacity = '1';
  clearTimeout(t._timer);
  t._timer = setTimeout(() => {
    t.style.transform = 'translateX(-50%) translateY(80px)';
    t.style.opacity = '0';
  }, 3000);
}

