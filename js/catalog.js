async function loadProducts() {
    try {
        const response = await fetch("../data/gamezone-catalog.json");

        if (!response.ok) {
            throw new Error("Не вдалося завантажити каталог");
        }

        const data = await response.json();

        const products = data.products;
        const container = document.getElementById("products-grid");

        container.innerHTML = products.map(product => {
            const oldPrice = product.price.oldAmount;
            const currentPrice = product.price.amount;

            const discount = oldPrice && currentPrice
                ? Math.round((1 - currentPrice / oldPrice) * 100)
                : 0;

            const badge = product.badge || (discount ? `−${discount}%` : "");

            const inStock = product.availability === "in_stock";

            return `
                <article class="product-card" data-id="${product.id}">

                    ${badge ? `<span class="product-badge">${badge}</span>` : ""}

                    <button class="product-fav" aria-label="В обране">♡</button>

                    <div class="product-img">
                        ${product.image
                ? `<img src="../${product.image}" alt="${product.name}" loading="lazy">`
                : `<span>Фото товару</span>`
            }
                    </div>

                    <div class="product-info">

                        <span class="product-brand">
                            ${product.brand.toUpperCase()}
                        </span>

                        <h3 class="product-name">
                            ${product.name}
                        </h3>

                        <p class="product-specs">
                            ${product.shortDescription}
                        </p>

                        <div class="product-rating">
                            <span class="stars">★★★★★</span>
                            ${product.rating
                ? `${String(product.rating.value).replace(".", ",")} (${product.rating.count})`
                : "Немає оцінок"
            }
                        </div>

                        <div class="product-bottom">

                            <div class="product-price">
                                <strong>
                                    ${currentPrice !== null
                ? currentPrice.toLocaleString("uk-UA") + " ₴"
                : "Ціну уточнюйте"
            }
                                </strong>

                                ${oldPrice
                ? `<s>${oldPrice.toLocaleString("uk-UA")} ₴</s>`
                : ""
            }
                            </div>

                            <div class="product-actions">

                                <button
                                    class="product-add"
                                    aria-label="В кошик"
                                    ${inStock ? "" : "disabled"}
                                >
                                    +
                                </button>

                                <span class="product-stock ${inStock ? "" : "out"}">
                                    ${inStock ? "В наявності" : "Немає в наявності"}
                                </span>

                            </div>

                        </div>
                    </div>
                </article>
            `;
        }).join("");

    } catch (error) {
        console.error("Помилка завантаження товарів:", error);
    }
}

loadProducts();