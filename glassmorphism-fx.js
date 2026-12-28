/* ==========================================================================
   MatrixLab — Glassmorphism Interactive FX Module
   Zero dependencies, non-destruktif terhadap seluruh logika script.js asli.
   Fitur:
   1. Ambient Background Injector (3D glossy orbs + corner glow pastel)
   2. Delegated Spotlight Card (otomatis mendukung card dinamis OBE/SPL/Analisis)
   3. 3D Tilt Card (hanya pada card non-input/non-canvas)
   4. Magnetic Button (proporsional untuk tombol kecil maupun full-width)
   5. Scroll Reveal (IntersectionObserver aman untuk section tinggi)
   6. Sticky Frosted Header Scroll State (.is-scrolled)
   7. Floating Glass Back to Top Button
   ========================================================================== */

(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    /* ------------------------------------------------------------------
       1. Ambient Background Layer (Bola 3D & Ambient Glow Pastel)
       ------------------------------------------------------------------ */
    function injectAmbientBackground() {
        if (document.querySelector(".glass-ambient-bg")) return;

        const bg = document.createElement("div");
        bg.className = "glass-ambient-bg";
        bg.setAttribute("aria-hidden", "true");
        bg.innerHTML = [
            '<span class="glass-glow glass-glow--lavender"></span>',
            '<span class="glass-glow glass-glow--cyan"></span>',
            '<span class="glass-glow glass-glow--pink"></span>',
            '<span class="glass-glow glass-glow--peach"></span>',
            '<span class="glass-orb glass-orb--blue-purple"></span>',
            '<span class="glass-orb glass-orb--pink-violet"></span>',
            '<span class="glass-orb glass-orb--cyan-sphere"></span>'
        ].join("");

        document.body.prepend(bg);
    }

    /* ------------------------------------------------------------------
       2. Delegated Spotlight Card (mengikuti kursor + mendukung DOM dinamis)
       ------------------------------------------------------------------ */
    const SPOTLIGHT_SELECTOR = [
        ".summary-card",
        ".dashboard-card",
        ".core-engine-note",
        ".control-section",
        ".scaling-controls",
        ".rotation-controls",
        ".canvas-panel",
        ".matrix-input-card",
        ".dimension-group",
        ".matrix-result-section",
        ".vector-info-card",
        ".vector-input-card",
        ".integration-card",
        ".obe-step-card",
        ".spl-step-card",
        ".analysis-item",
        ".zoom-controls",
        ".custom-point-panel"
    ].join(", ");

    function initSpotlight() {
        if (isCoarsePointer) return;

        let activeCard = null;
        let rafId = null;
        let pendingX = 0;
        let pendingY = 0;

        const clearActive = () => {
            if (activeCard) {
                activeCard.style.setProperty("--spot-a", "0");
                activeCard = null;
            }
        };

        document.addEventListener("pointermove", (e) => {
            if (e.pointerType === "touch") return;
            const card = e.target.closest(SPOTLIGHT_SELECTOR);

            if (card !== activeCard) {
                if (activeCard) activeCard.style.setProperty("--spot-a", "0");
                activeCard = card;
            }

            if (!activeCard) return;

            const rect = activeCard.getBoundingClientRect();
            pendingX = e.clientX - rect.left;
            pendingY = e.clientY - rect.top;

            if (rafId !== null) return;
            rafId = requestAnimationFrame(() => {
                if (activeCard) {
                    activeCard.style.setProperty("--spot-x", `${pendingX.toFixed(1)}px`);
                    activeCard.style.setProperty("--spot-y", `${pendingY.toFixed(1)}px`);
                    activeCard.style.setProperty("--spot-a", "0.42");
                }
                rafId = null;
            });
        }, { passive: true });

        document.addEventListener("pointerleave", clearActive, { passive: true });
        window.addEventListener("blur", clearActive, { passive: true });
    }

    /* ------------------------------------------------------------------
       3. 3D Tilt Card (hanya pada kartu tampilan non-canvas & non-form)
       ------------------------------------------------------------------ */
    const TILT_SELECTOR = ".summary-card, .dashboard-card, .analysis-item";

    function initTilt() {
        if (prefersReducedMotion || isCoarsePointer) return;

        let activeCard = null;
        let rafId = null;
        let targetRX = 0;
        let targetRY = 0;
        let liftY = 0;

        const resetCard = (el) => {
            if (!el) return;
            el.style.transform = "";
            el.classList.remove("glass-tilt-active");
        };

        document.addEventListener("pointermove", (e) => {
            if (e.pointerType === "touch" || e.buttons !== 0) return;

            const card = e.target.closest(TILT_SELECTOR);
            if (card !== activeCard) {
                resetCard(activeCard);
                activeCard = card;
                if (activeCard) activeCard.classList.add("glass-tilt-active");
            }

            if (!activeCard) return;

            const rect = activeCard.getBoundingClientRect();
            const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
            const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
            const maxTilt = activeCard.classList.contains("analysis-item") ? 3.5 : 4.8;

            targetRY = (px - 0.5) * 2 * maxTilt;
            targetRX = (0.5 - py) * 2 * maxTilt;
            liftY = activeCard.classList.contains("analysis-item") ? -1.5 : -3;

            if (rafId !== null) return;
            rafId = requestAnimationFrame(() => {
                if (activeCard) {
                    activeCard.style.transform =
                        `perspective(920px) translateY(${liftY}px) rotateX(${targetRX.toFixed(2)}deg) rotateY(${targetRY.toFixed(2)}deg)`;
                }
                rafId = null;
            });
        }, { passive: true });

        document.addEventListener("pointerleave", () => {
            resetCard(activeCard);
            activeCard = null;
        }, { passive: true });

        window.addEventListener("blur", () => {
            resetCard(activeCard);
            activeCard = null;
        }, { passive: true });
    }

    /* ------------------------------------------------------------------
       4. Magnetic Button (termasuk Back to Top & tombol integrasi)
       ------------------------------------------------------------------ */
    function initMagneticButtons() {
        if (prefersReducedMotion || isCoarsePointer) return;

        let activeBtn = null;
        let rafId = null;
        let tx = 0;
        let ty = 0;

        const clamp = (v, lim) => Math.max(-lim, Math.min(lim, v));

        const resetBtn = (btn) => {
            if (btn) btn.style.transform = "";
        };

        document.addEventListener("pointermove", (e) => {
            if (e.pointerType === "touch") return;
            const btn = e.target.closest("button");

            if (btn !== activeBtn) {
                resetBtn(activeBtn);
                activeBtn = btn;
            }

            if (!activeBtn || activeBtn.disabled) return;

            const rect = activeBtn.getBoundingClientRect();
            const dx = e.clientX - (rect.left + rect.width / 2);
            const dy = e.clientY - (rect.top + rect.height / 2);

            const isWide = rect.width > 340;
            const strength = isWide ? 0.06 : 0.20;
            const maxOffset = isWide ? 3 : 6;

            tx = clamp(dx * strength, maxOffset);
            ty = clamp(dy * strength, maxOffset);

            if (rafId !== null) return;
            rafId = requestAnimationFrame(() => {
                if (activeBtn) {
                    activeBtn.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
                }
                rafId = null;
            });
        }, { passive: true });

        document.addEventListener("pointerleave", () => {
            resetBtn(activeBtn);
            activeBtn = null;
        }, { passive: true });

        window.addEventListener("blur", () => {
            resetBtn(activeBtn);
            activeBtn = null;
        }, { passive: true });
    }

    /* ------------------------------------------------------------------
       5. Scroll Reveal (threshold aman agar section tinggi tidak stuck hidden)
       ------------------------------------------------------------------ */
    const REVEAL_SELECTOR = [
        ".summary-card",
        ".dashboard-card",
        ".core-engine-note",
        ".control-section",
        ".scaling-controls",
        ".rotation-controls",
        ".canvas-panel",
        ".zoom-controls",
        ".matrix-tool",
        ".dashboard",
        ".simulator",
        ".module-section"
    ].join(", ");

    function initScrollReveal() {
        const targets = Array.from(document.querySelectorAll(REVEAL_SELECTOR));
        if (!targets.length) return;

        if (prefersReducedMotion || !("IntersectionObserver" in window)) {
            targets.forEach((el) => el.classList.add("glass-reveal", "is-revealed"));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting && entry.boundingClientRect.top >= window.innerHeight) {
                        return;
                    }
                    const el = entry.target;
                    el.classList.add("is-revealed");
                    observer.unobserve(el);
                });
            },
            { threshold: 0.01, rootMargin: "0px 0px -12px 0px" }
        );

        targets.forEach((el, idx) => {
            el.classList.add("glass-reveal");

            // Langsung tampilkan elemen yang sudah terlihat di viewport awal
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight + 60) {
                el.classList.add("is-revealed");
            } else {
                const delay = (idx % 4) * 45;
                if (delay > 0) el.style.transitionDelay = `${delay}ms`;
                observer.observe(el);
            }
        });
    }

    /* ------------------------------------------------------------------
       6. Sticky Header Scroll State
       ------------------------------------------------------------------ */
    function initStickyHeader() {
        const header = document.querySelector("header");
        if (!header) return;

        const update = () => {
            header.classList.toggle("is-scrolled", window.scrollY > 18);
        };

        window.addEventListener("scroll", update, { passive: true });
        update();
    }

    /* ------------------------------------------------------------------
       7. Floating Glass Back to Top Button
       ------------------------------------------------------------------ */
    function initBackToTop() {
        let btn = document.querySelector(".glass-back-to-top");
        if (!btn) {
            btn = document.createElement("button");
            btn.type = "button";
            btn.className = "glass-back-to-top";
            btn.setAttribute("aria-label", "Kembali ke atas");
            btn.title = "Kembali ke atas";
            btn.innerHTML =
                '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>';
            document.body.appendChild(btn);
        }

        btn.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? "auto" : "smooth"
            });
        });

        const toggle = () => {
            btn.classList.toggle("is-visible", window.scrollY > 260);
        };

        window.addEventListener("scroll", toggle, { passive: true });
        toggle();
    }

    /* ------------------------------------------------------------------
       Init
       ------------------------------------------------------------------ */
    function init() {
        injectAmbientBackground();
        initStickyHeader();
        initScrollReveal();
        initSpotlight();
        initTilt();
        initMagneticButtons();
        initBackToTop();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
