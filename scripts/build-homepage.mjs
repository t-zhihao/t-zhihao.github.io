import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const profile = JSON.parse(await readFile(path.join(root, '_data/homepage.json'), 'utf8'));
const styleVersion = createHash('sha256').update(await readFile(path.join(root, 'assets/homepage/site.css'))).digest('hex').slice(0, 12);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const text = value => typeof value === 'string' ? esc(value) : `<span data-lang="en" lang="en">${esc(value.en)}</span><span data-lang="zh" lang="zh-CN">${esc(value.zh)}</span>`;
const pair = (en, zh) => text({en, zh});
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
  const journal = ['IEEE TMI', 'CMIG'].includes(paper.venue);
  const fields = {
    title: `{${paper.title}}`,
    author: paper.authors.map(name => { const parts = name.split(' '); return `${parts.pop()}, ${parts.join(' ')}`; }).join(' and '),
    [journal ? 'journal' : 'booktitle']: paper.venue_full,
    year: paper.year,
    ...(paper.volume ? {volume: paper.volume} : {}),
    ...(paper.issue ? {number: paper.issue} : {}),
    ...(paper.pages ? {pages: paper.pages.replace('-', '--')} : {}),
    ...(paper.article_number ? {pages: paper.article_number} : {}),
    ...(paper.doi ? {doi: paper.doi} : {}),
    url: paper.paper_url
  };
  return `@${journal ? 'article' : 'inproceedings'}{${paper.id},\n${Object.entries(fields).map(([key, value]) => `  ${key} = {${value}}`).join(',\n')}\n}`;
}
function authors(paper) {
  return paper.authors.map(name => `${name === profile.name ? `<strong>${esc(name)}</strong>` : esc(name)}${paper.equal_contribution_authors?.includes(name) ? '<sup>*</sup>' : ''}${paper.corresponding_authors?.includes(name) ? '<sup>†</sup>' : ''}`).join(', ');
}
function authorRole(paper) {
  const roles = [];
  if (paper.author_role_label) {
    roles.push(text(paper.author_role_label));
  } else if (paper.equal_contribution_authors?.includes(profile.name)) {
    roles.push(pair('Co-first author', '共同第一作者'));
  } else if (paper.first_student_author === profile.name) {
    roles.push(pair('First student author', '第一学生作者'));
  } else if (paper.authors[0] === profile.name) {
    roles.push(pair('First author', '第一作者'));
  }
  if (paper.corresponding_authors?.includes(profile.name)) {
    roles.push(pair('Corresponding author', '通讯作者'));
  }
  return roles.length ? `<p class="author-role">${roles.map(role => `<span class="author-role-label">${role}</span>`).join(' ')}</p>` : '';
}
const authorLegend = () => `<p class="author-legend">${pair('Roles refer to Zhihao Tang. * Equal contribution; † Corresponding author.', '加粗为本人姓名；* 表示同等贡献；† 表示通讯作者。')}</p>`;
function publication(paper, compact = false) {
  const citationId = `citation-${paper.id}`;
  return `<li class="publication" data-category="${esc(paper.category)}" id="${esc(paper.id)}">
    <div class="venue">${esc(paper.venue)}<span class="venue-year">${paper.year}</span></div>
    <div class="publication-body">
      <h3>${external(paper.paper_url, esc(paper.title))}</h3>
      ${authorRole(paper)}
      <p class="authors">${authors(paper)}</p>
      ${compact ? '' : `<p class="paper-summary">${text(paper.description)}</p>
      <div class="paper-links">
        ${external(paper.paper_url, pair('Paper', '论文'))}
        ${paper.pdf_url ? external(paper.pdf_url, 'PDF') : ''}
        ${paper.code_url ? external(paper.code_url, pair('Code', '代码')) : ''}
        <button type="button" data-toggle-citation aria-expanded="false" aria-controls="${citationId}">BibTeX</button>
        ${paper.presentation === 'Oral' ? `<span class="paper-distinction">${pair('Oral presentation', '口头报告')}</span>` : ''}
      </div>
      <div class="citation-box" id="${citationId}" hidden>
        <pre id="${citationId}-text">${esc(bibtex(paper))}</pre>
        <button type="button" data-copy-citation="${citationId}-text">${pair('Copy citation', '复制引用')}</button>
      </div>`}
    </div>
  </li>`;
}
const timeline = (items, education = false) => `<div class="timeline">${items.map(item => `<div class="timeline-item">
  <h3>${text(education ? item.institution : item.organization)}</h3>
  <time>${text({en: item.date, zh: item.dateZh ?? item.date})}</time>
  <p class="role">${text(education ? item.degree : item.role)}</p>
  <p class="detail">${text(education ? item.detail : item.description)}</p>
