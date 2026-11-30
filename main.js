(function () {
  "use strict";

  var data = window.__BRAND__ || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---- Bucle único de animación (gotcha B.11) ---- */
  var updaters = [];
  var mouse = { x: innerWidth / 2, y: innerHeight / 2, moved: false };
  window.addEventListener("mousemove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; mouse.moved = true; }, { passive: true });
  function loop(t) { for (var i = 0; i < updaters.length; i++) updaters[i](t); requestAnimationFrame(loop); }

  /* ---- Splash con doble red de seguridad ---- */
  function initSplash() {
    var splash = $("[data-splash]");
    if (!splash) return;
    var hide = function () { splash.classList.add("is-out"); document.documentElement.classList.add("is-loaded"); };
    if (document.readyState === "complete") setTimeout(hide, 900);
    else window.addEventListener("load", function () { setTimeout(hide, 700); });
    setTimeout(hide, 3200);
  }

  /* ---- Nav: se esconde al bajar, aparece al subir; menú móvil ---- */
  function initNav() {
    var nav = $("[data-nav]"), burger = $("[data-burger]"), menu = $("[data-mobile-menu]");
    var lastY = scrollY;
    window.addEventListener("scroll", function () {
      var y = scrollY;
      if (menu && !menu.hidden) { lastY = y; return; }
      nav.classList.toggle("is-hidden", y > lastY && y > 300);
      lastY = y;
    }, { passive: true });
    if (!burger || !menu) return;
    var setOpen = function (open) { burger.setAttribute("aria-expanded", String(open)); menu.hidden = !open; burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú"); };
    burger.addEventListener("click", function () { setOpen(menu.hidden); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  }

  /* ---- Scroll suave nativo con compensación de nav ---- */
  function initAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var navH = id === "#top" ? 0 : ($("[data-nav]") ? $("[data-nav]").offsetHeight : 70);
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - navH), behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---- Cursor de registro con coordenadas ---- */
  function initCursor() {
    if (!fineHover) return;
    var c = $("[data-cursor]"), xy = $("[data-cursor-xy]");
    if (!c) return;
    document.body.classList.add("has-cursor");
    var cx = mouse.x, cy = mouse.y, ready = false, lastTxt = "";
    var pad = function (n) { n = Math.max(0, Math.round(n)); return ("000" + n).slice(-Math.max(3, String(n).length)); };
    document.addEventListener("mouseover", function (e) {
      c.classList.toggle("is-hover", !!e.target.closest("a, button, label, [data-tilt], .mon-row"));
    });
    document.addEventListener("mouseleave", function () { c.classList.remove("is-ready"); ready = false; });
    updaters.push(function () {
      if (!mouse.moved) return;
      if (!ready) { cx = mouse.x; cy = mouse.y; ready = true; c.classList.add("is-ready"); }
      cx = lerp(cx, mouse.x, 0.35); cy = lerp(cy, mouse.y, 0.35);
      c.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
      var txt = "[" + pad(mouse.x) + ", " + pad(mouse.y + scrollY) + "]";
      if (txt !== lastTxt) { xy.textContent = txt; lastTxt = txt; }
    });
  }

  /* ---- FIRMA: planchas de color que entran en registro ---- */
  function initPlates() {
    var h = $("[data-plates]");
    if (!h) return;
    var plates = { y: $(".plate-y", h), r: $(".plate-r", h), b: $(".plate-b", h) };
    var hero = h.closest(".hero");
    // Desfase inicial grande → se alinean en la entrada
    var intro = { k: 1 };
    var start = performance.now() + 500;
    var cur = { x: 0, y: 0 }, spread = 0;
    var em = function () { return parseFloat(getComputedStyle(h).fontSize) || 100; };
    var size = em();
    window.addEventListener("resize", function () { size = em(); });
    updaters.push(function (t) {
      // intro: de 1 a 0 en ~1.6s con ease-out
      var p = Math.min(1, Math.max(0, (t - start) / 1600));
      intro.k = 1 - (1 - Math.pow(1 - p, 4));
      var rect = hero.getBoundingClientRect();
      if (rect.bottom < 0) return;
      var tx = fineHover ? (mouse.x / innerWidth - 0.5) : 0;
      var ty = fineHover ? (mouse.y / innerHeight - 0.5) : 0;
      cur.x = lerp(cur.x, tx, 0.07); cur.y = lerp(cur.y, ty, 0.07);
      var sc = Math.min(1, Math.max(0, -rect.top / (rect.height * 0.8)));
      spread = lerp(spread, sc, 0.12);
      var u = size * 0.06; // unidad de desplazamiento (≈ 0.06em)
      var k = 0.3 + intro.k * 2.2 + spread * 1.6; // 0.3 = leve desfase permanente, look impreso
      var mx = cur.x * u * 1.4, my = cur.y * u * 1.4;
      plates.y.style.transform = "translate3d(" + (-u * k - mx) + "px," + (-u * 0.6 * k - my) + "px,0)";
      plates.r.style.transform = "translate3d(" + (u * 0.9 * k + mx * 0.8) + "px," + (u * 0.2 * k + my * 0.3) + "px,0)";
      plates.b.style.transform = "translate3d(" + (-u * 0.2 * k + mx * 0.3) + "px," + (u * k + my) + "px,0)";
    });
  }

  /* ---- Formas Bauhaus con parallax (ratón + scroll) ---- */
  function initShapes() {
    var shapes = $$(".shape[data-depth]");
    if (!shapes.length) return;
    var cx = 0, cy = 0;
    updaters.push(function () {
      if (scrollY > innerHeight * 1.2) return;
      var tx = fineHover ? (mouse.x / innerWidth - 0.5) : 0, ty = fineHover ? (mouse.y / innerHeight - 0.5) : 0;
      cx = lerp(cx, tx, 0.05); cy = lerp(cy, ty, 0.05);
      var sy = reduced ? 0 : scrollY;
      shapes.forEach(function (s) {
        var d = parseFloat(s.getAttribute("data-depth")) || 0;
        s.style.translate = (cx * 60 * d) + "px " + (cy * 50 * d - sy * 0.18 * d) + "px";
      });
    });
  }

  /* ---- Reveals: umbral bajo + red de seguridad a 6s ---- */
  function initReveals() {
    var els = $$(".reveal:not([data-split])");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.01, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () {
      els.forEach(function (e) { if (!e.classList.contains("is-visible") && e.getBoundingClientRect().top < innerHeight) e.classList.add("is-visible"); });
    }, 6000);
  }

  /* ---- Contadores ---- */
  function initCounters() {
    var els = $$("[data-count]");
    if (!els.length || !("IntersectionObserver" in window)) return;
    var run = function (el) {
      var end = parseInt(el.getAttribute("data-count"), 10) || 0, t0 = performance.now(), dur = 1400;
      var step = function (t) {
        var p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
        el.textContent = String(v).padStart(2, "0");
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.01 });
    els.forEach(function (e) { e.textContent = "00"; io.observe(e); });
  }

  /* ---- Tilt en las hojas (solo puntero fino) ---- */
  function initTilt() {
    if (!fineHover) return;
    $$("[data-tilt]").forEach(function (card) {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";
      var on = function () { card.style.transition = "transform .15s ease-out, box-shadow .45s cubic-bezier(.16,1,.3,1)"; };
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(1000px) rotateX(" + (-py * 6) + "deg) rotateY(" + (px * 7) + "deg) translate(-4px,-4px)";
      });
      card.addEventListener("mouseover", function (e) { if (!card.contains(e.relatedTarget)) on(); });
      card.addEventListener("mouseout", function (e) {
        if (card.contains(e.relatedTarget)) return;
        card.style.transition = "";
        card.style.transform = "";
      });
    });
  }

  /* ---- Monitores: vista previa flotante que sigue al ratón ---- */
  function initMonFloat() {
    var list = $("[data-mon-list]");
    if (!list || !fineHover) return;
    var float = document.createElement("div");
    float.className = "mon-float";
    float.setAttribute("aria-hidden", "true");
    document.body.appendChild(float);
    var fx = mouse.x, fy = mouse.y, active = null, rot = 0;
    $$(".mon-row", list).forEach(function (row) {
      row.addEventListener("mouseover", function (e) {
        if (row.contains(e.relatedTarget) && active === row) return;
        active = row;
        var ph = $(".mon-ph", row);
        float.innerHTML = ph ? ph.outerHTML.replace("mon-ph", "") : "";
        float.classList.add("is-on");
      });
      row.addEventListener("mouseout", function (e) {
        if (row.contains(e.relatedTarget)) return;
        if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest(".mon-row")) { float.classList.remove("is-on"); active = null; }
      });
    });
    updaters.push(function () {
      if (!active) return;
      var nx = lerp(fx, mouse.x, 0.14), ny = lerp(fy, mouse.y, 0.14);
      rot = lerp(rot, Math.max(-12, Math.min(12, (mouse.x - fx) * 0.5)), 0.1);
      fx = nx; fy = ny;
      float.style.transform = "translate3d(" + (fx + 30) + "px," + (fy - 120) + "px,0) rotate(" + (rot - 3) + "deg)";
    });
  }

  /* ---- Manifiesto: palabras que se "imprimen" al hacer scroll ---- */
  function initStatementFill() {
    var el = $("[data-fill]");
    if (!el || el.dataset.filled) return;
    el.dataset.filled = "1";
    el.setAttribute("aria-label", el.textContent.trim());
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true">' + w.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }) + "</span>"; }).join(" ");
    var spans = $$(".w", el), lastN = -1;
    updaters.push(function () {
      var r = el.getBoundingClientRect();
      if (r.top > innerHeight || r.bottom < 0) return;
      var p = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35);
      var n = Math.round(Math.min(1, Math.max(0, p)) * spans.length);
      if (n === lastN) return;
      lastN = n;
      spans.forEach(function (s, i) { s.classList.toggle("on", i < n); });
    });
  }

  /* ---- Datos de contacto desde manifest ---- */
  function initContactData() {
    var c = data.contact || {};
    var em = $("[data-contact-email]"), ph = $("[data-contact-phone]"), ad = $("[data-contact-address]");
    if (em && c.email) { em.textContent = c.email; em.href = "mailto:" + c.email; }
    if (ph && c.phone) { ph.textContent = c.phone; ph.href = "tel:" + c.phone.replace(/[^\d+]/g, ""); }
    if (ad && c.address) ad.textContent = c.address;
  }

  /* ---- Formulario: valida y abre el correo con el mensaje armado ---- */
  function initForm() {
    var form = $("[data-form]"), status = $("[data-form-status]");
    if (!form) return;
    var setStatus = function (msg, cls) { status.textContent = msg; status.className = "form-status mono " + (cls || ""); };
    form.addEventListener("input", function (e) { if (e.target.classList) e.target.classList.remove("is-invalid"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = [];
      ["nombre", "email"].forEach(function (n) {
        var f = form.elements[n];
        var ok = f.value.trim() && (n !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
        f.classList.toggle("is-invalid", !ok);
        if (!ok) bad.push(f);
      });
      if (bad.length) { setStatus("Revisa tu nombre y correo.", "is-err"); bad[0].focus(); return; }
      var v = function (n) { return (form.elements[n] && form.elements[n].value || "").trim(); };
      var intereses = $$('input[name="interes"]:checked', form).map(function (i) { return i.value; }).join(", ") || "—";
      var body = "Nombre: " + v("nombre") + "\nEmpresa: " + (v("empresa") || "—") + "\nCorreo: " + v("email") + "\nTeléfono: " + (v("telefono") || "—") + "\nMe interesa: " + intereses + "\n\n" + v("mensaje");
      var to = (data.contact && data.contact.email) || "";
      var href = "mailto:" + to + "?subject=" + encodeURIComponent("Cotización web — " + v("nombre")) + "&body=" + encodeURIComponent(body);
      setStatus("Abriendo tu correo con el mensaje listo…", "is-ok");
      window.location.href = href;
    });
  }

  function boot() {
    document.documentElement.classList.add("js");
    safe(initSplash, "initSplash");
    safe(initNav, "initNav");
    safe(initAnchors, "initAnchors");
    safe(initContactData, "initContactData");
    safe(initReveals, "initReveals");
    safe(initCounters, "initCounters");
    safe(initCursor, "initCursor");
    safe(initPlates, "initPlates");
    safe(initShapes, "initShapes");
    safe(initTilt, "initTilt");
    safe(initMonFloat, "initMonFloat");
    safe(initStatementFill, "initStatementFill");
    safe(initForm, "initForm");
    if (window.gsap && window.ScrollTrigger) {
      safe(function () {
        gsap.registerPlugin(ScrollTrigger);
        // Footer: las letras caen como tipos móviles al entrar
        gsap.from(".footer-word span", { yPercent: -60, opacity: 0, rotate: function (i) { return [-12, 8, -6, 10, -8][i] || 0; }, duration: 1, ease: "back.out(1.8)", stagger: 0.07, scrollTrigger: { trigger: ".footer", start: "top 85%" } });
        // Pasos: las formas giran según el scroll
        gsap.utils.toArray(".step-shape").forEach(function (s, i) {
          gsap.fromTo(s, { rotate: -45 + i * 20 }, { rotate: 45 + i * 20, ease: "none", scrollTrigger: { trigger: ".steps", start: "top bottom", end: "bottom top", scrub: 0.6 } });
        });
      }, "gsapScenes");
    }
    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
