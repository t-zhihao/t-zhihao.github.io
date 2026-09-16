(() => {
  const root = document.documentElement;
  root.classList.add('enhanced');
  root.lang = 'en';
  const liveMessage = document.querySelector('#live-message');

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
    if (liveMessage) liveMessage.textContent = `Showing ${count} publications`;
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
        if (liveMessage) liveMessage.textContent = 'Citation copied';
        button.dataset.copyState = 'copied';
        button.textContent = 'Copied';
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(source);
        selection.removeAllRanges();
        selection.addRange(range);
        if (liveMessage) liveMessage.textContent = 'Select and copy the citation text';
        button.dataset.copyState = 'manual';
        button.textContent = 'Copy selected text';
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