</div>`).join('\n')}</div>`;
const honors = `<ul class="honors">${profile.honors.map(honor => `<li><time>${esc(honor.year)}</time><span>${text(honor.title)}</span></li>`).join('')}</ul>`;
const description = 'Zhihao Tang — research in trustworthy multimodal AI, computational pathology, generative medical imaging, and reliable language models.';
function head(cv = false) {
  const canonical = `${profile.siteUrl}${cv ? '/cv.html' : '/'}`;
  const person = {'@context':'https://schema.org', '@type':'Person', name:profile.name, alternateName:profile.nameZh, url:profile.siteUrl, image:`${profile.siteUrl}/assets/homepage/portrait.jpg`, email:`mailto:${profile.email}`, sameAs:[profile.scholar, profile.github, profile.linkedin], knowsAbout:['Trustworthy artificial intelligence', 'Computational pathology', 'Medical image analysis', 'Large language models']};
  return `<meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${cv ? 'Academic CV' : 'Zhihao Tang'} · ${cv ? 'Zhihao Tang' : 'Trustworthy Multimodal AI'}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#fcfbf8">
  <meta name="author" content="Zhihao Tang">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="profile">
  <meta property="og:title" content="Zhihao Tang · Trustworthy Multimodal AI">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${profile.siteUrl}/assets/homepage/portrait.jpg">
  <meta name="twitter:card" content="summary">
  <link rel="icon" href="/assets/homepage/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/homepage/site.css?v=${styleVersion}">
  <script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>
  <script defer src="/assets/homepage/site.js"></script>`;
}

