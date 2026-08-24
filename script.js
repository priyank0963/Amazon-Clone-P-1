const state = {
  cartItems: Number(localStorage.getItem("amazonCloneCartItems")) || 0,
  signedInUser: localStorage.getItem("amazonCloneUser") || "",
  location: localStorage.getItem("amazonCloneLocation") || "Rajkot 360005",
  language: localStorage.getItem("amazonCloneLanguage") || "EN",
};

const productNames = Array.from(document.querySelectorAll(".product-card h2, .item p, .ad-card a"))
  .map((element) => element.textContent.trim())
  .filter(Boolean);

const cartCount = document.querySelector(".cart-count");
const accountBox = document.querySelector(".account-box");
const locationBox = document.querySelector(".location-box");
const languageBox = document.querySelector(".language-box");
const searchForm = document.querySelector(".search-bar");
const searchInput = document.querySelector(".search-bar input");
const searchCategory = document.querySelector(".search-bar select");
const menuLink = document.querySelector(".menu-link");
const recommendationButton = document.querySelector(".recommendation-box button");
const adButton = document.querySelector(".ad-card button");

const overlay = document.createElement("div");
overlay.className = "app-overlay";
overlay.innerHTML = `
  <aside class="side-menu" aria-hidden="true">
    <div class="side-menu-header">
      <strong>Hello, sign in</strong>
      <button type="button" class="icon-button" aria-label="Close menu">&times;</button>
    </div>
    <nav>
      <h3>Trending</h3>
      <a href="#deals">Best Sellers</a>
      <a href="#deals">Today's Deals</a>
      <a href="#small-business">Small Business</a>
      <h3>Shop by Category</h3>
      <a href="#home">Home & Kitchen</a>
      <a href="#kitchen">Cookware</a>
      <a href="#mothers">Maternity Essentials</a>
      <h3>Help & Settings</h3>
      <a href="#recommendations">Your Account</a>
      <a href="#top">Customer Service</a>
    </nav>
  </aside>
  <div class="modal" role="dialog" aria-modal="true" aria-hidden="true"></div>
`;
document.body.appendChild(overlay);

const modal = overlay.querySelector(".modal");
const sideMenu = overlay.querySelector(".side-menu");
const closeMenuButton = overlay.querySelector(".icon-button");

function saveState() {
  localStorage.setItem("amazonCloneCartItems", String(state.cartItems));
  localStorage.setItem("amazonCloneUser", state.signedInUser);
  localStorage.setItem("amazonCloneLocation", state.location);
  localStorage.setItem("amazonCloneLanguage", state.language);
}

function updateHeader() {
  if (cartCount) {
    cartCount.textContent = String(state.cartItems);
  }

  if (accountBox) {
    const greeting = accountBox.querySelector("span");
    greeting.textContent = state.signedInUser ? `Hello, ${state.signedInUser}` : "Hello, sign in";
  }

  if (locationBox) {
    const delivery = locationBox.querySelector("span");
    delivery.textContent = `Delivering to ${state.location}`;
  }

  if (languageBox) {
    const language = languageBox.querySelector("strong");
    language.textContent = state.language;
  }
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("visible"));
  setTimeout(() => {
    toast.classList.remove("visible");
    setTimeout(() => toast.remove(), 250);
  }, 2200);
}

function openModal(content) {
  modal.innerHTML = content;
  overlay.classList.add("show-modal");
  modal.setAttribute("aria-hidden", "false");
  const firstInput = modal.querySelector("input, button, select");
  if (firstInput) firstInput.focus();
}

function closeModal() {
  overlay.classList.remove("show-modal");
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = "";
}

function openSideMenu() {
  overlay.classList.add("show-menu");
  sideMenu.setAttribute("aria-hidden", "false");
}

function closeSideMenu() {
  overlay.classList.remove("show-menu");
  sideMenu.setAttribute("aria-hidden", "true");
}

function addToCart(productName = "Item") {
  state.cartItems += 1;
  saveState();
  updateHeader();
  showToast(`${productName} added to cart`);
}

function normalize(text) {
  return text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[character]));
}

function showSearchResults(query) {
  const normalizedQuery = normalize(query);
  const results = productNames.filter((name) => normalize(name).includes(normalizedQuery)).slice(0, 8);
  const category = searchCategory.value;
  const resultItems = results.length
    ? results.map((name) => `<button type="button" data-result="${escapeHtml(name)}">${escapeHtml(name)}</button>`).join("")
    : `<p>No matching products found. Try "home", "kitchen", "curtains", or "cleaning".</p>`;

  openModal(`
    <button type="button" class="modal-close" aria-label="Close dialog">&times;</button>
    <h2>Search results</h2>
    <p class="modal-subtitle">Showing matches for <strong>${escapeHtml(query)}</strong> in ${escapeHtml(category)}</p>
    <div class="result-list">${resultItems}</div>
  `);
}

