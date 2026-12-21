(() => {
  const ICONS = {
    download:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14"/></svg>',
    share:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  };

  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));

  const canTilt = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeLabel = document.getElementById("theme-label");
  const tabsEl = document.getElementById("tabs");
  const listEl = document.getElementById("list");
  const ambientEl = document.getElementById("ambient");

  // Theme management
  const applyTheme = (theme, persist) => {
    const isLight = theme === "light";
    if (isLight) {
      root.dataset.theme = "light";
    } else {
      delete root.dataset.theme;
    }
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (themeColorMeta) themeColorMeta.content = isLight ? "#f3f3f6" : "#0b0b0d";
    if (colorSchemeMeta) colorSchemeMeta.content = isLight ? "light" : "dark";
    themeBtn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    themeLabel.textContent = isLight ? "Dark" : "Light";
    if (persist) {
      try {
        localStorage.setItem("pay-jaren-theme", theme);
      } catch (_) {}
    }
  };

  applyTheme(root.dataset.theme === "light" ? "light" : "dark", false);
  themeBtn.addEventListener("click", () => {
    applyTheme(root.dataset.theme === "light" ? "dark" : "light", true);
  });

  // Render banks
  const init = (banks) => {
    if (!Array.isArray(banks) || banks.length === 0) {
      listEl.innerHTML = '<div class="error-box">No payment methods configured yet.</div>';
      return;
    }

    listEl.innerHTML = banks
      .map((bank, index) => {
        const t = bank.theme || {};
        const v = bank.version ? `?v=${encodeURIComponent(bank.version)}` : "";
        const styleVars = [
          `--from:${escapeHtml(t.from || "#f08234")}`,
          `--to:${escapeHtml(t.to || "#b9461a")}`,
          `--ink-dark:${escapeHtml(t.inkDark || "#f28538")}`,
          `--ink-light:${escapeHtml(t.inkLight || "#c94d14")}`,
        ].join(";");

        return `
          <article
            class="qr-card"
            id="bank-${escapeHtml(bank.id)}"
            role="tabpanel"
            aria-labelledby="tab-${escapeHtml(bank.id)}"
            data-index="${index}"
            style="${styleVars}"
            ${index > 0 ? "hidden" : ""}
          >
            <div class="panel">
              <div class="qr-frame">
                <div
                  class="qr-ink"
                  role="img"
                  style="--mask:url(./qr/${escapeHtml(bank.id)}-mask.svg${v})"
                  aria-label="${escapeHtml(bank.bank)} QR code for ${escapeHtml(bank.name)}"
                ></div>
              </div>
              <div class="who">
                <strong>${escapeHtml(bank.name)}</strong>
                <span>${escapeHtml(bank.network)} · ${escapeHtml(bank.account)}</span>
              </div>
            </div>
            <div class="actions">
              <a
                class="btn primary"
                href="./qr/${escapeHtml(bank.id)}.png${v}"
                download="pay-jaren-${escapeHtml(bank.id)}-qr.png"
              >${ICONS.download}Download QR</a>
              <button
                class="btn secondary share-btn"
                type="button"
                data-bank-id="${escapeHtml(bank.id)}"
                data-bank-name="${escapeHtml(bank.bank)}"
                aria-label="Copy link to ${escapeHtml(bank.bank)} QR"
                title="Copy direct link"
              >${ICONS.share}</button>
            </div>
          </article>
        `;
      })
      .join("");

    // Tabs
    const cards = [...listEl.querySelectorAll("article.qr-card")];
    let buttons = [];

    const setAmbient = (bank) => {
      const glow = bank.theme && bank.theme.glow ? bank.theme.glow : "rgba(238, 122, 44, 0.24)";
      root.style.setProperty("--ambient-color", glow);
      if (ambientEl) ambientEl.dataset.active = bank.id;
    };

    const show = (rawIndex, focusTab, updateHash = true) => {
      const index = ((rawIndex % banks.length) + banks.length) % banks.length;
      const bank = banks[index];

      tabsEl.style.setProperty("--i", String(index));
      tabsEl.style.setProperty("--accent", (bank.theme && bank.theme.accent) || "#ee7a2c");
      setAmbient(bank);

      cards.forEach((card, n) => {
        card.hidden = n !== index;
        card.classList.remove("is-entering");
        if (n === index && canTilt) {
          void card.offsetWidth;
          card.classList.add("is-entering");
        }
      });

      buttons.forEach((btn, n) => {
        btn.setAttribute("aria-selected", String(n === index));
        btn.tabIndex = n === index ? 0 : -1;
      });

      if (focusTab && buttons[index]) buttons[index].focus();
      if (updateHash && window.history && window.history.replaceState) {
        window.history.replaceState(null, "", `#${bank.id}`);
      }
    };

    if (banks.length > 1) {
      tabsEl.hidden = false;
      tabsEl.style.setProperty("--n", String(banks.length));
      tabsEl.innerHTML = banks
        .map((bank, index) => {
          const mark = bank.mark || bank.bank[0];
          return `
            <button
              class="tab"
              type="button"
              role="tab"
              id="tab-${escapeHtml(bank.id)}"
              data-index="${index}"
              data-mark="${escapeHtml(mark)}"
              aria-controls="bank-${escapeHtml(bank.id)}"
              aria-selected="${index === 0}"
              tabindex="${index === 0 ? 0 : -1}"
            ><span class="mark" aria-hidden="true">${escapeHtml(mark)}</span>${escapeHtml(bank.bank)}</button>
          `;
        })
        .join("");

      buttons = [...tabsEl.querySelectorAll(".tab")];

      tabsEl.addEventListener("click", (event) => {
        const btn = event.target.closest(".tab");
        if (btn) show(Number(btn.dataset.index), false, true);
      });

      tabsEl.addEventListener("keydown", (event) => {
        const cur = buttons.findIndex((b) => b.getAttribute("aria-selected") === "true");
        const nextMap = {
          ArrowRight: cur + 1,
          ArrowLeft: cur - 1,
          Home: 0,
          End: banks.length - 1,
        };
        if (nextMap[event.key] !== undefined) {
          event.preventDefault();
          show(nextMap[event.key], true, true);
        }
      });

      const hashIndex = banks.findIndex((b) => `#${b.id}` === window.location.hash.toLowerCase());
      show(hashIndex >= 0 ? hashIndex : 0, false, hashIndex >= 0);

      window.addEventListener("hashchange", () => {
        const idx = banks.findIndex((b) => `#${b.id}` === window.location.hash.toLowerCase());
        if (idx >= 0) show(idx, false, false);
      });
    } else {
      setAmbient(banks[0]);
    }

    // Clear entrance animation class so tilt reset stays smooth
    listEl.addEventListener("animationend", (event) => {
      if (event.target.matches("article.qr-card")) {
        event.target.classList.remove("is-entering");
      }
    });

    // Copy direct link / native share
    listEl.addEventListener("click", async (event) => {
      const btn = event.target.closest(".share-btn");
      if (!btn) return;
      const bankId = btn.dataset.bankId;
      const bankName = btn.dataset.bankName;
      const url = `${window.location.origin}${window.location.pathname}#${bankId}`;

      const showCopied = () => {
        btn.innerHTML = `${ICONS.check}<span class="share-label">Copied</span>`;
        btn.setAttribute("aria-label", `Copied ${bankName} link`);
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(() => {
          btn.innerHTML = ICONS.share;
          btn.setAttribute("aria-label", `Copy link to ${bankName} QR`);
        }, 1600);
      };

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
          showCopied();
          return;
        }
      } catch (_) {}

      // Fallback copy
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        showCopied();
      } catch (_) {}
      document.body.removeChild(input);
    });

    // Desktop subtle 3D pointer tilt (tracked on static wrapper to prevent edge flicker)
    if (canTilt && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const resetTilt = () => {
        cards.forEach((card) => {
          ["--tilt-x", "--tilt-y", "--light-x", "--light-y"].forEach((prop) =>
            card.style.removeProperty(prop)
          );
        });
      };

      listEl.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        const card = listEl.querySelector("article.qr-card:not([hidden])");
        if (!card) return;
        const rect = listEl.getBoundingClientRect();
        const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
        const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
        card.style.setProperty("--tilt-x", `${(x - 0.5) * 7}deg`);
        card.style.setProperty("--tilt-y", `${(0.5 - y) * 7}deg`);
        card.style.setProperty("--light-x", `${x * 100}%`);
        card.style.setProperty("--light-y", `${y * 100}%`);
      });

      listEl.addEventListener("pointerleave", resetTilt);
    }

    // Mobile device-orientation tilt
    if (
      canTilt &&
      window.matchMedia("(hover: none) and (pointer: coarse)").matches &&
      "DeviceOrientationEvent" in window
    ) {
      const motionBtn = document.getElementById("motion-toggle");
      if (motionBtn) {
        const handleOrientation = (event) => {
          if (event.beta == null || event.gamma == null) return;
          const x = Math.max(-1, Math.min(1, event.gamma / 35));
          const y = Math.max(-1, Math.min(1, (event.beta - 45) / 45));
          const card = cards.find((item) => !item.hidden);
          if (!card) return;
          card.style.setProperty("--tilt-x", `${x * 5}deg`);
          card.style.setProperty("--tilt-y", `${-y * 5}deg`);
          card.style.setProperty("--light-x", `${50 + x * 30}%`);
          card.style.setProperty("--light-y", `${50 + y * 25}%`);
        };

        const enableTilt = async () => {
          try {
            if (
              typeof DeviceOrientationEvent.requestPermission === "function" &&
              (await DeviceOrientationEvent.requestPermission()) !== "granted"
            ) {
              return;
            }
            window.addEventListener("deviceorientation", handleOrientation, { passive: true });
            motionBtn.querySelector("span").textContent = "Tilt on";
            motionBtn.disabled = true;
          } catch (_) {
            motionBtn.querySelector("span").textContent = "Unavailable";
            motionBtn.disabled = true;
          }
        };

        motionBtn.hidden = false;
        motionBtn.addEventListener("click", enableTilt, { once: true });
      }
    }
  };

  fetch("./banks.json")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then(init)
    .catch(() => {
      listEl.innerHTML =
        '<div class="error-box">Could not load payment methods. Please refresh the page.</div>';
    });
})();
