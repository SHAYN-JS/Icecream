// script.js (yangilangan) - Bu fayl veb-saytning JavaScript kodini o'z ichiga oladi, mahsulotlar, savatcha va boshqa funksiyalarni boshqaradi.

// Elementlarni tanlash: Mahsulotlar ro'yxati uchun DOM elementlari
const productsEl = document.getElementById('products');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const categoriesEl = document.getElementById('categories');

// Savatcha bilan bog'liq elementlar
const cartBtn = document.getElementById('cart-btn');
const cartCountEl = document.getElementById('cart-count');
const cartModal = document.getElementById('cart-modal');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const cartClose = document.getElementById('cart-close');
const checkoutBtn = document.getElementById('checkout-btn');

// Yetkazib berish modal oynasi elementlari
const shippingModal = document.getElementById('shipping-modal');
const shipAddressInput = document.getElementById('ship-address');
const useExampleBtn = document.getElementById('use-example');
const shipCancelBtn = document.getElementById('ship-cancel');
const shipConfirmBtn = document.getElementById('ship-confirm');

// Bildirishnoma elementi
const notification = document.getElementById('notification');

// Global o'zgaruvchilar: Mahsulotlar massivi va kategoriyalar to'plami
let products = [];
let categories = new Set();

// Savatcha kaliti va misol manzil
const CART_KEY = 'cs_cart_demo';
const EXAMPLE_ADDR = "Samarqand viloyati, Chelak shahri, Payariq tumani, Sharq ko'chasi, 198-chi uy";

// Mahsulotlarni yuklash funksiyasi: products.json faylidan ma'lumotlarni yuklaydi
async function loadProducts() {
    try {
        const res = await fetch('products.json');
        products = await res.json();
        extractCategories(); // Kategoriyalarni ajratib olish
        renderCategories(); // Kategoriyalarni render qilish
        renderCartCount(); // Savatcha sonini yangilash
        showSection('home'); // Bosh sahifani ko‘rsatish
    } catch (e) {
        productsEl.innerHTML = '<p style="color:red">Mahsulotlarni yuklashda xatolik — products.json borligini tekshiring.</p>';
        console.error(e);
    }
}

// Kategoriyalarni ajratib olish funksiyasi: Mahsulotlardan unik kategoriyalarni oladi
function extractCategories() {
    products.forEach(p => categories.add(p.category));
}

// Kategoriyalarni render qilish funksiyasi: Kategoriya tugmalarini yaratadi
function renderCategories() {
    categoriesEl.innerHTML = '';
    Array.from(categories).sort().forEach(cat => {
        const btn = document.createElement('button');
        btn.className = 'chip';
        btn.textContent = cat;
        btn.onclick = () => {
            searchInput.value = cat;
            doSearch(cat);
            showSection('products-section');
        };
        categoriesEl.appendChild(btn);
    });

    // Register tugmasini qo'shish
    const regBtn = document.createElement('button');
    regBtn.className = 'chip';
    regBtn.textContent = 'Register';
    regBtn.onclick = () => showSection('register-section');
    categoriesEl.appendChild(regBtn);
}

// Mahsulotlarni render qilish funksiyasi: Berilgan ro'yxatni ko'rsatadi
function renderProducts(list) {
    if (!list || list.length === 0) {
        productsEl.innerHTML = '<p>Hech qanday mahsulot topilmadi.</p>';
        return;
    }
    productsEl.innerHTML = '';
    list.forEach(p => {
        const card = document.createElement('article');
        card.className = 'card';
        card.innerHTML = `
            <img src="${p.image}" alt="${escapeHtml(p.name)}" />
            <div>
                <h4>${escapeHtml(p.name)}</h4>
                <div class="meta">${escapeHtml(p.description)}</div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center">
                <div class="price">$${escapeHtml(p.price)}</div>
                <div>
                    <button onclick="viewProduct(${p.id})">Ko'rish</button>
                    <button onclick="addToCart(${p.id})">sotib olish</button>
                </div>
            </div>
        `;
        productsEl.appendChild(card);
    });
}

