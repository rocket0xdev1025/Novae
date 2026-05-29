(() => {
  "use strict";

  // ── Navigation ──
  const mainNav = document.getElementById("mainNav");
  const navBurger = document.getElementById("navBurger");
  const navLinks = document.querySelector(".nav-links");
  const navAnchors = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll(".section");

  // Scroll: add background to nav + highlight active section
  function onScroll() {
    const scrollY = window.scrollY;

    // Nav background
    mainNav.classList.toggle("scrolled", scrollY > 60);

    // Active section detection
    let currentId = "home";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 200;
      if (scrollY >= top) currentId = sec.id;
    });

    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // init

  // Burger menu toggle
  navBurger.addEventListener("click", () => {
    navBurger.classList.toggle("open");
    navLinks.classList.toggle("open");
  });

  // Close mobile menu on link click
  navAnchors.forEach((a) => {
    a.addEventListener("click", () => {
      navBurger.classList.remove("open");
      navLinks.classList.remove("open");
    });
  });

  // ── Elements ──
  const phoneScreen = document.getElementById("phoneScreen");
  const viewport = document.getElementById("viewport");
  const track = document.getElementById("track");
  const screenDots = document.getElementById("screenDots");
  const hint = document.getElementById("hint");
  const lockScreen = document.getElementById("lockScreen");
  const lockTime = document.getElementById("lockTime");
  const lockDate = document.getElementById("lockDate");

  const modal = document.getElementById("modal");
  const backdrop = document.getElementById("backdrop");
  const closeBtn = document.getElementById("closeBtn");
  const modalTrack = document.getElementById("modalTrack");
  const modalViewport = document.getElementById("modalViewport");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const modalDots = document.getElementById("modalDots");
  const slideCounter = document.getElementById("slideCounter");

  const slides = track.querySelectorAll(".slide");
  const slideCount = slides.length;
  let current = 0;
  let inlineIndex = 0;
  let hintDismissed = false;
  let isLocked = true;

  // ── Lock screen: live clock ──
  function updateLockClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    lockTime.textContent = `${hours}:${minutes}`;

    const days = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    lockDate.textContent = `${days[now.getDay()]}, ${
      months[now.getMonth()]
    } ${now.getDate()}`;
  }
  updateLockClock();
  setInterval(updateLockClock, 10000);

  // ── Lock screen: unlock interaction ──
  let lockTouchStartY = 0;

  function unlockPhone() {
    if (!isLocked) return;
    isLocked = false;
    lockScreen.classList.add("unlocking");
    // After animation, fully hide it
    lockScreen.addEventListener(
      "transitionend",
      () => {
        lockScreen.classList.add("unlocked");
      },
      { once: true }
    );
  }

  // Swipe up on lock screen (touch)
  lockScreen.addEventListener(
    "touchstart",
    (e) => {
      lockTouchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  lockScreen.addEventListener("touchend", (e) => {
    const deltaY = e.changedTouches[0].clientY - lockTouchStartY;
    if (deltaY < -30) unlockPhone(); // swiped up
  });

  // Click on lock screen (desktop)
  lockScreen.addEventListener("click", (e) => {
    e.stopPropagation();
    unlockPhone();
  });

  // ── Build dot indicators ──
  function buildDots(container, count) {
    container.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const d = document.createElement("button");
      d.className = "dot" + (i === 0 ? " active" : "");
      d.setAttribute("aria-label", `Go to slide ${i + 1}`);
      d.addEventListener("click", (e) => {
        e.stopPropagation();
        if (container === modalDots) setModalSlide(i);
      });
      container.appendChild(d);
    }
  }
  buildDots(screenDots, slideCount);
  buildDots(modalDots, slideCount);

  function updateDots(container, idx) {
    [...container.children].forEach((d, i) => {
      d.classList.toggle("active", i === idx);
    });
  }

  // ── Inline (hover-scrub) ──
  function setInlineSlide(i) {
    inlineIndex = Math.max(0, Math.min(slideCount - 1, i));
    track.style.transform = `translateX(${-inlineIndex * 100}%)`;
    updateDots(screenDots, inlineIndex);
  }

  viewport.addEventListener("pointermove", (e) => {
    if (isLocked) return; // don't scrub while locked
    const rect = viewport.getBoundingClientRect();
    const t = (e.clientX - rect.left) / rect.width; // 0 → 1
    const i = Math.floor(t * slideCount);
    setInlineSlide(i);

    // dismiss hint on first interaction
    if (!hintDismissed) {
      hintDismissed = true;
      hint.classList.add("hidden");
    }
  });

  // ── Modal controls ──
  function setModalSlide(i) {
    current = Math.max(0, Math.min(slideCount - 1, i));
    modalTrack.style.transform = `translateX(${-current * 100}%)`;
    slideCounter.textContent = `${current + 1} / ${slideCount}`;
    updateDots(modalDots, current);
    prevBtn.classList.toggle("disabled", current === 0);
    nextBtn.classList.toggle("disabled", current === slideCount - 1);
  }

  function openModal() {
    if (isLocked) return; // can't open modal while locked
    modal.dataset.open = "true";
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setModalSlide(inlineIndex);
    closeBtn.focus();
  }

  function closeModal() {
    modal.dataset.open = "false";
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    phoneScreen.focus();
  }

  phoneScreen.addEventListener("click", openModal);
  backdrop.addEventListener("click", closeModal);
  closeBtn.addEventListener("click", closeModal);
  prevBtn.addEventListener("click", () => setModalSlide(current - 1));
  nextBtn.addEventListener("click", () => setModalSlide(current + 1));

  // ── Keyboard navigation ──
  window.addEventListener("keydown", (e) => {
    if (modal.dataset.open !== "true") return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") setModalSlide(current - 1);
    if (e.key === "ArrowRight") setModalSlide(current + 1);
  });

  // ── Touch swipe support in modal ──
  let touchStartX = 0;
  let touchDeltaX = 0;
  let isSwiping = false;

  modalViewport.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.touches[0].clientX;
      isSwiping = true;
      modalTrack.style.transition = "none";
    },
    { passive: true }
  );

  modalViewport.addEventListener(
    "touchmove",
    (e) => {
      if (!isSwiping) return;
      touchDeltaX = e.touches[0].clientX - touchStartX;
      const base = -current * 100;
      const offsetPx = touchDeltaX;
      const containerW = modalViewport.offsetWidth;
      const offsetPct = (offsetPx / containerW) * 100;
      modalTrack.style.transform = `translateX(${base + offsetPct}%)`;
    },
    { passive: true }
  );

  modalViewport.addEventListener("touchend", () => {
    if (!isSwiping) return;
    isSwiping = false;
    modalTrack.style.transition = "";
    const threshold = 50;
    if (touchDeltaX < -threshold && current < slideCount - 1) {
      setModalSlide(current + 1);
    } else if (touchDeltaX > threshold && current > 0) {
      setModalSlide(current - 1);
    } else {
      setModalSlide(current); // snap back
    }
    touchDeltaX = 0;
  });

  // ── Focus trap inside modal ──
  modal.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const focusable = modal.querySelectorAll(
      'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // ── Auto-dismiss hint after 6s ──
  setTimeout(() => {
    if (!hintDismissed) {
      hintDismissed = true;
      hint.classList.add("hidden");
    }
  }, 6000);
})();
