const root = document.documentElement;
const themeButton = document.querySelector("#theme-btn");
const themeColor = document.querySelector('meta[name="theme-color"]');
const themes = ["auto", "light", "dark"];

function reflectTheme() {
  themeButton.ariaLabel = `Toggle theme (current: ${root.dataset.theme})`;
  themeColor.content = getComputedStyle(document.body).backgroundColor;
}

themeButton.addEventListener("click", () => {
  root.dataset.theme = themes[(themes.indexOf(root.dataset.theme) + 1) % themes.length];
  localStorage.setItem("theme", root.dataset.theme);
  reflectTheme();
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", reflectTheme);
reflectTheme();

const menuButton = document.querySelector("#menu-btn");
menuButton.addEventListener("click", () => {
  const open = menuButton.ariaExpanded === "true";
  menuButton.ariaExpanded = String(!open);
  menuButton.ariaLabel = open ? "Open menu" : "Close menu";
});

const prose = document.querySelector("tiqian-prose");
if (prose) {
  let timer;
  const reveal = () => {
    clearTimeout(timer);
    delete root.dataset.prose;
  };
  const armFallback = () => {
    if (!root.dataset.prose || timer) return;
    timer = setTimeout(reveal, 800);
  };
  if (prose.querySelector("[data-tq-rendered]")) {
    reveal();
  }
  if (root.dataset.prose) {
    prose.addEventListener("tiqian:ready", reveal, { once: true });
    if (document.hidden) {
      document.addEventListener("visibilitychange", armFallback, { once: true });
    }
    if (!document.hidden) armFallback();
  }
}

const topButton = document.querySelector("#top");
if (topButton) {
  const progress = document.querySelector("#progress");

  function updateProgress() {
    const total = root.scrollHeight - root.clientHeight;
    const read = total ? root.scrollTop / total : 0;
    progress.style.width = `${read * 100}%`;
    topButton.style.setProperty("--read", progress.style.width);
    topButton.classList.toggle("visible", read > 0.3);
  }

  topButton.addEventListener("click", () => window.scrollTo(0, 0));
  window.addEventListener("scroll", updateProgress);
  window.addEventListener("resize", updateProgress);
  updateProgress();
}

const copyIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
  <rect x="8" y="8" width="13" height="13" rx="2"/>
  <path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>
</svg>`;
for (const pre of document.querySelectorAll("pre")) {
  const wrapper = document.createElement("div");
  wrapper.className = "code";
  const button = document.createElement("button");
  button.ariaLabel = "Copy code";
  button.innerHTML = copyIcon;
  pre.tabIndex = 0;
  pre.replaceWith(wrapper);
  wrapper.append(pre, button);
  button.addEventListener("click", async () => {
    await navigator.clipboard.writeText(pre.textContent);
    button.ariaLabel = "Copied";
    button.textContent = "✓";
    setTimeout(() => {
      button.ariaLabel = "Copy code";
      button.innerHTML = copyIcon;
    }, 700);
  });
}
