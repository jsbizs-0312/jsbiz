/**
 * JS기업지원센터 - Main JavaScript
 * Corporate Blue Theme
 */

(function () {
  "use strict";

  // ================================================
  // MOBILE MENU
  // ================================================
  window.toggleMobileMenu = function () {
    const menu = document.getElementById("jsbizMobileMenu");
    const overlay = document.getElementById("jsbizMobileOverlay");
    if (menu && overlay) {
      menu.classList.toggle("active");
      overlay.classList.toggle("active");
      document.body.style.overflow = menu.classList.contains("active")
        ? "hidden"
        : "";
    }
  };

  // ================================================
  // NAVIGATION ACTIVE STATE
  // ================================================
  function setActiveNav() {
    const currentPath = window.location.pathname;
    const pageMap = {
      "/": "home",
      "/index.html": "home",
      "/company.html": "company",
      "/process.html": "process",
      "/fund.html": "fund",
      "/pro.html": "pro",
      "/mkt.html": "mkt",
    };

    const activePage = pageMap[currentPath] || "home";

    // Desktop navigation
    const navLink = document.getElementById("nav-" + activePage);
    if (navLink) {
      navLink.classList.add("active");
    }

    // Mobile navigation
    const mobileNavLink = document.getElementById("mobile-nav-" + activePage);
    if (mobileNavLink) {
      mobileNavLink.classList.add("active");
    }
  }

  // ================================================
  // HERO SLIDER (Mobile)
  // ================================================
  function initHeroSlider() {
    const section = document.querySelector(".jsbiz-hero");
    if (!section) return false;

    const track = section.querySelector(".jsbiz-features-track");
    const cards = section.querySelectorAll(".jsbiz-feature-card");
    const prevBtn = section.querySelector(".jsbiz-slider-prev");
    const nextBtn = section.querySelector(".jsbiz-slider-next");
    const dots = section.querySelectorAll(".jsbiz-slider-dot");

    if (!track || cards.length === 0) return false;

    let currentIndex = 0;
    const totalSlides = cards.length;

    function updateSlider() {
      const offset = -currentIndex * 100;
      track.style.transform = `translateX(${offset}%)`;

      dots.forEach((dot, index) => {
        if (index === currentIndex) {
          dot.classList.add("active");
        } else {
          dot.classList.remove("active");
        }
      });
    }

    function goToSlide(index) {
      if (index < 0) {
        currentIndex = totalSlides - 1;
      } else if (index >= totalSlides) {
        currentIndex = 0;
      } else {
        currentIndex = index;
      }
      updateSlider();
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goToSlide(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goToSlide(currentIndex + 1);
      });
    }

    dots.forEach((dot, index) => {
      dot.addEventListener("click", function () {
        goToSlide(index);
      });
    });

    // Touch swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener(
      "touchstart",
      function (e) {
        touchStartX = e.changedTouches[0].screenX;
      },
      false,
    );

    track.addEventListener(
      "touchend",
      function (e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
      },
      false,
    );

    function handleSwipe() {
      const swipeThreshold = 50;
      const diff = touchStartX - touchEndX;

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          goToSlide(currentIndex + 1);
        } else {
          goToSlide(currentIndex - 1);
        }
      }
    }

    console.log("[JSbiz] Hero slider initialized");
    return true;
  }

  // ================================================
  // SCROLL ANIMATIONS
  // ================================================
  function initScrollAnimations() {
    const observerOptions = {
      threshold: 0.2,
      rootMargin: "0px 0px -50px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animated");
        }
      });
    }, observerOptions);

    // Target elements
    const elements = document.querySelectorAll(
      ".jsbiz-hero-headline, .jsbiz-feature-card, .jsbiz-notice-box, " +
        ".jsbiz-step-card, .jsbiz-mobile-step-card, .jsbiz-service-card",
    );

    elements.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(20px)";
      el.style.transition = "opacity 0.4s ease, transform 0.4s ease";
      observer.observe(el);
    });

    // Add animated styles
    const style = document.createElement("style");
    style.textContent = `
            .animated {
                opacity: 1 !important;
                transform: translateY(0) !important;
            }
        `;
    document.head.appendChild(style);

    console.log("[JSbiz] Scroll animations initialized");
  }

  // ================================================
  // SWIPER INITIALIZATION (Process & Service Sections)
  // ================================================
  let processSwiperInstance = null;
  let serviceSwiperInstance = null;

  function initProcessSwiper() {
    if (typeof Swiper === "undefined") return;
    if (window.innerWidth >= 768) return;
    if (processSwiperInstance) return;

    const swiperEl = document.querySelector(".jsbiz-process .mobile-swiper");
    if (!swiperEl) return;

    processSwiperInstance = new Swiper(swiperEl, {
      slidesPerView: 1,
      spaceBetween: 0,
      centeredSlides: false,
      loop: false,
      grabCursor: true,
      watchOverflow: true,
      navigation: {
        nextEl: ".jsbiz-process .swiper-button-next",
        prevEl: ".jsbiz-process .swiper-button-prev",
      },
      pagination: {
        el: ".jsbiz-process .swiper-pagination",
        clickable: true,
      },
    });

    console.log("[JSbiz] Process Swiper initialized");
  }

  function initServiceSwiper() {
    if (typeof Swiper === "undefined") return;
    if (window.innerWidth >= 768) return;
    if (serviceSwiperInstance) return;

    const swiperEl = document.querySelector(".jsbiz-service .mobile-swiper");
    if (!swiperEl) return;

    serviceSwiperInstance = new Swiper(swiperEl, {
      slidesPerView: 1,
      spaceBetween: 0,
      centeredSlides: false,
      loop: false,
      grabCursor: true,
      watchOverflow: true,
      navigation: {
        nextEl: ".jsbiz-service .swiper-button-next",
        prevEl: ".jsbiz-service .swiper-button-prev",
      },
      pagination: {
        el: ".jsbiz-service .swiper-pagination",
        clickable: true,
      },
    });

    console.log("[JSbiz] Service Swiper initialized");
  }

  function handleResize() {
    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth >= 768) {
          if (processSwiperInstance) {
            processSwiperInstance.destroy(true, true);
            processSwiperInstance = null;
          }
          if (serviceSwiperInstance) {
            serviceSwiperInstance.destroy(true, true);
            serviceSwiperInstance = null;
          }
        } else {
          initProcessSwiper();
          initServiceSwiper();
        }
      }, 250);
    });
  }

  // ================================================
  // FORM HANDLING
  // ================================================

  // Cloudflare Workers URL
  const WORKER_URL = "https://jsbiz.jusunge2603.workers.dev/api/consult";

  // 브랜드 정보 - JS기업지원센터
  const BRAND_INFO = {
    name: "JS기업지원센터",
    ceo: "이강희",
    phone: "1688-8401",
    email: "ceo@js기업지원센터.kr",
    address:
      "인천광역시 서구 중봉대로 612번길 10-20, 505-J302호(청라동, 청라프라자)",
    bizno: "794-35-01595",
    hours: "평일 09:00-18:00",
    logo: "https://js기업지원센터.kr/logo.png",
  };

  window.handleSubmit = async function (event) {
    event.preventDefault();

    const form = event.target;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const fundTypes = document.querySelectorAll(
      'input[name="fundType"]:checked',
    );
    if (fundTypes.length === 0) {
      alert("지원받고 싶은 자금 종류를 하나 이상 선택해주세요.");
      return;
    }

    const submitButton = document.getElementById("submitButton");
    const successMessage = document.getElementById("successMessage");
    const errorMessage = document.getElementById("errorMessage");

    submitButton.disabled = true;
    submitButton.textContent = "처리 중...";
    successMessage.classList.remove("active");
    errorMessage.classList.remove("active");

    const fundTypesArray = Array.from(fundTypes).map((cb) => cb.value);

    const payload = {
      companyName: form.company.value,
      bizNumber: form.bizno.value,
      industry: form.industry.value || "",
      foundedYear: form.founded.value || "",
      fundAmount: form.amount.value || "",
      fundType: fundTypesArray.join(", "),
      ceoName: form.name.value,
      phone: form.phone.value,
      email: form.email.value,
      availableTime: form.consultTime.value,
      message: form.message.value || "",
    };

    try {
      const response = await fetch(WORKER_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (result.success) {
        successMessage.classList.add("active");
        submitButton.textContent = "무료 심사 신청하기";
        form.reset();

        setTimeout(() => {
          successMessage.classList.remove("active");
          submitButton.disabled = false;
        }, 5000);
      } else {
        throw new Error(result.error || "알 수 없는 오류");
      }
    } catch (error) {
      console.error("Error:", error);
      errorMessage.classList.add("active");
      submitButton.disabled = false;
      submitButton.textContent = "무료 심사 신청하기";

      setTimeout(() => {
        errorMessage.classList.remove("active");
      }, 5000);
    }
  };

  // Toggle privacy detail
  window.togglePrivacyDetail = function () {
    const content = document.getElementById("privacyContent");
    content.classList.toggle("show");
  };

  // ================================================
  // LEGAL MODALS (이용약관, 개인정보처리방침)
  // ================================================
  window.openModal = function (type) {
    const modalId = type === "terms" ? "termsModal" : "privacyModal";
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add("active");
      document.body.style.overflow = "hidden";
    }
  };

  window.closeModal = function (type, event) {
    if (event && event.target !== event.currentTarget) return;
    const modalId = type === "terms" ? "termsModal" : "privacyModal";
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove("active");
      document.body.style.overflow = "";
    }
  };

  // ESC 키로 모달 닫기
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      const modals = document.querySelectorAll(".jsbiz-modal-overlay.active");
      modals.forEach((modal) => {
        modal.classList.remove("active");
      });
      document.body.style.overflow = "";
    }
  });

  // Auto-format business registration number
  function initBiznoFormatter() {
    const biznoInput = document.querySelector('input[name="bizno"]');
    if (biznoInput) {
      biznoInput.addEventListener("input", function (e) {
        let value = e.target.value.replace(/[^0-9]/g, "");
        if (value.length > 3 && value.length <= 5) {
          value = value.slice(0, 3) + "-" + value.slice(3);
        } else if (value.length > 5) {
          value =
            value.slice(0, 3) +
            "-" +
            value.slice(3, 5) +
            "-" +
            value.slice(5, 10);
        }
        e.target.value = value;
      });
    }
  }

  // Auto-format phone number
  function initPhoneFormatter() {
    const phoneInput = document.querySelector('input[name="phone"]');
    if (phoneInput) {
      phoneInput.addEventListener("input", function (e) {
        let value = e.target.value.replace(/[^0-9]/g, "");
        if (value.length > 3 && value.length <= 7) {
          value = value.slice(0, 3) + "-" + value.slice(3);
        } else if (value.length > 7) {
          value =
            value.slice(0, 3) +
            "-" +
            value.slice(3, 7) +
            "-" +
            value.slice(7, 11);
        }
        e.target.value = value;
      });
    }
  }

  // Mobile input scroll
  function initMobileInputScroll() {
    if (window.innerWidth <= 768) {
      const inputs = document.querySelectorAll(".jsbiz-form-control");
      inputs.forEach((input) => {
        input.addEventListener("focus", function () {
          setTimeout(() => {
            this.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 300);
        });
      });
    }
  }

  // ================================================
  // SMOOTH SCROLL
  // ================================================
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        const href = this.getAttribute("href");
        if (href === "#" || href === "#form") {
          e.preventDefault();
          const target = document.querySelector(href === "#" ? "body" : href);
          if (target) {
            target.scrollIntoView({
              behavior: "smooth",
            });
          }
        }
      });
    });
  }

  // ================================================
  // INITIALIZATION
  // ================================================
  function init() {
    setActiveNav();
    initHeroSlider();
    initScrollAnimations();
    initProcessSwiper();
    initServiceSwiper();
    handleResize();
    initBiznoFormatter();
    initPhoneFormatter();
    initMobileInputScroll();
    initSmoothScroll();

    console.log("[JSbiz] Main.js initialized");
  }

  // Run on DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Fallback initialization
  setTimeout(init, 100);
  setTimeout(init, 500);
})();
