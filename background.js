chrome.runtime.onInstalled.addListener((details) => {
  chrome.runtime.setUninstallURL('https://example.com/healthguard-feedback');
  if (details.reason === 'install') {
    chrome.storage.local.get(['healthProfile', 'hg_stats', 'hg_analytics_opt_in'], (res) => {
      if (!res.hg_stats) {
        chrome.storage.local.set({ hg_stats: { installedAt: Date.now(), warningsShown: 0 } });
      }
      if (typeof res.hg_analytics_opt_in === 'undefined') {
        chrome.storage.local.set({ hg_analytics_opt_in: false });
      }
    });
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'HG_RISK_COUNT') {
    const count = msg.count || 0;
    chrome.action.setBadgeText({ text: count > 0 ? String(count) : '' });
    chrome.action.setBadgeBackgroundColor({ color: '#ef4444' });
    chrome.storage.local.get(['hg_stats', 'hg_analytics_opt_in'], (res) => {
      if (res.hg_analytics_opt_in) {
        const stats = res.hg_stats || { installedAt: Date.now(), warningsShown: 0 };
        stats.warningsShown += count;
        chrome.storage.local.set({ hg_stats: stats });
      }
    });
    sendResponse({ ok: true });
    return true;
  }
  if (msg && msg.type === 'HG_DEBUG_LOG') {
    sendResponse({ ok: true });
    return true;
  }
});
