(() => {
  'use strict';
  const key = 'biotechvision-analytics-v1';
  const maxAge = 180 * 86400000;
  let choice;
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (stored && ['allow', 'decline'].includes(stored.choice) &&
        Number.isFinite(stored.at) && Date.now() - stored.at < maxAge) choice = stored.choice;
  } catch { /* Storage may be unavailable; stay opted out. */ }

  function enable() {
    if (document.getElementById('bv-cloudflare-beacon') ||
        location.hostname !== 'biotechvision.co.uk' || location.search) return;
    const beacon = document.createElement('script');
    beacon.id = 'bv-cloudflare-beacon';
    beacon.type = 'module';
    beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    beacon.setAttribute('data-cf-beacon', '{"token":"421193da040f4f66be8a24ccac06fe99"}');
    document.body.append(beacon);
  }

  const pref = document.getElementById('analytics-controls');
  const section = document.createElement('section');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  status.className = 'analytics-status';
  const makeButton = (label, value) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', () => {
      const wasAllowed = choice === 'allow';
      try {
        localStorage.setItem(key, JSON.stringify({choice: value, at: Date.now()}));
      } catch {
        status.textContent = 'Your browser did not save the preference. Analytics stays off for new pages.';
        return;
      }
      choice = value;
      if (value === 'allow') enable();
      if (pref) updateStatus(); else section.remove();
      if (value === 'decline' && wasAllowed) location.reload();
    });
    return b;
  };
  function updateStatus() {
    status.textContent = choice === 'allow' ? 'Analytics is allowed on this browser.' : 'Analytics is off on this browser.';
  }
  const actions = document.createElement('div');
  actions.className = 'analytics-actions';
  actions.append(makeButton('Allow analytics', 'allow'), makeButton('No thanks', 'decline'));
  if (pref) {
    updateStatus();
    pref.append(status, actions);
  } else if (!choice) {
    section.className = 'analytics-prompt';
    section.setAttribute('aria-labelledby', 'analytics-prompt-title');
    const heading = document.createElement('h2');
    heading.id = 'analytics-prompt-title';
    heading.textContent = 'Optional analytics';
    const message = document.createElement('p');
    message.append('Help us see which pages are useful. Cloudflare analytics uses no analytics cookies. ');
    const link = document.createElement('a');
    link.href = '/privacy.html#analytics';
    link.textContent = 'Privacy and choices';
    message.append(link);
    section.append(heading, message, actions, status);
    document.body.append(section);
  }
  if (choice === 'allow') enable();
})();
