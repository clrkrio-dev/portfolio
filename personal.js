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
      ".skill-group",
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

      stars.textContent = "★★★★★";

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
     SKILL TAG STAGGER
     ===================================================== */

  var skillTags = document.querySelectorAll(".skill-tags .tag");

  skillTags.forEach(function (tag, index) {
    tag.style.setProperty("--tag-delay", index * 35 + "ms");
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

    external.textContent = " ↗";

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

      liveLink.textContent = "Live site ↗";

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
     PROJECT CARD HOVER
     ===================================================== */

  if (projectGrid) {
    projectGrid.addEventListener("mousemove", function (event) {
      var target = event.target;

      var card = target && target.closest ? target.closest(".proj-card") : null;

      if (!card) {
        return;
      }

      var rect = card.getBoundingClientRect();

      var x = event.clientX - rect.left;

      var y = event.clientY - rect.top;

      var rotateX = (y / rect.height - 0.5) * -3;

      var rotateY = (x / rect.width - 0.5) * 3;

      card.style.transform =
        "translateY(-9px) " +
        "perspective(700px) " +
        "rotateX(" +
        rotateX +
        "deg) " +
        "rotateY(" +
        rotateY +
        "deg)";
    });

    projectGrid.addEventListener("mouseout", function (event) {
      var target = event.target;

      var card = target && target.closest ? target.closest(".proj-card") : null;

      if (!card) {
        return;
      }

      if (card.contains(event.relatedTarget)) {
        return;
      }

      card.style.transform = "";
    });
  }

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
