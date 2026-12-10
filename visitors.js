(() => {
  const config = window.SITE_CONFIG || {}, visitors = document.querySelector('#visitors');
  const toggleVisitors = document.querySelector('#toggle-visitors');
  toggleVisitors.addEventListener('click', () => {
    const collapsed = visitors.classList.toggle('is-collapsed');
    document.querySelector('#visitor-body').hidden = collapsed;
    toggleVisitors.textContent = collapsed ? '+' : '−';
    toggleVisitors.setAttribute('aria-expanded', String(!collapsed));
    toggleVisitors.setAttribute('aria-label', collapsed ? 'Expand visitor map' : 'Collapse visitor map');
    if (!collapsed) window.dispatchEvent(new Event('resize'));
  });
  const widget = document.querySelector('#visitor-widget');
  const status = document.querySelector('#visitor-status');
  const ready = new MutationObserver(() => {
    const inner = widget.querySelector('.mmvst_inner');
    if ((inner && getComputedStyle(inner).display !== 'none') || widget.querySelector('#mapmyvisitors-widget')) { status.hidden = true; ready.disconnect(); }
  });
  ready.observe(widget, {childList:true, subtree:true, attributes:true, attributeFilter:['style']});
  // Link to the provider's real public country/city statistics, discovered from this widget.
  const details = document.querySelector('#visitor-details');
  const statsObserver = new MutationObserver(() => {
    const nativeLink = widget.querySelector('a[href]');
    if (!nativeLink) return;
    try {
      const url = new URL(nativeLink.href);
      if (url.hostname === 'mapmyvisitors.com' && url.pathname.startsWith('/web/')) {
        url.protocol = 'https:';
        details.href = url.href; details.hidden = false;
        nativeLink.target = '_blank'; nativeLink.rel = 'noopener noreferrer';
        if (nativeLink.href !== url.href) nativeLink.href = url.href;
        statsObserver.disconnect();
      }
    } catch {}
  });
  statsObserver.observe(widget, {childList:true, subtree:true, attributes:true, attributeFilter:['href']});

  if (config.visitorWidgetScript) {
    try {
      const url = new URL(config.visitorWidgetScript);
      if (url.protocol === 'https:' && url.hostname === 'mapmyvisitors.com' && ['/map.js', '/globe.js'].includes(url.pathname) && url.searchParams.get('d')) {
        const script = document.createElement('script'); script.id = url.pathname === '/globe.js' ? 'mmvst_globe' : 'mapmyvisitors'; script.src = url.href; script.async = true;
        visitors.hidden = false;
        setTimeout(() => {
          if (!status.hidden) status.textContent = 'Visitor map is temporarily unavailable.';
        }, 12000);
        script.addEventListener('error', () => { document.querySelector('#visitor-status').textContent = 'Visitor map is temporarily unavailable.'; });
        document.querySelector('#visitor-widget').appendChild(script);
      }
    } catch {}
  } else if (config.visitorMapImage && config.visitorMapLink) {
    try {
      const image = new URL(config.visitorMapImage), link = new URL(config.visitorMapLink);
      if (image.protocol === 'https:' && link.protocol === 'https:') {
        const map = document.querySelector('#visitor-map'); map.addEventListener('load', () => { visitors.hidden = false; });
        map.src = image.href; document.querySelector('#visitor-link').href = link.href;
      }
    } catch {}
  }
})();
