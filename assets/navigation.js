const menu = document.querySelector(".bv-menu");
const primary = document.querySelector("#bv-primary");

if (menu && primary) {
  const mobile = matchMedia("(max-width: 1120px)");
  const setOpen = (open) => menu.setAttribute("aria-expanded", String(open));
  menu.hidden = false;
  menu.addEventListener("click", () => setOpen(menu.getAttribute("aria-expanded") !== "true"));
  menu.closest(".bv-header").addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobile.matches && menu.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      menu.focus();
    }
  });
  mobile.addEventListener("change", () => {
    if (mobile.matches && primary.contains(document.activeElement)) menu.focus();
    if (!mobile.matches && document.activeElement === menu) primary.querySelector("a").focus();
    setOpen(false);
  });
}
