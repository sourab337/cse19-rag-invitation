(() => {
  "use strict";

  const envelopeStage = document.getElementById("envelopeStage");
  const envelopeWrapper = document.getElementById("envelopeWrapper");
  const openSealBtn = document.getElementById("openSealBtn");
  const openEnvelopeTextBtn = document.getElementById("openEnvelopeTextBtn");
  const letterStage = document.getElementById("letterStage");

  const replayEnvelopeBtn = document.getElementById("replayEnvelopeBtn");
  const personalizeBtn = document.getElementById("personalizeBtn");
  const printCardBtn = document.getElementById("printCardBtn");

  const guestSalutation = document.getElementById("guestSalutation");
  const envelopeGuestLine = document.getElementById("envelopeGuestLine");
  const eventStatusBadge = document.getElementById("eventStatusBadge");

  const linkModal = document.getElementById("linkModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const closeModalBackdrop = document.getElementById("closeModalBackdrop");
  const guestNameInput = document.getElementById("guestNameInput");
  const copyCustomLinkBtn = document.getElementById("copyCustomLinkBtn");
  const previewCustomLinkBtn = document.getElementById("previewCustomLinkBtn");
  const copyFeedback = document.getElementById("copyFeedback");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let isTransitioning = false;

  // =========================================================================
  // 1. Guest Personalization (?to=... or ?guest=...)
  // =========================================================================
  function getGuestFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get("to") || params.get("guest") || "").trim();
    return raw.slice(0, 48);
  }

  function applyGuestName(name) {
    if (name) {
      guestSalutation.textContent = `প্রিয় ${name},`;
      guestSalutation.hidden = false;
      envelopeGuestLine.textContent = `প্রিয় ${name} সমীপে`;
      envelopeGuestLine.hidden = false;
    } else {
      guestSalutation.textContent = "";
      guestSalutation.hidden = true;
      envelopeGuestLine.textContent = "";
      envelopeGuestLine.hidden = true;
    }
  }

  // =========================================================================
  // 2. Smart Schedule Highlighting (December 9–11)
  // =========================================================================
  function updateEventStatus() {
    const now = new Date();
    const month = now.getMonth(); // 0-indexed: 11 === December
    const day = now.getDate();

    const dayTitles = {
      9: "আজ প্রথম দিন: কেক কাটা ও কালার ফেস্ট",
      10: "আজ দ্বিতীয় দিন: সাংস্কৃতিক সন্ধ্যা",
      11: "আজ সমাপনী দিন: গ্র্যান্ড র‍্যাগ কনসার্ট",
    };

    document.querySelectorAll(".schedule-card").forEach((card) => {
      card.classList.remove("is-today");
    });

    if (month === 11 && dayTitles[day]) {
      eventStatusBadge.textContent = dayTitles[day];
      const todayCard = document.querySelector(`.schedule-card[data-day="${day}"]`);
      if (todayCard) {
        todayCard.classList.add("is-today");
      }
    } else if (month === 11 && day < 9) {
      const diff = 9 - day;
      const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
      const diffBn = String(diff)
        .split("")
        .map((ch) => bnDigits[Number(ch)] ?? ch)
        .join("");
      eventStatusBadge.textContent = `৯–১১ ডিসেম্বর • কেন্দ্রীয় র‍্যাগ উৎসব (আর মাত্র ${diffBn} দিন)`;
    } else {
      eventStatusBadge.textContent = "৯–১১ ডিসেম্বর • কেন্দ্রীয় র‍্যাগ উৎসব";
    }
  }

  // =========================================================================
  // 3. Ambient Floating Petals & Gold Sparkles Canvas
  // =========================================================================
  const canvas = document.getElementById("petalCanvas");
  const ctx = canvas.getContext("2d");
  const particles = [];
  let animationFrameId = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createParticle(burst = false, originX = null, originY = null) {
    const palette = [
      "rgba(226, 197, 138, 0.72)", // Antique gold
      "rgba(247, 232, 238, 0.68)", // Blush petal
      "rgba(185, 152, 204, 0.62)", // Soft lavender
      "rgba(255, 250, 240, 0.75)", // Ivory shimmer
    ];

    const w = window.innerWidth;
    const h = window.innerHeight;
    const isPetal = Math.random() > 0.42;

    if (burst) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 4.4;
      return {
        x: originX ?? w / 2,
        y: originY ?? h / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 3 + Math.random() * 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.08,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.01,
        isPetal,
        isBurst: true,
      };
    }

    return {
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: 0.25 + Math.random() * 0.55,
      size: 2.2 + Math.random() * 4.5,
      color: palette[Math.floor(Math.random() * palette.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.025,
      alpha: 0.3 + Math.random() * 0.5,
      decay: 0,
      isPetal,
      isBurst: false,
    };
  }

  function initParticles() {
    if (prefersReducedMotion) return;
    resizeCanvas();
    particles.length = 0;
    const count = window.innerWidth < 600 ? 22 : 38;
    for (let i = 0; i < count; i += 1) {
      particles.push(createParticle(false));
    }
    if (!animationFrameId) {
      renderParticles();
    }
  }

  function spawnCelebrationBurst() {
    if (prefersReducedMotion) return;
    const rect = envelopeWrapper.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    for (let i = 0; i < 42; i += 1) {
      particles.push(createParticle(true, cx, cy));
    }
  }

  function renderParticles() {
    if (document.hidden) {
      animationFrameId = requestAnimationFrame(renderParticles);
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vRot;

      if (p.isBurst) {
        p.vy += 0.06; // subtle gravity
        p.vx *= 0.985;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
      } else {
        if (p.y > h + 16) {
          p.y = -12;
          p.x = Math.random() * w;
        }
        if (p.x > w + 16) p.x = -12;
        if (p.x < -16) p.x = w + 12;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.isPetal) {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    animationFrameId = requestAnimationFrame(renderParticles);
  }

  // =========================================================================
  // 4. Envelope -> Letter Stage Transitions
  // =========================================================================
  function showLetterImmediately() {
    envelopeStage.classList.remove("is-active", "is-fading-out");
    envelopeStage.setAttribute("aria-hidden", "true");
    envelopeWrapper.classList.remove("is-opening");

    letterStage.classList.add("is-active");
    letterStage.setAttribute("aria-hidden", "false");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openEnvelope() {
    if (isTransitioning || !envelopeStage.classList.contains("is-active")) return;

    if (prefersReducedMotion) {
      showLetterImmediately();
      return;
    }

    isTransitioning = true;
    envelopeWrapper.classList.add("is-opening");
    spawnCelebrationBurst();

    window.setTimeout(() => {
      envelopeStage.classList.add("is-fading-out");
    }, 820);

    window.setTimeout(() => {
      showLetterImmediately();
      isTransitioning = false;
    }, 1260);
  }

  function resetToEnvelope() {
    if (isTransitioning) return;

    letterStage.classList.remove("is-active");
    letterStage.setAttribute("aria-hidden", "true");

    envelopeWrapper.classList.remove("is-opening");
    envelopeStage.classList.remove("is-fading-out");
    envelopeStage.classList.add("is-active");
    envelopeStage.setAttribute("aria-hidden", "false");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // =========================================================================
  // 5. Personalize Link Modal & Print
  // =========================================================================
  function buildCustomUrl(name) {
    const url = new URL(window.location.href);
    url.searchParams.delete("guest");
    const trimmed = name.trim();
    if (trimmed) {
      url.searchParams.set("to", trimmed);
    } else {
      url.searchParams.delete("to");
    }
    return url.toString();
  }

  function openModal() {
    guestNameInput.value = getGuestFromUrl();
    copyFeedback.textContent = "";
    linkModal.hidden = false;
    guestNameInput.focus();
  }

  function closeModal() {
    linkModal.hidden = true;
  }

  async function copyCustomLink() {
    const targetUrl = buildCustomUrl(guestNameInput.value);
    try {
      await navigator.clipboard.writeText(targetUrl);
      copyFeedback.textContent = "লিংক কপি হয়েছে! এখন মেসেঞ্জার বা হোয়াটসঅ্যাপে পাঠাতে পারেন।";
    } catch {
      const temp = document.createElement("textarea");
      temp.value = targetUrl;
      temp.setAttribute("readonly", "");
      temp.style.position = "absolute";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
      copyFeedback.textContent = "লিংক কপি হয়েছে!";
    }
  }

  function previewCustomLink() {
    const trimmed = guestNameInput.value.trim();
    const targetUrl = buildCustomUrl(trimmed);
    window.history.replaceState({}, "", targetUrl);
    applyGuestName(trimmed);
    closeModal();
    resetToEnvelope();
  }

  // =========================================================================
  // 6. Event Bindings & Init
  // =========================================================================
  openSealBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    openEnvelope();
  });

  openEnvelopeTextBtn.addEventListener("click", openEnvelope);
  envelopeWrapper.addEventListener("click", openEnvelope);
  envelopeWrapper.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openEnvelope();
    }
  });

  replayEnvelopeBtn.addEventListener("click", resetToEnvelope);
  printCardBtn.addEventListener("click", () => window.print());

  personalizeBtn.addEventListener("click", openModal);
  closeModalBtn.addEventListener("click", closeModal);
  closeModalBackdrop.addEventListener("click", closeModal);
  copyCustomLinkBtn.addEventListener("click", copyCustomLink);
  previewCustomLinkBtn.addEventListener("click", previewCustomLink);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !linkModal.hidden) {
      closeModal();
    }
  });

  window.addEventListener("resize", () => {
    if (!prefersReducedMotion) {
      resizeCanvas();
    }
  });

  // Initialize state
  const initialGuest = getGuestFromUrl();
  applyGuestName(initialGuest);
  updateEventStatus();
  initParticles();

  // Optional direct view (?direct=1)
  const params = new URLSearchParams(window.location.search);
  if (params.get("direct") === "1") {
    showLetterImmediately();
  }
})();

