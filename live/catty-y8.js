// catty-y8.js — Y8 SDK services bridge (sign-in, leaderboard, cloud save, achievements,
// protection, locale). v5.55
// Every build carries this file; it acts only in the NP (Y8 portal) build. The itch zip and the
// exe load it and every call no-ops: the CDN script is not in those builds, noPromo is false, and
// nothing here opens a network request.
// ADVERTISING IS NOT HERE. Ad breaks live in catty-y8-ads.js, which the packager adds to the NP
// zip only (Y8_COMPLIANCE_PLAYBOOK §Ads ride only in the NP zip). This file hands the SDK object
// to that module and asks for ad config at init only when that module is present.
(function (g) {
  const ids = () => g.CATTY_Y8_IDS || {};
  let sdk = null;
  let user = null;
  let locale = 'en';
  let lastError = '';
  let adsConfigured = false;

  function portal() {
    return !!(g.CATTY_BUILD && g.CATTY_BUILD.noPromo);
  }
  function on() {
    return !!(sdk && ids().appId && portal());
  }
  // login() has to be the first call in the click handler. Callers must not await first.
  function login() {
    if (sdk && typeof sdk.login === 'function') sdk.login();
  }
  function noteFailure() {
    lastError = 'Y8 save did not land. Your score is still on this machine.';
  }
  function onRunFinished(info) {
    if (!on() || !user || !info) return;
    const table = (ids().leaderboards || {})[info.mode] || 'arcade';
    const jobs = [];
    // A score of 0 is rejected by the leaderboard. Sending it fails the whole
    // batch, so the cloud save looks lost.
    if (typeof sdk.saveLeaderboardScore === 'function' && (info.score >>> 0) > 0) {
      jobs.push(sdk.saveLeaderboardScore({
        table: table,
        points: info.score >>> 0,
        allowDuplicates: false,
        highest: true,
        playerName: null,
      }));
    }
    if (typeof sdk.saveData === 'function') {
      jobs.push(sdk.saveData({
        key: 'catty-run',
        value: JSON.stringify({
          bestWave: info.wave >>> 0,
          score: info.score >>> 0,
          mode: info.mode,
          mastery: info.mastery >>> 0,
        }),
        retries: true,
      }));
    }
    const ach = ids().achievements || {};
    Object.keys(ach).forEach((key) => {
      const row = ach[key];
      if (!row || !row.achievementKey || typeof sdk.awardAchievement !== 'function') return;
      const want = (info.achievements || []).includes(key) || (key === 'wave8' && info.wave >= 8) ||
        (key === 'mastery' && info.mastery >= 3) ||
        (key === 'firstClear' && info.cleared);
      if (!want) return;
      jobs.push(sdk.awardAchievement({
        achievement: row.achievement,
        achievementKey: row.achievementKey,
        overwrite: false,
        allowDuplicates: false,
      }).catch((err) => {
        const code = err && err.code;
        // 505 already unlocked. 503 is not live yet (the portal can take two hours).
        // Neither one means the score or the cloud save failed.
        if (code === 505 || code === '505' || code === 503 || code === '503') return;
        throw err;
      }));
    });
    if (!jobs.length) return;
    Promise.all(jobs).catch(noteFailure);
  }
  function init() {
    if (!portal() || sdk || !g.y8 || typeof g.y8.sdk !== 'function') return;
    const id = ids();
    if (!id.appId) return;
    try { sdk = g.y8.sdk(); } catch (_) { sdk = null; return; }
    if (!sdk || typeof sdk.init !== 'function') { sdk = null; return; }
    const appConfig = { appId: id.appId, autoLogin: true };
    // Ad config only when the NP-only ad module rode along (it loads before this file).
    const wantAds = !!(id.gameId && g.CATTY_ADS);
    try {
      if (wantAds) {
        sdk.init(appConfig, {
          gameId: id.gameId,
          preloadAdBreaks: 'on',
          sound: 'on',
          onReady: function () {},
        });
      } else {
        sdk.init(appConfig);
      }
    } catch (_) { sdk = null; return; }
    adsConfigured = wantAds;
    if (typeof sdk.onAuth === 'function') {
      sdk.onAuth((next, error) => {
        if (error) return;
        user = next || null;
        if (typeof g.CATTY_Y8.onUser === 'function') g.CATTY_Y8.onUser(user);
      });
    }
    if (typeof sdk.isBlacklisted === 'function') {
      sdk.isBlacklisted().then((flag) => {
        if (!flag || !document.body) return;
        const note = document.createElement('div');
        note.textContent = "This page is not an official copy of It's Time To Get Catty!";
        note.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:30;background:#200;color:#fff;font:14px sans-serif;text-align:center;padding:8px;pointer-events:none';
        document.body.appendChild(note);
      }).catch(() => {});
    }
    if (typeof sdk.getPlatformLocale === 'function') {
      sdk.getPlatformLocale().then((loc) => { locale = (loc && String(loc)) || 'en'; }).catch(() => {});
    }
  }
  if (typeof g.addEventListener === 'function') g.addEventListener('y8sdk.ready', init);

  g.CATTY_Y8 = {
    VERSION: '5.55',
    on: on,
    portal: portal,
    // for catty-y8-ads.js (NP only): the initialised SDK, and whether init carried ad config
    sdk: () => sdk,
    adsReady: () => !!(sdk && adsConfigured && portal()),
    login: login,
    onRunFinished: onRunFinished,
    user: () => user,
    locale: () => locale,
    error: () => lastError,
    clearError: () => { lastError = ''; },
    selfCheck: function () {
      const err = [];
      if (!portal() && on()) err.push('itch services');
      if (!portal() && sdk && adsConfigured) err.push('itch ad config');
      // the ad API moved to catty-y8-ads.js: nothing here may show an ad
      if ('interstitial' in g.CATTY_Y8 || 'reward' in g.CATTY_Y8 || 'adsOn' in g.CATTY_Y8) err.push('ads in services bridge');
      if (!ids().appId || !ids().gameId) err.push('ids');
      const prevSdk = sdk;
      const prevUser = user;
      const prevErr = lastError;
      const prevBuild = g.CATTY_BUILD;
      const ach = (ids().achievements || {}).wave8;
      const prevKey = ach ? ach.achievementKey : '';
      try {
        g.CATTY_BUILD = Object.assign({}, prevBuild, { noPromo: true });
        const calls = [];
        user = { nickname: 'probe' };
        lastError = '';
        sdk = {
          saveLeaderboardScore: function () { calls.push('board'); return Promise.resolve(); },
          saveData: function () { calls.push('save'); return Promise.resolve(); },
          awardAchievement: function () { calls.push('ach'); return Promise.reject({ code: 503 }); }
        };
        if (ach) ach.achievementKey = 'probe-key';
        onRunFinished({ mode: 'arcade', score: 0, wave: 8, mastery: 0, cleared: false });
        if (calls.indexOf('board') !== -1) err.push('zero score');
        if (calls.indexOf('save') === -1) err.push('cloud');
        if (calls.indexOf('ach') === -1) err.push('ach');
      } finally {
        sdk = prevSdk;
        user = prevUser;
        lastError = prevErr;
        g.CATTY_BUILD = prevBuild;
        if (ach) ach.achievementKey = prevKey;
      }
      return err;
    },
  };
  // The CDN may already be ready, and emitReadyEvent may dispatch synchronously.
  // Publish the bridge before an authentication callback can consult it.
  if (g.y8 && g.y8.emitReadyEvent) {
    try { g.y8.emitReadyEvent(); } catch (_) { /* guest play remains available */ }
  }
})(typeof window !== 'undefined' ? window : globalThis);
