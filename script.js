/* ═══════════════════════════════════════════
   KRYTPH SPORT — Interactive Layer
   ═══════════════════════════════════════════ */

// ── Cart State ──
const cart = [];

// ── DOM Ready ──
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initCountdown();
  initScrollReveal();
  initCounters();
  initNavbar();
  initCart();
  initFilters();
  initWishlist();
  initMobileMenu();
  initNewsletter();
});

/* ══════════════════════════════════════════════
   PARTICLE CANVAS
══════════════════════════════════════════════ */
function initParticles() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let particles = [];
  let animFrame;

  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', () => { resize(); createParticles(); });

  function createParticles() {
    const count = Math.floor((canvas.width * canvas.height) / 14000);
    particles = Array.from({ length: count }, () => ({
      x:  Math.random() * canvas.width,
      y:  Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r:  Math.random() * 1.5 + 0.5,
      o:  Math.random() * 0.4 + 0.1,
      c:  Math.random() > 0.7 ? '#00ff87' : '#ffffff',
    }));
  }
  createParticles();

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.c;
      ctx.globalAlpha = p.o;
      ctx.fill();

      // Connect nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[j].x - p.x;
        const dy = particles[j].y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = '#00ff87';
          ctx.globalAlpha = (1 - dist / 100) * 0.06;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    });
    ctx.globalAlpha = 1;
    animFrame = requestAnimationFrame(draw);
  }
  draw();
}

/* ══════════════════════════════════════════════
   COUNTDOWN TIMER
══════════════════════════════════════════════ */
function initCountdown() {
  const stored = sessionStorage.getItem('krytph_deadline');
  const deadline = stored
    ? new Date(Number(stored))
    : (() => {
        const d = new Date();
        d.setHours(d.getHours() + 8, d.getMinutes() + 47, d.getSeconds() + 23, 0);
        sessionStorage.setItem('krytph_deadline', d.getTime());
        return d;
      })();

  function tick() {
    const diff = deadline - Date.now();
    if (diff <= 0) return;

    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    const pad = n => String(n).padStart(2, '0');

    ['cdH', 'fH'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = pad(h);
    });
    ['cdM', 'fM'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = pad(m);
    });
    ['cdS', 'fS'].forEach(id => {
      const el = document.getElementById(id);
      if (el) animateDigit(el, pad(s));
    });
  }

  tick();
  setInterval(tick, 1000);
}

function animateDigit(el, val) {
  if (el.textContent === val) return;
  el.style.transform = 'translateY(-4px)';
  el.style.opacity = '0';
  setTimeout(() => {
    el.textContent = val;
    el.style.transform = 'translateY(4px)';
    setTimeout(() => {
      el.style.transform = 'translateY(0)';
      el.style.opacity = '1';
    }, 50);
  }, 80);
  el.style.transition = 'transform 0.08s ease, opacity 0.08s ease';
}

