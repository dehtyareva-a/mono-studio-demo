"use strict";

const page = document.documentElement;
const mobileLayout = window.matchMedia("(max-width: 46rem)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

page.classList.replace("no-js", "js");

// Мобильное меню закрывается после перехода, по Escape и за пределами шапки.
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-nav");
const header = menuButton.closest("header");

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
}

menuButton.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a") && mobileLayout.matches) closeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) closeMenu();
});

mobileLayout.addEventListener("change", closeMenu);

// Каждый блок появляется один раз. Без наблюдателя весь контент сразу виден.
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });

  document.querySelectorAll("[data-reveal]").forEach((element) => {
    observer.observe(element);
  });
  page.classList.add("reveal-ready");
}

// Смещение рассчитывается от исходного положения, чтобы кнопка не дрожала.
document.querySelectorAll(".magnetic").forEach((button) => {
  function reset() {
    button.style.removeProperty("--magnet-x");
    button.style.removeProperty("--magnet-y");
  }

  button.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || reducedMotion.matches || event.pointerType !== "mouse") return;

    const bounds = button.getBoundingClientRect();
    const transform = getComputedStyle(button).transform;
    const renderedOffset = transform === "none" ? null : new DOMMatrixReadOnly(transform);
    const centerX = bounds.left + bounds.width / 2 - (renderedOffset?.m41 ?? 0);
    const centerY = bounds.top + bounds.height / 2 - (renderedOffset?.m42 ?? 0);

    const offsetX = Math.max(-12, Math.min(12, (event.clientX - centerX) * .17));
    const offsetY = Math.max(-8, Math.min(8, (event.clientY - centerY) * .24));
    button.style.setProperty("--magnet-x", `${offsetX}px`);
    button.style.setProperty("--magnet-y", `${offsetY}px`);
  });

  button.addEventListener("pointerleave", reset);
  button.addEventListener("pointercancel", reset);
  finePointer.addEventListener("change", reset);
  reducedMotion.addEventListener("change", reset);
});

// Если доступ к буферу обмена ограничен, выделяем адрес для ручного копирования.
const email = document.querySelector("#studio-email");
const copyButton = document.querySelector(".copy-button");
const copyStatus = document.querySelector(".copy-status");

copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  const address = email.textContent.trim();
  try {
    await navigator.clipboard.writeText(address);
    copyStatus.textContent = "Адрес скопирован.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(email);
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = "Адрес выделен. Скопируйте его вручную.";
  }
});
