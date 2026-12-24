import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const profile = JSON.parse(await readFile(path.join(root, '_data/homepage.json'), 'utf8'));
const scriptVersion = createHash('sha256').update(await readFile(path.join(root, 'assets/homepage/site.js'))).digest('hex').slice(0, 12);
const styleVersion = createHash('sha256').update(await readFile(path.join(root, 'assets/homepage/site.css'))).digest('hex').slice(0, 12);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const text = esc;
const selected = profile.publications.filter(paper => paper.selected !== false);
const monthYear = (date, month = 'short') => new Date(date).toLocaleDateString('en-US', {month, year: 'numeric', timeZone: 'UTC'});
const updated = `Updated ${monthYear(profile.updated, 'long')}`;
const [, researchSummary] = profile.bio;
const cvAffiliation = profile.affiliations.map((name, index) => `${profile.jobTitles[index]}, ${name}`).join(' · ');
const arrow = '<svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 15 15 5M5 5h10v10"/></svg>';
const icon = name => {
  const paths = {
    email: '<rect x="2" y="4" width="16" height="12" rx="1.5"/><path d="m3 5 7 6 7-6"/>',
    scholar: '<path d="m1 7 9-4 9 4-9 4-9-4Zm4 3v5q5 4 10 0v-5M19 7v8"/>',
    github: '<path d="M7 17c-4 1-4-2-5-2m13 3v-3c0-1-.4-1.8-1-2 3-.3 4-2 4-4 0-1-.3-2-1-3 0-1 0-2-.3-3-1-.3-3 1-3 1a10 10 0 0 0-7 0s-2-1.3-3-1C3.4 4 3.4 5 4 6c-.7 1-1 2-1 3 0 2 1 3.7 4 4-.6.2-1 1-1 2v3"/>',
    document: '<path d="M5 2h7l4 4v12H5V2Zm7 0v5h4M8 11h5M8 14h5"/>',
    linkedin: '<rect x="2" y="2" width="16" height="16" rx="2"/><path d="M6 9v6M6 5.5v.1M10 15V9m0 2c0-3 5-3 5 0v4"/>'
  };
  return `<svg class="icon" viewBox="0 0 20 20" aria-hidden="true">${paths[name]}</svg>`;
};
function external(url, label, className = '') {
  if (!/^https:\/\//.test(url)) throw new Error(`Expected HTTPS URL: ${url}`);
  return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"${className ? ` class="${className}"` : ''}>${label}</a>`;
}
function bibtex(paper) {
  const journal = ['IEEE TMI', 'CMIG', 'IEEE IoT J.', 'NCAA'].includes(paper.venue);
  const fields = {
    title: `{${paper.title}}`,
    author: paper.authors.map(name => { const parts = name.split(' '); return `${parts.pop()}, ${parts.join(' ')}`; }).join(' and '),
    ...(paper.arxiv_id
      ? {eprint: paper.arxiv_id, archivePrefix: 'arXiv'}
      : {[journal ? 'journal' : 'booktitle']: paper.venue_full}),
    year: paper.year,
    ...(paper.volume ? {volume: paper.volume} : {}),
    ...(paper.issue ? {number: paper.issue} : {}),
    ...(paper.pages ? {pages: paper.pages.replace('-', '--')} : {}),
    ...(paper.article_number ? {pages: paper.article_number} : {}),
    ...(paper.doi ? {doi: paper.doi} : {}),
    url: paper.paper_url
  };
  return `@${paper.arxiv_id ? 'misc' : journal ? 'article' : 'inproceedings'}{${paper.id},\n${Object.entries(fields).map(([key, value]) => `  ${key} = {${value}}`).join(',\n')}\n}`;
}
function authors(paper) {
  return paper.authors.map(name => `${name === profile.name ? `<strong>${esc(name)}</strong>` : esc(name)}${paper.equal_contribution_authors?.includes(name) ? '<sup>*</sup>' : ''}${paper.corresponding_authors?.includes(name) ? '<sup>†</sup>' : ''}`).join(', ');
}
function authorRole(paper) {
  const roles = [];
  if (paper.author_role_label) {
    roles.push(text(paper.author_role_label));
  } else if (paper.equal_contribution_authors?.includes(profile.name)) {
    roles.push(text('Co-first author'));
  } else if (paper.first_student_author === profile.name) {
    roles.push(text('First student author'));
  } else if (paper.authors[0] === profile.name) {
    roles.push(text('First author'));
  }
  if (paper.corresponding_authors?.includes(profile.name)) {
    roles.push(text('Corresponding author'));
  }
  return roles.length ? `<p class="author-role">${roles.map(role => `<span class="author-role-label">${role}</span>`).join(' ')}</p>` : '';
}
const authorLegend = () => `<p class="author-legend">${text('Roles refer to Zhihao Tang. * Equal contribution; † Corresponding author.')}</p>`;
function publication(paper, compact = false) {
  const citationId = `citation-${paper.id}`;
  return `<li class="publication" data-category="${esc(paper.category)}" id="${esc(paper.id)}">
    <div class="venue">${paper.arxiv_id
      ? `arXiv Preprint<time class="venue-year preprint-date" datetime="${esc(paper.submitted)}">${monthYear(paper.submitted)}</time>`
      : `<span title="${esc(paper.venue_full)}">${esc(paper.venue)}</span><span class="venue-year">${paper.year}</span>`}</div>
    <div class="publication-body">
      <h3>${external(paper.paper_url, esc(paper.title))}</h3>
      ${authorRole(paper)}
      <p class="authors">${authors(paper)}</p>
      ${compact ? '' : `<p class="paper-summary">${text(paper.description)}</p>
      <div class="paper-links">
        ${external(paper.paper_url, paper.arxiv_id ? 'arXiv' : 'Paper')}
        ${paper.pdf_url ? external(paper.pdf_url, 'PDF') : ''}
        ${paper.code_url ? external(paper.code_url, text('Code')) : ''}
        <button type="button" data-toggle-citation aria-expanded="false" aria-controls="${citationId}">BibTeX</button>
        ${paper.presentation === 'Oral' ? `<span class="paper-distinction">${text('Oral presentation')}</span>` : ''}
      </div>
      <div class="citation-box" id="${citationId}" hidden>
        <pre id="${citationId}-text">${esc(bibtex(paper))}</pre>
        <button type="button" data-copy-citation="${citationId}-text">${text('Copy citation')}</button>
      </div>`}
    </div>
  </li>`;
}
const timeline = (items, education = false) => `<div class="timeline">${items.map(item => `<div class="timeline-item">
  <h3>${text(education ? item.institution : item.organization)}</h3>
  <time>${text(item.date)}</time>
  <p class="role">${text(education ? item.degree : item.role)}</p>
  <p class="detail">${text(education ? item.detail : item.description)}</p>
</div>`).join('\n')}</div>`;
const honors = `<ul class="honors">${profile.honors.map(honor => `<li>${honor.year ? `<time>${esc(honor.year)}</time>` : ''}<span>${text(honor.title)}</span></li>`).join('')}</ul>`;
const news = profile.news.map(item => {
  const paper = profile.publications.find(paper => paper.id === item.paper);
  if (!paper) throw new Error(`Unknown publication in news: ${item.paper}`);
  return `<li><time datetime="${esc(item.date)}">${monthYear(item.date)}</time><span>${external(paper.paper_url, text(item.label))}${text(item.text)}</span></li>`;
}).join('\n');
const description = `${profile.name} · ${profile.focus}. ${researchSummary.split('. ')[0]}.`;
function head(cv = false) {
  const canonical = `${profile.siteUrl}${cv ? '/cv.html' : '/'}`;
  const title = cv ? `Academic CV · ${profile.name}` : `${profile.name} · ${profile.focus}`;
  const person = {'@context':'https://schema.org', '@type':'Person', name:profile.name, alternateName:profile.nameZh, url:profile.siteUrl, image:`${profile.siteUrl}/assets/homepage/portrait.jpg`, email:`mailto:${profile.email}`, sameAs:[profile.scholar, profile.github, profile.linkedin], jobTitle:profile.jobTitles, affiliation:profile.affiliations.map(name => ({'@type':'Organization', name})), knowsAbout:[profile.focus, 'Computational pathology', 'Medical image analysis', 'Large language models']};
  return `<meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#fcfbf8">
  <meta name="author" content="Zhihao Tang">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="profile">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${profile.siteUrl}/assets/homepage/portrait.jpg">
  <meta name="twitter:card" content="summary">
  <link rel="icon" href="/assets/homepage/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/homepage/site.css?v=${styleVersion}">
  <script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>
  <script defer src="/assets/homepage/site.js?v=${scriptVersion}"></script>`;
}

const html = `<!doctype html>
<html lang="en">
<head>${head()}</head>
<body>
  <a class="skip-link" href="#main">${text('Skip to content')}</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="wordmark" href="/" aria-label="Zhihao Tang home">Zhihao Tang<span>.</span></a>
      <div class="header-right">
        <nav class="navigation" aria-label="Main navigation">
          <a href="#about">${text('About')}</a><a href="#news">News</a><a href="#publications">${text('Publications')}</a><a href="#experience">${text('Experience')}</a>
        </nav>
      </div>
    </div>
  </header>
  <div class="shell page-grid">
    <aside class="profile" aria-label="Profile">
      <img class="portrait" src="/assets/homepage/portrait.jpg" alt="Portrait of Zhihao Tang" width="198" height="224" fetchpriority="high">
      <h1>${esc(profile.name)}</h1>
      <p class="name-zh" lang="zh-CN">${esc(profile.nameZh)}</p>
      <p class="profile-focus">${text(profile.focus)}</p>
      <p class="profile-place">${text('Beijing, China')}</p>
      <div class="profile-links">
        <a class="email-link" href="mailto:${esc(profile.email)}">${icon('email')}${esc(profile.email)}</a>
        ${external(profile.scholar, `${icon('scholar')}Google Scholar`)}
        ${external(profile.github, `${icon('github')}GitHub`)}
        ${external(profile.linkedin, `${icon('linkedin')}LinkedIn`)}
        <a class="cv-link" href="/cv.html">${icon('document')}${text('Curriculum vitae')}${arrow}</a>
      </div>
      <p class="profile-note">${text('What evidence would change the diagnosis?')}</p>
    </aside>
    <main id="main">
      <section class="section intro" id="about" aria-labelledby="about-heading">
        <p class="eyebrow">${text('Research / About')}</p>
        <h2 id="about-heading">Trustworthy &amp; <em>verifiable</em><br>medical AI.</h2>
        <div class="bio">${profile.bio.map(paragraph => `<p>${text(paragraph)}</p>`).join('')}</div>
        <ul class="research-list">${profile.research.map(area => `<li><h3>${text(area.title)}</h3><p>${text(area.description)}</p></li>`).join('')}</ul>
      </section>
      <section class="section" id="news" aria-labelledby="news-heading">
        <div class="section-heading"><h2 id="news-heading">News</h2></div>
        <ul class="honors news">${news}</ul>
      </section>
      <section class="section" id="publications" aria-labelledby="publications-heading">
        <div class="section-heading"><h2 id="publications-heading">${text('Selected publications')}</h2>${external(profile.scholar, `${text('Google Scholar')}${arrow}`, 'text-link')}</div>
        <div class="publication-tools">
          <div class="filters" role="group" aria-label="Filter publications">
            <button class="filter" type="button" data-filter="all" aria-pressed="true">${text('All')}</button>
            <button class="filter" type="button" data-filter="language" aria-pressed="false">${text('Language models')}</button>
            <button class="filter" type="button" data-filter="medical" aria-pressed="false">${text('Medical AI')}</button>
          </div>
          <span class="publication-count"><span data-publication-count>${selected.length}</span> ${text('papers')}</span>
        </div>
        <ol class="publication-list">${selected.map(paper => publication(paper)).join('\n')}</ol>
        ${authorLegend()}
      </section>
      <section class="section" id="experience" aria-labelledby="experience-heading">
        <div class="section-heading"><h2 id="experience-heading">${text('Research experience')}</h2></div>
        ${timeline(profile.experience)}
      </section>
      <section class="section" id="education" aria-labelledby="education-heading">
        <div class="section-heading"><h2 id="education-heading">${text('Education')}</h2></div>
        ${timeline(profile.education, true)}
      </section>
      <section class="section" id="honors" aria-labelledby="honors-heading">
        <div class="section-heading"><h2 id="honors-heading">${text('Selected honors')}</h2></div>
        ${honors}
      </section>
      <section class="section contact" id="contact" aria-labelledby="contact-heading">
        <div class="section-heading"><h2 id="contact-heading">${text('Get in touch')}</h2></div>
        <p>${text('For research conversations and collaborations, please feel free to email me.')}</p>
        <a class="contact-email" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>
      </section>
    </main>
  </div>
  <footer class="site-footer"><div class="shell footer-inner"><span>© ${profile.updated.slice(0, 4)} ${esc(profile.name)}</span><span>${text(updated)} &nbsp; · &nbsp; ${external(`${profile.github}/t-zhihao.github.io`, text('Source on GitHub'))}</span></div></footer>
  <div class="live-message" id="live-message" role="status" aria-live="polite"></div>
</body>
</html>
`;
const cv = `<!doctype html>
<html lang="en">
<head>${head(true)}</head>
<body class="cv-body">
  <main class="cv-page">
    <nav class="cv-actions" aria-label="CV actions"><a href="/">← ${text('Back to homepage')}</a><button type="button" data-print>${text('Print / Save PDF')}</button></nav>
    <h1>${esc(profile.name)}<span class="cv-name-secondary" lang="zh-CN">${esc(profile.nameZh)}</span></h1>
    <div class="cv-affiliation">${text(cvAffiliation)} (TGT)</div>
    <div class="cv-contact"><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a> &nbsp; · &nbsp; <a href="${profile.siteUrl}">t-zhihao.github.io</a> &nbsp; · &nbsp; ${external(profile.scholar, 'Google Scholar')}</div>
    <section><h2>${text('Research interests')}</h2><div class="bio"><p>${text(researchSummary)}</p></div></section>
    <section><h2>${text('Education')}</h2>${timeline(profile.education, true)}</section>
    <section><h2>${text('Research experience')}</h2>${timeline(profile.experience)}</section>
    <section class="cv-publications"><h2>Publications and preprints</h2><ol class="publication-list">${profile.publications.map(paper => publication(paper, true)).join('\n')}</ol>${authorLegend()}</section>
    <section><h2>${text('Selected honors')}</h2>${honors}</section>
    <footer class="cv-updated">${text(updated)}</footer>
  </main>
</body></html>
`;
if (!profile.publications.length) throw new Error('Add verified publications before building the homepage.');
if (new Set(profile.publications.map(paper => paper.id)).size !== profile.publications.length) throw new Error('Publication IDs must be unique.');
await writeFile(path.join(root, 'index.html'), html.replace(/[\t ]+$/gm, ''));
await writeFile(path.join(root, 'cv.html'), cv.replace(/[\t ]+$/gm, ''));
console.log(`Built homepage with ${selected.length} selected papers and CV with ${profile.publications.length} papers.`);
const redirects = [
  ['_pages/about.md', 'About', '/about/', '/', ['/about.html']],
  ['_pages/publications.html', 'Publications', '/publications/', '/#publications', []],
  ['_pages/cv.md', 'CV', '/cv/', '/cv.html', ['/resume']],
  ['_pages/cv-json.md', 'CV', '/cv-json/', '/cv.html', ['/resume-json']]
];
for (const [file, title, permalink, target, aliases] of redirects) {
  await writeFile(path.join(root, file), `---\nlayout: null\ntitle: ${title}\npermalink: ${permalink}\nredirect_to: "${target}"\nsitemap: false\n${aliases.length ? `redirect_from:\n${aliases.map(alias => `  - ${alias}`).join('\n')}\n` : ''}---\n`);
}
