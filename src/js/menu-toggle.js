// Tema e menu: funcionam em todas as páginas.
document.documentElement.classList.add("js");
const root = document.documentElement;
const themeButton = document.querySelector(".theme-toggle");
let savedTheme;
try {
  savedTheme = localStorage.getItem("diario-theme");
} catch {}
function setTheme(theme) {
  root.dataset.theme = theme;
  if (themeButton) {
    const dark = theme === "dark";
    themeButton.textContent = dark ? "☀" : "⏾";
    themeButton.setAttribute(
      "aria-label",
      dark ? "Ativar tema claro" : "Ativar tema escuro",
    );
    themeButton.title = themeButton.getAttribute("aria-label");
  }
}
setTheme(
  savedTheme === "dark" || savedTheme === "light"
    ? savedTheme
    : matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light",
);
themeButton?.addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  try {
    localStorage.setItem("diario-theme", theme);
  } catch {}
});
const menu = document.querySelector(".menu-button");
const nav = document.querySelector("#nav");
menu?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
});
nav?.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menu?.setAttribute("aria-expanded", "false");
    menu?.setAttribute("aria-label", "Abrir menu");
  }),
);