const html = `<!doctype html>
<html lang="en">
<head>${head()}</head>
<body>
  <a class="skip-link" href="#main">${pair('Skip to content', '跳转到正文')}</a>
  <header class="site-header">
    <div class="shell header-inner">
      <a class="wordmark" href="/" aria-label="Zhihao Tang home">Zhihao Tang<span>.</span></a>
      <div class="header-right">
        <nav class="navigation" aria-label="Main navigation" data-label-en="Main navigation" data-label-zh="主导航">
          <a href="#about">${pair('About', '简介')}</a><a href="#publications">${pair('Publications', '论文')}</a><a href="#experience">${pair('Experience', '经历')}</a>
        </nav>
        <div class="language-switch" role="group" aria-label="Language / 语言">
          <button type="button" data-set-language="en" aria-pressed="true" aria-label="View in English">EN</button>
          <button type="button" data-set-language="zh" aria-pressed="false" aria-label="切换为中文">中</button>
        </div>
      </div>
    </div>
  </header>
  <div class="shell page-grid">
    <aside class="profile" aria-label="Profile" data-label-en="Profile" data-label-zh="个人信息">
      <img class="portrait" src="/assets/homepage/portrait.jpg" alt="Portrait of Zhihao Tang" width="198" height="224" fetchpriority="high">
      <h1>${esc(profile.name)}</h1>
      <p class="name-zh" lang="zh-CN">${esc(profile.nameZh)}</p>
      <p class="profile-focus">${text(profile.focus)}</p>
      <p class="profile-place">${pair('Beijing, China', '中国 · 北京')}</p>
      <div class="profile-links">
        <a class="email-link" href="mailto:${esc(profile.email)}">${icon('email')}${esc(profile.email)}</a>
        ${external(profile.scholar, `${icon('scholar')}Google Scholar`)}
        ${external(profile.github, `${icon('github')}GitHub`)}
        ${external(profile.linkedin, `${icon('linkedin')}LinkedIn`)}
        <a class="cv-link" href="/cv.html">${icon('document')}${pair('Curriculum vitae', '学术简历')}${arrow}</a>
      </div>
      <p class="profile-note">${pair('Reliable models. Meaningful applications.', '关注模型可靠性与实际应用。')}</p>
    </aside>
    <main id="main">
      <section class="section intro" id="about" aria-labelledby="about-heading">
        <p class="eyebrow">${pair('Research / About', '个人简介')}</p>
        <h2 id="about-heading"><span data-lang="en" lang="en">Towards <em>trustworthy</em><br>multimodal intelligence.</span><span data-lang="zh" lang="zh-CN"><em>可信</em>多模态智能</span></h2>
        <div class="bio">${profile.bio.map(paragraph => `<p>${text(paragraph)}</p>`).join('')}</div>
        <ul class="research-list">${profile.research.map(area => `<li><h3>${text(area.title)}</h3><p>${text(area.description)}</p></li>`).join('')}</ul>
      </section>
      <section class="section" id="publications" aria-labelledby="publications-heading">
        <div class="section-heading"><h2 id="publications-heading">${pair('Selected publications', '代表论文')}</h2>${external(profile.scholar, `${pair('Google Scholar', '全部论文')}${arrow}`, 'text-link')}</div>
        <div class="publication-tools">
          <div class="filters" role="group" aria-label="Filter publications" data-label-en="Filter publications" data-label-zh="论文分类">
            <button class="filter" type="button" data-filter="all" aria-pressed="true">${pair('All', '全部')}</button>
            <button class="filter" type="button" data-filter="language" aria-pressed="false">${pair('Language models', '语言模型')}</button>
            <button class="filter" type="button" data-filter="medical" aria-pressed="false">${pair('Medical AI', '医学 AI')}</button>
          </div>
          <span class="publication-count"><span data-publication-count>${profile.publications.length}</span> ${pair('papers', '篇论文')}</span>
        </div>
        <ol class="publication-list">${profile.publications.map(paper => publication(paper)).join('\n')}</ol>
        ${authorLegend()}
      </section>
      <section class="section" id="experience" aria-labelledby="experience-heading">
        <div class="section-heading"><h2 id="experience-heading">${pair('Research experience', '实习经历')}</h2></div>
        ${timeline(profile.experience)}
      </section>
      <section class="section" id="education" aria-labelledby="education-heading">
        <div class="section-heading"><h2 id="education-heading">${pair('Education', '教育经历')}</h2></div>
        ${timeline(profile.education, true)}
      </section>
      <section class="section" id="honors" aria-labelledby="honors-heading">
        <div class="section-heading"><h2 id="honors-heading">${pair('Selected honors', '奖励与荣誉')}</h2></div>
        ${honors}
      </section>
      <section class="section contact" id="contact" aria-labelledby="contact-heading">
        <div class="section-heading"><h2 id="contact-heading">${pair('Get in touch', '联系我')}</h2></div>
        <p>${pair('For research conversations and collaborations, please feel free to email me.', '欢迎来信交流研究、探讨合作。')}</p>
        <a class="contact-email" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>
      </section>
    </main>
  </div>
  <footer class="site-footer"><div class="shell footer-inner"><span>© ${profile.updated.slice(0, 4)} ${esc(profile.name)}</span><span>${pair('Updated September 2026', '更新于 2026 年 9 月')} &nbsp; · &nbsp; ${external(`${profile.github}/t-zhihao.github.io`, pair('Source on GitHub', 'GitHub 源码'))}</span></div></footer>
  <div class="live-message" id="live-message" role="status" aria-live="polite"></div>
</body>
</html>
`;
const cv = `<!doctype html>
<html lang="en">
<head>${head(true)}</head>
<body class="cv-body">
  <main class="cv-page">
    <nav class="cv-actions" aria-label="CV actions"><a href="/">← ${pair('Back to homepage', '返回主页')}</a><button type="button" data-print>${pair('Print / Save PDF', '打印 / 保存 PDF')}</button><div class="language-switch" role="group" aria-label="Language / 语言"><button type="button" data-set-language="en" aria-pressed="true">EN</button><button type="button" data-set-language="zh" aria-pressed="false">中</button></div></nav>
    <h1><span data-lang="en" lang="en">${esc(profile.name)}<span class="cv-name-secondary" lang="zh-CN">${esc(profile.nameZh)}</span></span><span data-lang="zh" lang="zh-CN">${esc(profile.nameZh)}<span class="cv-name-secondary" lang="en">${esc(profile.name)}</span></span></h1>
    <div class="cv-contact"><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a> &nbsp; · &nbsp; <a href="${profile.siteUrl}">t-zhihao.github.io</a> &nbsp; · &nbsp; ${external(profile.scholar, 'Google Scholar')}</div>
    <section><h2>${pair('Research interests', '研究方向')}</h2><div class="bio"><p>${text(profile.bio[0])}</p></div></section>
    <section><h2>${pair('Education', '教育经历')}</h2>${timeline(profile.education, true)}</section>
    <section><h2>${pair('Research experience', '实习经历')}</h2>${timeline(profile.experience)}</section>
    <section class="cv-publications"><h2>${pair('Selected publications', '代表论文')}</h2><ol class="publication-list">${profile.publications.map(paper => publication(paper, true)).join('\n')}</ol>${authorLegend()}</section>
    <section><h2>${pair('Selected honors', '奖励与荣誉')}</h2>${honors}</section>
  </main>
</body></html>
`;
if (!profile.publications.length) throw new Error('Add verified publications before building the homepage.');
if (new Set(profile.publications.map(paper => paper.id)).size !== profile.publications.length) throw new Error('Publication IDs must be unique.');
await writeFile(path.join(root, 'index.html'), html.replace(/[\t ]+$/gm, ''));
await writeFile(path.join(root, 'cv.html'), cv.replace(/[\t ]+$/gm, ''));
console.log(`Built homepage and CV with ${profile.publications.length} verified publications.`);
const redirects = [
  ['_pages/about.md', 'About', '/about/', '/', ['/about.html']],
  ['_pages/publications.html', 'Publications', '/publications/', '/#publications', []],
  ['_pages/cv.md', 'CV', '/cv/', '/cv.html', ['/resume']],
  ['_pages/cv-json.md', 'CV', '/cv-json/', '/cv.html', ['/resume-json']]
];
for (const [file, title, permalink, target, aliases] of redirects) {
  await writeFile(path.join(root, file), `---\nlayout: null\ntitle: ${title}\npermalink: ${permalink}\nredirect_to: "${target}"\nsitemap: false\n${aliases.length ? `redirect_from:\n${aliases.map(alias => `  - ${alias}`).join('\n')}\n` : ''}---\n`);
}
