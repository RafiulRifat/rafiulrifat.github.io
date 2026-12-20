const el = (id) => document.getElementById(id);
const menu = el("menu"),
  hamb = document.querySelector(".hamb"),
  switcher = el("toggle");
function expand(open) {
  menu.classList.toggle("open", open);
  hamb.setAttribute("aria-expanded", String(open));
  hamb.textContent = open ? "Close" : "Menu";
}
hamb.hidden = false;
document.documentElement.classList.add("js");
hamb.onclick = () => expand(!menu.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!hamb.contains(e.target)) expand(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("open")) {
    expand(false);
    hamb.focus();
  }
});
switcher.hidden = false;
switcher.onclick = () => {
  const night = el("home").classList.toggle("night");
  switcher.setAttribute("aria-pressed", String(night));
  switcher.innerHTML = night ? "<span>☀</span> Sunset view" : "<span>☾</span> Night view";
};
function clock() {
  el("clock").textContent = new Date().toLocaleTimeString("en-US", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
  });
}
clock();
setInterval(clock, 30000);
const copy = el("copy");
copy.hidden = !navigator.clipboard;
copy.setAttribute("aria-live", "polite");
copy.onclick = async () => {
  const email = document.querySelector(".email");
  try {
    await navigator.clipboard.writeText(email.href.slice(7));
    copy.textContent = "Copied!";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email.firstChild);
    range.setEnd(email.firstChild, email.href.slice(7).length);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    copy.textContent = "Email selected";
  }
  setTimeout(() => (copy.textContent = "Copy email"), 2400);
};
