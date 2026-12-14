"use strict";

function initMenu() {
  const button = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  if (!button || !menu) return;
  const setOpen = (open) => {
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    button.setAttribute("aria-expanded", String(open));
    const label = button.querySelector(".menu-toggle__label");
    if (label) label.textContent = open ? "Close" : "Menu";
  };
  button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  window.addEventListener("resize", () => { if (window.innerWidth > 760) setOpen(false); });
}

function initSearch() {
  const form = document.querySelector("[data-search-form]");
  const input = form?.querySelector("input[type='search']");
  const cards = document.querySelectorAll("[data-product-name]");
  const message = document.querySelector("[data-search-message]");
  const empty = document.querySelector("[data-no-results]");
  if (!form || !input || !cards.length) return;
  const filter = () => {
    const query = input.value.trim().toLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const matches = card.dataset.productName.toLowerCase().includes(query);
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    if (empty) empty.hidden = visible > 0;
    if (message) message.textContent = query ? `${visible} product${visible === 1 ? "" : "s"} found` : "";
  };
  input.addEventListener("input", filter);
  form.addEventListener("submit", (event) => { event.preventDefault(); document.querySelector("#recommendations")?.scrollIntoView({ behavior: "smooth" }); });
}

function initSlider() {
  document.querySelectorAll("[data-slider]").forEach((slider) => {
    const slides = [...slider.querySelectorAll("[data-slide]")];
    const thumbs = [...slider.parentElement.querySelectorAll("[data-slide-to]")];
    const count = slider.querySelector("[data-slide-count]");
    if (!slides.length) return;
    let active = Math.max(0, slides.findIndex((slide) => !slide.hidden));
    const show = (index) => {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => { slide.hidden = i !== active; slide.classList.toggle("is-active", i === active); });
      thumbs.forEach((thumb, i) => { thumb.classList.toggle("is-active", i === active); thumb.setAttribute("aria-pressed", String(i === active)); });
      if (count) count.textContent = `${active + 1} / ${slides.length}`;
    };
    slider.querySelector("[data-slide-prev]")?.addEventListener("click", () => show(active - 1));
    slider.querySelector("[data-slide-next]")?.addEventListener("click", () => show(active + 1));
    thumbs.forEach((thumb) => thumb.addEventListener("click", () => show(Number(thumb.dataset.slideTo))));
    show(active);
  });
}

function initTabs() {
  document.querySelectorAll("[data-tabs]").forEach((block) => {
    const tabs = [...block.querySelectorAll("[data-tab]")];
    const panels = [...block.querySelectorAll("[data-panel]")];
    tabs.forEach((tab) => tab.addEventListener("click", () => {
      tabs.forEach((item) => { const selected = item === tab; item.classList.toggle("is-active", selected); item.setAttribute("aria-selected", String(selected)); });
      panels.forEach((panel) => { panel.hidden = panel.dataset.panel !== tab.dataset.tab; });
    }));
  });
}

function initAccordion() {
  document.querySelectorAll("[data-accordion]").forEach((accordion) => {
    const buttons = [...accordion.querySelectorAll("[data-accordion-button]")];
    buttons.forEach((button) => button.addEventListener("click", () => {
      const item = button.closest(".accordion-item");
      const content = item?.querySelector("[data-accordion-content]");
      if (!content) return;
      const opening = button.getAttribute("aria-expanded") !== "true";
      buttons.forEach((other) => {
        const otherItem = other.closest(".accordion-item");
        const otherContent = otherItem?.querySelector("[data-accordion-content]");
        other.setAttribute("aria-expanded", "false");
        const icon = other.querySelector("span"); if (icon) icon.textContent = "+";
        otherItem?.classList.remove("is-open"); if (otherContent) otherContent.hidden = true;
      });
      if (opening) {
        button.setAttribute("aria-expanded", "true");
        const icon = button.querySelector("span"); if (icon) icon.textContent = "−";
        item.classList.add("is-open"); content.hidden = false;
      }
    }));
  });
}

function initModal() {
  const modal = document.querySelector("[data-modal]");
  if (!modal) return;
  let lastFocus = null;
  const open = document.querySelectorAll("[data-modal-open]");
  open.forEach((button) => button.addEventListener("click", () => { lastFocus = button; modal.showModal(); }));
  const close = () => { if (modal.open) modal.close(); lastFocus?.focus(); };
  modal.querySelectorAll("[data-modal-close]").forEach((button) => button.addEventListener("click", close));
  modal.addEventListener("click", (event) => { if (event.target === modal) close(); });
}

function initCart() {
  const button = document.querySelector("[data-add-cart]");
  const count = document.querySelector("[data-cart-count]");
  const message = document.querySelector("[data-cart-message]");
  const toast = document.querySelector("[data-toast]");
  if (!button || !count || !message) return;
  let items = 0;
  let toastTimer;
  button.addEventListener("click", () => {
    items += 1; count.textContent = String(items);
    message.textContent = `Hinako Oversized Boxy Tee — $75.00 · Quantity: ${items}`;
    if (toast) {
      toast.textContent = "Added to your bag"; toast.classList.add("is-visible");
      clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
    }
  });
}

function initCookies() {
  const notice = document.querySelector("[data-cookie-notice]");
  if (!notice) return;
  try { if (localStorage.getItem("fbd-cookie-choice")) notice.hidden = true; } catch { /* Storage may be disabled. */ }
  notice.querySelectorAll("[data-cookie-choice]").forEach((button) => button.addEventListener("click", () => {
    notice.hidden = true;
    try { localStorage.setItem("fbd-cookie-choice", button.dataset.cookieChoice); } catch { /* Session still works without storage. */ }
  }));
}

function initForm() {
  const form = document.querySelector("[data-form]");
  const message = document.querySelector("[data-form-message]");
  if (!form || !message) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const agreed = form.elements.agreement.checked;
    message.classList.remove("is-error", "is-success");
    if (!name || !email || !agreed) { message.textContent = "Complete all fields and confirm your agreement."; message.classList.add("is-error"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { message.textContent = "Please enter a valid email address."; message.classList.add("is-error"); return; }
    message.textContent = `Thanks, ${name}! Your form was completed. No information was sent to a server.`;
    message.classList.add("is-success"); form.reset();
  });
}

initMenu();
initSearch();
initSlider();
initTabs();
initAccordion();
initModal();
initCart();
initCookies();
initForm();
