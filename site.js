(function () {
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");

  // Ensure Lucide icons are loaded if present on the page
  if (!window.lucide) {
    const script = document.createElement("script");
    script.src = "https://unpkg.com/lucide@latest";
    script.onload = () => {
      if (window.lucide) window.lucide.createIcons();
    };
    document.head.appendChild(script);
  }

  const NAV_ITEMS = [
    { href: "index.html", key: "home", label: "Home" },
    { href: "beat-creator.html", key: "beat", label: "Beat Creator" },
    { href: "vocal-recording.html", key: "record", label: "Recording" },
    { href: "mixing-studio.html", key: "mix", label: "Mixing" },
    { href: "mastering-studio.html", key: "master", label: "Mastering" },
    { href: "projects.html", key: "projects", label: "My Projects" },
    { href: "sponsors.html", key: "sponsors", label: "Partners" }
  ];

  const FOOTER_LINKS = [
    { href: "beat-creator.html", label: "Beat Creator" },
    { href: "vocal-recording.html", label: "Recording" },
    { href: "mixing-studio.html", label: "Mixing" },
    { href: "mastering-studio.html", label: "Mastering" },
    { href: "projects.html", label: "My Projects" },
    { href: "sponsors.html", label: "Partners" },
    { href: "become-sponsor.html", label: "Become a Sponsor" }
  ];

  if (header) {
    const activePage = document.body.dataset.page || "";

    const navLinksHtml = NAV_ITEMS.map((item) => {
      const isActive = item.key === activePage;
      const activeClasses = isActive
        ? "text-white font-semibold"
        : "text-zinc-400 hover:text-white";
      const dotHtml = isActive
        ? `<span class="w-1.5 h-1.5 rounded-full bg-violet-500"></span>`
        : "";

      return `
        <a href="${item.href}" data-nav="${item.key}" class="inline-flex items-center gap-1.5 transition ${activeClasses}">
          ${dotHtml}
          <span>${item.label}</span>
        </a>`;
    }).join("");

    const mobileLinksHtml = NAV_ITEMS.map((item) => {
      const isActive = item.key === activePage;
      const mobileClasses = isActive
        ? "bg-violet-500/15 text-violet-300 border border-violet-500/30"
        : "text-zinc-300 hover:bg-zinc-900 hover:text-white";

      return `
        <a href="${item.href}" data-nav="${item.key}" class="block px-3.5 py-2 rounded-xl transition ${mobileClasses}">
          ${item.label}
        </a>`;
    }).join("");

    header.innerHTML = `
      <div class="site-header sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a class="brand flex items-center gap-3 shrink-0" href="index.html">
            <span class="brand-mark w-9 h-9 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-600/20 font-display font-extrabold text-xs text-white tracking-tight">
              MJ
            </span>
            <span class="leading-tight">
              <span class="font-display font-extrabold tracking-tight text-base sm:text-lg text-white">MJ <b>STUDIOS</b></span>
              <small class="block text-[9px] font-mono uppercase tracking-widest text-zinc-400">CREATE YOUR SOUND</small>
            </span>
          </a>

          <nav class="main-nav hidden xl:flex items-center gap-5 text-sm font-medium">
            ${navLinksHtml}
          </nav>

          <div class="flex items-center gap-2.5 shrink-0">
            <a class="header-cta hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs uppercase tracking-wider px-4 py-2 shadow-lg shadow-violet-600/20 transition" href="beat-creator.html">
              <span>ENTER STUDIO</span>
              <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
            </a>

            <button
              class="menu-toggle xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 transition cursor-pointer"
              type="button"
              aria-label="Toggle menu"
              aria-expanded="false"
            >
              <i data-lucide="menu" class="w-4 h-4"></i>
            </button>
          </div>
        </div>

        <div class="mobile-nav hidden xl:hidden border-t border-zinc-800/80 bg-zinc-950/95 px-4 py-3 space-y-1 text-sm font-medium">
          ${mobileLinksHtml}
          <div class="pt-2">
            <a class="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs uppercase tracking-wider px-4 py-2.5 shadow-lg shadow-violet-600/20 transition" href="beat-creator.html">
              <span>ENTER STUDIO</span>
              <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
            </a>
          </div>
        </div>
      </div>`;

    const activeLink = header.querySelector(`.main-nav [data-nav="${activePage}"]`);
    if (activeLink) {
      activeLink.classList.add("active");
    }

    const toggle = header.querySelector(".menu-toggle");
    const mobileNav = header.querySelector(".mobile-nav");

    if (toggle && mobileNav) {
      toggle.addEventListener("click", () => {
        const isOpen = !mobileNav.classList.contains("hidden");
        mobileNav.classList.toggle("hidden", isOpen);
        mobileNav.classList.toggle("open", !isOpen);
        toggle.setAttribute("aria-expanded", String(!isOpen));
      });

      mobileNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          mobileNav.classList.add("hidden");
          mobileNav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  if (footer) {
    const year = new Date().getFullYear();
    const footerLinksHtml = FOOTER_LINKS.map(
      (link) =>
        `<a href="${link.href}" class="hover:text-white transition">${link.label}</a>`
    ).join("");

    footer.innerHTML = `
      <div class="site-footer border-t border-zinc-800/80 bg-zinc-950/60 mt-16 py-8">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div class="space-y-2">
              <a class="brand inline-flex items-center gap-3" href="index.html">
                <span class="brand-mark w-9 h-9 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-600/20 font-display font-extrabold text-xs text-white tracking-tight">
                  MJ
                </span>
                <span class="leading-tight">
                  <span class="font-display font-extrabold tracking-tight text-lg text-white">MJ <b>STUDIOS</b></span>
                  <small class="block text-[9px] font-mono uppercase tracking-widest text-zinc-400">CREATE YOUR SOUND</small>
                </span>
              </a>
              <p class="text-xs sm:text-sm text-zinc-400">Make music. Make it yours.</p>
            </div>

            <div class="footer-links flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-zinc-400">
              ${footerLinksHtml}
            </div>
          </div>

          <div class="pt-5 border-t border-zinc-800/70 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
            <small class="text-xs text-zinc-500">&copy; ${year} MJ STUDIOS. Built for creativity.</small>
            <span class="font-mono text-zinc-600">CRAFTED FOR SOUND DESIGNERS &amp; ARTISTS</span>
          </div>
        </div>
      </div>`;
  }

  if (window.lucide) {
    window.lucide.createIcons();
  }
})();
