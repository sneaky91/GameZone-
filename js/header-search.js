const searchInput = document.getElementById("productSearch");
const searchResults = document.getElementById("searchResults");

let products = [];
let categories = [];


async function loadProducts() {
    try {
        const response = await fetch("/data/gamezone-catalog.json");

        if (!response.ok) {
            throw new Error("Не вдалося завантажити JSON");
        }

        const data = await response.json();

        products = data.products || [];
        categories = data.categories || [];

        console.log("Пошук завантажено:", products.length, "товарів");

    } catch (error) {
        console.error("Помилка завантаження каталогу:", error);
    }
}


function normalizeText(text) {
    return String(text || "")
        .toLowerCase()
        .trim();
}


function searchProducts(query) {
    const normalizedQuery = normalizeText(query);

    return products.filter(product => {

        const category = categories.find(
            item => item.id === product.category
        );

        const searchableText = [
            product.name,
            product.brand,
            product.shortDescription,
            product.description,
            category?.name
        ].join(" ");

        return normalizeText(searchableText)
            .includes(normalizedQuery);
    });
}


function showResults(results) {

    searchResults.innerHTML = "";

    if (results.length === 0) {

        const emptyMessage = document.createElement("div");

        emptyMessage.className = "search-empty";
        emptyMessage.textContent = "Товарів не знайдено";

        searchResults.appendChild(emptyMessage);

        searchResults.style.display = "block";

        return;
    }

    results.slice(0, 6).forEach(product => {

        const result = document.createElement("a");

        result.className = "search-result";
        result.href = `/html/product.html?slug=${encodeURIComponent(product.slug)}`;

        const image = document.createElement("img");

        image.src = `/${String(product.image || "").replace(/^\/+/, "")}`;
        image.alt = product.name || "Товар";

        image.onerror = () => {
            image.style.display = "none";
        };

        const info = document.createElement("div");

        info.className = "search-result-info";

        const name = document.createElement("span");
        name.textContent = product.name;

        const brand = document.createElement("small");
        brand.textContent = product.brand || "";

        info.appendChild(name);
        info.appendChild(brand);

        result.appendChild(image);
        result.appendChild(info);

        searchResults.appendChild(result);
    });

    searchResults.style.display = "block";
}


searchInput.addEventListener("input", () => {

    const query = searchInput.value.trim();

    if (!query) {
        searchResults.style.display = "none";
        return;
    }

    const results = searchProducts(query);

    showResults(results);
});


searchInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {

        const firstResult = searchResults.querySelector("a");

        if (firstResult) {
            window.location.href = firstResult.href;
        }
    }

    if (event.key === "Escape") {

        searchResults.style.display = "none";
        searchInput.blur();
    }
});


document.addEventListener("click", event => {

    if (!event.target.closest(".search")) {
        searchResults.style.display = "none";
    }
});


loadProducts();