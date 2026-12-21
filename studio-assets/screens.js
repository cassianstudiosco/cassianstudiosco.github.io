(() => {
  const mount = document.querySelector('[data-apple-id]');
  const id = mount.dataset.appleId;
  const name = document.querySelector('h1').textContent;
  const seen = new Set();
  const supplied = [...mount.querySelectorAll('img')];
  supplied.forEach(img => {
    const hide = () => img.closest('a').remove();
    img.addEventListener('error', hide);
    if (img.complete && !img.naturalWidth) hide();
  });
  function add(url, label, kind) {
    if (!url || seen.has(url) || !/^https:\/\/[^/]+\.mzstatic\.com\//i.test(url)) return;
    seen.add(url);
    const link = document.createElement('a');
    link.href = url;
    link.className = kind;
    const img = new Image();
    img.alt = name + ' ' + label;
    img.loading = 'lazy';
    img.onerror = () => link.remove();
    img.src = url;
    link.append(img);
    mount.append(link);
  }
  window.showAppImages = data => {
    const app = data.results.find(row => String(row.trackId) === id);
    if (!app) return;
    if (!mount.dataset.localIcon) add(app.artworkUrl512 || app.artworkUrl100, 'app icon', 'store-icon');
    for (const [key, device] of [['screenshotUrls','iPhone'],['ipadScreenshotUrls','iPad']]) {
      if (mount.hasAttribute('data-keep')) continue;
      if (device === 'iPhone' && supplied.length && app[key]?.length) supplied.forEach(img=>img.closest('a')?.remove());
      (app[key] || []).forEach((url,i) => add(url, device + ' screenshot ' + (i+1), device === 'iPad' ? 'wide' : 'phone'));
    }
  };
  const request = document.createElement('script');
  request.src = 'https://itunes.apple.com/lookup?country=us&id=' + encodeURIComponent(id) + '&callback=showAppImages';
  document.head.append(request);
})();