// HTML xavfsizligi uchun funksiya: Matnni escape qiladi
function escapeHtml(text) {
    return String(text)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", "&#039;");
}

// Qidiruv funksiyasi: Mahsulotlarni filtrlaydi
function doSearch(query) {
    const q = String(query || searchInput.value || '').trim().toLowerCase();
    if (q === '') {
        renderProducts(products);
        return;
    }
    const filtered = products.filter(p => {
        return p.name.toLowerCase().includes(q) ||
            (p.category && p.category.toLowerCase().includes(q)) ||
            (p.description && p.description.toLowerCase().includes(q));
    });
    renderProducts(filtered);
}

// Mahsulotni ko'rish funksiyasi: Mahsulotni topib, sahifani yangilaydi
function viewProduct(id) {
    const p = products.find(x => x.id === id);
    if (!p) {
        showNotification('Mahsulot topilmadi');
        return;
    }
    showSection('products-section'); // Kategoriyalar va mahsulotlar bo‘limini ochish
    renderProducts(products); // Barcha mahsulotlarni ko‘rsatish
}

// Savatchani olish funksiyasi: LocalStorage'dan savatchani yuklaydi
function getCart() {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}

// Savatchani saqlash funksiyasi: Savatchani LocalStorage'ga yozadi
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCartCount();
}

// Savatchaga qo'shish funksiyasi: Mahsulotni savatchaga qo'shadi
function addToCart(id) {
    const p = products.find(x => x.id === id);
    if (!p) {
        showNotification('Mahsulot topilmadi');
        return;
    }
    const cart = getCart();
    const found = cart.find(i => i.id === id);
    if (found) {
        found.qty += 1;
    } else {
        cart.push({ id: p.id, name: p.name, price: Number(p.price), image: p.image, qty: 1 });
    }
    saveCart(cart);
    showNotification(`${p.name} savatchaga qo'shildi`);
}

// Savatcha sonini render qilish funksiyasi: Savatchadagi umumiy miqdorni ko'rsatadi
function renderCartCount() {
    const cart = getCart();
    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    cartCountEl.textContent = totalQty;
}