function openSignIn() {
  openModal(`
    <button type="button" class="modal-close" aria-label="Close dialog">&times;</button>
    <h2>Sign in</h2>
    <form class="dialog-form" data-form="signin">
      <label>
        Your name
        <input type="text" name="name" value="${state.signedInUser}" placeholder="Enter your name" required />
      </label>
      <button type="submit">Continue</button>
    </form>
    <p class="modal-subtitle"></p>
  `);
}

function openLocationDialog() {
  openModal(`
    <button type="button" class="modal-close" aria-label="Close dialog">&times;</button>
    <h2>Choose your location</h2>
    <form class="dialog-form" data-form="location">
      <label>
        Pincode or city
        <input type="text" name="location" value="${state.location}" placeholder="Rajkot 360005" required />
      </label>
      <button type="submit">Update location</button>
    </form>
  `);
}

function openLanguageDialog() {
  openModal(`
    <button type="button" class="modal-close" aria-label="Close dialog">&times;</button>
    <h2>Language settings</h2>
    <form class="dialog-form" data-form="language">
      <label>
        Display language
        <select name="language">
          <option value="EN">English - EN</option>
          <option value="HI">Hindi - HI</option>
          <option value="TA">Tamil - TA</option>
          <option value="TE">Telugu - TE</option>
          <option value="MR">Marathi - MR</option>
        </select>
      </label>
      <button type="submit">Save language</button>
    </form>
  `);
  modal.querySelector("select").value = state.language;
}

document.querySelectorAll(".wide-card").forEach((section, index) => {
  section.id = index === 0 ? "kitchen" : "small-business";

  const row = section.querySelector(".horizontal-products");
  const controls = document.createElement("div");
  controls.className = "scroll-controls";
  controls.innerHTML = `
    <button type="button" aria-label="Scroll left">&lsaquo;</button>
    <button type="button" aria-label="Scroll right">&rsaquo;</button>
  `;
  section.appendChild(controls);

  controls.addEventListener("click", (event) => {
    if (!event.target.matches("button")) return;
    const direction = event.target.getAttribute("aria-label").includes("left") ? -1 : 1;
    row.scrollBy({ left: direction * 320, behavior: "smooth" });
  });
});

document.querySelector(".featured-grid").id = "home";
document.querySelector(".bottom-grid").id = "mothers";
document.querySelector(".recommendation-box").id = "recommendations";
document.querySelector(".ad-card").id = "deals";

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) {
    showToast("Type something to search");
    searchInput.focus();
    return;
  }
  showSearchResults(query);
});

document.addEventListener("click", (event) => {
  const modalClose = event.target.closest(".modal-close");
  if (modalClose) closeModal();

  if (event.target === overlay) {
    closeModal();
    closeSideMenu();
  }

  const productCard = event.target.closest(".product-card");
  const item = event.target.closest(".item, .image-only img");
  if (item && productCard) {
    const name = item.querySelector("p")?.textContent.trim() || productCard.querySelector("h2").textContent.trim();
    addToCart(name);
  }

  const result = event.target.closest("[data-result]");
  if (result) {
    addToCart(result.dataset.result);
    closeModal();
  }
});

modal.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;

  if (form.dataset.form === "signin") {
    state.signedInUser = form.elements.name.value.trim();
    showToast(`Welcome, ${state.signedInUser}`);
  }

  if (form.dataset.form === "location") {
    state.location = form.elements.location.value.trim();
    showToast("Delivery location updated");
  }

  if (form.dataset.form === "language") {
    state.language = form.elements.language.value;
    showToast("Language updated");
  }

  saveState();
  updateHeader();
  closeModal();
});

accountBox.addEventListener("click", openSignIn);
recommendationButton.addEventListener("click", openSignIn);
locationBox.addEventListener("click", openLocationDialog);
languageBox.addEventListener("click", openLanguageDialog);
menuLink.addEventListener("click", (event) => {
  event.preventDefault();
  openSideMenu();
});
closeMenuButton.addEventListener("click", closeSideMenu);
sideMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeSideMenu();
});
adButton.addEventListener("click", () => addToCart("Funblast table dustbin"));
document.querySelector(".cart-box").addEventListener("click", () => {
  showToast(state.cartItems ? `You have ${state.cartItems} item(s) in cart` : "Your cart is empty");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    closeSideMenu();
  }
});

updateHeader();
