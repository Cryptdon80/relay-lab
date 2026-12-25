/* RelayLab editorial nav + theme, 2026-12-25. */
(function () {
  "use strict";
  var btn = document.getElementById("burger");
  var overlay = document.getElementById("menu");
  var closeBtn = document.getElementById("relayClose");
  var toggle = document.getElementById("themeToggle");
  var links = Array.prototype.slice.call(document.querySelectorAll(".relay-links a"));
  var lockUntil = 0;

  function setOpen(open) {
    if (!overlay || !btn) return;
    overlay.classList.toggle("open", open);
    overlay.setAttribute("aria-hidden", open ? "false" : "true");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    btn.textContent = open ? "( Close )" : "( Menu )";
    document.body.classList.toggle("relay-open", open);
    if (open && closeBtn) closeBtn.focus({ preventScroll: true });
  }
  function isOpen() { return overlay && overlay.classList.contains("open"); }

  if (btn) btn.addEventListener("click", function () { setOpen(!isOpen()); });
  if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); if (btn) btn.focus({ preventScroll: true }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen()) { setOpen(false); if (btn) btn.focus({ preventScroll: true }); } });

  function setActive(id) {
    links.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + id;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  links.concat(Array.prototype.slice.call(document.querySelectorAll(".relay-bottom a, .relay-run"))).forEach(function (a) {
    a.addEventListener("click", function (ev) {
      var href = a.getAttribute("href") || "";
      setOpen(false);
      if (a.blur) a.blur();
      if (href.charAt(0) === "#" && href.length > 1) {
        var target = document.querySelector(href);
        if (target) {
          ev.preventDefault();
          lockUntil = Date.now() + 1200;
          setActive(href.slice(1));
          var jump = function () {
            var y = href === "#top" ? 0 : target.getBoundingClientRect().top + window.scrollY - 96;
            window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
          };
          jump();
          try { history.pushState(null, "", href); } catch (e) {}
          setTimeout(jump, 140);
        }
      }
    });
  });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (Date.now() < lockUntil) return;
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: "-38% 0px -52% 0px" });
    ["lab", "research", "tools", "proof", "plan"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }
  setActive("lab");

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("relay-theme", theme); } catch (e) {}
    if (toggle) {
      toggle.setAttribute("aria-label", theme === "light" ? "Switch to dark mode" : "Switch to light mode");
      toggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      toggle.title = theme === "light" ? "Dark mode" : "Light mode";
    }
  }
  var initial = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(initial === "dark" ? "dark" : "light");
  if (toggle) toggle.addEventListener("click", function () {
    applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light");
  });
})();
