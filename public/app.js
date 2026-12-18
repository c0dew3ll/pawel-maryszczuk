"use strict";
(function () {

      var root = document.documentElement;
      var order = ["auto", "dark", "light"];
      var labels = { auto: "Auto", dark: "Noc", light: "Dzień" };
      var btn = document.getElementById("theme-btn");
      var copyBtn = document.getElementById("copy-email");
      var status = document.getElementById("copy-status");
      var copyTimer;

      function readTheme() {
        try {
          var saved = localStorage.getItem("pm-theme");
          return order.indexOf(saved) > -1 ? saved : "auto";
        } catch (e) { return "auto"; }
      }
      function applyTheme(mode) {
        if (mode === "auto") root.removeAttribute("data-theme");
        else root.setAttribute("data-theme", mode);
        btn.textContent = labels[mode];
        btn.setAttribute("aria-label", "Motyw: " + labels[mode] + ". Kliknij, aby zmienić.");
      }
      var current = readTheme();
      applyTheme(current);
      btn.addEventListener("click", function () {
        current = order[(order.indexOf(current) + 1) % order.length];
        try { localStorage.setItem("pm-theme", current); } catch (e) {}
        applyTheme(current);
      });

      function showStatus(text) {
        status.textContent = text;
      }
      copyBtn.addEventListener("click", function () {
        var value = copyBtn.getAttribute("data-copy");
        var done = function () {
          copyBtn.textContent = "Skopiowano";
          showStatus("Adres skopiowany do schowka.");
          clearTimeout(copyTimer);
          copyTimer = setTimeout(function () {
            copyBtn.textContent = "Kopiuj adres";
            showStatus("");
          }, 2200);
        };
        var fallback = function () {
          showStatus("Skopiuj ręcznie: " + value);
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(value).then(done, fallback);
        } else {
          try {
            var ta = document.createElement("textarea");
            ta.value = value;
            ta.setAttribute("readonly", "");
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            var ok = document.execCommand("copy");
            document.body.removeChild(ta);
            if (ok) done(); else fallback();
          } catch (e) { fallback(); }
        }
      });
    })();
