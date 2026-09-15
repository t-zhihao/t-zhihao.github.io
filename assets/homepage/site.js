(() => {
  const root = document.documentElement;
  root.classList.add('enhanced');
  const languageButtons = document.querySelectorAll('[data-set-language]');
  const liveMessage = document.querySelector('#live-message');
  const savedLanguage = (() => {
    try { return localStorage.getItem('zhihao-homepage-language'); } catch { return null; }
  })();

  function setLanguage(language) {
    const chinese = language === 'zh';
    root.lang = chinese ? 'zh-CN' : 'en';
    languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.setLanguage === language)));
    document.title = document.body.classList.contains('cv-body')
      ? (chinese ? '学术简历 · 唐志豪' : 'Academic CV · Zhihao Tang')
      : (chinese ? '唐志豪 · 可信多模态人工智能' : 'Zhihao Tang · Trustworthy Multimodal AI');
    document.querySelectorAll('[data-label-en]').forEach(element => {
      element.setAttribute('aria-label', chinese ? element.dataset.labelZh : element.dataset.labelEn);
    });
    document.querySelectorAll('[data-copy-state]').forEach(button => {
      button.textContent = button.dataset.copyState === 'copied'
        ? (chinese ? '已复制' : 'Copied')
        : (chinese ? '请复制选中文字' : 'Copy selected text');
    });
    try { localStorage.setItem('zhihao-homepage-language', language); } catch { /* Language switching still works without storage. */ }
  }
  languageButtons.forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.setLanguage)));
  if (savedLanguage === 'zh' || savedLanguage === 'en') setLanguage(savedLanguage);
  if (location.hash === '#zh') setLanguage('zh');

  const filters = document.querySelectorAll('[data-filter]');
  const publications = [...document.querySelectorAll('.publication[data-category]')];
  filters.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let count = 0;
    publications.forEach(item => {
      const visible = filter === 'all' || item.dataset.category.split(' ').includes(filter);
      item.hidden = !visible;
      if (visible) count += 1;
    });
    document.querySelectorAll('[data-publication-count]').forEach(element => { element.textContent = count; });
    if (liveMessage) liveMessage.textContent = root.lang === 'zh-CN' ? `显示 ${count} 篇论文` : `Showing ${count} publications`;
  }));

  document.querySelectorAll('[data-toggle-citation]').forEach(button => {
    button.addEventListener('click', () => {
      const citation = document.getElementById(button.getAttribute('aria-controls'));
      const expanded = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(expanded));
      citation.hidden = !expanded;
    });
  });
  document.querySelectorAll('[data-copy-citation]').forEach(button => {
    button.addEventListener('click', async () => {
      const source = document.getElementById(button.dataset.copyCitation);
      try {
        await navigator.clipboard.writeText(source.textContent);
        if (liveMessage) liveMessage.textContent = root.lang === 'zh-CN' ? '引用已复制' : 'Citation copied';
        button.dataset.copyState = 'copied';
        button.textContent = root.lang === 'zh-CN' ? '已复制' : 'Copied';
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(source);
        selection.removeAllRanges();
        selection.addRange(range);
        if (liveMessage) liveMessage.textContent = root.lang === 'zh-CN' ? '请复制选中的引用文本' : 'Select and copy the citation text';
        button.dataset.copyState = 'manual';
        button.textContent = root.lang === 'zh-CN' ? '请复制选中文字' : 'Copy selected text';
      }
    });
  });
  document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
  if ('IntersectionObserver' in window) {
    const navLinks = [...document.querySelectorAll('.navigation a[href^="#"]')];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-15% 0px -65% 0px' });
    navLinks.forEach(link => {
      const section = document.querySelector(link.hash);
      if (section) observer.observe(section);
    });
  }
})();
