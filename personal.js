(function () {
  "use strict";

  /* =====================================================
     STORAGE HELPERS
     ===================================================== */

  function readStored(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      /* Storage can be unavailable in private mode */

      return null;
    }
  }

  function writeStored(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      /* Storage can be unavailable in private mode */
    }
  }

  /* =====================================================
     THEME
     ===================================================== */

  var root = document.documentElement;
  var themeToggle = document.getElementById("themeToggle");

  function getPreferredTheme() {
    var savedTheme = readStored("theme");

    if (savedTheme === "dark" || savedTheme === "light") {
      return savedTheme;
    }

    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }

    return "light";
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }

    writeStored("theme", theme);
  }

  /* Apply saved theme immediately */
  applyTheme(getPreferredTheme());

  /* Theme button */

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      /* Restart animation */
      themeToggle.classList.remove("theme-click");

      void themeToggle.offsetWidth;

      themeToggle.classList.add("theme-click");

      var currentTheme =
        root.getAttribute("data-theme") === "dark" ? "dark" : "light";

      var newTheme = currentTheme === "dark" ? "light" : "dark";

      applyTheme(newTheme);
    });
  }

  /* =====================================================
     SCROLL REVEAL
     ===================================================== */

  var animatedElements = document.querySelectorAll(
    [
      "section",
      ".interest-card",
      ".tl-item",
      ".cert-slide",
      ".badge-card",
      ".proj-card",
      ".review-card",
      ".review-panel",
      ".terminal",
      ".about-grid",
      ".hero-text",
      ".hero-graphic",
    ].join(","),
  );

  animatedElements.forEach(function (element, index) {
    element.classList.add("scroll-reveal");

    var delay = (index % 6) * 70;

    element.style.setProperty("--reveal-delay", delay + "ms");
  });

  /* Intersection Observer */

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");

            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,

        rootMargin: "0px 0px -50px 0px",
      },
    );

    animatedElements.forEach(function (element) {
      revealObserver.observe(element);
    });
  } else {
    animatedElements.forEach(function (element) {
      element.classList.add("is-visible");
    });
  }

  /* =====================================================
     BUTTON PRESS ANIMATION
     ===================================================== */

  var buttons = document.querySelectorAll(".btn");

  buttons.forEach(function (button) {
    button.addEventListener("pointerdown", function () {
      button.classList.add("btn-pressed");
    });

    button.addEventListener("pointerup", function () {
      button.classList.remove("btn-pressed");
    });

    button.addEventListener("pointerleave", function () {
      button.classList.remove("btn-pressed");
    });

    button.addEventListener("pointercancel", function () {
      button.classList.remove("btn-pressed");
    });
  });

  /* =====================================================
     MISSING IMAGE HANDLING
     ===================================================== */

  function flagMissingMedia(selector) {
    Array.prototype.slice
      .call(document.querySelectorAll(selector))
      .forEach(function (media) {
        var image = media.querySelector("img");

        if (!image) {
          return;
        }

        var markMissing = function () {
          media.classList.add("is-missing");
        };

        if (image.complete && image.naturalWidth === 0) {
          markMissing();

          return;
        }

        image.addEventListener("error", markMissing);
      });
  }

  /* =====================================================
     CERTIFICATE CAROUSEL
     ===================================================== */

  var certWrap = document.getElementById("certWrap");

  var certTrack = document.getElementById("certTrack");

  var certDots = document.getElementById("certDots");

  var certPrev = document.getElementById("certPrev");

  var certNext = document.getElementById("certNext");

  if (certWrap && certTrack) {
    flagMissingMedia(".cert-media");

    var slides = Array.prototype.slice.call(certTrack.children);

    var current = 0;

    var dots = [];

    var certGap = 22;

    var certSlideWidth = 0;

    var certPitch = 0;

    var certSpacer = document.createElement("div");

    certSpacer.className = "cert-track-spacer";

    certTrack.appendChild(certSpacer);

    /* Size the slides and add matching gutters so every certificate
       can sit centered in the viewport */

    function layoutCertificates() {
      var columnWidth = certWrap.clientWidth;

      if (!columnWidth) {
        return;
      }

      var gap = parseFloat(
        window.getComputedStyle(certTrack).columnGap,
      );

      certGap = isNaN(gap) ? 22 : gap;

      certSlideWidth = Math.round(columnWidth * 0.64);

      var gutter = Math.round((columnWidth - certSlideWidth) / 2);

      slides.forEach(function (slide) {
        slide.style.flex = "0 0 " + certSlideWidth + "px";
      });

      certTrack.style.paddingLeft = gutter + "px";

      certTrack.style.paddingRight = gutter + "px";

      certSpacer.style.flexBasis = "0px";

      /* Measure the real spacing between two slides */

      certPitch = 0;

      if (slides.length > 1) {
        var first = slides[0].getBoundingClientRect();

        var second = slides[1].getBoundingClientRect();

        certPitch = second.left - first.left;
      }

      if (!certPitch) {
        return;
      }

      /* Add trailing room so the last certificate can reach the center */

      var needed = Math.ceil(certPitch * (slides.length - 1));

      var maxScroll = certWrap.scrollWidth - certWrap.clientWidth;

      certSpacer.style.flexBasis = Math.max(0, needed - maxScroll) + "px";
    }

    /* Center a certificate inside the carousel */

    function centerSlide(index, smooth) {
      var target = index * certPitch;

      if (smooth === false) {
        certWrap.scrollLeft = target;

        return;
      }

      var startAt = certWrap.scrollLeft;

      certWrap.scrollTo({
        left: target,
        behavior: "smooth",
      });

      /* Some browsers skip the smooth animation (background tabs, reduced
         motion), so make sure the certificate still ends up centered */

      window.setTimeout(function () {
        var moved = Math.abs(certWrap.scrollLeft - startAt);

        if (moved < 2 && Math.abs(certWrap.scrollLeft - target) > 4) {
          certWrap.scrollLeft = target;
        }
      }, 700);
    }

    if (slides.length > 0) {
      /* Create dots */

      if (certDots) {
        slides.forEach(function (_, index) {
          var dot = document.createElement("button");

          dot.type = "button";

          dot.className = "cert-dot" + (index === 0 ? " active" : "");

          dot.setAttribute("aria-label", "Go to certificate " + (index + 1));

          dot.addEventListener("click", function () {
            goTo(index);
          });

          certDots.appendChild(dot);
        });

        dots = Array.prototype.slice.call(certDots.children);
      }

      /* Set active certificate */

      function setActive(index) {
        current = index;

        writeStored("clrkrio-cert-position", String(index));

        slides.forEach(function (slide, slideIndex) {
          var active = slideIndex === index;

          slide.classList.toggle("active", active);

          if (active) {
            slide.classList.remove("cert-enter");

            void slide.offsetWidth;

            slide.classList.add("cert-enter");
          }
        });

        dots.forEach(function (dot, dotIndex) {
          dot.classList.toggle("active", dotIndex === index);
        });
      }

      /* Go to certificate */

      function goTo(index) {
        index = (index + slides.length) % slides.length;

        centerSlide(index);

        setActive(index);
      }

      /* Previous */

      if (certPrev) {
        certPrev.addEventListener("click", function () {
          goTo(current - 1);
        });
      }

      /* Next */

      if (certNext) {
        certNext.addEventListener("click", function () {
          goTo(current + 1);
        });
      }

      /* Detect manually scrolled slide */

      var scrollTimeout;

      certWrap.addEventListener(
        "scroll",
        function () {
          clearTimeout(scrollTimeout);

          scrollTimeout = setTimeout(function () {
            var wrapRect = certWrap.getBoundingClientRect();

            var center = wrapRect.left + wrapRect.width / 2;

            var closest = 0;

            var closestDistance = Infinity;

            slides.forEach(function (slide, index) {
              var rect = slide.getBoundingClientRect();

              var slideCenter = rect.left + rect.width / 2;

              var distance = Math.abs(slideCenter - center);

              if (distance < closestDistance) {
                closestDistance = distance;

                closest = index;
              }
            });

            setActive(closest);
          }, 80);
        },
        {
          passive: true,
        },
      );

      /* Keyboard controls */

      document.addEventListener("keydown", function (event) {
        var rect = certWrap.getBoundingClientRect();

        var visible = rect.bottom > 0 && rect.top < window.innerHeight;

        if (!visible) {
          return;
        }

        if (event.key === "ArrowLeft") {
          goTo(current - 1);
        }

        if (event.key === "ArrowRight") {
          goTo(current + 1);
        }
      });

      /* Start */

      layoutCertificates();

      /* Restore the certificate that was open last time */

      var savedPosition = parseInt(readStored("clrkrio-cert-position"), 10);

      if (!isNaN(savedPosition) && savedPosition > 0 && savedPosition < slides.length) {
        centerSlide(savedPosition, false);

        setActive(savedPosition);
      } else {
        certWrap.scrollLeft = 0;

        setActive(0);
      }

      /* Keep the centered certificate centered on resize */

      window.addEventListener("resize", function () {
        layoutCertificates();

        centerSlide(current, false);
      });
    }
  }

  /* =====================================================
     DIGITAL BADGES
     ===================================================== */

  var badgeWrap = document.getElementById("badgeWrap");

  var badgeTrack = document.getElementById("badgeTrack");

  var BADGE_SCROLL_KEY = "clrkrio-badge-scroll";

  if (badgeWrap && badgeTrack) {
    /* Remember where the strip was left */

    var badgeScrollSaveTimeout = null;

    function saveBadgeScroll() {
      writeStored(BADGE_SCROLL_KEY, String(Math.round(badgeWrap.scrollLeft)));
    }

    function restoreBadgeScroll() {
      var saved = parseFloat(readStored(BADGE_SCROLL_KEY));

      if (!saved) {
        return;
      }

      badgeWrap.scrollLeft = saved;
    }

    badgeWrap.addEventListener(
      "scroll",
      function () {
        if (badgeScrollSaveTimeout) {
          return;
        }

        badgeScrollSaveTimeout = window.setTimeout(function () {
          badgeScrollSaveTimeout = null;

          saveBadgeScroll();
        }, 200);
      },
      {
        passive: true,
      },
    );

    window.addEventListener("load", restoreBadgeScroll);

    window.setTimeout(restoreBadgeScroll, 400);

    /* Drag to scroll */

    var badgeDragging = false;

    var badgeDragStart = 0;

    var badgeDragScroll = 0;

    var badgeMoved = false;

    badgeWrap.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "touch") {
        return;
      }

      badgeDragging = true;

      badgeMoved = false;

      badgeDragStart = event.clientX;

      badgeDragScroll = badgeWrap.scrollLeft;

      badgeWrap.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", function (event) {
      if (!badgeDragging) {
        return;
      }

      var distance = event.clientX - badgeDragStart;

      if (Math.abs(distance) > 4) {
        badgeMoved = true;
      }

      badgeWrap.scrollLeft = badgeDragScroll - distance;
    });

    window.addEventListener("pointerup", function () {
      if (!badgeDragging) {
        return;
      }

      badgeDragging = false;

      badgeWrap.classList.remove("is-dragging");
    });

    window.addEventListener("pointercancel", function () {
      badgeDragging = false;

      badgeWrap.classList.remove("is-dragging");
    });

    /* Ignore clicks that ended a drag */

    badgeWrap.addEventListener(
      "click",
      function (event) {
        if (badgeMoved) {
          event.preventDefault();

          badgeMoved = false;
        }
      },
      true,
    );

    badgeWrap.addEventListener("dragstart", function (event) {
      event.preventDefault();
    });

    /* Keyboard scrolling */

    badgeWrap.addEventListener("keydown", function (event) {
      var step = 140;

      if (event.key === "ArrowRight") {
        badgeWrap.scrollBy({
          left: step,
          behavior: "smooth",
        });

        event.preventDefault();
      }

      if (event.key === "ArrowLeft") {
        badgeWrap.scrollBy({
          left: -step,
          behavior: "smooth",
        });

        event.preventDefault();
      }
    });

    /* Placeholder tile when a badge image is missing */

    flagMissingMedia(".badge-media");
  }

  /* =====================================================
     REVIEWS
     ===================================================== */

  var reviewWrap = document.getElementById("reviewWrap");

  var reviewTrack = document.getElementById("reviewTrack");

  var reviewDots = document.getElementById("reviewDots");

  var reviewPrev = document.getElementById("reviewPrev");

  var reviewNext = document.getElementById("reviewNext");

  var reviewTabs = document.getElementById("reviewTabs");

  /* Set the API host to load reviews, e.g. "https://api.example.com" */

  var REVIEW_API_BASE = "";

  var REVIEW_API_PATH = "/api/public/projects";

  var REVIEW_CACHE_KEY = "clrkrio-reviews-v1";

  var REVIEW_CACHE_TTL = 60 * 60 * 1000;

  var REVIEW_SOURCES = {
    google: {
      label: "Google",
      icon: "fa-brands fa-google",
      color: "#4285f4",
    },
    facebook: {
      label: "Facebook",
      icon: "fa-brands fa-facebook",
      color: "#1877f2",
    },
    instagram: {
      label: "Instagram",
      icon: "fa-brands fa-instagram",
      color: "#d62976",
    },
    linkedin: {
      label: "LinkedIn",
      icon: "fa-brands fa-linkedin-in",
      color: "#0a66c2",
    },
    github: {
      label: "GitHub",
      icon: "fa-brands fa-github",
      color: "",
    },
    upwork: {
      label: "Upwork",
      icon: "fa-brands fa-upwork",
      color: "#14a800",
    },
  };

  var reviewScore = document.getElementById("reviewScore");

  var reviewCount = document.getElementById("reviewCount");

  var reviewStars = document.getElementById("reviewStars");

  var reviewStatus = document.getElementById("reviewStatus");

  var reviewEmpty = document.getElementById("reviewEmpty");

  if (reviewWrap && reviewTrack) {
    var reviewDotButtons = [];

    var reviewCurrent = 0;

    var reviewScrollTimeout;

    var reviewResizeTimeout;

    /* Cards are replaced whenever the API responds */

    function getReviewCards() {
      return Array.prototype.slice.call(
        reviewTrack.querySelectorAll(".review-card"),
      );
    }

    /* Visible cards only */

    function getVisibleReviews() {
      return getReviewCards().filter(function (card) {
        return !card.hidden;
      });
    }

    /* How many pages the current cards create */

    function getReviewPages() {
      var cards = getVisibleReviews();

      if (!cards.length) {
        return 1;
      }

      var gap = parseFloat(window.getComputedStyle(reviewTrack).columnGap);

      if (isNaN(gap)) {
        gap = 16;
      }

      var cardWidth = cards[0].getBoundingClientRect().width;

      if (!cardWidth) {
        return 1;
      }

      var perView = Math.max(
        1,
        Math.floor((reviewWrap.clientWidth + gap + 1) / (cardWidth + gap)),
      );

      return Math.max(1, Math.ceil(cards.length / perView));
    }

    /* Arrow states */

    function updateReviewArrows() {
      var pages = getReviewPages();

      if (reviewPrev) {
        reviewPrev.hidden = pages <= 1;

        reviewPrev.disabled = reviewCurrent <= 0;
      }

      if (reviewNext) {
        reviewNext.hidden = pages <= 1;

        reviewNext.disabled = reviewCurrent >= pages - 1;
      }
    }

    /* Active dot */

    function setReviewActive(index) {
      reviewCurrent = index;

      reviewDotButtons.forEach(function (dot, dotIndex) {
        dot.classList.toggle("active", dotIndex === index);
      });

      updateReviewArrows();
    }

    /* Move one page */

    function goToReviewPage(index) {
      var pages = getReviewPages();

      index = Math.max(0, Math.min(index, pages - 1));

      reviewWrap.scrollTo({
        left: index * reviewWrap.clientWidth,
        behavior: "smooth",
      });

      setReviewActive(index);
    }

    /* Build paging dots */

    function buildReviewDots() {
      if (!reviewDots) {
        return;
      }

      var pages = getReviewPages();

      reviewDots.innerHTML = "";

      reviewDotButtons = [];

      for (var index = 0; index < pages; index++) {
        (function (page) {
          var dot = document.createElement("button");

          dot.type = "button";

          dot.className = "review-dot";

          dot.setAttribute("aria-label", "Go to review page " + (page + 1));

          dot.addEventListener("click", function () {
            goToReviewPage(page);
          });

          reviewDots.appendChild(dot);

          reviewDotButtons.push(dot);
        })(index);
      }

      reviewDots.hidden = pages <= 1;

      setReviewActive(Math.min(reviewCurrent, pages - 1));
    }

    /* Hide "Read more" when the whole quote already fits */

    function refreshReviewText() {
      getVisibleReviews().forEach(function (card) {
        if (card.classList.contains("is-expanded")) {
          return;
        }

        var text = card.querySelector(".review-text");

        var more = card.querySelector(".review-more");

        if (!text || !more) {
          return;
        }

        more.hidden = text.scrollHeight <= text.clientHeight + 2;
      });
    }

    /* Reset expanded quotes */

    function resetReviewText() {
      getReviewCards().forEach(function (card) {
        var more = card.querySelector(".review-more");

        card.classList.remove("is-expanded");

        if (more) {
          more.textContent = "Read more";

          more.setAttribute("aria-expanded", "false");
        }
      });
    }

    /* Expand / collapse each quote */

    reviewTrack.addEventListener("click", function (event) {
      var target = event.target;

      var more = target && target.closest ? target.closest(".review-more") : null;

      if (!more) {
        return;
      }

      var card = more.closest(".review-card");

      if (!card) {
        return;
      }

      var expanded = card.classList.toggle("is-expanded");

      more.textContent = expanded ? "Show less" : "Read more";

      more.setAttribute("aria-expanded", expanded ? "true" : "false");
    });

    /* Read a card's rating from its accessible label */

    function getReviewRating(card) {
      var stars = card.querySelector(".rating-stars");

      if (!stars) {
        return null;
      }

      var label = stars.getAttribute("aria-label") || "";

      var match = label.match(/Rated\s+([\d.]+)/i);

      if (!match) {
        return null;
      }

      var rating = parseFloat(match[1]);

      return isNaN(rating) ? null : rating;
    }

    /* Recalculate the summary from the visible cards */

    function updateReviewSummary() {
      var cards = getVisibleReviews();

      var count = cards.length;

      var ratings = cards
        .map(getReviewRating)
        .filter(function (rating) {
          return rating !== null;
        });

      var average = ratings.length
        ? ratings.reduce(function (total, rating) {
            return total + rating;
          }, 0) / ratings.length
        : null;

      var score = average === null ? "—" : average.toFixed(1);

      if (reviewScore) {
        reviewScore.textContent = score;
      }

      if (reviewCount) {
        reviewCount.textContent =
          "(" + count + (count === 1 ? " review)" : " reviews)");
      }

      if (reviewStars) {
        reviewStars.style.setProperty(
          "--rating",
          average === null ? 0 : average,
        );

        reviewStars.setAttribute(
          "aria-label",
          average === null
            ? "No rating yet"
            : "Rated " + score + " out of 5 stars",
        );
      }

      if (reviewStatus) {
        reviewStatus.textContent = count
          ? "Showing " +
            count +
            (count === 1 ? " review" : " reviews") +
            (average === null ? "." : ", rated " + score + " out of 5.")
          : "No reviews yet.";
      }

      if (reviewEmpty) {
        reviewEmpty.hidden = count > 0;
      }
    }

    /* Filter tabs */

    if (reviewTabs) {
      reviewTabs.addEventListener("click", function (event) {
        var target = event.target;

        var tab = target && target.closest ? target.closest(".review-tab") : null;

        if (!tab) {
          return;
        }

        var filter = tab.getAttribute("data-filter");

        Array.prototype.slice
          .call(reviewTabs.querySelectorAll(".review-tab"))
          .forEach(function (otherTab) {
            var active = otherTab === tab;

            otherTab.classList.toggle("active", active);

            otherTab.setAttribute("aria-pressed", active ? "true" : "false");
          });

        getReviewCards().forEach(function (card) {
          var match =
            filter === "all" || card.getAttribute("data-source") === filter;

          card.hidden = !match;
        });

        updateReviewSummary();

        resetReviewText();

        reviewWrap.scrollLeft = 0;

        reviewCurrent = 0;

        buildReviewDots();

        refreshReviewText();

        setReviewActive(0);
      });
    }

    /* Arrows */

    if (reviewPrev) {
      reviewPrev.addEventListener("click", function () {
        goToReviewPage(reviewCurrent - 1);
      });
    }

    if (reviewNext) {
      reviewNext.addEventListener("click", function () {
        goToReviewPage(reviewCurrent + 1);
      });
    }

    /* Keep dots in sync while scrolling */

    reviewWrap.addEventListener(
      "scroll",
      function () {
        clearTimeout(reviewScrollTimeout);

        reviewScrollTimeout = setTimeout(function () {
          var pages = getReviewPages();

          var maxScroll = reviewWrap.scrollWidth - reviewWrap.clientWidth;

          var page;

          if (reviewWrap.scrollLeft >= maxScroll - 4) {
            page = pages - 1;
          } else {
            page = Math.round(
              reviewWrap.scrollLeft / Math.max(1, reviewWrap.clientWidth),
            );
          }

          setReviewActive(Math.max(0, Math.min(page, pages - 1)));
        }, 80);
      },
      {
        passive: true,
      },
    );

    /* Recalculate on resize */

    window.addEventListener("resize", function () {
      clearTimeout(reviewResizeTimeout);

      reviewResizeTimeout = setTimeout(function () {
        var pages = getReviewPages();

        var page = Math.min(reviewCurrent, pages - 1);

        reviewWrap.scrollLeft = page * reviewWrap.clientWidth;

        buildReviewDots();

        refreshReviewText();

        setReviewActive(page);
      }, 120);
    });

    /* ---------- API HELPERS ---------- */

    function pickValue(item, keys) {
      for (var index = 0; index < keys.length; index++) {
        var value = item[keys[index]];

        if (value !== undefined && value !== null && value !== "") {
          return value;
        }
      }

      return "";
    }

    function slugify(value) {
      return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    }

    function titleCase(value) {
      return String(value || "").replace(/\b\w/g, function (letter) {
        return letter.toUpperCase();
      });
    }

    function initialsFor(name) {
      var parts = String(name || "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);

      if (!parts.length) {
        return "?";
      }

      if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
      }

      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }

    function normalizeRating(value) {
      var rating = parseFloat(value);

      if (isNaN(rating)) {
        return null;
      }

      if (rating > 5 && rating <= 100) {
        rating = rating / 20;
      }

      return Math.max(0, Math.min(5, rating));
    }

    function formatReviewDate(value) {
      if (!value) {
        return "";
      }

      var date = new Date(value);

      if (isNaN(date.getTime())) {
        return String(value);
      }

      return date.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
    }

    function sourceMeta(source) {
      return (
        REVIEW_SOURCES[source] || {
          label: titleCase(source),
          icon: "fa-solid fa-comment-dots",
          color: "",
        }
      );
    }

    function normalizeReview(item) {
      if (!item || typeof item !== "object") {
        return null;
      }

      var sourceRaw = pickValue(item, [
        "source",
        "platform",
        "site",
        "provider",
        "channel",
        "origin",
      ]);

      var url = pickValue(item, [
        "url",
        "link",
        "website",
        "href",
        "profileUrl",
        "sourceUrl",
        "permalink",
      ]);

      var avatar = pickValue(item, [
        "avatar",
        "avatarUrl",
        "image",
        "imageUrl",
        "photo",
        "picture",
      ]);

      var verified = pickValue(item, [
        "verified",
        "isVerified",
        "verifiedPurchase",
      ]);

      return {
        name: String(
          pickValue(item, [
            "name",
            "author",
            "reviewer",
            "customer",
            "client",
            "user",
            "displayName",
            "fullName",
            "title",
          ]) || "Anonymous",
        ),
        role: String(
          pickValue(item, [
            "role",
            "position",
            "jobTitle",
            "company",
            "subtitle",
            "context",
            "relation",
          ]) || "",
        ),
        text: String(
          pickValue(item, [
            "text",
            "review",
            "comment",
            "content",
            "body",
            "message",
            "description",
            "summary",
            "quote",
          ]) || "",
        ),
        rating: normalizeRating(
          pickValue(item, ["rating", "score", "stars", "rate", "ratingValue"]),
        ),
        source: slugify(sourceRaw) || "review",
        date: formatReviewDate(
          pickValue(item, [
            "date",
            "createdAt",
            "created_at",
            "publishedAt",
            "published_at",
            "submittedAt",
            "updatedAt",
            "time",
          ]),
        ),
        url:
          typeof url === "string" && /^https?:\/\//i.test(url) ? url : "",
        avatar:
          typeof avatar === "string" && /^https?:\/\//i.test(avatar)
            ? avatar
            : "",
        verified: verified === true || verified === "true",
      };
    }

    function averageScore(values) {
      if (!values.length) {
        return "-";
      }

      var average =
        values.reduce(function (total, value) {
          return total + value;
        }, 0) / values.length;

      return average.toFixed(1);
    }

    function createReviewCard(review, index) {
      var card = document.createElement("article");

      card.className = "review-card";

      card.setAttribute("data-source", review.source);

      var head = document.createElement("div");

      head.className = "review-head";

      var avatar = document.createElement("div");

      avatar.className = "review-avatar tone-" + ((index % 6) + 1);

      avatar.setAttribute("aria-hidden", "true");

      if (review.avatar) {
        var picture = document.createElement("img");

        picture.src = review.avatar;

        picture.alt = "";

        picture.loading = "lazy";

        avatar.appendChild(picture);
      } else {
        avatar.textContent = initialsFor(review.name);
      }

      head.appendChild(avatar);

      var meta = document.createElement("div");

      meta.className = "review-meta";

      var name = document.createElement("p");

      name.className = "review-name";

      name.appendChild(document.createTextNode(review.name));

      if (review.verified) {
        var verifiedBadge = document.createElement("span");

        verifiedBadge.className = "review-verified";

        verifiedBadge.title = "Verified review";

        var check = document.createElement("i");

        check.className = "fa-solid fa-circle-check";

        check.setAttribute("aria-hidden", "true");

        verifiedBadge.appendChild(check);

        var verifiedText = document.createElement("span");

        verifiedText.className = "sr-only";

        verifiedText.textContent = "Verified review";

        verifiedBadge.appendChild(verifiedText);

        name.appendChild(verifiedBadge);
      }

      meta.appendChild(name);

      if (review.role) {
        var role = document.createElement("p");

        role.className = "review-role";

        role.textContent = review.role;

        meta.appendChild(role);
      }

      head.appendChild(meta);

      var meta2 = sourceMeta(review.source);

      var source = document.createElement("span");

      source.className = "review-source";

      source.title = meta2.label + " review";

      var sourceIcon = document.createElement("i");

      sourceIcon.className = meta2.icon;

      sourceIcon.setAttribute("aria-hidden", "true");

      if (meta2.color) {
        sourceIcon.style.color = meta2.color;
      }

      source.appendChild(sourceIcon);

      var sourceText = document.createElement("span");

      sourceText.className = "sr-only";

      sourceText.textContent = meta2.label + " review";

      source.appendChild(sourceText);

      head.appendChild(source);

      card.appendChild(head);

      var ratingRow = document.createElement("div");

      ratingRow.className = "review-rating-row";

      var stars = document.createElement("span");

      stars.className = "rating-stars";

      stars.style.setProperty(
        "--rating",
        review.rating === null ? 0 : review.rating,
      );

      stars.setAttribute("role", "img");

      stars.setAttribute(
        "aria-label",
        review.rating === null
          ? "Not rated"
          : "Rated " + review.rating + " out of 5 stars",
      );

      stars.textContent = "*****";

      ratingRow.appendChild(stars);

      if (review.date) {
        var date = document.createElement("span");

        date.className = "review-date";

        date.textContent = review.date;

        ratingRow.appendChild(date);
      }

      card.appendChild(ratingRow);

      if (review.text) {
        var text = document.createElement("p");

        text.className = "review-text";

        text.textContent = review.text;

        card.appendChild(text);
      }

      var more = document.createElement("button");

      more.type = "button";

      more.className = "review-more";

      more.setAttribute("aria-expanded", "false");

      more.textContent = "Read more";

      card.appendChild(more);

      return card;
    }

    function buildReviewTabs(reviews) {
      if (!reviewTabs) {
        return;
      }

      var sources = [];

      reviews.forEach(function (review) {
        if (sources.indexOf(review.source) === -1) {
          sources.push(review.source);
        }
      });

      reviewTabs.innerHTML = "";

      var allButton = document.createElement("button");

      allButton.type = "button";

      allButton.className = "review-tab active";

      allButton.setAttribute("data-filter", "all");

      allButton.setAttribute("aria-pressed", "true");

      var allLabel = document.createElement("span");

      allLabel.textContent = "All reviews";

      allButton.appendChild(allLabel);

      var allScore = document.createElement("span");

      allScore.className = "tab-score";

      allScore.textContent = averageScore(
        reviews
          .map(function (review) {
            return review.rating;
          })
          .filter(function (rating) {
            return rating !== null;
          }),
      );

      allButton.appendChild(allScore);

      reviewTabs.appendChild(allButton);

      sources.forEach(function (source) {
        var meta = sourceMeta(source);

        var button = document.createElement("button");

        button.type = "button";

        button.className = "review-tab tab-" + source;

        button.setAttribute("data-filter", source);

        button.setAttribute("aria-pressed", "false");

        var icon = document.createElement("i");

        icon.className = meta.icon;

        icon.setAttribute("aria-hidden", "true");

        if (meta.color) {
          icon.style.color = meta.color;
        }

        button.appendChild(icon);

        var label = document.createElement("span");

        label.textContent = meta.label;

        button.appendChild(label);

        var score = document.createElement("span");

        score.className = "tab-score";

        score.textContent = averageScore(
          reviews
            .filter(function (review) {
              return review.source === source;
            })
            .map(function (review) {
              return review.rating;
            })
            .filter(function (rating) {
              return rating !== null;
            }),
        );

        button.appendChild(score);

        reviewTabs.appendChild(button);
      });

      reviewTabs.hidden = !reviews.length;
    }

    function renderReviews(reviews) {
      getReviewCards().forEach(function (card) {
        card.remove();
      });

      reviews.forEach(function (review, index) {
        reviewTrack.appendChild(createReviewCard(review, index));
      });

      buildReviewTabs(reviews);

      buildReviewDots();

      refreshReviewText();

      updateReviewSummary();

      if (reviewEmpty) {
        reviewEmpty.hidden = reviews.length > 0;
      }
    }

    function setReviewEmptyMessage(message) {
      if (!reviewEmpty) {
        return;
      }

      var text = reviewEmpty.querySelector("p");

      if (text) {
        text.textContent = message;
      }
    }

    function readReviewCache() {
      try {
        var stored = localStorage.getItem(REVIEW_CACHE_KEY);

        if (!stored) {
          return null;
        }

        var parsed = JSON.parse(stored);

        if (
          !parsed ||
          !Array.isArray(parsed.reviews) ||
          typeof parsed.savedAt !== "number"
        ) {
          return null;
        }

        return parsed;
      } catch (error) {
        return null;
      }
    }

    function writeReviewCache(reviews) {
      try {
        localStorage.setItem(
          REVIEW_CACHE_KEY,
          JSON.stringify({
            savedAt: Date.now(),
            reviews: reviews,
          }),
        );
      } catch (error) {
        /* Storage can be unavailable in private mode */
      }
    }

    function extractReviewList(payload) {
      if (Array.isArray(payload)) {
        return payload;
      }

      if (!payload || typeof payload !== "object") {
        return [];
      }

      var candidates = [
        payload.data,
        payload.results,
        payload.reviews,
        payload.projects,
        payload.items,
        payload.list,
      ];

      for (var index = 0; index < candidates.length; index++) {
        if (Array.isArray(candidates[index])) {
          return candidates[index];
        }
      }

      return [];
    }

    function loadReviews() {
      if (!REVIEW_API_BASE) {
        return;
      }

      var cached = readReviewCache();

      var hasCachedReviews = cached && cached.reviews.length > 0;

      var cacheIsFresh =
        hasCachedReviews &&
        Date.now() - cached.savedAt < REVIEW_CACHE_TTL;

      if (hasCachedReviews) {
        renderReviews(cached.reviews);
      }

      if (cacheIsFresh) {
        return;
      }

      fetch(REVIEW_API_BASE.replace(/\/+$/, "") + REVIEW_API_PATH, {
        headers: {
          Accept: "application/json",
        },
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("Review API failed: " + response.status);
          }

          return response.json();
        })
        .then(function (payload) {
          var reviews = extractReviewList(payload)
            .map(normalizeReview)
            .filter(function (review) {
              return review && (review.text || review.rating !== null);
            });

          writeReviewCache(reviews);

          renderReviews(reviews);
        })
        .catch(function () {
          if (hasCachedReviews) {
            return;
          }

          setReviewEmptyMessage("Could not load reviews right now.");
        });
    }

    /* Start */

    buildReviewDots();

    refreshReviewText();

    updateReviewSummary();

    loadReviews();

    window.addEventListener("load", function () {
      buildReviewDots();

      refreshReviewText();

      updateReviewSummary();
    });
  }

  /* =====================================================
     INTEREST CARD ICON ANIMATION
     ===================================================== */

  var interestCards = document.querySelectorAll(".interest-card");

  interestCards.forEach(function (card) {
    card.addEventListener("mouseenter", function () {
      var icon = card.querySelector(".interest-icon");

      if (!icon) {
        return;
      }

      icon.classList.remove("icon-animate");

      void icon.offsetWidth;

      icon.classList.add("icon-animate");
    });
  });

  /* =====================================================
     LIVE GITHUB PROJECTS
     ===================================================== */

  var projectGrid = document.getElementById("projectGrid");

  var projectFilters = document.getElementById("projectFilters");

  var PROJECT_GITHUB_USER = "clrkrio-dev";

  var PROJECT_CACHE_KEY = "clrkrio-projects-v2";

  var PROJECT_CACHE_TTL = 60 * 60 * 1000;

  var PROJECT_EXCLUDED = ["personal-website", "clrkrio-dev"];

  /* =====================================================
     PROJECT CATEGORIES
     Edit PROJECT_CATEGORY_MAP to move a repo between the
     Self / School / Career / Certifications filters. Keys
     are GitHub repo names (case-insensitive); values must
     match a key in PROJECT_CATEGORY_LABELS. Repos not
     listed here fall back to topic/name keywords, then
     "self".
     ===================================================== */

  var PROJECT_CATEGORY_LABELS = {
    all: "All projects",
    self: "Self projects",
    school: "School projects",
    career: "Career Projects",
    certifications: "Certifications Projects",
  };

  var PROJECT_CATEGORY_MAP = {
    "Self-Learning-Material-In-Python-Machine-Learning": "self",
    Calculator: "self",
    portfolio: "self",
    "Paint-App-Project": "school",
    "Student-Registration-Form---Python": "school",
    "Attendance-Scheduling": "school",
    "Local-Desk-System": "self",
    "universe-database": "career",
    "worldcup-database": "certifications",
    "salon-appointment-scheduler": "certifications",
    "periodic-table-database": "certifications",
    "periodic-table": "certifications",
    "Enterprise-Hierarchical-Network-Infrastructure-Design-And-Simulation": "school",
    "Multi-Router-Network-Topology": "school",
  };

  var PROJECT_CATEGORY_KEYWORDS = {
    school: [
      "school project",
      "school",
      "student",
      "class",
      "course",
      "assignment",
      "attendance",
      "academic",
      "thesis",
      "university",
      "college",
    ],
    career: [
      "career",
      "client project",
      "client",
      "freelance",
      "internship",
      "professional",
      "company",
      "work project",
    ],
    certifications: [
      "certification project",
      "certifications project",
      "certification",
      "certifications",
      "certificate",
      "certificates",
      "freecodecamp",
      "badge",
      "badges",
    ],
    self: ["personal project", "self project", "self", "personal", "learning", "hobby", "portfolio"],
  };

  function normalizeProjectCategory(value) {
    var normalized = String(value || "")
      .toLowerCase()
      .trim()
      .replace(/[\s_-]+/g, " ");

    if (!normalized) {
      return "";
    }

    if (PROJECT_CATEGORY_LABELS[normalized]) {
      return normalized;
    }

    if (
      normalized === "certification" ||
      normalized === "certificate" ||
      normalized === "certifications" ||
      normalized === "certification project" ||
      normalized === "certification projects" ||
      normalized === "certifications project" ||
      normalized === "certifications projects" ||
      normalized === "certificate project" ||
      normalized === "certificate projects"
    ) {
      return "certifications";
    }

    if (
      normalized === "school" ||
      normalized === "school project" ||
      normalized === "school projects"
    ) {
      return "school";
    }

    if (
      normalized === "career" ||
      normalized === "career project" ||
      normalized === "career projects"
    ) {
      return "career";
    }

    if (
      normalized === "self" ||
      normalized === "personal" ||
      normalized === "self project" ||
      normalized === "self projects" ||
      normalized === "personal project" ||
      normalized === "personal projects"
    ) {
      return "self";
    }

    return "";
  }

  function getCategoryFromReadme(markdown) {
    if (!markdown) {
      return "";
    }

    var patterns = [
      /<!--\s*project-category\s*:\s*([a-z\s_-]+?)\s*-->/i,
      /(?:^|\n)\s*project-category\s*:\s*([a-z\s_-]+)/i,
      /(?:^|\n)\s*category\s*:\s*([a-z\s_-]+)/i,
    ];

    for (var i = 0; i < patterns.length; i += 1) {
      var match = markdown.match(patterns[i]);

      if (match && match[1]) {
        var category = normalizeProjectCategory(match[1]);

        if (category && category !== "all") {
          return category;
        }
      }
    }

    return "";
  }

  function getCategoryFromText(text) {
    var source = String(text || "").toLowerCase();

    if (!source) {
      return "";
    }

    var categories = ["certifications", "school", "career", "self"];

    for (var i = 0; i < categories.length; i += 1) {
      var category = categories[i];
      var words = PROJECT_CATEGORY_KEYWORDS[category] || [];

      for (var j = 0; j < words.length; j += 1) {
        if (source.indexOf(words[j]) !== -1) {
          return category;
        }
      }
    }

    return "";
  }

  var allProjects = [];

  var activeProjectFilter = "all";

  function getMappedProjectCategory(project) {
    var name = (project.name || "").toLowerCase();
    var mapKeys = Object.keys(PROJECT_CATEGORY_MAP);

    for (var i = 0; i < mapKeys.length; i += 1) {
      var normalizedKey = mapKeys[i].toLowerCase().replace(/[\s_-]+/g, "");
      var normalizedName = name.replace(/[\s_-]+/g, "");

      if (normalizedKey === normalizedName) {
        var mapped = normalizeProjectCategory(PROJECT_CATEGORY_MAP[mapKeys[i]]);

        if (mapped && PROJECT_CATEGORY_LABELS[mapped]) {
          return mapped;
        }
      }
    }

    return "";
  }

  function resolveProjectCategory(project) {
    if (project && project.category && PROJECT_CATEGORY_LABELS[project.category]) {
      return project.category;
    }

    var mapped = getMappedProjectCategory(project);

    if (mapped) {
      return mapped;
    }

    var readmeCategory = normalizeProjectCategory(project && project.readmeCategory);

    if (readmeCategory && PROJECT_CATEGORY_LABELS[readmeCategory]) {
      return readmeCategory;
    }

    var readmeHint = normalizeProjectCategory(project && project.readmeCategoryHint);

    if (readmeHint && PROJECT_CATEGORY_LABELS[readmeHint]) {
      return readmeHint;
    }

    var topics = Array.isArray(project && project.topics) ? project.topics.join(" ") : "";
    var text = ((project && project.name) || "") + " " + topics + " " + ((project && project.description) || "");
    var fromText = getCategoryFromText(text);

    if (fromText && PROJECT_CATEGORY_LABELS[fromText]) {
      return fromText;
    }

    return "self";
  }

  function getProjectCategory(project) {
    return resolveProjectCategory(project);
  }

  function readProjectCache() {
    try {
      var stored = localStorage.getItem(PROJECT_CACHE_KEY);

      if (!stored) {
        return null;
      }

      var parsed = JSON.parse(stored);

      if (
        !parsed ||
        !Array.isArray(parsed.projects) ||
        typeof parsed.savedAt !== "number"
      ) {
        return null;
      }

      return parsed;
    } catch (error) {
      return null;
    }
  }

  function writeProjectCache(projects) {
    try {
      localStorage.setItem(
        PROJECT_CACHE_KEY,
        JSON.stringify({
          savedAt: Date.now(),
          projects: projects,
        }),
      );
    } catch (error) {
      /* Storage can be unavailable in private mode */
    }
  }

  function prettyProjectName(name) {
    return name
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\b\w/g, function (letter) {
        return letter.toUpperCase();
      });
  }

  function formatProjectDate(value) {
    var date = new Date(value);

    if (isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  }

  function summarizeReadme(markdown) {
    if (!markdown) {
      return "";
    }

    var text = markdown
      .replace(/^---[\s\S]*?---/, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/~~~[\s\S]*?~~~/g, " ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>/g, " ")
      .replace(/^#{1,6}\s.*$/gm, " ")
      .replace(/^[=\-]{3,}\s*$/gm, " ")
      .replace(/[`*_~]/g, "")
      .replace(/&[a-z]+;/gi, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!text) {
      return "";
    }

    if (text.length <= 210) {
      return text;
    }

    var shortened = text.slice(0, 210);

    var lastSpace = shortened.lastIndexOf(" ");

    if (lastSpace > 120) {
      shortened = shortened.slice(0, lastSpace);
    }

    return shortened.replace(/[.,;:!?]+$/, "") + "…";
  }

  function fetchReadmeInfo(repoName) {
    var url =
      "https://api.github.com/repos/" +
      PROJECT_GITHUB_USER +
      "/" +
      encodeURIComponent(repoName) +
      "/readme";

    return fetch(url, {
      headers: {
        Accept: "application/vnd.github.raw",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    })
      .then(function (response) {
        if (!response.ok) {
          return { summary: "", category: "" };
        }

        return response.text().then(function (markdown) {
          return {
            summary: summarizeReadme(markdown),
            category: getCategoryFromReadme(markdown),
            readmeCategoryHint: getCategoryFromText(markdown),
          };
        });
      })
      .catch(function () {
        return { summary: "", category: "", readmeCategoryHint: "" };
      });
  }

  function fallbackProjectDescription(language) {
    if (language) {
      return (
        "Built with " +
        language +
        " and hosted on GitHub — open the repository to explore the code."
      );
    }

    return "A live GitHub repository — open it to explore the code.";
  }

  function fetchLiveProjects() {
    var url =
      "https://api.github.com/users/" +
      PROJECT_GITHUB_USER +
      "/repos?per_page=100&sort=pushed";

    return fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("GitHub request failed: " + response.status);
        }

        return response.json();
      })
      .then(function (repos) {
        if (!Array.isArray(repos)) {
          throw new Error("GitHub returned an unexpected response.");
        }

        var selected = repos
          .filter(function (repo) {
            return (
              repo &&
              !repo.fork &&
              !repo.archived &&
              !repo.disabled &&
              !repo.private &&
              PROJECT_EXCLUDED.indexOf(repo.name) === -1
            );
          })
          .sort(function (a, b) {
            return (
              new Date(b.pushed_at || b.updated_at) -
              new Date(a.pushed_at || a.updated_at)
            );
          });

        return Promise.all(
          selected.map(function (repo) {
            return fetchReadmeInfo(repo.name).then(function (readme) {
              var project = {
                name: repo.name,
                title: prettyProjectName(repo.name),
                description:
                  readme.summary ||
                  repo.description ||
                  fallbackProjectDescription(repo.language),
                url: repo.html_url,
                language: repo.language || "",
                topics: Array.isArray(repo.topics)
                  ? repo.topics.slice(0, 5)
                  : [],
                stars: repo.stargazers_count || 0,
                updated: repo.pushed_at || repo.updated_at,
                homepage: repo.homepage || "",
                readmeCategory: readme.category || "",
                readmeCategoryHint: readme.readmeCategoryHint || "",
              };

              project.category = resolveProjectCategory(project);

              return project;
            });
          }),
        );
      });
  }

  function renderProjectStatus(message, linkText, linkUrl) {
    if (!projectGrid) {
      return;
    }

    projectGrid.innerHTML = "";

    var status = document.createElement("p");

    status.className = "proj-status";

    status.setAttribute("role", "status");

    status.appendChild(document.createTextNode(message));

    if (linkText && linkUrl) {
      var link = document.createElement("a");

      link.href = linkUrl;

      link.target = "_blank";

      link.rel = "noopener noreferrer";

      link.textContent = linkText;

      status.appendChild(document.createTextNode(" "));

      status.appendChild(link);
    }

    projectGrid.appendChild(status);

    projectGrid.setAttribute("aria-busy", "false");
  }

  function createProjectCard(project) {
    var card = document.createElement("div");

    card.className = "proj-card";

    card.setAttribute("data-category", getProjectCategory(project));

    var title = document.createElement("p");

    title.className = "proj-title";

    var titleLink = document.createElement("a");

    titleLink.href = project.url;

    titleLink.target = "_blank";

    titleLink.rel = "noopener noreferrer";

    titleLink.textContent = project.title;

    var external = document.createElement("span");

    external.className = "proj-external";

    external.setAttribute("aria-hidden", "true");

    external.textContent = " ->";

    titleLink.appendChild(external);

    title.appendChild(titleLink);

    card.appendChild(title);

    var description = document.createElement("p");

    description.className = "proj-desc";

    description.textContent = project.description;

    card.appendChild(description);

    var tags = project.topics.length
      ? project.topics
      : project.language
        ? [project.language]
        : [];

    if (tags.length) {
      var stack = document.createElement("div");

      stack.className = "proj-stack";

      tags.forEach(function (tag) {
        var item = document.createElement("span");

        item.textContent = tag;

        stack.appendChild(item);
      });

      card.appendChild(stack);
    }

    var meta = document.createElement("div");

    meta.className = "proj-meta";

    if (project.updated) {
      var updated = document.createElement("span");

      updated.textContent = "Updated " + formatProjectDate(project.updated);

      meta.appendChild(updated);
    }

    if (project.stars > 0) {
      var stars = document.createElement("span");

      stars.textContent = "★ " + project.stars;

      meta.appendChild(stars);
    }

    if (project.homepage && /^https?:\/\//i.test(project.homepage)) {
      var liveLink = document.createElement("a");

      liveLink.href = project.homepage;

      liveLink.target = "_blank";

      liveLink.rel = "noopener noreferrer";

      liveLink.textContent = "Live site ->";

      meta.appendChild(liveLink);
    }

    if (meta.children.length) {
      card.appendChild(meta);
    }

    return card;
  }

  function updateProjectFilterCounts() {
    if (!projectFilters) {
      return;
    }

    Array.prototype.forEach.call(
      projectFilters.querySelectorAll(".proj-filter"),
      function (button) {
        var filter = button.getAttribute("data-filter");

        var count =
          filter === "all"
            ? allProjects.length
            : allProjects.filter(function (project) {
                return getProjectCategory(project) === filter;
              }).length;

        var badge = button.querySelector(".proj-filter-count");

        if (badge) {
          badge.textContent = count;
        }
      },
    );
  }

  function renderFilteredProjects() {
    if (!projectGrid) {
      return;
    }

    projectGrid.innerHTML = "";

    projectGrid.setAttribute("aria-busy", "false");

    var visible =
      activeProjectFilter === "all"
        ? allProjects
        : allProjects.filter(function (project) {
            return getProjectCategory(project) === activeProjectFilter;
          });

    if (!visible.length) {
      var label = PROJECT_CATEGORY_LABELS[activeProjectFilter];

      renderProjectStatus(
        activeProjectFilter === "all"
          ? "No public repositories found yet."
          : "No " + label.toLowerCase() + " yet.",
        activeProjectFilter === "all"
          ? "View the GitHub profile ↗"
          : "View all projects ↗",
        activeProjectFilter === "all"
          ? "https://github.com/" + PROJECT_GITHUB_USER
          : "#projects",
      );

      if (activeProjectFilter !== "all") {
        var resetLink = projectGrid.querySelector(".proj-status a");

        if (resetLink) {
          resetLink.removeAttribute("target");
          resetLink.removeAttribute("rel");

          resetLink.addEventListener("click", function (event) {
            event.preventDefault();
            setActiveProjectFilter("all");
          });
        }
      }

      return;
    }

    visible.forEach(function (project) {
      projectGrid.appendChild(createProjectCard(project));
    });
  }

  function renderProjects(projects) {
    allProjects = projects;

    if (projectFilters) {
      projectFilters.hidden = projects.length === 0;
    }

    updateProjectFilterCounts();

    renderFilteredProjects();
  }

  function setActiveProjectFilter(filter) {
    if (!PROJECT_CATEGORY_LABELS[filter]) {
      return;
    }

    activeProjectFilter = filter;

    if (projectFilters) {
      Array.prototype.forEach.call(
        projectFilters.querySelectorAll(".proj-filter"),
        function (tab) {
          var isActive = tab.getAttribute("data-filter") === filter;

          tab.classList.toggle("active", isActive);

          tab.setAttribute("aria-pressed", isActive ? "true" : "false");
        },
      );
    }

    renderFilteredProjects();
  }

  if (projectFilters) {
    projectFilters.addEventListener("click", function (event) {
      var target = event.target;

      var button = target && target.closest ? target.closest(".proj-filter") : null;

      if (!button) {
        return;
      }

      setActiveProjectFilter(button.getAttribute("data-filter"));
    });
  }

  function loadLiveProjects() {
    if (!projectGrid) {
      return;
    }

    var cached = readProjectCache();

    var hasCachedProjects = cached && cached.projects.length > 0;

    var cacheIsFresh =
      hasCachedProjects && Date.now() - cached.savedAt < PROJECT_CACHE_TTL;

    if (hasCachedProjects) {
      renderProjects(cached.projects);
    }

    if (cacheIsFresh) {
      return;
    }

    if (!hasCachedProjects) {
      projectGrid.innerHTML = "";

      var loading = document.createElement("p");

      loading.className = "proj-status";

      loading.setAttribute("role", "status");

      loading.textContent = "Loading repositories from GitHub…";

      projectGrid.appendChild(loading);

      projectGrid.setAttribute("aria-busy", "true");
    }

    fetchLiveProjects()
      .then(function (projects) {
        writeProjectCache(projects);

        renderProjects(projects);
      })
      .catch(function () {
        if (hasCachedProjects) {
          return;
        }

        renderProjectStatus(
          "Could not load GitHub repositories right now.",
          "View them on GitHub ↗",
          "https://github.com/" + PROJECT_GITHUB_USER,
        );
      });
  }

  loadLiveProjects();

  /* =====================================================
     TERMINAL CURSOR EFFECT
     ===================================================== */

  var terminal = document.querySelector(".terminal");

  if (terminal) {
    terminal.classList.add("terminal-ready");
  }

  /* =====================================================
     ACTIVE NAVIGATION ON SCROLL
     ===================================================== */

  var navLinks = document.querySelectorAll(".nav-links a[href^='#']");

  var sections = document.querySelectorAll("section[id], footer[id]");

  var navInner = document.querySelector(".nav-inner");

  var navIndicator = document.getElementById("navIndicator");

  /* Slide the indicator under the active link */

  function moveNavIndicator() {
    if (!navIndicator || !navInner) {
      return;
    }

    var active = document.querySelector(".nav-links a.active");

    if (!active || !active.offsetWidth) {
      navIndicator.style.opacity = "0";

      navIndicator.style.width = "0px";

      return;
    }

    var innerRect = navInner.getBoundingClientRect();

    var linkRect = active.getBoundingClientRect();

    navIndicator.style.opacity = "1";

    navIndicator.style.width = linkRect.width + "px";

    navIndicator.style.top =
      linkRect.bottom - innerRect.top + 2 + "px";

    navIndicator.style.transform =
      "translateX(" + (linkRect.left - innerRect.left) + "px)";
  }

  if (navLinks.length && sections.length) {
    var navSections = Array.prototype.slice.call(sections);

    var navScrollTimeout = null;

    /* Highlight the section the reader is on */

    function updateActiveNav() {
      var line = 140;

      var currentId = "";

      navSections.forEach(function (section) {
        var rect = section.getBoundingClientRect();

        if (rect.top <= line && rect.bottom > line) {
          currentId = section.id;
        }
      });

      /* The last block wins once the reader reaches the bottom */

      var atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;

      if (atBottom && navSections.length) {
        currentId = navSections[navSections.length - 1].id;
      }

      navLinks.forEach(function (link) {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === "#" + currentId,
        );
      });

      moveNavIndicator();
    }

    window.addEventListener(
      "scroll",
      function () {
        if (navScrollTimeout) {
          return;
        }

        navScrollTimeout = window.setTimeout(function () {
          navScrollTimeout = null;

          updateActiveNav();
        }, 80);
      },
      {
        passive: true,
      },
    );

    window.addEventListener("resize", updateActiveNav);

    window.addEventListener("load", updateActiveNav);

    updateActiveNav();
  }

  /* =====================================================
     SMOOTH ANCHOR SCROLL
     ===================================================== */

  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');

    if (!link) {
      return;
    }

    var targetId = link.getAttribute("href");

    if (!targetId || targetId === "#") {
      return;
    }

    var target = document.querySelector(targetId);

    if (!target) {
      return;
    }

    event.preventDefault();

    /* Move the indicator right away, the observer catches up after the scroll */

    if (link.classList.contains("nav-links") || link.closest(".nav-links")) {
      navLinks.forEach(function (navLink) {
        navLink.classList.toggle("active", navLink === link);
      });

      moveNavIndicator();
    }

    target.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  });

  /* =====================================================
     MOUSE PARALLAX FOR HERO GRAPHIC
     ===================================================== */

  var heroGraphic = document.querySelector(".hero-graphic");

  if (
    heroGraphic &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.addEventListener("mousemove", function (event) {
      var x = (event.clientX / window.innerWidth - 0.5) * 6;

      var y = (event.clientY / window.innerHeight - 0.5) * 6;

      heroGraphic.style.transform = "translate(" + x + "px, " + y + "px)";
    });
  }

  /* =====================================================
     RESET PARALLAX WHEN REDUCED MOTION
     ===================================================== */

  window.addEventListener("resize", function () {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      heroGraphic
    ) {
      heroGraphic.style.transform = "";
    }
  });
})();

/* =========================================================
   ascii-showcase.js
   Animated ASCII scenes for the "how i build" section.

   Each scene is drawn onto a tiny hidden canvas (1 pixel =
   1 character cell), then every pixel's brightness is mapped
   to a character from a density ramp and painted on screen.
   No dependencies. Pauses off-screen. Honors reduced motion.
========================================================= */

(function () {
  "use strict";

  var rail = document.getElementById("craftRail");
  var cards = Array.prototype.slice.call(
    document.querySelectorAll(".craft-card[data-scene]"),
  );

  if (!rail || !cards.length) {
    return;
  }

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var RAMP = " .':;ot%#SX8@";

  var MONO =
    'ui-monospace, "SF Mono", "Cascadia Code", "JetBrains Mono", Menlo, Consolas, monospace';

  var connection = window.navigator.connection;
  var cores = window.navigator.hardwareConcurrency;
  var memory = window.navigator.deviceMemory;
  var targetFps = 16;

  if (
    connection &&
    (connection.saveData ||
      connection.effectiveType === "slow-2g" ||
      connection.effectiveType === "2g")
  ) {
    targetFps = 8;
  } else if ((cores && cores <= 2) || (memory && memory <= 2)) {
    targetFps = 10;
  } else if ((cores && cores <= 4) || (memory && memory <= 4)) {
    targetFps = 12;
  }

  var FRAME_MS = 1000 / targetFps;

  var TAU = Math.PI * 2;

  /* ---------- small helpers ---------- */

  function hash(a, b, c) {
    var n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;

    return n - Math.floor(n);
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, p) {
    return a + (b - a) * p;
  }

  function pad2(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  /* Red channel = brightness, blue channel = "warm accent" mask */

  function col(a, warm) {
    return "rgba(255,0," + (warm ? 255 : 0) + "," + a.toFixed(3) + ")";
  }

  var G = {
    glow: function (c, x, y, r, a, warm) {
      var gr = c.createRadialGradient(x, y, 0, x, y, r);

      gr.addColorStop(0, col(a, warm));
      gr.addColorStop(0.55, col(a * 0.45, warm));
      gr.addColorStop(1, col(0, warm));

      c.fillStyle = gr;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    },

    dot: function (c, x, y, r, a, warm) {
      c.fillStyle = col(a, warm);
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    },

    line: function (c, x1, y1, x2, y2, w, a, warm) {
      c.strokeStyle = col(a, warm);
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    },

    box: function (c, x, y, w, h, r, fillA, strokeA, lw, warm) {
      c.beginPath();

      if (c.roundRect) {
        c.roundRect(x, y, w, h, r);
      } else {
        c.rect(x, y, w, h);
      }

      if (fillA > 0) {
        c.fillStyle = col(fillA, warm);
        c.fill();
      }

      if (strokeA > 0) {
        c.strokeStyle = col(strokeA, warm);
        c.lineWidth = lw;
        c.stroke();
      }
    },
  };

  /* =====================================================
     SCENES
     c = 2D context (square units), W/H = scene size, t = secs
     ===================================================== */

  var SC = {};

  /* ---- core: source code in an editor ---- */

  SC.core = function (c, W, H, t) {
    var x = W * 0.1;
    var y = H * 0.12;
    var w = W * 0.8;
    var h = H * 0.76;
    var row, yy, indent, length, active;

    G.box(c, x, y, w, h, 1.5, 0.08, 0.75, 1.2);
    G.line(c, x, y + 5, x + w, y + 5, 1, 0.65);

    for (row = 0; row < 6; row++) {
      yy = y + 10 + row * ((h - 13) / 6);
      indent = x + 5 + (row % 3) * 2.5;
      length = w * (0.28 + hash(row, 2, 1) * 0.45);

      G.dot(c, x + 2.5, yy, 0.8, 0.65, row % 2 === 0);
      G.line(
        c,
        indent,
        yy,
        indent + length,
        yy,
        1.3,
        0.45 + hash(row, 1, 4) * 0.3,
      );

      if (row % 2 === 0) {
        G.line(
          c,
          indent + length + 2,
          yy,
          Math.min(x + w - 4, indent + length + 7),
          yy,
          1,
          0.55,
          true,
        );
      }
    }

    active = Math.floor(t * 1.6) % 6;
    yy = y + 10 + active * ((h - 13) / 6);
    G.glow(c, x + w * 0.72, yy, 3.2, 0.65, true);
  };

  /* ---- frontend: browser layout and responsive cards ---- */

  SC.frontend = function (c, W, H, t) {
    var x = W * 0.1;
    var y = H * 0.1;
    var w = W * 0.8;
    var h = H * 0.8;
    var cardGap = 3;
    var cardW = (w - 10 - cardGap * 2) / 3;
    var active = Math.floor(t * 0.8) % 3;
    var i, cx;

    G.box(c, x, y, w, h, 2, 0.08, 0.8, 1.2);
    G.line(c, x, y + 5, x + w, y + 5, 1, 0.7);

    for (i = 0; i < 3; i++) {
      G.dot(c, x + 3 + i * 3, y + 2.5, 0.7, 0.85, i === 1);
    }

    G.box(c, x + 4, y + 9, w - 8, h * 0.22, 1, 0.12, 0.5, 0.8);
    G.line(c, x + 7, y + 12, x + w * 0.52, y + 12, 1.3, 0.8, true);
    G.line(c, x + 7, y + 15, x + w * 0.76, y + 15, 1, 0.4);

    for (i = 0; i < 3; i++) {
      cx = x + 4 + i * (cardW + cardGap);
      G.box(c, cx, y + h * 0.43, cardW, h * 0.38, 1, 0.08, 0.65, 0.8);
      G.line(
        c,
        cx + 2,
        y + h * 0.54,
        cx + cardW - 2,
        y + h * 0.54,
        1,
        0.6,
      );
      G.line(
        c,
        cx + 2,
        y + h * 0.61,
        cx + cardW * 0.72,
        y + h * 0.61,
        1,
        0.4,
      );
      G.line(
        c,
        cx + 2,
        y + h * 0.68,
        cx + cardW * 0.86,
        y + h * 0.68,
        1,
        0.35,
      );

      if (i === active) {
        G.glow(c, cx + cardW / 2, y + h * 0.43, 4, 0.65, true);
      }
    }
  };

  /* ---- machine learning: a small neural network ---- */

  SC.neural = function (c, W, H, t) {
    var xs = [0.13, 0.38, 0.62, 0.87];
    var counts = [3, 5, 5, 2];
    var layers = [];
    var L, n, m, a, b, p;

    for (L = 0; L < 4; L++) {
      var arr = [];

      for (n = 0; n < counts[L]; n++) {
        var f = counts[L] === 1 ? 0.5 : n / (counts[L] - 1);

        arr.push({ x: W * xs[L], y: H * (0.17 + 0.66 * f) });
      }

      layers.push(arr);
    }

    /* edges breathe */

    for (L = 0; L < 3; L++) {
      for (n = 0; n < layers[L].length; n++) {
        for (m = 0; m < layers[L + 1].length; m++) {
          a = layers[L][n];
          b = layers[L + 1][m];

          var wv = 0.5 + 0.5 * Math.sin(t * 1.4 + L * 1.3 + n * 0.9 + m * 1.7);

          G.line(c, a.x, a.y, b.x, b.y, 1.5, 0.14 + 0.3 * wv);
        }
      }
    }

    /* signals travelling along some edges */

    for (L = 0; L < 3; L++) {
      for (n = 0; n < layers[L].length; n++) {
        for (m = 0; m < layers[L + 1].length; m++) {
          if ((n + m + L) % 3 !== 0) {
            continue;
          }

          p = (t * 0.5 + (n * 5 + m * 3 + L * 7) * 0.071) % 1;

          a = layers[L][n];
          b = layers[L + 1][m];

          G.glow(c, lerp(a.x, b.x, p), lerp(a.y, b.y, p), 2.4, 0.9);
        }
      }
    }

    /* neurons light up in a wave from input to output */

    var hot = Math.floor(t * 0.55) % 2;

    for (L = 0; L < 4; L++) {
      for (n = 0; n < layers[L].length; n++) {
        var node = layers[L][n];
        var act = 0.5 + 0.5 * Math.sin(t * 2.1 - L * 1.25 + n * 0.8);
        var isHot = L === 3 && n === hot;

        G.glow(c, node.x, node.y, 3.8, 0.45 + 0.4 * act, isHot);
        G.dot(c, node.x, node.y, 1.4 + act * 0.7, 0.95, isHot);
      }
    }
  };

  /* ---- backend: database + API rack + request flow ---- */

  SC.server = function (c, W, H, t) {
    var i, s;

    /* database cylinder */

    var cx = W * 0.17;
    var rx = W * 0.105;
    var ry = H * 0.05;
    var top = H * 0.3;
    var bot = H * 0.76;

    c.fillStyle = col(0.22);
    c.fillRect(cx - rx, top, rx * 2, bot - top);

    c.beginPath();
    c.ellipse(cx, bot, rx, ry, 0, 0, TAU);
    c.fillStyle = col(0.22);
    c.fill();

    c.beginPath();
    c.ellipse(cx, top, rx, ry, 0, 0, TAU);
    c.fillStyle = col(0.7);
    c.fill();

    c.strokeStyle = col(0.8);
    c.lineWidth = 1.2;

    c.beginPath();
    c.moveTo(cx - rx, top);
    c.lineTo(cx - rx, bot);
    c.moveTo(cx + rx, top);
    c.lineTo(cx + rx, bot);
    c.stroke();

    c.beginPath();
    c.ellipse(cx, bot, rx, ry, 0, 0, Math.PI);
    c.stroke();

    for (i = 1; i < 3; i++) {
      c.strokeStyle = col(0.55);
      c.beginPath();
      c.ellipse(cx, lerp(top, bot, i / 3), rx, ry, 0, 0, Math.PI);
      c.stroke();
    }

    /* API rack: three units, a request sweeps down them */

    var ux = W * 0.42;
    var uw = W * 0.48;
    var uh = H * 0.18;
    var gap = H * 0.075;
    var y0 = H * 0.12;
    var ph = (t / 1.1) % 3;

    for (i = 0; i < 3; i++) {
      var uy = y0 + i * (uh + gap);
      var yc = uy + uh / 2;
      var d = Math.abs(ph - i);

      d = Math.min(d, 3 - d);

      var act = Math.max(0, 1 - d * 1.1);

      G.box(c, ux, uy, uw, uh, 1.4, 0.12 + 0.28 * act, 0.75, 1.3);

      G.dot(c, ux + 3, yc - 1.8, 1, 0.9);

      var blink = hash(i, Math.floor(t * 3), 1) > 0.45;

      G.dot(c, ux + 3, yc + 1.8, 1, blink ? 0.95 : 0.2, act > 0.5);

      for (s = 0; s < 3; s++) {
        var sy = uy + uh * (0.26 + s * 0.24);

        G.line(c, ux + uw * 0.34, sy, ux + uw - 3, sy, 1, 0.3 + 0.3 * act);
      }

      /* animated pipe between database and unit */

      c.setLineDash([2, 1.6]);
      c.lineDashOffset = -(t * 6) * (i === 1 ? -1 : 1);

      G.line(c, cx + rx, yc, ux, yc, 1.8, 0.85);

      c.setLineDash([]);

      /* packet */

      var p = (t * 0.55 + i * 0.33) % 1;

      if (i === 1) {
        p = 1 - p;
      }

      c.fillStyle = col(1);
      c.fillRect(lerp(cx + rx, ux, p) - 1.3, yc - 1.3, 2.6, 2.6);
    }
  };

  /* ---- databases: rows, fields, and a moving query ---- */

  SC.database = function (c, W, H, t) {
    var x = W * 0.1;
    var y = H * 0.13;
    var w = W * 0.8;
    var h = H * 0.74;
    var rowH = (h - 7) / 5;
    var cols = [x + w * 0.3, x + w * 0.58, x + w * 0.78];
    var selected = Math.floor(t * 1.2) % 5;
    var i, yy;

    G.box(c, x, y, w, h, 1.5, 0.06, 0.8, 1.2);
    G.box(c, x + 1, y + 1, w - 2, 5, 0.5, 0.2, 0, 0, true);

    for (i = 0; i < cols.length; i++) {
      G.line(c, cols[i], y + 6, cols[i], y + h, 1, 0.35);
    }

    for (i = 0; i < 5; i++) {
      yy = y + 7 + i * rowH;
      G.line(c, x + 1, yy, x + w - 1, yy, 1, 0.35);
      G.line(
        c,
        x + 3,
        yy + rowH * 0.5,
        cols[0] - 3,
        yy + rowH * 0.5,
        1,
        0.45,
      );
      G.line(
        c,
        cols[0] + 3,
        yy + rowH * 0.5,
        cols[1] - 3,
        yy + rowH * 0.5,
        1,
        0.35,
      );
      G.line(
        c,
        cols[1] + 3,
        yy + rowH * 0.5,
        cols[2] - 3,
        yy + rowH * 0.5,
        1,
        0.4,
      );
      G.line(
        c,
        cols[2] + 3,
        yy + rowH * 0.5,
        x + w - 3,
        yy + rowH * 0.5,
        1,
        0.3,
      );

      if (i === selected) {
        G.glow(c, x + w * 0.55, yy + rowH * 0.5, 7, 0.65, true);
      }
    }

    G.line(c, x + 1, y + h, x + w - 1, y + h, 1, 0.35);
  };

  /* ---- tools: terminal commands and a git branch graph ---- */

  SC.tools = function (c, W, H, t) {
    var x = W * 0.08;
    var y = H * 0.12;
    var w = W * 0.84;
    var h = H * 0.76;
    var split = x + w * 0.6;
    var row, yy, len, active;

    G.box(c, x, y, w, h, 1.5, 0.06, 0.8, 1.2);
    G.line(c, x, y + 5, x + w, y + 5, 1, 0.65);

    for (row = 0; row < 5; row++) {
      yy = y + 10 + row * ((h - 13) / 5);
      len = (split - x) * (0.32 + hash(row, 4, 2) * 0.5);
      G.dot(c, x + 3, yy, 0.8, 0.75, row === 2);
      G.line(c, x + 6, yy, x + 6 + len, yy, 1.2, 0.5 + hash(row, 3, 5) * 0.3);
    }

    G.line(c, split, y + 8, split, y + h - 3, 1, 0.35);
    G.line(
      c,
      split + 5,
      y + h * 0.72,
      split + 13,
      y + h * 0.72,
      1.2,
      0.7,
    );
    G.line(
      c,
      split + 13,
      y + h * 0.72,
      split + 20,
      y + h * 0.5,
      1.2,
      0.7,
      true,
    );
    G.line(
      c,
      split + 13,
      y + h * 0.72,
      split + 20,
      y + h * 0.87,
      1.2,
      0.7,
    );
    G.line(
      c,
      split + 20,
      y + h * 0.5,
      x + w - 5,
      y + h * 0.5,
      1.2,
      0.7,
    );
    G.line(
      c,
      split + 20,
      y + h * 0.87,
      x + w - 5,
      y + h * 0.87,
      1.2,
      0.7,
    );

    active = Math.floor(t * 1.1) % 3;
    G.glow(
      c,
      split + 8 + active * 6,
      y + h * (0.72 - active * 0.11),
      3.2,
      0.8,
      true,
    );
    G.dot(c, split + 5, y + h * 0.72, 1.4, 0.9);
    G.dot(c, split + 20, y + h * 0.5, 1.4, 0.9, true);
    G.dot(c, split + 20, y + h * 0.87, 1.4, 0.9);
    G.dot(c, x + w - 5, y + h * 0.5, 1.4, 0.9);
    G.dot(c, x + w - 5, y + h * 0.87, 1.4, 0.9);
  };

  /* ---- workflow: plan, build, review, ship ---- */

  SC.pipeline = function (c, W, H, t) {
    var count = 4;
    var margin = W * 0.07;
    var gap = W * 0.025;
    var laneW = (W - margin * 2 - gap * (count - 1)) / count;
    var top = H * 0.16;
    var laneH = H * 0.68;
    var centers = [];
    var active = Math.floor(t * 0.65) % count;
    var i, j, x, rowY, flight, from, progress;

    for (i = 0; i < count; i++) {
      x = margin + i * (laneW + gap);
      centers.push(x + laneW / 2);

      G.box(
        c,
        x,
        top,
        laneW,
        laneH,
        1,
        i === active ? 0.2 : 0.06,
        i === active ? 0.9 : 0.5,
        1,
      );

      G.line(c, x + 2, top + 5, x + laneW - 2, top + 5, 1, 0.6, i === active);

      for (j = 0; j < 3; j++) {
        rowY = top + 10 + j * ((laneH - 12) / 3);
        G.line(
          c,
          x + 2,
          rowY,
          x + laneW - 2 - (j % 2) * 2,
          rowY,
          1,
          0.35 + (i === active ? 0.2 : 0),
        );
        G.dot(c, x + 2, rowY, 0.7, 0.65, i === active && j === 1);
      }

      if (i < count - 1) {
        G.line(
          c,
          x + laneW,
          top + laneH * 0.52,
          x + laneW + gap,
          top + laneH * 0.52,
          1,
          0.65,
          true,
        );
      }
    }

    flight = (t * 0.55) % (count - 1);
    from = Math.floor(flight);
    progress = flight - from;
    G.glow(
      c,
      lerp(centers[from], centers[from + 1], progress),
      top + laneH * 0.52,
      3,
      0.9,
      true,
    );
  };

  /* =====================================================
     CAPTIONS (decorative, simulated)
     ===================================================== */

  var ROUTES = [
    ["GET", "/health", 200],
    ["POST", "/predict", 200],
    ["GET", "/items/42", 200],
    ["POST", "/auth/login", 201],
    ["GET", "/reports", 200],
    ["PUT", "/items/7", 204],
  ];

  var CORE_LINES = [
    "python app.py",
    "const ui = render()",
    "java Main.java",
    "SELECT * FROM users",
  ];

  var FRONTEND_LINES = [
    "vite --host",
    "React.render(<App />)",
    "layout: responsive",
    "state -> view",
  ];

  var DATABASE_LINES = [
    "SELECT * FROM users",
    "CREATE INDEX idx_user",
    "COMMIT;",
    "rows returned: 12",
  ];

  var TOOL_LINES = [
    "git status -> clean",
    "docker compose up",
    "mvn test",
    "linux: $",
  ];

  var PIPE_LINES = [
    "plan sprint: 7 days",
    "build: small commits",
    "review: merge request",
    "ship: release notes",
  ];

  function cycleCaption(cap, lines) {
    cap.n = (cap.n || 0) % lines.length;

    return lines[cap.n++];
  }

  var CAPS = {
    core: function (cap) {
      return cycleCaption(cap, CORE_LINES);
    },

    frontend: function (cap) {
      return cycleCaption(cap, FRONTEND_LINES);
    },

    database: function (cap) {
      return cycleCaption(cap, DATABASE_LINES);
    },

    tools: function (cap) {
      return cycleCaption(cap, TOOL_LINES);
    },

    neural: function (cap) {
      cap.n = ((cap.n || 0) % 30) + 1;

      var loss = 1.05 * Math.exp(-cap.n / 7) + 0.06 + Math.random() * 0.015;
      var acc = clamp(1 - loss * 0.48, 0, 0.99);

      return (
        "epoch " +
        pad2(cap.n) +
        "/30  loss " +
        loss.toFixed(3) +
        "  acc " +
        acc.toFixed(3)
      );
    },

    server: function () {
      var r = ROUTES[Math.floor(Math.random() * ROUTES.length)];
      var ms = 6 + Math.floor(Math.random() * 38);

      return r[0] + " " + r[1] + " → " + r[2] + "  " + ms + "ms";
    },

    pipeline: function (cap) {
      return cycleCaption(cap, PIPE_LINES);
    },
  };

  /* =====================================================
     SCENE RUNNER
     ===================================================== */

  function Scene(card, index) {
    this.card = card;
    this.kind = card.getAttribute("data-scene");
    this.art = card.querySelector(".craft-art");
    this.canvas = this.art.querySelector("canvas");
    this.ctx = this.canvas.getContext("2d");

    this.src = document.createElement("canvas");
    this.sctx = this.src.getContext("2d", { willReadFrequently: true });

    this.visible = false;
    this.offset = index * 3.7 + 1.3;
    this.ready = false;

    this.cap = {
      el: card.querySelector(".craft-log-text"),
      full: "",
      shown: 0,
      charAt: 0,
      holdUntil: 0,
    };

    this.colors = {};
    this.probes = {};

    var self = this;

    ["ink", "hi", "warm", "paper"].forEach(function (k) {
      var probe = document.createElement("span");

      probe.className = "craft-probe craft-probe-" + k;

      card.appendChild(probe);

      self.probes[k] = probe;
    });

    this.readColors();
  }

  Scene.prototype.readColors = function () {
    for (var k in this.probes) {
      this.colors[k] = getComputedStyle(this.probes[k]).color;
    }
  };

  Scene.prototype.measure = function () {
    var w = this.art.clientWidth;
    var h = this.art.clientHeight;

    if (!w || !h) {
      return false;
    }

    var fs = w < 340 ? 9.5 : w < 460 ? 10.5 : 11.5;

    this.sctx.font = "400 " + fs + "px " + MONO;

    var cw = this.sctx.measureText("M").width || fs * 0.6;
    var ch = Math.round(fs * 1.12 * 10) / 10;

    this.cw = cw;
    this.chh = ch;
    this.fs = fs;
    this.cols = Math.max(8, Math.floor(w / cw));
    this.rows = Math.max(6, Math.floor(h / ch));
    this.k = cw / ch;
    this.W = this.cols;
    this.H = this.rows / this.k;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.cols * cw * this.dpr);
    this.canvas.height = Math.round(this.rows * ch * this.dpr);
    this.canvas.style.width = this.cols * cw + "px";
    this.canvas.style.height = this.rows * ch + "px";

    this.src.width = this.cols;
    this.src.height = this.rows;

    var n = this.cols * this.rows;

    this.chs = new Array(n);
    this.al = new Float32Array(n);
    this.kind2 = new Uint8Array(n);

    this.ready = true;

    return true;
  };

  Scene.prototype.render = function (time) {
    if (!this.ready) {
      return;
    }

    var t = time + this.offset;
    var s = this.sctx;
    var cols = this.cols;
    var rows = this.rows;

    this.lastT = time;

    /* 1 · draw the scene (1 px = 1 cell, y squashed to square units) */

    s.setTransform(1, 0, 0, 1, 0, 0);
    s.globalCompositeOperation = "source-over";
    s.setLineDash([]);
    s.fillStyle = "#000";
    s.fillRect(0, 0, cols, rows);

    s.setTransform(1, 0, 0, this.k, 0, 0);
    s.globalCompositeOperation = "lighter";

    SC[this.kind](s, this.W, this.H, t);

    s.setTransform(1, 0, 0, 1, 0, 0);

    var d = s.getImageData(0, 0, cols, rows).data;

    /* 2 · brightness -> character */

    var tf = Math.floor(t * 10);
    var tw = Math.floor(t * 3);
    var tn = Math.floor(t * 1.5);
    var idx = 0;
    var i, j;

    for (j = 0; j < rows; j++) {
      for (i = 0; i < cols; i++, idx++) {
        var o = idx * 4;
        var b = d[o] / 255;
        var ch = " ";
        var a = 0;
        var kd = 0;

        if (b > 0.045) {
          var lvl = Math.pow(b, 0.75) * (RAMP.length - 1);
          var jit = hash(i, j, tf) < 0.09 ? (hash(j, i, tf) < 0.5 ? -1 : 1) : 0;
          var li = clamp(Math.round(lvl) + jit, 1, RAMP.length - 1);
          var wm = d[o + 2] / Math.max(d[o], 1);

          ch = RAMP.charAt(li);
          a = clamp(0.3 + 0.75 * b, 0.3, 1);
          kd = b > 0.55 ? 2 : 1;

          if (wm > 0.4 && b > 0.2) {
            kd = 3;
            a = 1;
          } else if (b > 0.8 && hash(i, j, tw) < 0.06) {
            kd = 4;
          }
        } else if (hash(i, j, tn) > 0.985) {
          ch = hash(j, i, 3) < 0.5 ? "." : ":";
          a = 0.28;
          kd = 1;
        }

        this.chs[idx] = ch;
        this.al[idx] = a;
        this.kind2[idx] = kd;
      }
    }

    /* 3 · paint */

    var x = this.ctx;
    var cw = this.cw;
    var chh = this.chh;
    var fontN = "400 " + this.fs + "px " + MONO;
    var fontB = "700 " + this.fs + "px " + MONO;
    var self = this;

    x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    x.clearRect(0, 0, cols * cw, rows * chh);
    x.textBaseline = "middle";
    x.textAlign = "center";

    function pass(kindWanted, font, color, boxed) {
      x.font = font;
      x.fillStyle = color;

      var q = 0;
      var ci, cj;

      for (cj = 0; cj < rows; cj++) {
        for (ci = 0; ci < cols; ci++, q++) {
          if (self.kind2[q] !== kindWanted) {
            continue;
          }

          x.globalAlpha = boxed ? 1 : self.al[q];
          x.fillText(
            self.chs[q],
            ci * cw + cw / 2,
            cj * chh + chh / 2 + 0.5,
          );
        }
      }
    }

    /* boxed highlight backgrounds */

    x.globalAlpha = 0.9;
    x.fillStyle = this.colors.hi;

    var bq = 0;

    for (j = 0; j < rows; j++) {
      for (i = 0; i < cols; i++, bq++) {
        if (this.kind2[bq] === 4) {
          x.fillRect(i * cw, j * chh, cw, chh);
        }
      }
    }

    pass(1, fontN, this.colors.ink, false);
    pass(2, fontB, this.colors.ink, false);
    pass(3, fontB, this.colors.warm, false);
    pass(4, fontB, this.colors.paper, true);

    x.globalAlpha = 1;
  };

  Scene.prototype.setCaption = function (text) {
    if (!this.cap.el) {
      return;
    }

    this.cap.full = text;
    this.cap.shown = text.length;
    this.cap.el.textContent = text;
  };

  Scene.prototype.tickCaption = function (now) {
    var cap = this.cap;

    if (!cap.el) {
      return;
    }

    if (cap.shown < cap.full.length) {
      if (now >= cap.charAt) {
        cap.shown++;
        cap.charAt = now + 22;
        cap.el.textContent = cap.full.slice(0, cap.shown);

        if (cap.shown >= cap.full.length) {
          cap.holdUntil = now + 1700;
        }
      }
    } else if (now >= cap.holdUntil) {
      cap.full = CAPS[this.kind](cap);
      cap.shown = 0;
      cap.charAt = now;
      cap.holdUntil = Infinity;
    }
  };

  var scenes = cards.map(function (card, i) {
    return new Scene(card, i);
  });

  /* ---------- static first paint + resize ---------- */

  function paintStatic(s) {
    if (s.measure()) {
      s.render(s.lastT || 2.6);
    }
  }

  scenes.forEach(function (s) {
    paintStatic(s);

    s.setCaption(CAPS[s.kind]({}));

    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(function () {
        paintStatic(s);
      });

      ro.observe(s.art);
    }

  });

  window.addEventListener("resize", function () {
    scenes.forEach(paintStatic);
  });

  /* repaint when the theme toggles */

  if ("MutationObserver" in window) {
    new MutationObserver(function () {
      scenes.forEach(function (s) {
        s.readColors();

        if (s.ready) {
          s.render(s.lastT || 2.6);
        }
      });
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
  }

  /* ---------- animation loop (visible cards only) ---------- */

  var running = false;
  var last = 0;

  function loop(now) {
    running = false;

    var any = false;

    if (now - last >= FRAME_MS) {
      last = now;

      scenes.forEach(function (s) {
        if (s.visible) {
          s.render(now / 1000);
          s.tickCaption(now);
        }
      });
    }

    scenes.forEach(function (s) {
      if (s.visible) {
        any = true;
      }
    });

    if (any) {
      running = true;

      requestAnimationFrame(loop);
    }
  }

  function kick() {
    if (!running && !reduceMotion) {
      running = true;

      requestAnimationFrame(loop);
    }
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          for (var i = 0; i < scenes.length; i++) {
            if (scenes[i].card === entry.target) {
              scenes[i].visible = entry.isIntersecting;
            }
          }
        });

        kick();
      },
      { threshold: 0.05 },
    );

    cards.forEach(function (card) {
      io.observe(card);
    });
  } else if (!reduceMotion) {
    scenes.forEach(function (s) {
      s.visible = true;
    });

    kick();
  }

})();
