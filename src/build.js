// Builds the site's pages from src/pages/*.html and one shared layout. Run from anywhere: node src/build.js
// The generated .html files at the root are committed; GitHub Pages serves them as they are.
const fs = require('fs');
const path = require('path');
const art = require('./art.js');
const root = path.join(__dirname, '..');

const nav = [
  ['index', 'Front page'], ['engineering', 'Engineering'], ['security', 'Security'],
  ['projects', 'Projects'], ['factcheck', 'Fact-Check'], ['blog', 'Case Studies'], ['career', 'Career'], ['classifieds', 'Classifieds'],
];

const pages = {
  index: { title: 'The Jangir Chronicle: Sachin Jangir, full-stack .NET and security engineer' },
  career: { title: 'Career' },
  engineering: { title: 'Engineering' },
  security: { title: 'Security' },
  // a page can print several source files, one under the other
  projects: { title: 'Projects', parts: ['projects', 'ai'] },
  factcheck: { title: 'The Fact-Check Desk', scripts: ['factcheck.js'] },
  blog: { title: 'Case Studies', section: 'blog', description: 'Failures worth learning from: what happened, why, and what would have prevented it.' },
  'blog-audit-rule': { title: 'An exclusion rule that never matched', section: 'blog', description: 'Two easy mistakes in Linux audit rules, shown with a made-up example.' },
  classifieds: { title: 'Classifieds', parts: ['classifieds', 'letters'] },
};

const teasers = [
  ['engineering', 'Engineering', 'The platform, and the bugs worth telling.', 'engineering'],
  ['security', 'Security', 'Hardening, audits and detection.', 'security'],
  ['career', 'Career', 'From intern to Lead, one flight at a time.', 'career'],
  ['factcheck', 'Fact-Check Desk', 'Paste a script and see what it would do wrong.', 'factcheck'],
  ['projects.html#ai', 'AI &amp; LLMs', 'Working LLM features, openly built with AI.', 'ai'],
  ['blog', 'Case Studies', 'Failures worth learning from.', 'casestudies'],
];

const figure = (name, caption) => `        <figure class="art">${art[name]}<figcaption>${caption}</figcaption></figure>\n`;

