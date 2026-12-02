(function () {
  "use strict";

  var data = window.__BRAND__ || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "]", e); } }

  /* ---- Bucle único de animación ---- */
  var updaters = [];
  function loop(t) { for (var i = 0; i < updaters.length; i++) updaters[i](t); requestAnimationFrame(loop); }

  /* ---- Alto de la cabecera fija (solo en escritorio es sticky) ---- */
  function headerOffset() {
    var h = $("[data-header]");
    if (!h) return 16;
    return getComputedStyle(h).position === "sticky" ? h.offsetHeight + 16 : 16;
  }

  /* ---- Anclas con scroll suave nativo ---- */
  function initAnchors() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a || a.hasAttribute("data-finder-cat") || a.hasAttribute("data-finder-q")) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var top = id === "#top" ? 0 : el.getBoundingClientRect().top + scrollY - headerOffset();
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---- Barra de avisos rotativa ---- */
  function initAnnounce() {
    var root = $("[data-announce]");
    if (!root) return;
    var msgs = $$(".announce-track p", root), i = 0, timer;
    if (msgs.length < 2) return;
    var show = function (n) {
      i = (n + msgs.length) % msgs.length;
      msgs.forEach(function (m, k) { m.classList.toggle("is-on", k === i); });
    };
    var start = function () { clearInterval(timer); timer = setInterval(function () { show(i + 1); }, 5000); };
    $("[data-announce-prev]", root).addEventListener("click", function () { show(i - 1); start(); });
    $("[data-announce-next]", root).addEventListener("click", function () { show(i + 1); start(); });
    start();
  }

  /* ---- Banners rotativos de la portada (con video en el primero) ---- */
  function initBanner() {
    var root = $("[data-banner]");
    if (!root) return;
    var slides = $$(".slide", root), dots = $$(".banner-dots button", root);
    var video = $("[data-hero-video]", root);
    var i = 0, timer, inView = true, hovering = false;
    var syncVideo = function () {
      if (!video) return;
      var visible = inView && slides[i].contains(video);
      if (visible) { video.muted = true; var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      else video.pause();
    };
    var show = function (n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        var on = k === i;
        s.classList.toggle("is-active", on);
        s.setAttribute("aria-hidden", on ? "false" : "true");
        if ("inert" in s) s.inert = !on;
      });
      dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); d.setAttribute("aria-selected", k === i ? "true" : "false"); });
      syncVideo();
    };
    var stop = function () { clearInterval(timer); };
    var start = function () { stop(); timer = setInterval(function () { if (!hovering && inView && !document.hidden) show(i + 1); }, 7000); };

    $("[data-banner-prev]", root).addEventListener("click", function () { show(i - 1); start(); });
    $("[data-banner-next]", root).addEventListener("click", function () { show(i + 1); start(); });
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); start(); }); });
    root.addEventListener("mouseenter", function () { hovering = true; });
    root.addEventListener("mouseleave", function () { hovering = false; });
    root.addEventListener("focusin", function () { hovering = true; });
    root.addEventListener("focusout", function () { hovering = false; });

    // Deslizar con el dedo en el celular
    var x0 = null;
    root.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) { show(dx < 0 ? i + 1 : i - 1); start(); }
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { inView = e.isIntersecting; syncVideo(); });
      }, { threshold: 0.01 }).observe(root);
    }
    show(0);
    start();
  }

  /* ---- Buscador: todo el catálogo desde la portada ---- */
  function initFinder() {
    var root = $("[data-finder]");
    if (!root) return;
    var input = $("[data-finder-input]", root), panel = $("[data-finder-panel]", root);
    var allBtn = $("[data-finder-all]", root), chips = $$("[data-finder-cat]"), quick = $$("[data-finder-q]");
    var order = ["Servicios", "Plotter", "Impresoras", "Monitores", "Tóner"];
    var titles = { "Servicios": "Servicios de impresión", "Plotter": "Gran formato", "Impresoras": "Impresoras", "Monitores": "Monitores", "Tóner": "Tóner y consumibles" };
    var extra = { "Servicios": "servicio impresion imprimir", "Plotter": "gran formato latex plotter impresion", "Impresoras": "impresora laser", "Monitores": "monitor pantalla pulgadas", "Tóner": "toner cartucho consumible insumo" };
    var num = (data.contact && data.contact.whatsapp) || "56936165116";
    var norm = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[″"]/g, ""); };
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

    var items = $$("[data-item]").map(function (el) {
      var img = el.getAttribute("data-img") || "";
      if (!img) { var im = $("img", el); if (im) img = im.getAttribute("src"); }
      var it = { el: el, name: el.getAttribute("data-item"), cat: el.getAttribute("data-cat"), desc: el.getAttribute("data-desc") || "", price: el.getAttribute("data-price") || "", img: img };
      it.hay = norm([it.name, it.desc, it.cat, extra[it.cat]].join(" "));
      return it;
    });
    $$("[data-finder-count]").forEach(function (c) { c.textContent = "(" + items.length + ")"; });

    // Marca qué fotos existen de verdad (las que faltan muestran un icono)
    items.forEach(function (it) {
      if (!it.img) return;
      var probe = new Image();
      probe.onload = function () { it.ok = true; };
      probe.onerror = function () { it.img = ""; };
      probe.src = it.img;
    });

    var cat = "";
    var mark = function (text, words) {
      var out = esc(text);
      words.forEach(function (w) {
        if (w.length < 2) return;
        var src = norm(text), i = src.indexOf(w);
        if (i < 0) return;
        var raw = text.substr(i, w.length);
        out = out.replace(esc(raw), "<mark>" + esc(raw) + "</mark>");
      });
      return out;
    };

    function render() {
      var q = norm(input.value).trim(), words = q ? q.split(/\s+/) : [];
      var list = items.filter(function (it) {
        if (cat && it.cat !== cat) return false;
        return words.every(function (w) { return it.hay.indexOf(w) > -1; });
      });
      var head = '<div class="finder-head"><span>' + list.length + (list.length === 1 ? " resultado" : " resultados") +
        (cat ? " en " + esc(titles[cat]) : q ? "" : " · todo lo que tenemos") + '</span><button type="button" class="finder-close" data-finder-close aria-label="Cerrar">×</button></div>';
      if (!list.length) {
        panel.innerHTML = head + '<p class="finder-empty">No lo encontramos en la web, pero puede que lo tengamos. <a href="https://wa.me/' + num + "?text=" +
          encodeURIComponent("Hola Cuare, ¿tienen " + input.value.trim() + "?") + '" target="_blank" rel="noopener">Pregúntanos por WhatsApp →</a></p>';
        return;
      }
      var html = head;
      order.forEach(function (c) {
        var g = list.filter(function (it) { return it.cat === c; });
        if (!g.length) return;
        html += '<div class="finder-group"><h4>' + esc(titles[c]) + '</h4><div class="finder-list">' + g.map(function (it) {
          var i = items.indexOf(it);
          var thumb = it.img ? '<img src="' + esc(it.img) + '" alt="" loading="lazy">' : '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-printer"/></svg>';
          var price = it.price ? '<span class="finder-price">' + esc(it.price) + "</span>" : '<span class="finder-price finder-price-ask" style="color:var(--mute);font-weight:600">A cotizar</span>';
          var wa = "https://wa.me/" + num + "?text=" + encodeURIComponent("Hola Cuare, me interesa: " + it.name + ".");
          return '<div class="finder-item"><span class="finder-thumb">' + thumb + '</span>' +
            '<button type="button" class="finder-go" data-finder-go="' + i + '"><b>' + mark(it.name, words) + "</b><small>" + esc(it.desc) + "</small></button>" +
            '<span class="finder-side">' + price + '<a class="finder-wa" href="' + wa + '" target="_blank" rel="noopener" aria-label="Cotizar ' + esc(it.name) + ' por WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg></a></span></div>';
        }).join("") + "</div></div>";
      });
      panel.innerHTML = html;
    }

    function open() {
      render();
      if (!panel.hidden) return;
      panel.hidden = false;
      input.setAttribute("aria-expanded", "true");
      // Si el buscador quedó fuera de la vista (celular, cabecera no fija), sube hasta él
      var r = root.getBoundingClientRect();
      if (r.top < 0 || r.top > innerHeight * 0.4) window.scrollTo({ top: Math.max(0, r.top + scrollY - 12), behavior: reduced ? "auto" : "smooth" });
    }
    function close() {
      panel.hidden = true;
      input.setAttribute("aria-expanded", "false");
    }
    function setCat(c) {
      cat = c;
      chips.forEach(function (ch) { ch.classList.toggle("is-on", ch.getAttribute("data-finder-cat") === c && !!c); });
    }

    input.addEventListener("focus", open);
    input.addEventListener("input", function () { panel.hidden ? open() : render(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { close(); input.blur(); }
      if (e.key === "Enter") { e.preventDefault(); var first = $("[data-finder-go]", panel); if (first) first.click(); }
    });
    allBtn.addEventListener("click", function (e) { e.stopPropagation(); open(); input.focus({ preventScroll: true }); });
    quick.forEach(function (q) {
      q.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        input.value = q.getAttribute("data-finder-q"); setCat(""); open();
      });
    });
    chips.forEach(function (ch) {
      ch.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        var c = ch.getAttribute("data-finder-cat");
        if (cat === c && !panel.hidden) { setCat(""); close(); return; }
        input.value = ""; setCat(c); open();
      });
    });
    panel.addEventListener("click", function (e) {
      if (e.target.closest("[data-finder-close]")) { close(); return; }
      var go = e.target.closest("[data-finder-go]");
      if (!go) return;
      var it = items[+go.getAttribute("data-finder-go")];
      close();
      it.el.classList.add("is-visible");
      window.scrollTo({ top: Math.max(0, it.el.getBoundingClientRect().top + scrollY - headerOffset() - 10), behavior: reduced ? "auto" : "smooth" });
      it.el.classList.remove("is-found");
      setTimeout(function () { it.el.classList.add("is-found"); }, reduced ? 0 : 650);
      setTimeout(function () { it.el.classList.remove("is-found"); }, 3200);
    });
    document.addEventListener("click", function (e) { if (!panel.hidden && !root.contains(e.target)) { close(); setCat(""); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) close(); });
  }

  /* ---- Apariciones al hacer scroll (umbral bajo + red de seguridad) ---- */
  function initReveals() {
    var els = $$(".reveal:not([data-split])");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.01, rootMargin: "0px 0px -5% 0px" });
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
      var end = parseInt(el.getAttribute("data-count"), 10) || 0, t0 = performance.now(), dur = 1300;
      var step = function (t) {
        var p = Math.min(1, (t - t0) / dur);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.01 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---- Enlaces de WhatsApp con el número del manifest y texto opcional ---- */
  function initWhatsApp() {
    var num = (data.contact && data.contact.whatsapp) || "";
    if (!num) return;
    $$("[data-wa]").forEach(function (a) {
      var txt = a.getAttribute("data-wa-text");
      a.href = "https://wa.me/" + num + (txt ? "?text=" + encodeURIComponent(txt) : "");
    });
  }

  /* ---- Datos de contacto desde manifest ---- */
  function initContactData() {
    var c = data.contact || {};
    var em = $("[data-contact-email]"), ph = $("[data-contact-phone]"), ad = $("[data-contact-address]");
    if (em && c.email) { em.textContent = c.email; em.href = "mailto:" + c.email; }
    if (ph && c.phone) ph.textContent = c.phone;
    if (ad && c.address) ad.textContent = c.address;
  }

  /* ---- Formulario: valida y abre el correo con el mensaje armado ---- */
  function initForm() {
    var form = $("[data-form]"), status = $("[data-form-status]");
    if (!form) return;
    var setStatus = function (msg, cls) { status.textContent = msg; status.className = "form-status " + (cls || ""); };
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
      var body = "Nombre: " + v("nombre") + "\nEmpresa: " + (v("empresa") || "—") + "\nCorreo: " + v("email") +
        "\nTeléfono: " + (v("telefono") || "—") + "\nMe interesa: " + intereses + "\n\n" + v("mensaje");
      var to = (data.contact && data.contact.email) || "";
      setStatus("Abriendo tu correo con el mensaje listo…", "is-ok");
      window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent("Cotización web — " + v("nombre")) + "&body=" + encodeURIComponent(body);
    });
  }

  function boot() {
    document.documentElement.classList.add("js");
    safe(initAnchors, "initAnchors");
    safe(initAnnounce, "initAnnounce");
    safe(initBanner, "initBanner");
    safe(initWhatsApp, "initWhatsApp");
    safe(initContactData, "initContactData");
    safe(initReveals, "initReveals");
    safe(initCounters, "initCounters");
    safe(initFinder, "initFinder");
    safe(initForm, "initForm");
    requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
