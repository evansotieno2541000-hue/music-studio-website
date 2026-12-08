(function () {
  const NAV_ITEMS = [
    { href: "index.html", label: "Home", key: "home" },
    { href: "beat-creator.html", label: "01 Beat Creator", key: "beat" },
    { href: "vocal-recording.html", label: "02 Vocal Booth", key: "vocal" },
    { href: "audio-editor.html", label: "Audio Editor", key: "audio-editor" },
    { href: "mixing-studio.html", label: "03 Mixing", key: "mixing" },
    { href: "mastering-studio.html", label: "04 Mastering", key: "mastering" },
    { href: "mj-ai.html", label: "05 mj AI", key: "mj-ai" },
    { href: "projects.html", label: "06 Projects", key: "projects" },
    { href: "youtube-downloader.html", label: "YT Downloader", key: "yt-downloader" },
    { href: "sponsors.html", label: "Sponsors", key: "sponsors" }
  ];

  const activePage = document.body.getAttribute("data-page") || "";

  function renderHeader() {
    const headerHost = document.getElementById("site-header");
    if (!headerHost) return;

    const desktopLinks = NAV_ITEMS.map((item) => {
      const isActive = item.key === activePage;
      const cls = isActive
        ? "px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-violet-600/20 text-violet-300 border border-violet-500/40"
        : "px-3 py-1.5 rounded-lg text-xs font-mono text-zinc-400 hover:text-white hover:bg-zinc-900/90 transition";
      return `<a href="${item.href}" class="${cls}">${item.label}</a>`;
    }).join("");

    const mobileLinks = NAV_ITEMS.map((item) => {
      const isActive = item.key === activePage;
      const cls = isActive
        ? "block px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-violet-600/20 text-violet-300 border border-violet-500/40"
        : "block px-3.5 py-2 rounded-xl text-xs font-mono text-zinc-300 hover:text-white hover:bg-zinc-900 transition";
      return `<a href="${item.href}" class="${cls}">${item.label}</a>`;
    }).join("");

    headerHost.innerHTML = `
      <header class="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="index.html" class="flex items-center gap-2.5 shrink-0 group">
            <span class="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white font-display font-extrabold text-xs shadow-lg shadow-violet-600/25">
              MJ
            </span>
            <div class="leading-tight">
              <span class="font-display font-extrabold text-sm tracking-wider text-white uppercase block">MJ STUDIOS</span>
              <span class="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block">MUSIC PRODUCTION SUITE</span>
            </div>
          </a>

          <nav aria-label="Primary Navigation" class="hidden xl:flex items-center gap-1">
            ${desktopLinks}
          </nav>

          <div class="flex items-center gap-2.5">
            <a href="become-sponsor.html" class="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-semibold transition">
              <span>Partner With Us</span>
            </a>

            <button
              id="mobile-nav-toggle"
              type="button"
              aria-label="Toggle studio menu"
              class="xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 cursor-pointer"
            >
              <i data-lucide="menu" class="w-4 h-4"></i>
            </button>
          </div>
        </div>

        <div id="mobile-nav-drawer" class="hidden xl:hidden border-t border-zinc-800/80 bg-zinc-950/95 px-4 py-4 space-y-1.5">
          ${mobileLinks}
          <a href="become-sponsor.html" class="block mt-2 px-3.5 py-2.5 rounded-xl text-xs font-mono font-semibold text-center bg-violet-600 text-white">
            Become a Sponsor
          </a>
        </div>
      </header>
    `;

    const toggleBtn = document.getElementById("mobile-nav-toggle");
    const drawer = document.getElementById("mobile-nav-drawer");
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", () => {
        drawer.classList.toggle("hidden");
      });
    }
  }

  function renderFooter() {
    const footerHost = document.getElementById("site-footer");
    if (!footerHost) return;

    const year = new Date().getFullYear();
    footerHost.innerHTML = `
      <footer class="mt-16 border-t border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div class="font-display font-extrabold tracking-wider text-sm text-white uppercase">MJ STUDIOS</div>
            <p class="text-xs text-zinc-400 mt-1">
              Beat Creator &bull; Vocal Recording &bull; Audio Editor &bull; Mixing &bull; Mastering &bull; mj AI &bull; Projects &bull; YT Downloader
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-400">
            <a href="beat-creator.html" class="hover:text-white transition">01 Beat Creator</a>
            <a href="vocal-recording.html" class="hover:text-white transition">02 Vocal Booth</a>
            <a href="audio-editor.html" class="hover:text-amber-300 transition">Audio Editor</a>
            <a href="mixing-studio.html" class="hover:text-white transition">03 Mixing</a>
            <a href="mastering-studio.html" class="hover:text-white transition">04 Mastering</a>
            <a href="mj-ai.html" class="hover:text-violet-300 transition">05 mj AI</a>
            <a href="projects.html" class="hover:text-white transition">06 Projects</a>
            <a href="youtube-downloader.html" class="hover:text-cyan-300 transition">YT Downloader</a>
            <a href="sponsors.html" class="hover:text-white transition">Sponsors</a>
          </div>

          <div class="text-[11px] font-mono text-zinc-500">
            &copy; ${year} MJ STUDIOS. All rights reserved.
          </div>
        </div>
      </footer>
    `;
  }

  function applyGlobalStudioBackground() {
    if (activePage === "home") return;

    const bgCandidates = [
      "studio-background.jpg",
      "studio-background.png",
      "studio-background.webp",
      "studio-background.jpeg",
      "assets/studio-background.jpg",
      "assets/studio-background.png",
      "images/studio-background.jpg",
      "images/studio-background.png"
    ];

    (function probe(i) {
      if (i >= bgCandidates.length) return;
      const img = new Image();
      img.onload = () => {
        document.body.style.backgroundImage = `
          linear-gradient(180deg, rgba(9, 9, 11, 0.82) 0%, rgba(9, 9, 11, 0.90) 55%, rgba(9, 9, 11, 0.96) 100%),
          radial-gradient(circle at 15% 0%, rgba(139, 92, 246, 0.14) 0%, transparent 45%),
          radial-gradient(circle at 85% 15%, rgba(6, 182, 212, 0.08) 0%, transparent 40%),
          url("${bgCandidates[i]}")
        `;
        document.body.style.backgroundPosition = "center, 15% 0%, 85% 15%, center top";
        document.body.style.backgroundSize = "cover, auto, auto, cover";
        document.body.style.backgroundRepeat = "no-repeat";
        document.body.style.backgroundAttachment = "fixed";
      };
      img.onerror = () => probe(i + 1);
      img.src = bgCandidates[i];
    })(0);
  }

  renderHeader();
  renderFooter();
  applyGlobalStudioBackground();

  if (window.lucide) {
    window.lucide.createIcons();
  }
})();
