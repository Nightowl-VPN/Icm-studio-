(() => {
  "use strict";
  const config = window.ICM_CONFIG || {};
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Branded preloader: it never waits on lazy-loaded portfolio images.
  const loader = $("#pageLoader");
  const hideLoader = () => loader?.classList.add("is-hidden");
  if (document.readyState === "complete") window.setTimeout(hideLoader, 450);
  else {
    window.addEventListener("load", () => window.setTimeout(hideLoader, 450), { once: true });
    window.setTimeout(hideLoader, 2200);
  }

  // Mobile navigation.
  const menuBtn = $("#menuBtn"), nav = $("#navLinks");
  menuBtn?.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  nav?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open"); menuBtn?.setAttribute("aria-expanded", "false");
  }));

  // Scroll progress and reveal transitions.
  const progress = $("#progress");
  let queued = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + "%";
    queued = false;
  };
  window.addEventListener("scroll", () => {
    if (!queued) { requestAnimationFrame(updateProgress); queued = true; }
  }, { passive: true });
  updateProgress();

  const revealNodes = $$(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealNodes.forEach(node => observer.observe(node));
  } else revealNodes.forEach(node => node.classList.add("visible"));

  // Lightweight pointer tilt, enabled only on devices with a fine pointer.
  if (!reducedMotion && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    $$("[data-tilt]").forEach(card => {
      card.addEventListener("pointermove", event => {
        const r = card.getBoundingClientRect();
        const x = (event.clientX - r.left) / r.width - .5;
        const y = (event.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(1000px) rotateY(${x * 4}deg) rotateX(${y * -4}deg)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  // Portfolio filters.
  const filters = $$(".filter"), cards = $$(".gallery-card");
  filters.forEach(button => button.addEventListener("click", () => {
    filters.forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    const chosen = button.dataset.filter;
    cards.forEach(card => {
      const show = chosen === "all" || card.dataset.cat === chosen;
      card.hidden = !show;
      if (show) card.classList.add("visible");
    });
  }));

  // Native dialog lightbox for the portfolio.
  const lightbox = $("#imageLightbox"), lightboxImage = $("#lightboxImage"), lightboxCaption = $("#lightboxCaption");
  const closeLightbox = () => { if (lightbox?.open) lightbox.close(); };
  cards.forEach(card => card.addEventListener("click", event => {
    event.preventDefault();
    const img = $("img", card);
    lightboxImage.src = card.href;
    lightboxImage.alt = img?.alt || "ICM Studio portfolio photograph";
    lightboxCaption.textContent = $(".gallery-label strong", card)?.textContent || "ICM Studio Portfolio";
    lightbox?.showModal();
  }));
  $("#closeLightbox")?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });

  // Social profiles and Drive gallery are activated when URLs are added in config.js.
  const safeUrl = value => {
    try { const u = new URL(String(value || "").trim()); return ["https:", "http:"].includes(u.protocol) ? u.href : ""; }
    catch { return ""; }
  };
  const social = $("#socialLinks");
  const socialLabels = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok" };
  const socialItems = Object.entries(config.social || {}).filter(([, value]) => safeUrl(value));
  if (social && socialItems.length) {
    social.replaceChildren();
    socialItems.forEach(([key, value]) => {
      const a = document.createElement("a");
      a.href = safeUrl(value); a.target = "_blank"; a.rel = "noopener noreferrer";
      a.textContent = socialLabels[key] || key; social.append(a);
    });
  }
  const driveLink = $("#driveGalleryLink"), driveUrl = safeUrl(config.googleDriveFolderUrl);
  if (driveLink && driveUrl) { driveLink.href = driveUrl; driveLink.hidden = false; $("#driveGalleryNote")?.setAttribute("hidden", ""); }

  // Introduction film: local MP4, YouTube or Vimeo URL.
  const videoDialog = $("#videoDialog"), videoContent = $("#videoDialogContent"), videoButton = $("#playVideo");
  const videoUrl = String(config.businessVideoUrl || "").trim();
  const videoHint = $("#videoHint");
  if (videoUrl && videoHint) videoHint.textContent = "Tap play to watch the ICM Studio introduction film.";
  const embedUrl = value => {
    try {
      const u = new URL(value);
      if (u.hostname.includes("youtu.be")) return "https://www.youtube-nocookie.com/embed/" + u.pathname.slice(1);
      if (u.hostname.includes("youtube.com")) {
        const id = u.searchParams.get("v") || u.pathname.split("/").filter(Boolean).pop();
        return id ? "https://www.youtube-nocookie.com/embed/" + id : "";
      }
      if (u.hostname.includes("vimeo.com")) return "https://player.vimeo.com/video/" + u.pathname.split("/").filter(Boolean).pop();
    } catch {}
    return "";
  };
  videoButton?.addEventListener("click", () => {
    if (!videoUrl) {
      if (videoHint) videoHint.textContent = "Add your business introduction video URL in config.js to enable playback.";
      return;
    }
    videoContent.replaceChildren();
    const embed = embedUrl(videoUrl);
    if (embed) {
      const frame = document.createElement("iframe");
      frame.src = embed; frame.title = "ICM Studio introduction video";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      frame.allowFullscreen = true; frame.referrerPolicy = "strict-origin-when-cross-origin";
      videoContent.append(frame);
    } else {
      const video = document.createElement("video");
      video.src = videoUrl; video.controls = true; video.autoplay = true; video.playsInline = true; video.preload = "metadata";
      videoContent.append(video);
    }
    videoDialog?.showModal();
  });
  const closeVideo = () => { if (videoDialog?.open) videoDialog.close(); videoContent?.replaceChildren(); };
  $("#closeVideo")?.addEventListener("click", closeVideo);
  videoDialog?.addEventListener("click", e => { if (e.target === videoDialog) closeVideo(); });
  videoDialog?.addEventListener("close", () => videoContent?.replaceChildren());

  // WhatsApp enquiry form; no form data is stored on this static website.
  $("#contactForm")?.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const name = $("#name").value.trim(), phone = $("#phone").value.trim();
    const service = $("#service").value, message = $("#message").value.trim();
    const text = ["Hello ICM Studio, I would like to make an inquiry.", "Name: " + name, "Contact: " + phone, "Service: " + service, message ? "Project: " + message : ""].filter(Boolean).join("\n");
    const number = String(config.whatsappNumber || "94778123458").replace(/\D/g, "");
    window.open("https://wa.me/" + number + "?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
  });
  const year = $("#year"); if (year) year.textContent = String(new Date().getFullYear());
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") { nav?.classList.remove("open"); menuBtn?.setAttribute("aria-expanded", "false"); }
  });
})();