function render(name, page) {
  const current = page.section || name;
  let body = (page.parts || [name]).map((part, index) => {
    let text = fs.readFileSync(path.join(__dirname, 'pages', `${part}.html`), 'utf8').replace(/\r\n/g, '\n');
    text = text.replace(/<!--art:(\w+)-->/g, (_, key) => `<figure class="art">${art[key]}</figure>`);
    // illustrations sit just under the section heading; only the first section carries the page number
    const pictures = Array.isArray(page.art) ? page.art : page.art?.[part];
    if (pictures) text = text.replace('</header>\n', () => '</header>\n' + pictures.map(([k, c]) => figure(k, c)).join(''));
    if (index > 0) text = text.replace(/[ \t]*<span class="section-head__page">[^<]*<\/span>\n/, '');
    return text;
  }).join('\n');
  if (name === 'index') {
    const cards = teasers.map(([to, head, line, pic]) =>
      `          <a class="teaser" href="${to.includes('.') ? to : `${to}.html`}"><img src="assets/plate-${pic}-small.webp" alt="" width="480" height="320" loading="lazy" /><strong>${head}</strong><span>${line}</span></a>`).join('\n');
    body = body.replace('\n      </section>\n', () => `\n\n        <h2 class="subhead">Inside this edition</h2>\n        <div class="teasers">\n${cards}\n        </div>\n      </section>\n`);
  }
  const number = nav.findIndex(([id]) => id === current) + 1;
  body = body.replace(/(<span class="section-head__page">)[^<]*(<\/span>)/, `$1Page ${number}$2`);
  const at = nav.findIndex(([id]) => id === current);
  const corner = (step, rel, text) => (nav[at + step] ? `      <a href="${nav[at + step][0]}.html" rel="${rel}">${text(nav[at + step][1])}</a>\n` : '');
  const pager = `    <nav class="pager" aria-label="Turn the page">\n${corner(-1, 'prev', (label) => `← ${label}`)}${corner(1, 'next', (label) => `${label} →`)}    </nav>`;
  // the nameplate belongs to the front page; inner pages start at the menu
  const nameplate = name === 'index' ? `      <div class="nameplate">
        <img class="ear" src="assets/masthead-india-gate.png" alt="Engraving of India Gate, New Delhi" width="540" height="619" />
        <div>
          <p class="masthead__title"><a href="index.html">The Jangir Chronicle</a></p>
          <p class="masthead__motto">“All the Code That’s Fit to Ship”</p>
        </div>
        <img class="ear" src="assets/masthead-step-well.png" alt="Engraving of the Adalaj stepwell near Gandhinagar" width="420" height="520" />
      </div>
` : '';
  const title = name === 'index' ? page.title : `${page.title} | The Jangir Chronicle`;
  const url = `https://shenlong21.github.io/${name === 'index' ? '' : name + '.html'}`;
  const links = nav.map(([id, label]) => `        <a href="${id}.html" data-page="${id}"${id === current ? ' aria-current="page" class="is-active"' : ''}>${label}</a>`).join('\n');
  const portrait = name === 'index' ? `
  <script type="importmap">
    { "imports": {
        "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js",
        "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/" } }
  </script>` : '';
  const scripts = ['script.js', ...(page.scripts || [])].map((s) => `  <script src="${s}" defer></script>`).join('\n');

  return `<!DOCTYPE html>
<!-- Generated by src/build.js from src/pages/${name}.html. Edit the source, not this file. -->
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${page.description || 'Sachin Jangir is a Lead Solution Analyst at Argusoft in Gandhinagar. He builds full-stack .NET platforms, secures the machines they manage, and builds with LLMs.'}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${name === 'index' ? 'The Jangir Chronicle: Sachin Jangir' : title}" />
  <meta property="og:description" content="${page.description || '.NET full-stack engineer. Security engineer on the side.'}" />
  <link rel="canonical" href="${url}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="https://shenlong21.github.io/assets/og.png" />
  <meta name="twitter:card" content="summary_large_image" />${name === 'blog-audit-rule' ? '\n  <meta name="robots" content="noindex" />' : ''}
  <meta name="theme-color" content="#f3ead3" />
  <link rel="icon" href="favicon.svg" type="image/svg+xml" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Playfair+Display+SC:wght@400;700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="styles.css" />
  <script>
    // Play the opening only on a first visit
    (() => {
      try {
        if (localStorage.getItem("seenIntro")) document.documentElement.dataset.intro = "seen";
        else localStorage.setItem("seenIntro", "1");
      } catch {}
      // Slide the other way when going to an earlier page in the menu order
      window.addEventListener("pagereveal", (event) => {
        const from = window.navigation?.activation?.from?.url;
        if (!event.viewTransition || !from) return;
        // The slide replaces the opening animation
        document.documentElement.dataset.intro = "seen";
        const order = ${JSON.stringify(nav.map(([id]) => id))};
        const at = (url) => {
          const name = new URL(url, location.href).pathname.split("/").pop().replace(".html", "") || "index";
          const i = order.indexOf(name.startsWith("blog") ? "blog" : name);
          return name.startsWith("blog-") ? i + 0.5 : i;
        };
        if (at(location.href) < at(from)) event.viewTransition.types.add("back");
      });
    })();
  </script>${portrait}
</head>
<body class="page page--${current}">
  <svg class="grain" aria-hidden="true">
    <filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" /></filter>
    <rect width="100%" height="100%" filter="url(#noise)" />
  </svg>

  <div class="press-roll" aria-hidden="true"></div>

  <div class="paper">
    <header class="masthead">
      <div class="masthead__meta">
        <span>Gandhinagar, Gujarat</span>
        <time id="dateline"></time>
      </div>
${nameplate}      <nav class="sections" aria-label="Sections">
${links}
      </nav>
    </header>

    <main class="edition">
${body.replace(/\n+$/, '')}
    </main>

${pager}

    <footer class="colophon">
      <p>Printed and published by Sachin Jangir, Gandhinagar. Set in Playfair Display and Libre Baskerville, masthead in UnifrakturMaguntia. Built with help from Claude Code. © <span id="year"></span></p>
      <a href="index.html">Back to the front page</a>
    </footer>
  </div>

${scripts}
</body>
</html>
`;
}

for (const [name, page] of Object.entries(pages)) {
  fs.writeFileSync(path.join(root, `${name}.html`), render(name, page));
}
console.log(`built ${Object.keys(pages).length} pages`);
