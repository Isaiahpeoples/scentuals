const FORM_ENDPOINT = "https://formspree.io/f/xkgweolk";

function clampQuantity(value) {
  const qty = Number.parseInt(value, 10);
  if (!Number.isFinite(qty)) return 1;
  return Math.min(24, Math.max(1, qty));
}

function syncQuantity(input) {
  const qty = clampQuantity(input.value);
  input.value = String(qty);
  const product = input.closest(".product");
  const button = product && product.querySelector(".snipcart-add-item");
  if (button) button.setAttribute("data-item-quantity", String(qty));
}

function setupNav() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  if (!toggle || !links) return;

  const closeMenu = () => {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });

  links.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

function setupFilters() {
  const buttons = document.querySelectorAll("[data-filter]");
  const cards = document.querySelectorAll(".product-card");
  const empty = document.getElementById("empty-filter");
  if (!buttons.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      buttons.forEach((item) => item.classList.toggle("is-active", item === button));
      let visible = 0;
      cards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (empty) empty.style.display = visible ? "none" : "block";
    });
  });
}

const DEMO_EMAIL = "demo@scentuals.com";
const DEMO_ADDRESS = {
  name: "Demo Shopper",
  firstName: "",
  address1: "100 Fragrance Ave",
  city: "Los Angeles",
  country: "US",
  province: "CA",
  postalCode: "90012",
  phone: "2135550148",
};

function addressIsEmpty(address) {
  return !address || !address.address1;
}

async function prefillDemoCheckout() {
  if (!window.Snipcart || !window.Snipcart.api || !window.Snipcart.store) return;
  const cart = window.Snipcart.store.getState().cart;
  if (!cart) return;

  const payload = {};
  if (!cart.email) payload.email = DEMO_EMAIL;
  if (addressIsEmpty(cart.billingAddress)) payload.billingAddress = { ...DEMO_ADDRESS };
  if (addressIsEmpty(cart.shippingAddress)) {
    payload.shippingAddress = { ...DEMO_ADDRESS };
    payload.shipToBillingAddress = true;
  }
  if (!Object.keys(payload).length) return;

  try {
    await window.Snipcart.api.cart.update(payload);
  } catch (error) {
    // The cart may not be ready yet; the next cart event will try again.
  }
}

function setupDemoCheckout() {
  document.addEventListener("snipcart.ready", () => {
    prefillDemoCheckout();
    window.Snipcart.events.on("cart.created", prefillDemoCheckout);
    window.Snipcart.events.on("cart.updated", prefillDemoCheckout);
  });
}

function setupContact() {
  const form = document.getElementById("contact-form");
  const message = document.getElementById("form-message");
  if (!form || !message) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]');
    const data = new FormData(form);
    if (button) button.disabled = true;
    message.textContent = "Sending...";
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Form was not accepted");
      form.reset();
      message.textContent = "Thanks. Scentuals has your note.";
    } catch (error) {
      const saved = JSON.parse(localStorage.getItem("scentuals-inquiries") || "[]");
      saved.push({
        ...Object.fromEntries(data.entries()),
        savedAt: new Date().toISOString(),
      });
      localStorage.setItem("scentuals-inquiries", JSON.stringify(saved));
      message.textContent = "The form service did not accept the note, so it was saved in this browser.";
    } finally {
      if (button) button.disabled = false;
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const browse = document.getElementById("btn-browse-collection");
  if (browse) {
    browse.addEventListener("click", () => {
      document.getElementById("collection").scrollIntoView({ behavior: "smooth" });
    });
  }

  document.querySelectorAll(".quantity").forEach((input) => {
    syncQuantity(input);
    input.addEventListener("input", () => syncQuantity(input));
    input.addEventListener("change", () => syncQuantity(input));
  });

  setupNav();
  setupFilters();
  setupContact();
  setupDemoCheckout();
});
