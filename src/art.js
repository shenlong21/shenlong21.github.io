// Engraving-style line illustrations. Inlined into pages, so they use the page's ink and accent colours.
const svg = (w, h, label, body) =>
  `<svg class="art__svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const hatch = (id) =>
  `<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="art__thin"/></pattern></defs>`;
const box = (x, y, w, h, label, cls = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="art__box ${cls}"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" class="art__text">${label}</text>`;
const arrow = (x1, y1, x2, y2) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (d) => `${x2 - 9 * Math.cos(a - d)},${y2 - 9 * Math.sin(a - d)}`;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="art__line"/><polygon points="${x2},${y2} ${p(.45)} ${p(-.45)}" class="art__head"/>`;
};

module.exports = {
  slimming: svg(690, 200, 'Bar chart: the published agent folder fell from 384 MB to about 187 MB',
    hatch('h-slim') +
    '<text x="0" y="52" class="art__text">Before</text><rect x="90" y="30" width="480" height="34" fill="url(#h-slim)" class="art__box"/><text x="580" y="53" class="art__num">384 MB</text>' +
    '<text x="0" y="132" class="art__text">After</text><rect x="90" y="110" width="234" height="34" class="art__fill"/><text x="334" y="133" class="art__num">about 187 MB</text>' +
    '<line x1="90" y1="14" x2="90" y2="170" class="art__line"/><text x="90" y="192" class="art__text art__text--small">Updater split out, one copy of each shared file</text>'),

  gate: svg(640, 220, 'Diagram: every request passes one authorization check before reaching a record',
    hatch('h-gate') + box(10, 20, 130, 40, 'Request') + box(10, 90, 130, 40, 'Request') + box(10, 160, 130, 40, 'Request') +
    '<rect x="260" y="10" width="130" height="200" fill="url(#h-gate)" class="art__box"/><rect x="267" y="88" width="116" height="44" class="art__box art__plate"/><text x="325" y="115" text-anchor="middle" class="art__text">One check</text>' +
    arrow(140, 40, 258, 80) + arrow(140, 110, 258, 110) + arrow(140, 180, 258, 140) + arrow(392, 110, 488, 110) + box(490, 80, 140, 60, 'Record', 'art__accent')),

  pipeline: svg(640, 150, 'Diagram of the retrieval pipeline: split, embed, search, answer or decline',
    box(0, 40, 120, 56, 'Split') + arrow(120, 68, 168, 68) + box(170, 40, 120, 56, 'Embed') + arrow(290, 68, 338, 68) + box(340, 40, 120, 56, 'Search') +
    arrow(460, 55, 518, 30) + arrow(460, 82, 518, 108) + box(520, 8, 120, 44, 'Answer') + box(520, 88, 120, 44, 'Decline', 'art__accent') +
    '<text x="0" y="138" class="art__text art__text--small">No passage close enough means no model call</text>'),

  retry: svg(640, 150, 'Timeline: update retries wait 1, 2, 4, 8 and then 15 minutes',
    '<line x1="10" y1="80" x2="630" y2="80" class="art__line"/>' +
    [[20, '1'], [75, '2'], [155, '4'], [285, '8'], [505, '15']].map(([x, m]) => `<circle cx="${x}" cy="80" r="9" class="art__box"/><text x="${x}" y="55" text-anchor="middle" class="art__num">${m}</text>`).join('') +
    '<text x="10" y="125" class="art__text art__text--small">Minutes between attempts; after 15 attempts the machine is listed for a person</text>'),

  desk: svg(640, 220, 'A magnifying glass over lines of a script',
    '<rect x="40" y="20" width="360" height="180" class="art__box"/>' +
    [48, 72, 96, 120, 144, 168].map((y, i) => `<line x1="62" y1="${y}" x2="${[320, 250, 355, 200, 300, 230][i]}" y2="${y}" class="art__line"/>`).join('') +
    '<circle cx="390" cy="100" r="74" class="art__lens"/><line x1="332" y1="96" x2="448" y2="96" class="art__bold"/><line x1="444" y1="150" x2="560" y2="208" class="art__handle"/>' +
    '<text x="500" y="60" class="art__num">!</text>'),

  arena: svg(640, 200, 'Two fighters facing each other on a platform, with server and client in step',
    hatch('h-arena') + '<rect x="40" y="160" width="560" height="22" fill="url(#h-arena)" class="art__box"/>' +
    '<g class="art__line"><circle cx="200" cy="70" r="18"/><path d="M200 88v38l-26 34M200 126l24 34M200 98l44-6M200 98l-26 22"/></g>' +
    '<g class="art__bold"><circle cx="440" cy="70" r="18"/><path d="M440 88v38l26 34M440 126l-24 34M440 98l-48 6M440 98l26 22"/></g>' +
    '<path d="M268 40h104" class="art__dash"/><text x="320" y="28" text-anchor="middle" class="art__text art__text--small">same simulation, two machines</text>'),

  press: svg(640, 180, 'A folded newspaper and a pencil',
    '<path d="M110 30h300v130H110z" class="art__box"/><path d="M410 55h60v105h-60" class="art__box"/>' +
    '<line x1="130" y1="58" x2="390" y2="58" class="art__bold"/>' + [82, 98, 114, 130, 146].map((y) => `<line x1="130" y1="${y}" x2="250" y2="${y}" class="art__line"/><line x1="270" y1="${y}" x2="390" y2="${y}" class="art__line"/>`).join('') +
    '<g transform="rotate(38 540 90)"><rect x="480" y="80" width="130" height="18" class="art__box"/><polygon points="610,80 636,89 610,98" class="art__head"/></g>'),
};
