(function () {
  var body = document.body;
  var path = window.location.pathname.split("/").pop() || "index.html";
  var storageKey = "writing-disaster-rupture";
  var current = {
    "archive.html": "archive",
    "minor-detail.html": "minor",
    "zong.html": "zong",
    "m-archive.html": "marchive"
  }[path];

  function setRupture(active) {
    body.classList.toggle("rupture-mode", active);
    document.querySelectorAll(".rupture-toggle").forEach(function (button) {
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    try {
      window.localStorage.setItem(storageKey, active ? "true" : "false");
    } catch (error) {
      return;
    }
  }

  function storedRupture() {
    try {
      return window.localStorage.getItem(storageKey) === "true";
    } catch (error) {
      return false;
    }
  }

  function setupReaderNote() {
    var annotated = document.querySelectorAll("[data-note]");
    if (!annotated.length) {
      return;
    }

    var note = document.createElement("aside");
    note.className = "reader-note";
    note.setAttribute("aria-live", "polite");
    document.body.appendChild(note);

    annotated.forEach(function (fragment) {
      fragment.setAttribute("tabindex", "0");
      fragment.addEventListener("mouseenter", function () {
        note.textContent = fragment.getAttribute("data-note");
        note.classList.add("is-visible");
      });
      fragment.addEventListener("focus", function () {
        note.textContent = fragment.getAttribute("data-note");
        note.classList.add("is-visible");
      });
      fragment.addEventListener("mouseleave", function () {
        note.classList.remove("is-visible");
      });
      fragment.addEventListener("blur", function () {
        note.classList.remove("is-visible");
      });
    });
  }

  function setupArchiveTilt() {
    document.querySelectorAll(".archive-card").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--tilt-x", (event.clientX - rect.left) - rect.width / 2);
        card.style.setProperty("--tilt-y", (event.clientY - rect.top) - rect.height / 2);
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--tilt-x", 0);
        card.style.setProperty("--tilt-y", 0);
      });
    });
  }

  window.addEventListener("DOMContentLoaded", function () {
    body.classList.add("is-loaded");
    setRupture(storedRupture());

    if (current) {
      var activeLink = document.querySelector('[data-page="' + current + '"]');
      if (activeLink) {
        activeLink.setAttribute("aria-current", "page");
      }
    }

    document.querySelectorAll(".rupture-toggle").forEach(function (button) {
      button.addEventListener("click", function () {
        setRupture(!body.classList.contains("rupture-mode"));
      });
    });

    setupReaderNote();
    setupArchiveTilt();
  });

  document.addEventListener("pointermove", function (event) {
    var x = (event.clientX / window.innerWidth) - 0.5;
    var y = (event.clientY / window.innerHeight) - 0.5;
    body.style.setProperty("--cursor-x", x.toFixed(3));
    body.style.setProperty("--cursor-y", y.toFixed(3));
  });

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a");
    if (!link) {
      return;
    }

    var url = new URL(link.href, window.location.href);
    var sameDocument = url.origin === window.location.origin && url.pathname === window.location.pathname;
    var localPage = url.origin === window.location.origin && link.target !== "_blank";

    if (!localPage || sameDocument || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    body.classList.add("is-leaving");
    window.setTimeout(function () {
      window.location.href = link.href;
    }, 180);
  });
})();
