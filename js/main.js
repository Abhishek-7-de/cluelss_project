// ====== CLUELESS — Main JS ======

// --- Cart State ---
let cart = JSON.parse(localStorage.getItem('clueless_cart') || '[]');
updateCartBadge();

// --- Nav Scroll ---
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
});

// --- Hamburger ---
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('active');
      hamburger.classList.remove('active');
    });
  });
}

// --- Search Modal ---
const searchBtn = document.getElementById('searchBtn');
const searchModal = document.getElementById('searchModal');
const searchClose = document.getElementById('searchClose');
if (searchBtn && searchModal) {
  searchBtn.addEventListener('click', e => { e.preventDefault(); searchModal.classList.add('active'); });
  if (searchClose) searchClose.addEventListener('click', () => searchModal.classList.remove('active'));
  searchModal.addEventListener('click', e => { if (e.target === searchModal) searchModal.classList.remove('active'); });
}

// --- Wardrobe ---
const wardrobe = document.getElementById('wardrobe');
if (wardrobe) {
  wardrobe.addEventListener('click', () => wardrobe.classList.toggle('open'));
}

// --- Toast ---
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// --- Cart Functions ---
function addToCart(name, price, img) {
  const existing = cart.find(i => i.name === name);
  if (existing) { existing.qty++; }
  else { cart.push({ name, price, qty: 1, img: img || 'assets/tshirt1.png' }); }
  saveCart();
  showToast(`${name} added to cart ✓`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  if (typeof renderCart === 'function') renderCart();
}

function updateQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  saveCart();
  if (typeof renderCart === 'function') renderCart();
}

function saveCart() {
  localStorage.setItem('clueless_cart', JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const badges = document.querySelectorAll('.badge');
  const total = cart.reduce((s, i) => s + i.qty, 0);
  badges.forEach(b => b.textContent = total);
}

function getCartTotal() {
  return cart.reduce((s, i) => s + (i.price * i.qty), 0);
}

// --- Intersection Observer for animations ---
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.product-card, .feature-card, .dash-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'all 0.6s cubic-bezier(0.16,1,0.3,1)';
  observer.observe(el);
});

// --- Quick View ---
function openQuickView(name, category, price, img, desc) {
  let modal = document.getElementById('qvModal');
  if (!modal) return;
  modal.querySelector('.qv-img').src = img;
  modal.querySelector('h2').textContent = name;
  modal.querySelector('.qv-cat').textContent = category;
  modal.querySelector('.qv-price').textContent = '₹' + price.toLocaleString();
  modal.querySelector('.qv-desc').textContent = desc || 'Premium quality, 300 GSM cotton. Oversized fit with drop shoulders. Designer graphic print.';
  modal.classList.add('active');
}

// Quick view buttons
document.querySelectorAll('.product-overlay .btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    e.preventDefault();
    const card = this.closest('.product-card');
    const name = card.querySelector('.product-name').textContent;
    const cat = card.querySelector('.product-category').textContent;
    const priceText = card.querySelector('.product-price').textContent;
    const price = parseInt(priceText.replace(/[^0-9]/g, '').slice(-4));
    const img = card.querySelector('.product-img').src;
    openQuickView(name, cat, price, img);
  });
});

// --- Size selector ---
document.querySelectorAll('.qv-sizes button').forEach(btn => {
  btn.addEventListener('click', function() {
    this.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
  });
});

// --- Filter buttons ---
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
    const filter = this.dataset.filter;
    document.querySelectorAll('.product-card').forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.style.display = '';
        setTimeout(() => { card.style.opacity = '1'; card.style.transform = 'translateY(0)'; }, 50);
      } else {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => card.style.display = 'none', 400);
      }
    });
  });
});

// --- Smooth page transitions ---
document.querySelectorAll('a[href]').forEach(a => {
  if (a.hostname === window.location.hostname || !a.hostname) {
    a.addEventListener('click', function(e) {
      if (this.getAttribute('href').startsWith('#')) return;
      e.preventDefault();
      const href = this.getAttribute('href');
      document.body.style.opacity = '0';
      document.body.style.transition = 'opacity 0.3s ease';
      setTimeout(() => window.location.href = href, 300);
    });
  }
});

// Page load fade in
window.addEventListener('load', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.4s ease';
  requestAnimationFrame(() => { document.body.style.opacity = '1'; });
});

// --- Cursor glow effect ---
const glow = document.createElement('div');
glow.style.cssText = 'position:fixed;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(200,255,0,0.04) 0%,transparent 70%);pointer-events:none;z-index:0;transition:transform 0.15s ease;';
document.body.appendChild(glow);
document.addEventListener('mousemove', e => {
  glow.style.left = (e.clientX - 150) + 'px';
  glow.style.top = (e.clientY - 150) + 'px';
});
