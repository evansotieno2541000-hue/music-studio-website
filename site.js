const header = document.getElementById("site-header");
const footer = document.getElementById("site-footer");

if (header) {
  header.innerHTML = `
    <header class="site-header">
      <a class="brand" href="index.html">
        <span class="brand-mark">MJ</span>
        <span>MJ <b>STUDIOS</b><small>CREATE YOUR SOUND</small></span>
      </a>
      <button class="menu-toggle" aria-label="Toggle menu" aria-expanded="false">☰</button>
      <nav class="main-nav">
        <a href="index.html" data-nav="home">Home</a>
        <a href="beat-creator.html" data-nav="beat">Beat Creator</a>
        <a href="vocal-recording.html" data-nav="record">Recording</a>
        <a href="mixing.html" data-nav="mix">Mixing</a>
        <a href="mastering.html" data-nav="master">Mastering</a>
        <a href="projects.html" data-nav="projects">My Projects</a>
        <a href="sponsors.html" data-nav="sponsors">Partners</a>
      </nav>
      <a class="header-cta" href="beat-creator.html">ENTER STUDIO ↗</a>
    </header>`;

  const active = document.body.dataset.page;
  const activeLink = header.querySelector(`[data-nav="${active}"]`);
  if (activeLink) activeLink.classList.add("active");

  const toggle = header.querySelector(".menu-toggle");
  toggle.addEventListener("click", () => {
    const nav = header.querySelector(".main-nav");
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
}

if (footer) {
  footer.innerHTML = `
    <footer class="site-footer">
      <div>
        <a class="brand" href="index.html">
          <span class="brand-mark">MJ</span>
          <span>MJ <b>STUDIOS</b><small>CREATE YOUR SOUND</small></span>
        </a>
        <p>Make music. Make it yours.</p>
      </div>
      <div class="footer-links">
        <a href="beat-creator.html">Beat Creator</a>
        <a href="vocal-recording.html">Recording</a>
        <a href="projects.html">My Projects</a>
        <a href="sponsors.html">Partners</a>
        <a href="become-sponsor.html">Become a Sponsor</a>
      </div>
      <small>© ${new Date().getFullYear()} MJ STUDIOS. Built for creativity.</small>
    </footer>`;
}