// Savatcha modalini render qilish funksiyasi: Savatcha tarkibini ko'rsatadi
function renderCartModal() {
    const cart = getCart();
    cartItemsEl.innerHTML = '';
    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p>Savatcha bo‘sh</p>';
        cartTotalEl.textContent = '0';
        return;
    }
    let total = 0;
    cart.forEach(item => {
        total += item.price * item.qty;
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <img src="${item.image}" alt="${escapeHtml(item.name)}" />
            <div class="meta">
                <strong>${escapeHtml(item.name)}</strong><br/>
                $${item.price} x ${item.qty}
            </div>
            <div class="cart-actions">
                <button onclick="changeQty(${item.id}, -1)">-</button>
                <button onclick="changeQty(${item.id}, 1)">+</button>
                <button onclick="removeItem(${item.id})">O'chirish</button>
            </div>
        `;
        cartItemsEl.appendChild(div);
    });
    cartTotalEl.textContent = total.toFixed(2);
}

// Miqdorni o'zgartirish funksiyasi: Savatchadagi mahsulot miqdorini yangilaydi
function changeQty(id, delta) {
    const cart = getCart();
    const idx = cart.findIndex(i => i.id === id);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveCart(cart);
    renderCartModal();
}

// Elementni o'chirish funksiyasi: Savatchadan mahsulotni olib tashlaydi
function removeItem(id) {
    let cart = getCart();
    cart = cart.filter(i => i.id !== id);
    saveCart(cart);
    renderCartModal();
}

// Bildirishnoma ko'rsatish funksiyasi: Vaqtinchalik xabarni chiqaradi
function showNotification(message) {
    notification.textContent = message;
    notification.classList.remove('hidden');
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 3000);
}

// Bo'limni ko'rsatish funksiyasi: Berilgan bo'limni faollashtiradi
function showSection(sectionId) {
    document.querySelectorAll('main section').forEach(section => {
        section.style.display = section.id === sectionId ? 'block' : 'none';
    });
}

// Savatcha tugmasi hodisasi: Savatcha modalini ochadi
cartBtn.addEventListener('click', () => {
    renderCartModal();
    cartModal.classList.remove('hidden');
});

// Savatcha yopish tugmasi hodisasi
cartClose.addEventListener('click', () => cartModal.classList.add('hidden'));

// Checkout tugmasi hodisasi: Yetkazib berish modalini ochadi
checkoutBtn.addEventListener('click', () => {
    cartModal.classList.add('hidden');
    shippingModal.classList.remove('hidden');
});

// Misol manzil tugmasi hodisasi
useExampleBtn.addEventListener('click', () => {
    shipAddressInput.value = EXAMPLE_ADDR;
});

// Yetkazib berishni bekor qilish tugmasi hodisasi
shipCancelBtn.addEventListener('click', () => shippingModal.classList.add('hidden'));

// Yetkazib berishni tasdiqlash tugmasi hodisasi: Buyurtmani saqlaydi
shipConfirmBtn.addEventListener('click', () => {
    const addr = (shipAddressInput.value || '').trim();
    if (!addr) {
        showNotification('Iltimos manzilni kiriting yoki "Use example address" bosing.');
        return;
    }
    if (addr !== EXAMPLE_ADDR) {
        showNotification("Hozir demo faqat misol manzilga yetkazadi. Iltimos 'Use example address' tugmasini bosing yoki aniq misol manzilni kiriting.");
        return;
    }
    const cart = getCart();
    if (cart.length === 0) {
        showNotification('Savatcha bo‘sh');
        shippingModal.classList.add('hidden');
        return;
    }
    const orders = JSON.parse(localStorage.getItem('cs_orders_demo') || '[]');
    const order = {
        id: 'ORD-' + Date.now(),
        items: cart,
        total: cart.reduce((s, i) => s + i.price * i.qty, 0),
        address: addr,
        created: new Date().toISOString()
    };
    orders.push(order);
    localStorage.setItem('cs_orders_demo', JSON.stringify(orders));
    localStorage.setItem(CART_KEY, JSON.stringify([]));
    renderCartCount();
    shippingModal.classList.add('hidden');
    showNotification('Buyurtma qabul qilindi! Order ID: ' + order.id);
});

// Ro'yxatdan o'tish formasi hodisasi: Foydalanuvchini saqlaydi
document.getElementById('registerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('reg-email').value.trim();
    const pass = document.getElementById('reg-pass').value;
    if (!email || !pass) {
        showNotification('Iltimos barcha maydonlarni to‘ldiring');
        return;
    }
    const user = { email, pass, created: new Date().toISOString() };
    const users = JSON.parse(localStorage.getItem('cs_users') || '[]');
    users.push(user);
    localStorage.setItem('cs_users', JSON.stringify(users));
    showNotification('Siz ro‘yxatdan o‘tdingiz!');
    document.getElementById('registerForm').reset();
    showSection('home');
});

// Ro'yxatdan o'tishni bekor qilish tugmasi hodisasi
document.getElementById('reg-cancel').addEventListener('click', () => {
    showSection('home');
});

// Yilni ko'rsatish
document.getElementById('year').textContent = new Date().getFullYear();

// Global funksiyalarni belgilash
window.viewProduct = viewProduct;
window.addToCart = addToCart;
window.changeQty = changeQty;
window.removeItem = removeItem;

// Mahsulotlarni yuklashni chaqirish
loadProducts();

// Bo'limni ko'rsatish funksiyasi (ikkilamchi ta'rif, oldingi bilan bir xil)
function showSection(sectionId) {
    document.querySelectorAll('main section').forEach(section => {
        section.style.display = section.id === sectionId ? 'block' : 'none';
    });
}


// "Qidir" tugmasini ishga tushirish hodisasi
searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();
    doSearch(query);
    showSection('products-section');
});

// Enter bosilganda ham qidirishni faollashtirish hodisasi
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        const query = searchInput.value.trim();
        doSearch(query);
        showSection('products-section');
    }
});