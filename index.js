const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Открыть меню" : "Закрыть меню");
    mainNav.classList.toggle("is-open", !isOpen);
});

mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Открыть меню");
    });
});

const categoryButtons = document.querySelectorAll(".category-button");
const productCards = document.querySelectorAll(".product-card");

function filterProducts(filter) {
    categoryButtons.forEach((button) => {
        button.classList.toggle("is-active", button.dataset.filter === filter);
    });

    productCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category.split(" ").includes(filter);
        card.classList.toggle("is-hidden", !matches);
    });
}

categoryButtons.forEach((button) => {
    button.addEventListener("click", () => filterProducts(button.dataset.filter));
});

let catalogScrollFrame = 0;
let originalScrollBehavior = "";

function removeCatalogScrollListeners() {
    window.removeEventListener("wheel", cancelCatalogScroll);
    window.removeEventListener("touchstart", cancelCatalogScroll);
    window.removeEventListener("touchmove", cancelCatalogScroll);
}

function cancelCatalogScroll() {
    if (!catalogScrollFrame) return;

    cancelAnimationFrame(catalogScrollFrame);
    catalogScrollFrame = 0;
    document.documentElement.style.scrollBehavior = originalScrollBehavior;
    removeCatalogScrollListeners();
}

function scrollToSection(section) {
    const scrollRoot = document.documentElement;

    if (catalogScrollFrame) {
        cancelCatalogScroll();
    }

    const rect = section.getBoundingClientRect();
    const start = window.scrollY;
    const scrollOffset = parseFloat(getComputedStyle(scrollRoot).scrollPaddingTop) || 0;
    const maxScroll = Math.max(0, scrollRoot.scrollHeight - window.innerHeight);
    const target = Math.max(0, Math.min(maxScroll, start + rect.top - scrollOffset));
    const duration = 1800;
    const startedAt = performance.now();

    originalScrollBehavior = scrollRoot.style.scrollBehavior;
    scrollRoot.style.scrollBehavior = "auto";
    window.addEventListener("wheel", cancelCatalogScroll, { passive: true });
    window.addEventListener("touchstart", cancelCatalogScroll, { passive: true });
    window.addEventListener("touchmove", cancelCatalogScroll, { passive: true });

    function animate(timestamp) {
        const progress = Math.min((timestamp - startedAt) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        window.scrollTo(0, start + (target - start) * easedProgress);

        if (progress < 1) {
            catalogScrollFrame = requestAnimationFrame(animate);
        } else {
            scrollRoot.style.scrollBehavior = originalScrollBehavior;
            catalogScrollFrame = 0;
            removeCatalogScrollListeners();
        }
    }

    catalogScrollFrame = requestAnimationFrame(animate);
}

document.querySelector(".button-dark[href='#catalog']").addEventListener("click", (event) => {
    event.preventDefault();
    filterProducts("all");
    scrollToSection(document.querySelector("#catalog"));
});

document.querySelector(".header-location").addEventListener("click", (event) => {
    event.preventDefault();
    scrollToSection(document.querySelector("#address"));
});

