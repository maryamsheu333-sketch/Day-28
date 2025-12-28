// ==========================================
// 1. CONFIGURATION & STATE
// ==========================================
const apiKey = 'fepgOenP0C0Qch4EikkLtq5RPulNNAuzzEcrg54HSWM'; 
let products = []; 
let cart = JSON.parse(localStorage.getItem('aura-cart')) || [];
let page = 1;      
let isFetching = false;
let currentQuery = 'jewelry'; // Default search query

const prefixes = ["Royal", "Eternal", "Vintage", "Crystal", "Golden", "Midnight"];
const types = ["Necklace", "Ring", "Bracelet", "Earrings", "Choker"];

// ==========================================
// 2. CORE UTILITIES
// ==========================================

function createProductFromImage(photo) {
    const name = `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${types[Math.floor(Math.random() * types.length)]}`;
    const price = Math.floor(Math.random() * (2500 - 150 + 1)) + 150;
    return {
        id: photo.id,
        name: name,
        price: price,
        image: photo.urls.regular
    };
}

function navigateTo(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    window.scrollTo(0, 0);
}

// ==========================================
// 3. API & SHOP LOGIC
// ==========================================

async function fetchJewelry() {
    if (isFetching) return;
    isFetching = true;

    try {
        const response = await fetch(`https://api.unsplash.com/search/photos?query=${currentQuery}&client_id=${apiKey}&per_page=12&page=${page}`);
        const data = await response.json();
        
        if (page === 1) document.getElementById('product-grid').innerHTML = '';

        const newProducts = data.results.map(photo => createProductFromImage(photo));
        products = [...products, ...newProducts];
        renderShop(newProducts);
        
        page++;
        isFetching = false;
    } catch (error) {
        console.error("API Error:", error);
        isFetching = false;
    }
}

function renderShop(itemsToAppend) {
    const grid = document.getElementById('product-grid');
    
    itemsToAppend.forEach(p => {
        const productHTML = `
            <div class="group cursor-pointer animate-fade-in">
                <div class="relative overflow-hidden aspect-[4/5] bg-stone-200">
                    <img src="${p.image}" class="w-full h-full object-cover transition duration-700 group-hover:scale-105" loading="lazy">
                    <button onclick="addToCart('${p.id}')" class="absolute bottom-0 w-full bg-stone-900 text-white py-4 opacity-0 group-hover:opacity-100 transition-opacity uppercase text-xs tracking-tighter">
                        Add to Cart
                    </button>
                </div>
                <div class="mt-4 flex justify-between items-start">
                    <div>
                        <h3 class="font-medium text-stone-800">${p.name}</h3>
                        <p class="text-stone-500 text-sm">$${p.price}</p>
                    </div>
                </div>
            </div>
        `;
        grid.insertAdjacentHTML('beforeend', productHTML);
    });
}

// ==========================================
// 4. SEARCH & FILTERING
// ==========================================

async function filterByCategory(newQuery) {
    currentQuery = newQuery;
    page = 1;
    products = [];
    document.getElementById('product-grid').innerHTML = '<p class="col-span-full text-center py-10 italic">Exploring our collection...</p>';
    await fetchJewelry();
}

function handleSearch() {
    const input = document.getElementById('search-input');
    if (input.value.trim() !== "") {
        filterByCategory(input.value);
    }
}

// ==========================================
// 5. CART & CHECKOUT LOGIC
// ==========================================

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if(product) {
        cart.push(product);
        updateCartUI();
    }
}

function updateCartUI() {
    const countElement = document.getElementById('cart-count');
    if(countElement) countElement.innerText = cart.length;
    localStorage.setItem('aura-cart', JSON.stringify(cart));
}

function openCheckout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    
    const summaryContainer = document.getElementById('checkout-items');
    const totalContainer = document.getElementById('checkout-total');
    
    let total = 0;
    summaryContainer.innerHTML = cart.map(item => {
        total += item.price;
        return `<div class="flex justify-between text-sm"><span>${item.name}</span><span class="font-semibold">$${item.price}</span></div>`;
    }).join('');
    
    totalContainer.innerText = `$${total}`;
    navigateTo('checkout');
}

function resetApp() {
    cart = [];
    updateCartUI();
    document.getElementById('payment-status').classList.add('hidden');
    navigateTo('home');
}

// ==========================================
// 6. EVENT LISTENERS & INIT
// ==========================================

// Navigation
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(e.target.dataset.page);
    });
});

document.querySelector('[data-page="cart"]').addEventListener('click', openCheckout);

// Scroll for more
window.addEventListener('scroll', () => {
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 1000) {
        fetchJewelry();
    }
});

// Search input "Enter" key
document.getElementById('search-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

// Payment Form
const paymentForm = document.getElementById('payment-form');
if(paymentForm) {
    paymentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        document.getElementById('payment-status').classList.remove('hidden');
        setTimeout(() => {
            document.getElementById('status-content').innerHTML = `
                <div class="text-6xl mb-4">✨</div>
                <h2 class="text-3xl font-bold mb-2">Order Confirmed!</h2>
                <button onclick="resetApp()" class="mt-6 bg-amber-600 px-8 py-3 rounded-full text-sm font-bold">Return to Shop</button>
            `;
        }, 3000);
    });
}

//  Mobile Menu Toggle Logic
const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');

menuToggle.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
    // Change icon between ☰ and ✕
    menuToggle.innerText = mobileMenu.classList.contains('hidden') ? '☰' : '✕';
});

//  Enhance navigateTo to close menu automatically
const originalNavigateTo = navigateTo;
navigateTo = function(pageId) {
    // Close the mobile menu if it's open
    mobileMenu.classList.add('hidden');
    menuToggle.innerText = '☰';
    
    // Call the original navigation function
    originalNavigateTo(pageId);
};

// Initial Load
fetchJewelry();
updateCartUI();