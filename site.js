(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const theme = $('#theme');
  function setTheme(value) {
    root.dataset.theme = value;
    theme.setAttribute('aria-pressed', String(value === 'dark'));
  }
  setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
  theme.onclick = () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  };
  all('dialog').forEach(dialog => {
    $('.close', dialog).onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  });

  const bib = $('#bibliography');
  const pre = $('pre', bib);
  const feedback = $('#feedback');
  all('.cite').forEach(button => {
    button.onclick = () => {
      pre.textContent = $('template', button.closest('article')).content.textContent;
      feedback.textContent = '';
      bib.showModal();
      pre.scrollTop = 0;
    };
  });
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent);
      feedback.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = 'Citation selected. Press Ctrl+C or ⌘C to copy.';
    }
  };

  if ($('#print-cv')) {
    $('#print-cv').onclick = () => window.print();
    return;
  }
  const form = $('#filters');
  const papers = all('.pub-item');
  const modes = all('[data-mode]');
  let mode = 'all';
  const filters = all('#filters select');
  function update() {
    modes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    let count = 0;
    for (const paper of papers) {
      paper.hidden = (mode === 'selected' && paper.dataset.selected !== '1') ||
        filters.some(f => f.value && paper.dataset[f.name] !== f.value);
      if (!paper.hidden) count++;
    }
    $('#results').textContent = count + (count === 1 ? ' paper' : ' papers');
    $('#empty').hidden = count !== 0;
    $('#clear').hidden = mode === 'all' && filters.every(f => !f.value);
  }
  function reset() {
    mode = 'all';
    filters.forEach(f => { f.value = ''; });
    update();
  }
  form.hidden = false;
  form.onchange = update;
  form.onreset = event => { event.preventDefault(); reset(); };
  modes.forEach(button => {
    button.onclick = () => { mode = button.dataset.mode; update(); };
  });
  $('#show-all').onclick = reset;
  update();

  function reveal(hash) {
    if (hash === '#travels') $('#travels').open = true;
    if (hash === '#publication') reset();
    const paper = papers.find(p => '#' + p.id === hash);
    if (paper && paper.hidden) reset();
  }
  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (anchor) reveal(anchor.hash);
  });
  window.addEventListener('hashchange', () => reveal(location.hash));
  reveal(location.hash);

  const viewer = $('#lightbox');
  const image = $('img', viewer);
  all('.fig,.gallery button').forEach(button => {
    button.onclick = () => {
      const original = $('img', button);
      image.classList.remove('zoom');
      image.src = original.src;
      image.alt = original.alt;
      $('#caption').textContent = original.alt;
      viewer.showModal();
    };
  });
  image.onclick = () => image.classList.toggle('zoom');

  const quick = $('#quick');
  const search = $('input', quick);
  const results = $('#matches');
  const shortcuts = all('main section[id],#travels,.pub-item').map(el => ({
    href: '#' + el.id,
    label: el.id === 'about' ? 'About Zhenhua Tang' : $('h2,h3', el).textContent
  }));
  shortcuts.push({ href: 'cv.html', label: 'Curriculum vitae' });
  function refresh() {
    results.replaceChildren();
    for (const entry of shortcuts) {
      if (!entry.label.toLowerCase().includes(search.value.trim().toLowerCase())) continue;
      const link = document.createElement('a');
      link.href = entry.href;
      link.textContent = entry.label;
      link.onclick = () => quick.close();
      results.append(link);
    }
    if (!results.children.length) results.textContent = 'No matching sections or papers.';
  }
  search.oninput = refresh;
  search.onkeydown = event => {
    if (event.key === 'Enter') $('a', results)?.click();
  };
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    if (quick.open) return quick.close();
    if ($('dialog[open]')) return;
    search.value = '';
    refresh();
    quick.showModal();
    search.focus();
  });
})();