/* ══════════════════════════════════════════════
   SCROLL REVEAL
══════════════════════════════════════════════ */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 0.08}s`;
    io.observe(el);
  });
}

/* ══════════════════════════════════════════════
   NUMBER COUNTERS
══════════════════════════════════════════════ */
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => io.observe(c));
}

function animateCounter(el) {
  const target = Number(el.dataset.to);
  const duration = 1600;
  const start = performance.now();

  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    const val = Math.floor(ease * target);
    el.textContent = val >= 1000 ? (val / 1000).toFixed(0) + ' 000' : val;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target >= 1000 ? (target / 1000).toFixed(0) + ' 000' : target;
  }
  requestAnimationFrame(step);
}

/* ══════════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════════ */
function initNavbar() {
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      closeMobileMenu();
      const offset = 80;
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - offset,
        behavior: 'smooth'
      });
    });
  });
}

/* ══════════════════════════════════════════════
   MOBILE MENU
══════════════════════════════════════════════ */
function initMobileMenu() {
  const btn  = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  btn.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    btn.classList.toggle('open', isOpen);
  });
}

function closeMobileMenu() {
  document.getElementById('mobileMenu').classList.remove('open');
  document.getElementById('hamburger').classList.remove('open');
}

/* ══════════════════════════════════════════════
   PRODUCT FILTERS
══════════════════════════════════════════════ */
function initFilters() {
  document.querySelectorAll('.ftab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.ftab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filter = tab.dataset.filter;
      document.querySelectorAll('.pcard').forEach(card => {
        const match = filter === 'all' || card.dataset.cat === filter;
        card.style.transition = 'opacity 0.3s, transform 0.3s';
        if (match) {
          card.style.display = '';
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = '';
          });
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => { card.style.display = 'none'; }, 300);
        }
      });
    });
  });
}

/* ══════════════════════════════════════════════
   CART
══════════════════════════════════════════════ */
function initCart() {
  const cartBtn   = document.getElementById('cartBtn');
  const overlay   = document.getElementById('cartOverlay');
  const sidebar   = document.getElementById('cartSidebar');
  const closeBtn  = document.getElementById('csClose');

  cartBtn.addEventListener('click', openCart);
  overlay.addEventListener('click', closeCart);
  closeBtn.addEventListener('click', closeCart);

  document.querySelectorAll('.btn-add').forEach(btn => {
    btn.addEventListener('click', () => {
      addToCart(btn.dataset.id, btn.dataset.name, parseFloat(btn.dataset.price));
      pulseBtn(btn);
    });
  });
}

function openCart() {
  document.getElementById('cartSidebar').classList.add('open');
  document.getElementById('cartOverlay').classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('show');
  document.body.style.overflow = '';
}

function addToCart(id, name, price) {
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }
  updateCartUI();
  showToast(`${name} ajouté au panier !`);
}

function removeFromCart(id) {
  const idx = cart.findIndex(i => i.id === id);
  if (idx !== -1) cart.splice(idx, 1);
  updateCartUI();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else updateCartUI();
}

function updateCartUI() {
  const total  = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count  = cart.reduce((s, i) => s + i.qty, 0);
  const badge  = document.getElementById('cartBadge');
  const empty  = document.getElementById('csEmpty');
  const items  = document.getElementById('csItems');
  const foot   = document.getElementById('csFoot');
  const totalEl = document.getElementById('csTotal');
  const freeEl  = document.getElementById('csFreeShip');

  // Badge
  badge.textContent = count;
  badge.classList.toggle('show', count > 0);

  // Items
  if (cart.length === 0) {
    empty.style.display = '';
    items.innerHTML = '';
    foot.style.display = 'none';
  } else {
    empty.style.display = 'none';
    foot.style.display = '';
    items.innerHTML = cart.map(item => `
      <div class="cs-item" data-id="${item.id}">
        <div class="ci-thumb">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#00ff87" stroke-width="1.5">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
          </svg>
        </div>
        <div class="ci-info">
          <div class="ci-name">${item.name}</div>
          <div class="ci-price">${(item.price * item.qty).toFixed(2).replace('.', ',')}€</div>
        </div>
        <div class="ci-qty">
          <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
        </div>
        <button class="ci-del" onclick="removeFromCart('${item.id}')" aria-label="Supprimer">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    `).join('');
  }

  // Total
  totalEl.textContent = `${total.toFixed(2).replace('.', ',')}€`;

  // Free shipping
  const remaining = 50 - total;
  if (remaining > 0 && cart.length > 0) {
    freeEl.textContent = `Plus que ${remaining.toFixed(2).replace('.', ',')}€ pour la livraison gratuite !`;
    freeEl.style.display = '';
  } else if (cart.length > 0) {
    freeEl.textContent = '✓ Livraison gratuite débloquée !';
    freeEl.style.display = '';
  } else {
    freeEl.style.display = 'none';
  }
}

function pulseBtn(btn) {
  const original = btn.innerHTML;
  btn.innerHTML = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
    Ajouté !
  `;
  btn.classList.add('added');
  setTimeout(() => {
    btn.innerHTML = original;
    btn.classList.remove('added');
  }, 1800);
}

/* ══════════════════════════════════════════════
   PACK
══════════════════════════════════════════════ */
function addPackToCart() {
  const packItems = [
    { id: 'p1', name: 'Whey Protein Pro', price: 39.90 },
    { id: 'p2', name: 'Pre-Workout Elite', price: 34.90 },
    { id: 'p3', name: 'BCAA Ultra Recovery', price: 26.90 },
    { id: 'p6', name: 'Créatine Monohydrate', price: 19.90 },
  ];

  cart.length = 0;
  packItems.forEach(p => cart.push({ ...p, qty: 1 }));
  updateCartUI();
  showToast('Pack Performance ajouté au panier !');
  openCart();
}

/* ══════════════════════════════════════════════
   QUICK VIEW (stub)
══════════════════════════════════════════════ */
function openQuickView(id) {
  const products = {
    1: { name: 'Whey Protein Pro',      price: '39,90€', id: '1' },
    2: { name: 'Pre-Workout Elite',     price: '34,90€', id: '2' },
    3: { name: 'BCAA Ultra Recovery',   price: '26,90€', id: '3' },
    4: { name: 'Fat Burner Thermogenic',price: '37,90€', id: '4' },
    5: { name: 'Mass Gainer 4000',      price: '49,90€', id: '5' },
    6: { name: 'Créatine Monohydrate',  price: '19,90€', id: '6' },
  };
  const p = products[id];
  if (p) showToast(`${p.name} — ${p.price}`);
}

/* ══════════════════════════════════════════════
   WISHLIST
══════════════════════════════════════════════ */
function initWishlist() {
  document.querySelectorAll('.wish-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      btn.classList.toggle('active');
      const isActive = btn.classList.contains('active');
      showToast(isActive ? 'Ajouté aux favoris ♥' : 'Retiré des favoris');
    });
  });
}

/* ══════════════════════════════════════════════
   NEWSLETTER
══════════════════════════════════════════════ */
function initNewsletter() {
  document.getElementById('nlForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.querySelector('.nl-input');
    input.value = '';
    input.placeholder = '✓ Inscription confirmée !';
    showToast('Bienvenue ! Code -15% envoyé par email 🎉');
    setTimeout(() => { input.placeholder = 'Ton adresse email...'; }, 4000);
  });
}

/* ══════════════════════════════════════════════
   TOAST
══════════════════════════════════════════════ */
let toastTimeout;
function showToast(msg) {
  const toast   = document.getElementById('toast');
  const msgEl   = document.getElementById('toastMsg');
  msgEl.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 3000);
}
