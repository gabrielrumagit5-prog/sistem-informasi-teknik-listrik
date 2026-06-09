// ========== PRELOADER ==========
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    preloader.classList.add('hidden');
    setTimeout(() => { if (preloader) preloader.remove(); }, 600);
  }
});

// ========== MOBILE MENU ==========
document.getElementById('menu-btn')?.addEventListener('click', function() {
  document.getElementById('mobile-menu')?.classList.toggle('hidden');
});

// ========== NAVBAR SCROLL EFFECT ==========
const navbar = document.querySelector('nav');
if (navbar) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('navbar-solid');
      navbar.classList.remove('navbar-transparent');
    } else {
      navbar.classList.add('navbar-transparent');
      navbar.classList.remove('navbar-solid');
    }
  });
  // Set awal: transparan jika di atas
  if (window.scrollY <= 50) navbar.classList.add('navbar-transparent');
}

// ========== TYPING EFFECT ==========
(function() {
  const el = document.getElementById('typing-text');
  if (!el) return;
  const phrases = [
    'Sistem Tenaga Listrik',
    'Energi Terbarukan',
    'Instalasi Listrik',
    'Elektronika Daya',
    'Otomasi Industri'
  ];
  let i = 0, j = 0, current = '', isDeleting = false;
  function type() {
    current = phrases[i];
    if (isDeleting) {
      el.textContent = current.substring(0, j - 1);
      j--;
      if (j === 0) { isDeleting = false; i = (i + 1) % phrases.length; setTimeout(type, 500); return; }
    } else {
      el.textContent = current.substring(0, j + 1);
      j++;
      if (j === current.length) { isDeleting = true; setTimeout(type, 2000); return; }
    }
    setTimeout(type, isDeleting ? 40 : 80);
  }
  type();
})();

// ========== COUNT UP ANIMATION ==========
(function() {
  const counters = document.querySelectorAll('.count-up');
  if (counters.length === 0) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-target'));
        if (!target || el.dataset.counted === 'true') return;
        el.dataset.counted = 'true';
        let count = 0;
        const speed = Math.ceil(target / 40);
        const update = () => {
          count += speed;
          if (count >= target) { el.textContent = target + (el.getAttribute('data-suffix') || ''); return; }
          el.textContent = count + (el.getAttribute('data-suffix') || '');
          requestAnimationFrame(update);
        };
        update();
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
})();

// ========== LIVE SEARCH WITH HIGHLIGHT ==========
const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.addEventListener('input', function() {
    const filter = this.value.trim().toLowerCase();
    const cards = document.querySelectorAll('.dosen-card');
    let found = false;

    cards.forEach(card => {
      const nameEl = card.querySelector('h3');
      if (!nameEl) return;
      const originalName = nameEl.getAttribute('data-original-name') || nameEl.innerText;
      if (!nameEl.getAttribute('data-original-name')) {
        nameEl.setAttribute('data-original-name', originalName);
      }
      
      if (filter === '') {
        nameEl.innerHTML = originalName;
        card.style.display = '';
        found = true;
      } else if (originalName.toLowerCase().includes(filter)) {
        const regex = new RegExp(`(${filter})`, 'gi');
        nameEl.innerHTML = originalName.replace(regex, '<mark class="bg-yellow-200 text-brand-900 rounded px-1">$1</mark>');
        card.style.display = '';
        found = true;
      } else {
        card.style.display = 'none';
      }
    });

    const noResult = document.getElementById('noResult');
    if (noResult) noResult.classList.toggle('hidden', found);
  });
}

// ========== BACK TO TOP WITH PROGRESS BAR ==========
(function() {
  if (document.getElementById('back-to-top')) return;
  
  const btn = document.createElement('button');
  btn.id = 'back-to-top';
  btn.innerHTML = '<i class="fas fa-arrow-up"></i>';
  btn.style.position = 'fixed';
  btn.style.bottom = '30px';
  btn.style.right = '30px';
  btn.style.zIndex = '1000';
  btn.style.width = '48px';
  btn.style.height = '48px';
  btn.style.background = 'conic-gradient(#4f46e5 0%, #e0e7ff 0%)';
  btn.style.borderRadius = '50%';
  btn.style.border = 'none';
  btn.style.cursor = 'pointer';
  btn.style.boxShadow = '0 6px 20px rgba(79,70,229,0.4)';
  btn.style.display = 'flex';
  btn.style.alignItems = 'center';
  btn.style.justifyContent = 'center';
  btn.style.transition = 'all 0.3s ease';
  
  // Inner circle
  const inner = document.createElement('span');
  inner.style.width = '38px';
  inner.style.height = '38px';
  inner.style.borderRadius = '50%';
  inner.style.background = 'white';
  inner.style.display = 'flex';
  inner.style.alignItems = 'center';
  inner.style.justifyContent = 'center';
  inner.style.color = '#4f46e5';
  inner.style.fontSize = '1.2rem';
  inner.innerHTML = '<i class="fas fa-arrow-up"></i>';
  btn.appendChild(inner);
  
  document.body.appendChild(btn);
  
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;
    
    if (scrollTop > 500) {
      btn.style.opacity = '1';
      btn.style.visibility = 'visible';
    } else {
      btn.style.opacity = '0';
      btn.style.visibility = 'hidden';
    }
    
    btn.style.background = `conic-gradient(#4f46e5 ${progress}%, #e0e7ff ${progress}%)`;
  });
})();

// ========== ANIMASI SCROLL ==========
(function() {
  const elements = document.querySelectorAll('.animate-on-scroll');
  if (elements.length === 0) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });
  elements.forEach(el => observer.observe(el));
})();

// ========== TILT EFFECT ==========
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / centerY * -8;
    const rotateY = (x - centerX) / centerX * 8;
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
  });
});
// ========== TOAST NOTIFICATION ==========
function showToast(message, type = 'success') {
  // Buat container jika belum ada
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
  toast.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
  container.appendChild(toast);

  // Hapus setelah 3 detik
  setTimeout(() => {
    if (toast) toast.remove();
  }, 3000);
}
// ========== DARK MODE TOGGLE ==========
(function() {
  if (document.getElementById('dark-mode-toggle')) return;
  const btn = document.createElement('button');
  btn.id = 'dark-mode-toggle';
  btn.innerHTML = '<i class="fas fa-moon"></i>';
  btn.title = 'Dark Mode';
  document.body.appendChild(btn);

  // Cek localStorage
  if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
    btn.innerHTML = '<i class="fas fa-sun"></i>';
  }

  btn.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', isDark);
    btn.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
  });
})();

// ========== SMOOTH SCROLL FOR ANCHOR LINKS ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href').substring(1);
    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
// ========== NETWORK PARTICLES ==========
(function() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h;
  const particles = [];
  const count = 50;

  function resize() {
    w = canvas.width = canvas.parentElement.offsetWidth;
    h = canvas.height = canvas.parentElement.offsetHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 2 + 1
    });
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#facc15'; // gold
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 0.5;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();

      // Lines nearby
      for (let j = i + 1; j < count; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.globalAlpha = 1 - dist / 100;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
})();
// ========== PROGRESS BAR SCROLL ==========
window.addEventListener('scroll', () => {
  const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrolled = (winScroll / height) * 100;
  document.getElementById('scroll-progress').style.width = scrolled + '%';
});