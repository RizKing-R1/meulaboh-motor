document.addEventListener("DOMContentLoaded", () => {
  let currentPage = 1;
  const cardsPerPage = 5;
  const allCards = Array.from(document.querySelectorAll("#content .card"));
  let filteredCards = [...allCards];

  const filterButton = document.getElementById("filter-button");
  const filterSearch = document.getElementById("filter-search");
  const filterMerek = document.getElementById("filter-merek");
  const filterTahun = document.getElementById("filter-tahun");
  const filterHarga = document.getElementById("filter-harga");
  const resetButton = document.getElementById("reset-button");
  const resetFromEmpty = document.getElementById("reset-from-empty");
  const emptyState = document.getElementById("empty-state");
  const loadingOverlay = document.getElementById("loading-overlay");

  const tipsSlider = document.querySelector(".tips-slider");
  const prevBtn = document.querySelector(".slide-btn.prev");
  const nextBtn = document.querySelector(".slide-btn.next");
  const slides = document.querySelectorAll(".tip-slide");
  let currentSlide = 0;

  let touchStartX = 0;
  let touchEndX = 0;
  let touchStartY = 0;
  let touchEndY = 0;

  // ======================================================
  // FUNGSI LOADING OVERLAY
  // ======================================================

  function showLoading() {
    if (loadingOverlay) {
      loadingOverlay.classList.add("active");
      loadingOverlay.setAttribute("aria-busy", "true");
    }
  }

  function hideLoading() {
    if (loadingOverlay) {
      loadingOverlay.classList.remove("active");
      loadingOverlay.setAttribute("aria-busy", "false");
    }
  }

  // ======================================================
  // FUNGSI VALIDASI INPUT
  // ======================================================

  function sanitizeSearchInput(input) {
    return input.trim().toLowerCase().replace(/[<>]/g, "");
  }

  // ======================================================
  // FUNGSI SCROLL KE ATAS CARD PERTAMA
  // ======================================================

  function scrollToFirstCard() {
    const firstVisibleCard = document.querySelector(
      "#content .card[style*='display: flex']"
    );

    if (firstVisibleCard) {
      const headerHeight = document.querySelector("header").offsetHeight;
      const cardPosition =
        firstVisibleCard.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = cardPosition - headerHeight - 20;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    } else {
      const content = document.getElementById("content");
      if (content) {
        const headerHeight = document.querySelector("header").offsetHeight;
        const contentPosition =
          content.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = contentPosition - headerHeight - 20;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    }
  }

  // ======================================================
  // FUNGSI-FUNGSI PAGINATION
  // ======================================================

  function displayPage(page, cardsToShow) {
    currentPage = page;
    allCards.forEach((card) => (card.style.display = "none"));

    const startIndex = (page - 1) * cardsPerPage;
    const endIndex = startIndex + cardsPerPage;

    const cardsForThisPage = cardsToShow.slice(startIndex, endIndex);

    // Tampilkan empty state jika tidak ada hasil
    if (cardsForThisPage.length === 0) {
      emptyState.style.display = "block";
    } else {
      emptyState.style.display = "none";
      cardsForThisPage.forEach((card) => {
        card.style.display = "flex";

        const img = card.querySelector("img");
        if (img) {
          img.style.opacity = "1";
        }
      });
    }

    document.querySelectorAll(".pagination-btn").forEach((btn) => {
      btn.classList.remove("active");
      if (btn.dataset.page == currentPage) {
        btn.classList.add("active");
      }
    });

    scrollToFirstCard();

    // Announce untuk screen reader
    announceResults(cardsForThisPage.length, cardsToShow.length);
  }

  function setupPagination(cardsToShow) {
    const paginationContainer = document.getElementById("pagination-container");
    paginationContainer.innerHTML = "";
    const totalCards = cardsToShow.length;
    const totalPages = Math.ceil(totalCards / cardsPerPage);

    if (totalPages <= 1) {
      return;
    }

    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement("button");
      btn.classList.add("pagination-btn");
      btn.innerText = i;
      btn.dataset.page = i;
      btn.setAttribute("aria-label", `Halaman ${i}`);
      if (i === 1) btn.classList.add("active");

      btn.addEventListener("click", () => {
        displayPage(i, cardsToShow);
      });
      paginationContainer.appendChild(btn);
    }
  }

  // ======================================================
  // FUNGSI ANNOUNCE UNTUK SCREEN READER
  // ======================================================

  function announceResults(displayedCount, totalCount) {
    const announcement = `Menampilkan ${displayedCount} dari ${totalCount} motor`;

    // Buat elemen untuk screen reader announcement
    let announcer = document.getElementById("results-announcer");
    if (!announcer) {
      announcer = document.createElement("div");
      announcer.id = "results-announcer";
      announcer.setAttribute("role", "status");
      announcer.setAttribute("aria-live", "polite");
      announcer.style.position = "absolute";
      announcer.style.left = "-10000px";
      announcer.style.width = "1px";
      announcer.style.height = "1px";
      announcer.style.overflow = "hidden";
      document.body.appendChild(announcer);
    }

    announcer.textContent = announcement;
  }

  // ======================================================
  // FILTER
  // ======================================================

  function applyFilters() {
    showLoading();

    setTimeout(() => {
      const searchTerm = sanitizeSearchInput(filterSearch.value);
      const selectedMerek = filterMerek.value;
      const selectedTahun = filterTahun.value;
      const selectedHarga = filterHarga.value;

      filteredCards = allCards.filter((card) => {
        const cardMerek = card.getAttribute("data-merek");
        const cardTahun = card.getAttribute("data-tahun");
        const cardHarga = parseInt(card.getAttribute("data-harga"));
        const cardTitle = card.querySelector("h2").innerText.toLowerCase();

        const showMerek =
          selectedMerek === "semua" || selectedMerek === cardMerek;
        const showTahun =
          selectedTahun === "semua" || selectedTahun === cardTahun;

        let showHarga = true;
        if (selectedHarga !== "semua") {
          const [minHarga, maxHarga] = selectedHarga.split("-").map(Number);
          showHarga = cardHarga >= minHarga && cardHarga <= maxHarga;
        }

        const showSearch = searchTerm === "" || cardTitle.includes(searchTerm);

        return showMerek && showTahun && showHarga && showSearch;
      });

      setupPagination(filteredCards);
      displayPage(1, filteredCards);

      hideLoading();
    }, 300);
  }

  if (filterButton) {
    filterButton.addEventListener("click", applyFilters);
  }

  if (filterSearch) {
    let searchTimeout;
    filterSearch.addEventListener("input", () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        applyFilters();
      }, 500);
    });
  }

  // ======================================================
  // FUNGSI RESET FILTER
  // ======================================================

  function resetFilters() {
    // Reset semua input ke nilai default
    filterSearch.value = "";
    filterMerek.value = "semua";
    filterTahun.value = "semua";
    filterHarga.value = "semua";

    // Reset filtered cards ke semua cards
    filteredCards = [...allCards];

    // Setup ulang pagination dan tampilkan halaman pertama
    setupPagination(filteredCards);
    displayPage(1, filteredCards);

    // Sembunyikan empty state
    emptyState.style.display = "none";

    // Announce untuk screen reader
    announceResults(
      Math.min(cardsPerPage, filteredCards.length),
      filteredCards.length
    );
  }

  if (resetButton) {
    resetButton.addEventListener("click", resetFilters);
  }

  if (resetFromEmpty) {
    resetFromEmpty.addEventListener("click", resetFilters);
  }

  // ======================================================
  // TOGGLE FILTER BOX DI MOBILE
  // ======================================================

  function setupMobileFilter() {
    const filterBtnMobile = document.querySelector(
      ".mobile-nav-link.filter-btn"
    );
    const filterBox = document.querySelector(".filter-box");

    if (filterBtnMobile && filterBox) {
      filterBtnMobile.addEventListener("click", (e) => {
        e.preventDefault();

        // Smooth scroll ke filter box
        filterBox.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }

  // ======================================================
  // SMOOTH SCROLL UNTUK NAVIGASI
  // ======================================================

  function setupSmoothScroll() {
    const navLinks = document.querySelectorAll('a[href^="#"]');

    navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");

        if (href === "#" || link.classList.contains("filter-btn")) {
          return;
        }

        e.preventDefault();
        const targetElement = document.querySelector(href);

        if (targetElement) {
          targetElement.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      });
    });
  }

  // ======================================================
  // SLIDER TIPS (DENGAN TOUCH SUPPORT)
  // ======================================================

  function updateSlider() {
    if (!tipsSlider) return;

    const slideWidth = tipsSlider.clientWidth;
    tipsSlider.scrollLeft = currentSlide * slideWidth;

    if (prevBtn) {
      prevBtn.style.display = currentSlide === 0 ? "none" : "block";
      prevBtn.disabled = currentSlide === 0;
    }

    if (nextBtn) {
      nextBtn.style.display =
        currentSlide === slides.length - 1 ? "none" : "block";
      nextBtn.disabled = currentSlide === slides.length - 1;
    }
  }

  function nextSlide() {
    if (currentSlide < slides.length - 1) {
      currentSlide++;
      updateSlider();
    }
  }

  function prevSlide() {
    if (currentSlide > 0) {
      currentSlide--;
      updateSlider();
    }
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", nextSlide);
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", prevSlide);
  }

  // Keyboard navigation untuk slider
  if (tipsSlider) {
    tipsSlider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        prevSlide();
      } else if (e.key === "ArrowRight") {
        nextSlide();
      }
    });
  }

  // Touch/Swipe support untuk slider tips
  if (tipsSlider) {
    tipsSlider.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      },
      { passive: true }
    );

    tipsSlider.addEventListener(
      "touchend",
      (e) => {
        touchEndX = e.changedTouches[0].screenX;
        touchEndY = e.changedTouches[0].screenY;
        handleSwipe();
      },
      { passive: true }
    );
  }

  function handleSwipe() {
    const swipeThreshold = 50;
    const diffX = touchStartX - touchEndX;
    const diffY = Math.abs(touchStartY - touchEndY);

    if (Math.abs(diffX) > swipeThreshold && diffY < 100) {
      if (diffX > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  }

  // ======================================================
  // REVIEW SLIDER TOUCH SUPPORT
  // ======================================================

  function setupReviewSlider() {
    const reviewSlider = document.querySelector(".review-slider");

    if (reviewSlider) {
      let reviewTouchStartX = 0;
      let reviewTouchEndX = 0;

      reviewSlider.addEventListener(
        "touchstart",
        (e) => {
          reviewTouchStartX = e.changedTouches[0].screenX;
        },
        { passive: true }
      );

      reviewSlider.addEventListener(
        "touchend",
        (e) => {
          reviewTouchEndX = e.changedTouches[0].screenX;
          handleReviewSwipe(reviewSlider);
        },
        { passive: true }
      );

      function handleReviewSwipe(slider) {
        const diff = reviewTouchStartX - reviewTouchEndX;
        if (Math.abs(diff) > 50) {
          const scrollAmount = diff > 0 ? 300 : -300;
          slider.scrollBy({ left: scrollAmount, behavior: "smooth" });
        }
      }

      // Keyboard navigation untuk review slider
      reviewSlider.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
          reviewSlider.scrollBy({ left: -300, behavior: "smooth" });
        } else if (e.key === "ArrowRight") {
          reviewSlider.scrollBy({ left: 300, behavior: "smooth" });
        }
      });
    }
  }

  // ======================================================
  // ERROR HANDLING UNTUK IMAGES
  // ======================================================

  function setupImageErrorHandling() {
    const images = document.querySelectorAll("img");

    images.forEach((img) => {
      img.addEventListener("error", function () {
        this.style.backgroundColor = "#f0f0f0";
        this.alt = "Gambar tidak tersedia";
      });

      if (img.complete && img.naturalHeight !== 0) {
        img.style.opacity = "1";
      }
    });
  }

  // ======================================================
  // OPTIMASI WINDOW RESIZE
  // ======================================================

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      updateSlider();
    }, 250);
  });

  // ======================================================
  // PERFORMANCE MONITORING
  // ======================================================

  function logPerformance() {
    if (window.performance && window.performance.timing) {
      window.addEventListener("load", () => {
        const timing = window.performance.timing;
        const loadTime = timing.loadEventEnd - timing.navigationStart;
        console.log(`Page load time: ${loadTime}ms`);
      });
    }
  }

  // ======================================================
  // LOCAL STORAGE - SIMPAN FILTER PREFERENCE
  // ======================================================

  function saveFilterPreference() {
    const preferences = {
      merek: filterMerek.value,
      tahun: filterTahun.value,
      harga: filterHarga.value,
    };

    try {
      localStorage.setItem(
        "meulaboh-motor-filter",
        JSON.stringify(preferences)
      );
    } catch (e) {
      console.warn("LocalStorage tidak tersedia:", e);
    }
  }

  function loadFilterPreference() {
    try {
      const saved = localStorage.getItem("meulaboh-motor-filter");
      if (saved) {
        const preferences = JSON.parse(saved);
        filterMerek.value = preferences.merek || "semua";
        filterTahun.value = preferences.tahun || "semua";
        filterHarga.value = preferences.harga || "semua";
      }
    } catch (e) {
      console.warn("Gagal load preference:", e);
    }
  }

  // Simpan preference saat filter berubah
  [filterMerek, filterTahun, filterHarga].forEach((select) => {
    select.addEventListener("change", saveFilterPreference);
  });

  // ======================================================
  // INISIALISASI SAAT HALAMAN DIMUAT
  // ======================================================

  console.log("Meulaboh Motor - Website Initialized");

  // Load saved preferences
  loadFilterPreference();

  // Setup pagination & display
  setupPagination(allCards);
  displayPage(1, allCards);

  // Setup features
  updateSlider();
  setupMobileFilter();
  setupSmoothScroll();
  setupReviewSlider();
  setupImageErrorHandling();

  console.log("All features loaded successfully!");
});
