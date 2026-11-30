// catty-y8-ids.js — issued credentials for It's Time To Get Catty! v5.55
// Scheme: Y8_COMPLIANCE_PLAYBOOK §Where the App ID and Game ID live.
// These two strings ship in every zip. Do not blank them. The itch build does not call the SDK.
// Achievement keys: Y8 Developer Studio issued 2026-11-01 (22/22). Empty keys are not sent.
(function (g) {
  g.CATTY_Y8_IDS = {
    appId: '6ae41e8d10ebf5837d800a2f',
    gameId: '290301',
    leaderboards: { arcade: 'arcade', bossAttack: 'boss-attack' },
    achievements: {
      firstClear: { achievement: 'First Clear', achievementKey: '39b6412643856e98efe4' },
      mastery: { achievement: 'Catty Mastery', achievementKey: '73784ce4de906df0c7c2' },
      wave8: { achievement: 'Eighth Sector', achievementKey: '0a4caefb16f6aa6c25bb' },
      firstSortie: { achievement: 'First Sortie', achievementKey: '53bdfb7db101d550ae71' },
      groundCrew: { achievement: 'Ground Crew', achievementKey: 'eff0e60d6008eb9f58d3' },
      bellRinger: { achievement: 'Bell Ringer', achievementKey: '5d2600ac5d0f553ed101' },
      fieldMedic: { achievement: 'Field Medic', achievementKey: '85c5d2d4e795ffddf154' },
      strayFriend: { achievement: 'Cloud Companion', achievementKey: '0ed791058e889e952594' },
      sevenBells: { achievement: 'Golden Chime', achievementKey: '8fbe0b9ed8a8705cfd96' },
      milkConvoy: { achievement: 'Milk Convoy', achievementKey: '32e5a6fbc4fd375d414d' },
      tierEight: { achievement: 'Overclocked', achievementKey: '810108ae06d91864de88' },
      fullArsenal: { achievement: 'Four of a Kind', achievementKey: '92fa65cf8b95b456285c' },
      bossRush: { achievement: 'Three-Minute Menace', achievementKey: '4fca50abb5fd1a9005f6' },
      untouchable: { achievement: 'Pristine Passage', achievementKey: '2eb9c081748b7190c4cf' },
      nineLives: { achievement: 'Nine Lives Intact', achievementKey: 'a56f4ef359a9ee32d09c' },
      firstOption: { achievement: 'Wingcat Escort', achievementKey: '530bdfcc5765403dd9fd' },
      breedFive: { achievement: 'Mixed Litter', achievementKey: 'e8d08d7e374100b1a3c8' },
      optionEight: { achievement: 'Full Litter', achievementKey: '97a60d08228e5d4b34ce' },
      secretCodicil: { achievement: 'Secret Codicil', achievementKey: '0ef28ff25cd9e6a916ee' },
      arsenalShift: { achievement: 'Arsenal Connoisseur', achievementKey: '8fc2451da5947113226e' },
      missileScreen: { achievement: 'Missile Screen', achievementKey: '3cce7fc9a299277da659' },
      fiveOfAKind: { achievement: 'Five of a Kind', achievementKey: 'a37bfaae28beb16c6aa0' }
    }
  };

  // Catalogue remains the source for titles/descriptions/icons/difficulty.
  // ||= keeps issued achievementKey values; only fills missing ids.
  for (const a of (g.CATTY_ACHIEVEMENTS?.catalogue || [])) {
    g.CATTY_Y8_IDS.achievements[a.id] ||= { achievement: a.title, achievementKey: '' };
  }
})(typeof window !== 'undefined' ? window : globalThis);
