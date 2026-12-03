async function loadPopularProducts() {
    const response = await fetch("data/gamezone-catalog.json");
    const data = await response.json();

    const container = document.getElementById("popular-products");

    const popularProducts = data.home.popularProductIds
        .map(id => data.products.find(product => product.id === id))
        .filter(Boolean);

    container.innerHTML = popularProducts.map(product => `
        <div class="product-card">

            <div class="product-image">
                ${product.image
        ? `<img src="${product.image}" alt="${product.name}">`
        : `<span>Фото товару</span>`
    }
            </div>

            ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}

            <h3>${product.name}</h3>

            <p>${product.shortDescription}</p>

            <div class="product-price">
                ${product.price.amount !== null
        ? product.price.amount.toLocaleString("uk-UA") + " ₴"
        : "Ціну уточнюйте"
    }
            </div>

        </div>
    `).join("");
}

loadPopularProducts();