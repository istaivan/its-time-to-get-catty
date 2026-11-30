// Catty v5.55 — Purely additive 22-achievement catalogue (15 original + 7 Wingcat/Arsenal/Ordnance)
// with explicit Y8 portal difficulty categorization ('Easy', 'Medium', 'Hard') on every entry.
// Cosmetic only: no gameplay rewards. Preserves all 15 existing localStorage ('catty.achievements.v1') IDs.
// v5.27: Overclocked also counts Option Defense (D) tier 8.
(function (g) {
  'use strict';
  const VERSION = '5.55', KEY = 'catty.achievements.v1';
  const VALID_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

  const catalogue = [
    // Y8 portal difficulties: 7 Easy / 9 Medium / 6 Hard.
    ['firstClear',    'First Clear',          'Defeat the final dog-ship and clear Arcade.', 'Hard',   'crown'],
    ['mastery',       'Catty Mastery',        'Finish a run with three Catty Mastery stars.', 'Medium', 'stars'],
    ['wave8',         'Eighth Sector',        'Reach wave 8 in either mode.', 'Medium', 'eight'],
    ['firstSortie',   'First Sortie',         'Shoot down your first aircraft.', 'Easy',   'plane'],
    ['groundCrew',    'Ground Crew',          'Destroy 10 ground or sea targets in one run.', 'Easy',   'target'],
    ['bellRinger',    'Bell Ringer',          'Collect your first bell.', 'Easy',   'bell'],
    ['fieldMedic',    'Field Medic',          'Repair damaged hull with a milk pickup.', 'Easy',   'milk'],
    ['strayFriend',   'Cloud Companion',      'Collect a hidden cloud stray.', 'Easy',   'cat'],
    ['sevenBells',    'Golden Chime',         'Reach bell rank 7 without dropping a bell.', 'Medium', 'chime'],
    ['milkConvoy',    'Milk Convoy',          'Destroy 5 milk haulers in a row without letting one escape.', 'Medium', 'convoy'],
    ['tierEight',     'Overclocked',          'Raise any one of W, H, O, D, S or F to tier 8.', 'Medium', 'gear'],
    ['fullArsenal',   'Four of a Kind',       'Hold W8, H8, S8 and F8 together.', 'Medium', 'four'],
    ['bossRush',      'Three-Minute Menace',  'Defeat 5 bosses during one Boss Attack run.', 'Hard',   'clock'],
    ['untouchable',   'Pristine Passage',     'Reach Sector 9 in Arcade without taking hull damage; shields and Wingcat Option escorts may absorb hits.', 'Hard', 'shield'],
    ['nineLives',     'Nine Lives Intact',    'Clear Arcade without losing a life; hull damage and repairs are allowed.', 'Hard',   'nine'],
    // Wingcat / Arsenal / Ordnance expansion (16..22)
    ['firstOption',   'Wingcat Escort',       'Recruit your first Wingcat Option escort from an O pickup.', 'Easy',   'wingcat'],
    ['breedFive',     'Mixed Litter',         'Field 5 distinct Wingcat breeds during a single run.', 'Medium', 'litter5'],
    ['optionEight',   'Full Litter',          'Command a full squadron of 8 Wingcat Options at once.', 'Hard',   'orbit8'],
    ['secretCodicil', 'Secret Codicil',       'Uncover any hidden Wingcat Option codicil in flight.', 'Medium', 'codicil'],
    ['arsenalShift',  'Arsenal Connoisseur',  'Wield 4 distinct Shot or Missile styles in one run via T and G capsules.', 'Easy', 'capsules'],
    ['missileScreen', 'Missile Screen',       'Shoot down or escort-screen 12 enemy warheads in one run.', 'Medium', 'intercept'],
    ['fiveOfAKind',   'Five of a Kind',       'Hold W8, H8, O8, S8 and F8 together.', 'Hard',   'five']
  ].map(([id, title, description, difficulty, symbol]) => ({
    id, title, description, difficulty, symbol,
    icon: 'assets/achievements/' + id + '.png', achievementKey: ''
  }));

  const rules = {
    firstClear:    s => s.mode === 'arcade' && !!s.cleared,
    mastery:       s => !!s.finished && s.mastery >= 3,
    wave8:         s => s.wave >= 8,
    firstSortie:   s => s.air >= 1,
    groundCrew:    s => s.ground >= 10,
    bellRinger:    s => s.bells >= 1,
    fieldMedic:    s => s.repairs >= 1,
    strayFriend:   s => s.strays >= 1,
    sevenBells:    s => s.bellRank >= 7,
    milkConvoy:    s => s.milkStreak >= 5,
    tierEight:     s => Math.max(...s.levels, s.optionLevel || 0, s.optionArmorLevel || 0) >= 8,
    fullArsenal:   s => s.levels.every(n => n >= 8),
    bossRush:      s => s.mode === 'bossAttack' && s.bosses >= 5,
    untouchable:   s => s.mode === 'arcade' && s.wave >= 9 && s.damage === 0 && s.startWave === 1,
    nineLives:     s => s.mode === 'arcade' && !!s.cleared && s.lost === 0 && s.startWave === 1,
    firstOption:   s => (s.optionLevel || 0) >= 1,
    breedFive:     s => (s.breedsSeen || 0) >= 5,
    optionEight:   s => (s.optionLevel || 0) >= 8,
    secretCodicil: s => (s.codicils || 0) >= 1,
    arsenalShift:  s => (s.arsenalStyles || 0) >= 4,
    missileScreen: s => (s.intercepts || 0) >= 12,
    fiveOfAKind:   s => s.levels.every(n => n >= 8) && (s.optionLevel || 0) >= 8
  };

  function eligible(s) {
    if (!s || s.disqualified || !Array.isArray(s.levels) || s.levels.length !== 4) return [];
    return catalogue.filter(a => rules[a.id](s)).map(a => a.id);
  }

  function createLedger(storage) {
    const unlocked = {};
    try {
      const data = JSON.parse(storage.getItem(KEY) || '{}');
      for (const a of catalogue) {
        if (Number.isFinite(data?.[a.id]) && data[a.id] > 0) unlocked[a.id] = data[a.id];
      }
    } catch (_) {}
    return {
      ids: () => Object.keys(unlocked),
      has: id => !!unlocked[id],
      award(ids) {
        const fresh = [];
        for (const id of ids) {
          if (rules[id] && !unlocked[id]) {
            unlocked[id] = Date.now();
            fresh.push(id);
          }
        }
        if (fresh.length) {
          try { storage.setItem(KEY, JSON.stringify(unlocked)); } catch (_) {}
        }
        return fresh;
      }
    };
  }

  let ledger;
  function progress() {
    if (!ledger) {
      let storage;
      try { storage = g.localStorage; } catch (_) {}
      ledger = createLedger(storage);
    }
    return ledger;
  }

  function disqualify(s) {
    if (s) s.achievementsDisqualified = true;
    if (s && s.achievementRun) s.achievementRun.disqualified = true;
  }

  function snapshot(s, extra = {}) {
    const a = s.achievementRun || {};
    const breedsCount = s.optionBreedsCount != null
      ? s.optionBreedsCount
      : (s.optionBreedsSeen ? s.optionBreedsSeen.size : 0);
    const codicilsCount = s.optionCodicilCount != null
      ? s.optionCodicilCount
      : (s.optionCodicils ? s.optionCodicils.size : 0);
    const arsenalStylesCount = s.arsenalStylesCount != null
      ? s.arsenalStylesCount
      : (s.arsenalStylesUsed ? s.arsenalStylesUsed.size : 0);
    return Object.assign({
      mode: s.mode,
      wave: s.wave,
      air: s.airDown || 0,
      ground: s.groundDown || 0,
      bells: s.bellsIn || 0,
      bellRank: s.bellRank || 0,
      milkStreak: s.milkStreak || 0,
      levels: [s.wideShotLevel, s.homingMissileLevel, s.shieldLevel, s.fireRateLevel],
      optionLevel: s.optionLevel || 0,
      optionArmorLevel: s.optionArmorLevel || 0,
      breedsSeen: breedsCount || 0,
      codicils: codicilsCount || 0,
      arsenalStyles: arsenalStylesCount || 0,
      intercepts: s.ordnanceIntercepts || 0,
      damage: a.damage || 0,
      lost: a.lost || 0,
      bosses: a.bosses || 0,
      repairs: a.repairs || 0,
      strays: a.strays || 0,
      startWave: a.startWave || 1,
      disqualified: !!(a.disqualified || s.achievementsDisqualified)
    }, extra);
  }

  function check(s, extra = {}) {
    if (!s.achievementRun) return [];
    const fresh = progress().award(eligible(snapshot(s, extra)));
    s.achievementRun.queue.push(...fresh);
    return fresh;
  }

  function begin(s) {
    s.achievementsDisqualified = false;
    s.achievementRun = {
      damage: 0, lost: 0, bosses: 0, repairs: 0, strays: 0, startWave: s.wave,
      disqualified: false, nextCheck: 0, queue: [], toastUntil: 0
    };
    const debug = e => {
      if (!g.CATTY_BUILD?.noTestControls && s.sys?.isActive?.() && e?.key &&
        ['w', 'h', 's', 'f', 'o', 'l', 'b', 'r', 'i', 'f7', 'f9'].includes(e.key.toLowerCase())) {
        disqualify(s);
      }
    };
    if (typeof g.addEventListener === 'function') {
      g.addEventListener('keydown', debug);
      s.events.once('shutdown', () => g.removeEventListener('keydown', debug));
    }
  }

  function event(s, name) {
    if (s.achievementRun && name in s.achievementRun) s.achievementRun[name]++;
  }

  function tick(s) {
    const a = s.achievementRun;
    if (!a || s.gameOver) return;
    if (s.time.now >= a.nextCheck) { check(s); a.nextCheck = s.time.now + 250; }
    if (a.toastUntil > s.time.now || !a.queue.length) return;
    const row = catalogue.find(x => x.id === a.queue.shift());
    if (!row) return;
    const box = s.add.rectangle(16, 507, 260, 36, 0x08121e, 0.9).setOrigin(0);
    const icon = s.add.image(35, 525, 'achievement-' + row.id).setDisplaySize(28, 28);
    const text = s.add.text(56, 515, 'ACHIEVEMENT (' + row.difficulty.toUpperCase() + ')\n' + row.title, {
      fontFamily: "'Press Start 2P'", fontSize: '8px', color: '#ffe6a0', lineSpacing: 4
    });
    const toast = s.add.container(0, 0, [box, icon, text]).setDepth(180);
    a.toastUntil = s.time.now + 2600;
    s.time.delayedCall(2400, () => toast.destroy());
  }

  function preload(s) {
    catalogue.forEach(a => s.load.image('achievement-' + a.id, a.icon));
  }

  let activeShut = null;
  function isOpen() {
    return typeof document !== 'undefined' && !!document?.getElementById?.('catty-achievements');
  }

  function closeGallery() {
    if (activeShut) {
      const fn = activeShut;
      activeShut = null;
      fn();
      return true;
    }
    return false;
  }

  function difficultyBadgeColor(diff) {
    if (diff === 'Easy') return '#7cf5b1';
    if (diff === 'Medium') return '#ffd678';
    return '#ff8b9e';
  }

  function showGallery(scene) {
    if (typeof document === 'undefined' || !document.body) return;
    if (isOpen()) {
      closeGallery();
      return;
    }
    scene.ignoreTap = true;
    scene.sys.pause();
    g.CATTY_TOUCH?.consumeTap?.();
    const box = document.createElement('div');
    box.id = 'catty-achievements';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Achievements');
    box.style.cssText = 'position:fixed;inset:5%;z-index:50;background:#0b1623;color:#eef4f5;border:2px solid #b6a766;border-radius:8px;padding:16px;overflow:auto;font:14px sans-serif;box-shadow:0 0 0 50vmax #000b';

    const controls = document.createElement('div');
    controls.style.cssText = 'float:right;display:flex;gap:8px;align-items:center';

    const close = document.createElement('button');
    close.id = 'catty-ach-close';
    close.type = 'button';
    close.textContent = 'Close (Esc)';
    close.style.cssText = 'padding:8px 12px;background:#d9c785;color:#142033;font-weight:700;border:0;border-radius:4px;cursor:pointer';

    const redX = document.createElement('button');
    redX.id = 'catty-ach-x';
    redX.type = 'button';
    redX.setAttribute('aria-label', 'Close achievements');
    redX.textContent = '✕';
    redX.style.cssText = 'width:34px;height:34px;line-height:30px;text-align:center;font-size:18px;font-weight:900;background:#c92a3e;color:#ffffff;border:1px solid #ff9aa8;border-radius:4px;cursor:pointer';

    controls.append(close, redX);

    const heading = document.createElement('h2');
    heading.style.cssText = 'margin:0 0 12px 0;color:#ffe6a0';
    heading.textContent = 'Achievements ' + progress().ids().length + ' / ' + catalogue.length;
    box.append(controls, heading);

    const grid = document.createElement('div');
    grid.style.cssText = 'clear:both;display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px';
    for (const a of catalogue) {
      const unlocked = progress().has(a.id);
      const card = document.createElement('article');
      card.style.cssText = 'padding:12px;background:#14263a;border:1px solid ' + (unlocked ? '#b6a766' : '#39516b') + ';border-radius:5px';
      const img = document.createElement('img');
      img.src = a.icon; img.width = 64; img.height = 64; img.alt = '';
      img.style.cssText = 'float:left;margin:0 10px 8px 0;image-rendering:pixelated;opacity:' + (unlocked ? 1 : 0.55);
      const title = document.createElement('strong');
      title.textContent = a.title;
      const state = document.createElement('div');
      state.style.cssText = 'font-size:12px;margin:6px 0;display:flex;gap:6px;align-items:center;flex-wrap:wrap';
      const statusSpan = document.createElement('span');
      statusSpan.textContent = unlocked ? 'Unlocked' : 'Locked';
      statusSpan.style.color = unlocked ? '#9dffb0' : '#dfc87b';
      const diffBadge = document.createElement('span');
      diffBadge.textContent = a.difficulty;
      diffBadge.style.cssText = 'padding:1px 6px;border-radius:3px;font-weight:700;font-size:11px;background:#0a1522;border:1px solid ' + difficultyBadgeColor(a.difficulty) + ';color:' + difficultyBadgeColor(a.difficulty);
      state.append(statusSpan, diffBadge);
      const desc = document.createElement('p');
      desc.textContent = a.description;
      desc.style.cssText = 'clear:both;margin:0;line-height:1.35';
      card.append(img, title, state, desc);
      grid.append(card);
    }
    box.append(grid);
    document.body.append(box);

    const shut = () => {
      activeShut = null;
      g.removeEventListener('keydown', keys, true);
      box.remove();
      scene.ignoreTap = true;
      g.CATTY_TOUCH?.consumeTap?.();
      if (scene.sys?.isPaused?.()) scene.sys.resume();
    };
    const keys = e => {
      e.stopImmediatePropagation();
      e.stopPropagation();
      const k = e.key || '';
      if (k === 'Escape' || k === 'a' || k === 'A') {
        e.preventDefault();
        shut();
      }
    };
    activeShut = shut;
    g.addEventListener('keydown', keys, true);
    close.onclick = e => { e.stopPropagation(); shut(); };
    redX.onclick = e => { e.stopPropagation(); shut(); };
    redX.focus();
    scene.events.once('shutdown', () => {
      activeShut = null;
      g.removeEventListener('keydown', keys, true);
      box.remove();
    });
  }

  function mountTitle(s) {
    s.add.text(14, 14, 'ACHIEVEMENTS ' + progress().ids().length + '/' + catalogue.length + '  [A]', {
      fontFamily: "'Press Start 2P'", fontSize: '9px', color: '#ffe5a0', backgroundColor: '#08121e', padding: { x: 8, y: 9 }
    }).setDepth(301).setInteractive({ useHandCursor: true }).on('pointerup', (_p, _x, _y, e) => {
      e?.stopPropagation?.();
      s.ignoreTap = true;
      showGallery(s);
    });
    s.input.keyboard.on('keydown-A', () => {
      s.ignoreTap = true;
      showGallery(s);
    });
  }

  function selfCheck() {
    const errors = [];
    if (catalogue.length !== 22 || new Set(catalogue.map(a => a.id)).size !== 22) errors.push('catalogue');
    for (const a of catalogue) {
      if (!VALID_DIFFICULTIES.includes(a.difficulty)) errors.push('difficulty-' + a.id);
    }
    const empty = {
      mode: 'arcade', wave: 1, levels: [0, 0, 0, 0], optionLevel: 0,
      breedsSeen: 0, codicils: 0, arsenalStyles: 2, intercepts: 0,
      damage: 0, lost: 0, startWave: 1
    };
    if (eligible(empty).length) errors.push('unearned');
    if (!eligible({ ...empty, air: 1 }).includes('firstSortie')) errors.push('first sortie');
    if (!eligible({ ...empty, optionLevel: 1 }).includes('firstOption')) errors.push('first option');
    if (!eligible({ ...empty, optionLevel: 8 }).includes('tierEight')) errors.push('option tierEight');
    if (!eligible({ ...empty, optionArmorLevel: 8 }).includes('tierEight')) errors.push('defense tierEight');
    if (!eligible({ ...empty, optionLevel: 8 }).includes('optionEight')) errors.push('optionEight');
    if (!eligible({ ...empty, breedsSeen: 5 }).includes('breedFive')) errors.push('breedFive');
    if (!eligible({ ...empty, codicils: 1 }).includes('secretCodicil')) errors.push('secretCodicil');
    if (!eligible({ ...empty, arsenalStyles: 4 }).includes('arsenalShift')) errors.push('arsenalShift');
    if (!eligible({ ...empty, intercepts: 12 }).includes('missileScreen')) errors.push('missileScreen');
    if (eligible({ ...empty, levels: [8, 8, 7, 8] }).includes('fullArsenal')) errors.push('arsenal boundary');
    if (!eligible({ ...empty, levels: [8, 8, 8, 8] }).includes('fullArsenal')) errors.push('arsenal');
    if (eligible({ ...empty, levels: [8, 8, 8, 8], optionLevel: 7 }).includes('fiveOfAKind')) errors.push('five boundary');
    if (!eligible({ ...empty, levels: [8, 8, 8, 8], optionLevel: 8 }).includes('fiveOfAKind')) errors.push('fiveOfAKind');
    if (eligible({ ...empty, wave: 9, damage: 1 }).includes('untouchable')) errors.push('damaged pristine');
    if (eligible({ ...empty, cleared: true, lost: 1 }).includes('nineLives')) errors.push('lost life');
    if (eligible({ ...empty, air: 2, disqualified: true }).length) errors.push('test controls');
    const mockScene = { wave: 1, wideShotLevel: 0, homingMissileLevel: 0, shieldLevel: 0, fireRateLevel: 0, optionLevel: 0, airDown: 3, events: { once() {} } };
    begin(mockScene);
    disqualify(mockScene);
    if (eligible(snapshot(mockScene)).length) errors.push('disqualify helper');
    return errors;
  }

  g.CATTY_ACHIEVEMENTS = {
    VERSION, VALID_DIFFICULTIES, catalogue, rules, eligible, createLedger, progress, snapshot, check,
    begin, disqualify, isOpen, closeGallery, showGallery, event, tick, preload, mountTitle, selfCheck
  };
})(typeof window !== 'undefined' ? window : globalThis);
