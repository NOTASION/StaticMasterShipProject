/* ============================================================
   Site JS — mobile navigation, active links, current year
   ============================================================ */
(function () {
  "use strict";
  
  // ---- Site Preloader ----

  var preloader = document.querySelector(".site-preloader");

  if (preloader) {

    var navigationStarted = false;
    var preloaderFallback = null;

    // Show Preloader
    function showPreloader() {

      navigationStarted = true;

      preloader.classList.remove("is-hidden");

    }

    // Hide Preloader
    function hidePreloader() {

      if (navigationStarted) return;

      preloader.classList.add("is-hidden");

      if (preloaderFallback) {
        window.clearTimeout(preloaderFallback);
      }

    }

    // Wait for page resources
    var pageLoaded = new Promise(function (resolve) {

      if (document.readyState === "complete") {
        resolve();
      } else {
        window.addEventListener("load", resolve, {
          once: true
        });
      }

    });

    // Wait for fonts
    var fontsLoaded =
      document.fonts && document.fonts.ready
        ? document.fonts.ready.catch(function () {})
        : Promise.resolve();

    // Hide after everything is ready
    Promise.all([pageLoaded, fontsLoaded]).then(
      hidePreloader
    );

    // Safety fallback
    preloaderFallback = window.setTimeout(
      hidePreloader,
      10000
    );


    // ==================================
    // INSTANT NAVIGATION LOADING
    // ==================================

    document.addEventListener("click", function (event) {

      // Ignore modified clicks and non-left clicks
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      var target = event.target;

      if (target && target.nodeType !== 1) {
        target = target.parentElement;
      }

      var link = target && target.closest
        ? target.closest("a[href]")
        : null;

      if (!link) return;

      // Ignore downloads
      if (link.hasAttribute("download")) return;

      // Ignore links that open a new tab/window
      var linkTarget = link.getAttribute("target");

      if (
        linkTarget &&
        linkTarget.toLowerCase() !== "_self"
      ) {
        return;
      }

      // Get destination URL
      var destination;

      try {
        destination = new URL(
          link.href,
          window.location.href
        );
      } catch (error) {
        return;
      }

      // Only handle same-origin navigation
      if (
        destination.origin !== window.location.origin
      ) {
        return;
      }

      // Ignore same-page anchor navigation
      if (
        destination.pathname === window.location.pathname &&
        destination.search === window.location.search
      ) {
        return;
      }

      // Prevent immediate browser navigation
      event.preventDefault();

      // Show loading screen immediately
      showPreloader();

      // Allow the browser to paint the loader
      // before starting navigation
      window.requestAnimationFrame(function () {

        window.requestAnimationFrame(function () {

          window.location.assign(destination.href);

        });

      });

    });


    // ==================================
    // REFRESH / PAGE UNLOAD
    // ==================================

    window.addEventListener(
      "beforeunload",
      showPreloader
    );


    // Handle browser back/forward cache
    window.addEventListener("pageshow", function (event) {

      if (event.persisted) {

        navigationStarted = false;

        hidePreloader();

      }

    });

  }

  // ---- Accessible, viewport-aware mobile navigation ----
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".mobile-menu");
  var previousBodyOverflow = null;
  var isPersian = (document.documentElement.lang || "").toLowerCase().indexOf("fa") === 0;

  if (toggle && menu) {
    var mobileQuery = window.matchMedia ? window.matchMedia("(max-width: 860px)") : null;
    var openLabel = isPersian ? "فهرست" : "Menu";
    var closeLabel = isPersian ? "بستن فهرست" : "Close menu";

    function setMenuOpen(open, returnFocus) {
      if (open) {
        if (previousBodyOverflow === null) {
          previousBodyOverflow = document.body.style.overflow;
        }
        document.body.style.overflow = "hidden";
      } else if (previousBodyOverflow !== null) {
        document.body.style.overflow = previousBodyOverflow;
        previousBodyOverflow = null;
      }

      menu.classList.toggle("open", open);
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? closeLabel : openLabel);

      if (!open && returnFocus) {
        toggle.focus();
      }
    }

    toggle.addEventListener("click", function () {
      setMenuOpen(!menu.classList.contains("open"), false);
    });

    menu.addEventListener("click", function (event) {
      var link = event.target.closest("a[href]");
      if (link) setMenuOpen(false, false);
    });

    document.addEventListener("click", function (event) {
      if (!menu.classList.contains("open")) return;
      if (!menu.contains(event.target) && !toggle.contains(event.target)) {
        setMenuOpen(false, false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.classList.contains("open")) {
        setMenuOpen(false, true);
      }
    });

    function handleViewportChange(event) {
      if (!event.matches) setMenuOpen(false, false);
    }

    if (mobileQuery) {
      if (typeof mobileQuery.addEventListener === "function") {
        mobileQuery.addEventListener("change", handleViewportChange);
      } else if (typeof mobileQuery.addListener === "function") {
        mobileQuery.addListener(handleViewportChange);
      }
    } else {
      window.addEventListener("resize", function () {
        if (window.innerWidth > 860) setMenuOpen(false, false);
      });
    }

    // Browsers may restore a page from the back-forward cache.
    window.addEventListener("pageshow", function () {
      if (!menu.classList.contains("open")) {
        document.body.style.overflow = previousBodyOverflow === null ? "" : previousBodyOverflow;
        previousBodyOverflow = null;
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", openLabel);
        menu.setAttribute("aria-hidden", "true");
      }
    });
  }

  // ---- Active nav link by current path ----
  var path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a, .mobile-menu a.nav-link").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href && href.indexOf("#") !== 0) {
      var target = href.split("/").pop();
      if (target === path) a.classList.add("active");
    }
  });


  // ---- Smooth language navigation ----

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Animate page entrance
  if (!prefersReducedMotion) {
    document.body.classList.add("page-enter");

    // Handle language switch links
    document.querySelectorAll("a.lang-switch[href]").forEach(function (link) {
      link.addEventListener("click", function (event) {

        // Preserve normal browser behaviors
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          link.target === "_blank" ||
          link.hasAttribute("download")
        ) {
          return;
        }

        var targetUrl = new URL(link.href, window.location.href);

        if (targetUrl.origin !== window.location.origin) {
          return;
        }

        event.preventDefault();

        // Start exit animation
        document.body.classList.add("page-leaving");

        // Navigate after animation
        window.setTimeout(function () {
          window.location.assign(targetUrl.href);
        }, 190);
      });
    });
  }

  // Restore page visibility when returning from browser cache
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) {
      document.body.classList.remove("page-leaving");
    }
  });


  // ---- Current year in footer ----
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
