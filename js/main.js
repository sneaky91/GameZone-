const CART_KEY = "gamezone-cart";

const CARD_SPECS = {
    "GZ-0001": "60 г · HERO 2 · LIGHTSPEED",
    "GZ-0002": "Механічна · Green Switch · RGB",
    "GZ-0003": "53 мм · USB-C · DTS Headphone:X",
    "GZ-0004": "27\" · QHD · 180 Гц · Fast IPS",
    "GZ-0005": "USB · Xbox / ПК · 6 кнопок",
    "GZ-0006": "900 × 300 мм · Тканина · RGB",
    "GZ-0007": "CHERRY MX Red · USB · RGB",
    "GZ-0008": "59 г · 30 000 DPI · USB"
};

function formatPrice(n) {
    return n.toLocaleString("uk-UA").replace(/\u00a0/g, " ") + " ₴";
}

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
        return [];
    }
}

function updateCartCount() {
    const el = document.querySelector(".cart-count");
    if (!el) return;
    const total = getCart().reduce((sum, item) => sum + item.qty, 0);
    el.textContent = total;
    el.style.display = total ? "" : "none";
}

function addToCart(id) {
    const cart = getCart();
    const item = cart.find(i => i.id === id);
    if (item) item.qty += 1;
    else cart.push({ id, qty: 1 });
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
}

async function loadPopularProducts() {
    const response = await fetch("data/gamezone-catalog.json");
    const data = await response.json();

    const container = document.getElementById("popular-products");

    const popularProducts = data.home.popularProductIds
        .map(id => data.products.find(product => product.id === id))
        .filter(Boolean);

    container.innerHTML = popularProducts.map(product => {
        const old = product.price.oldAmount;
        const discount = old ? Math.round((1 - product.price.amount / old) * 100) : 0;
        const badge = product.badge || (discount ? `−${discount}%` : "");
        const inStock = product.availability === "in_stock";
        const specs = CARD_SPECS[product.id] || (product.highlights || []).slice(0, 3).join(" · ");
        const shortName = product.name.startsWith(product.brand)
            ? product.name.slice(product.brand.length).trim()
            : product.name;
        const ratingValue = product.rating ? product.rating.value : 4.9;
        const ratingCount = product.rating ? product.rating.count : 128;

        return `
        <article class="product-card" data-id="${product.id}">
            ${badge ? `<span class="product-badge">${badge}</span>` : ""}
            <button class="product-fav" aria-label="В обране">♡</button>

            <div class="product-img">
                ${product.image
            ? `<img src="${product.image}" alt="${product.name}" loading="lazy">`
            : `<span>Фото товару</span>`
        }
            </div>

            <div class="product-info">
                <span class="product-brand">${product.brand.toUpperCase()}</span>
                <h3 class="product-name">${shortName}</h3>
                <p class="product-specs">${specs}</p>
                <div class="product-rating">
                    <span class="stars">★★★★★</span>${String(ratingValue).replace(".", ",")} (${ratingCount})
                </div>

                <div class="product-bottom">
                    <div class="product-price">
                        <strong>${product.price.amount !== null ? formatPrice(product.price.amount) : "Ціну уточнюйте"}</strong>
                        ${old ? `<s>${formatPrice(old)}</s>` : ""}
                    </div>
                    <div class="product-actions">
                        <button class="product-add" aria-label="В кошик" ${inStock ? "" : "disabled"}>+</button>
                        <span class="product-stock ${inStock ? "" : "out"}">${inStock ? "В наявності" : "Немає в наявності"}</span>
                    </div>
                </div>
            </div>
        </article>`;
    }).join("");

    container.addEventListener("click", e => {
        const fav = e.target.closest(".product-fav");
        if (fav) {
            fav.classList.toggle("active");
            fav.textContent = fav.classList.contains("active") ? "♥" : "♡";
            return;
        }

        const add = e.target.closest(".product-add");
        if (add && !add.disabled) {
            addToCart(add.closest(".product-card").dataset.id);
            add.textContent = "✓";
            setTimeout(() => (add.textContent = "+"), 800);
        }
    });
}

updateCartCount();
loadPopularProducts();