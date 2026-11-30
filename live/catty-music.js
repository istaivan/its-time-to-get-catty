// catty-music.js — lite music backend for It's Time To Get Catty! (v5.55: 8x BGM expansion, 40 BGM + 5 Boss + 1 Dog-Ship = 46 tracks).
// The track database and the playback engine only. The game's own on-screen music system (rainbow song
// title, dancing sixteenth notes, Copy-URL buttons, the random key change per play) stays in main.js.
//
// Desktop Windows .exe streams 96 kbps .opus twins unpacked alongside app.asar; Web/itch/Y8 ZIPs stream
// Vorbis .ogg twins. All 40 BGM tracks and all 5 Boss tracks carry verified 4-service streaming links
// (Spotify, SoundCloud, Apple Music, Tidal) for the promo-allowed release.
(function (g) {
  const R = 'https://play.rosebud.ai/assets/';
  const TRACKS = [{
    key: 'bgm1', pool: 'bgm', file: 'bgm1', remote: R + 'bgm1.mp3?haDG',
    catalogue: '0836A',
    name: 'Wah-Wah Walk (Fast Timing Guitar Predominant)',
    spotifyUrl: 'https://open.spotify.com/track/087r592zIAocCgT9XTlZeP',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/wah-wah-walk-fast-timing-guitar-predominant',
    appleUrl: 'https://geo.music.apple.com/us/album/wah-wah-walk-fast-timing-guitar-predominant/1734610173?i=1734610174&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/350150403'
  }, {
    key: 'bgm2', pool: 'bgm', file: 'bgm2', remote: R + 'bgm2.mp3?Ck63',
    catalogue: '0794',
    name: 'Moebius Cul-De-Sac',
    spotifyUrl: 'https://open.spotify.com/track/7uRuhcRo3afARY1yMSxHwD',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/moebius-cul-de-sac',
    appleUrl: 'https://geo.music.apple.com/us/album/moebius-cul-de-sac/1721875084?i=1721875095&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/335504510'
  }, {
    key: 'bgm3', pool: 'bgm', file: 'bgm3', remote: R + 'bgm3.mp3?5K3I',
    catalogue: '0792',
    name: 'Into The Mousy Girls',
    spotifyUrl: 'https://open.spotify.com/track/2UPTGJ2qr2S08QtGk6vfdJ',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/into-the-mousy-girls',
    appleUrl: 'https://geo.music.apple.com/us/album/into-the-mousy-girls/1721875084?i=1721875092&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/335804320'
  }, {
    key: 'bgm4', pool: 'bgm', file: 'bgm4', remote: R + 'bgm4.mp3?vRPD',
    catalogue: '0740',
    name: 'Journey Of Doubt',
    spotifyUrl: 'https://open.spotify.com/track/6fdF7bwCM7JpQn8OS3fap2',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/journey-of-doubt',
    appleUrl: 'https://geo.music.apple.com/us/album/journey-of-doubt/1708695792?i=1708695793&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/317937267'
  }, {
    key: 'bgm5', pool: 'bgm', file: 'bgm5', remote: R + 'bgm5.mp3?1ajO',
    catalogue: '0731',
    name: 'Heady Enigma',
    spotifyUrl: 'https://open.spotify.com/track/5qnzonJOEjCv6mFVl4HtEi',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/heady-enigma',
    appleUrl: 'https://geo.music.apple.com/us/album/heady-enigma/1705279468?i=1705279469&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/313742807'
  }, {
    key: 'bgm6', pool: 'bgm', file: 'bgm6', remote: 'assets/music/bgm6.ogg',
    catalogue: '0875A',
    name: 'She\'s Got A Great Face For Philosophy (Gap Removal Fix Alpha)',
    spotifyUrl: 'https://open.spotify.com/track/2fq59ouoI8jHuaoGqXfBWr',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/shes-got-a-great-face-for-philosophy-gap-removal-fix-alpha',
    appleUrl: 'https://geo.music.apple.com/us/album/shes-got-a-great-face-for-philosophy-gap-removal-fix-alpha/1788657642?i=1788657643&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/408913649'
  }, {
    key: 'bgm7', pool: 'bgm', file: 'bgm7', remote: 'assets/music/bgm7.ogg',
    catalogue: '0590',
    name: 'Nite Prowl',
    spotifyUrl: 'https://open.spotify.com/track/5gS6pU8hlueF3XNJyZXQEZ',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/nite-prowl',
    appleUrl: 'https://geo.music.apple.com/us/album/nite-prowl/1687453181?i=1687453182&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/294365740'
  }, {
    key: 'bgm8', pool: 'bgm', file: 'bgm8', remote: 'assets/music/bgm8.ogg',
    catalogue: '0634',
    name: 'Nite Prowl 2',
    spotifyUrl: 'https://open.spotify.com/track/2dC9TLEttrsfqQQBO5aeJa',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/nite-prowl-2',
    appleUrl: 'https://geo.music.apple.com/us/album/nite-prowl-2/1696471286?i=1696471287&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/303945884'
  }, {
    key: 'bgm9', pool: 'bgm', file: 'bgm9', remote: 'assets/music/bgm9.ogg',
    catalogue: '0669',
    name: 'Nite Prowl 3',
    spotifyUrl: 'https://open.spotify.com/track/2OJPUP2pA4mjNx6o0BuPsI',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/nite-prowl-3',
    appleUrl: 'https://geo.music.apple.com/us/album/nite-prowl-3/1702381689?i=1702381690&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/310577724'
  }, {
    key: 'bgm10', pool: 'bgm', file: 'bgm10', remote: 'assets/music/bgm10.ogg',
    catalogue: '0614',
    name: 'Come Closer, So I Can Bite You',
    spotifyUrl: 'https://open.spotify.com/track/2j8lJorPlVkMZidYarb9t5',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/come-closer-so-i-can-bite-you',
    appleUrl: 'https://geo.music.apple.com/us/album/come-closer-so-i-can-bite-you/1692511849?i=1692511850&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/299826430'
  }, {
    key: 'bgm11', pool: 'bgm', file: 'bgm11', remote: 'assets/music/bgm11.ogg',
    catalogue: '0784',
    name: 'Contains Squirrel',
    spotifyUrl: 'https://open.spotify.com/track/55sEkbVUJN0QraHnFCgbjP',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/contains-squirrel',
    appleUrl: 'https://geo.music.apple.com/us/album/contains-squirrel/1723586717?i=1723586718&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/337528341'
  }, {
    key: 'bgm12', pool: 'bgm', file: 'bgm12', remote: 'assets/music/bgm12.ogg',
    catalogue: '0989',
    name: 'Jaguar Fang Overdrive',
    spotifyUrl: 'https://open.spotify.com/track/42wagUVp8gnJsuAgMNXTet',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/jaguar-fang-overdrive-submission-for-weekly-note-composing-jam-20-hosted-by-emscottish-for-itchio-may-2025',
    appleUrl: 'https://geo.music.apple.com/us/album/jaguar-fang-overdrive-submission-for-weekly-note-composing/1818264785?i=1818265067&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/439273069'
  }, {
    key: 'bgm13', pool: 'bgm', file: 'bgm13', remote: 'assets/music/bgm13.ogg',
    catalogue: '1102',
    name: 'Neuralink Torpedo Pigeon',
    spotifyUrl: 'https://open.spotify.com/track/55SKxCCPpOPLcL0a7k21he',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/neuralink-torpedo-pigeon',
    appleUrl: 'https://geo.music.apple.com/us/album/neuralink-torpedo-pigeon/1886458120?i=1886458121&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/336884779'
  }, {
    key: 'bgm14', pool: 'bgm', file: 'bgm14', remote: 'assets/music/bgm14.ogg',
    catalogue: '1087',
    name: 'Mirror Fall OST 01 - Sunny Skies',
    spotifyUrl: 'https://open.spotify.com/track/26qIf1eIaAkIvOzFyouJCJ',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/mirror-fall-ost-01-sunny-skies',
    appleUrl: 'https://geo.music.apple.com/us/album/sunny-skies-track-01/1872521924?i=1872521925&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/493489336'
  }, {
    key: 'bgm15', pool: 'bgm', file: 'bgm15', remote: 'assets/music/bgm15.ogg',
    catalogue: '1088',
    name: 'Mirror Fall OST 02 - Getting Spicy',
    spotifyUrl: 'https://open.spotify.com/track/2ephNSrtKcqaWaXwZldZFz',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/mirror-fall-ost-02-getting-spicy',
    appleUrl: 'https://geo.music.apple.com/us/album/mirror-fall-official-original-soundtrack-02-getting-spicy/1876764528?i=1876764531&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/493489338'
  }, {
    key: 'bgm16', pool: 'bgm', file: 'bgm16', remote: 'assets/music/bgm16.ogg',
    catalogue: '1089',
    name: 'Mirror Fall OST 03 - Fanfare Of Plummet',
    spotifyUrl: 'https://open.spotify.com/track/6FRN1tEKjKvjpssXUhFjRN',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/mirror-fall-ost-03-fanfare-of-plummet',
    appleUrl: 'https://geo.music.apple.com/us/album/mirror-fall-official-original-soundtrack-03-fanfare/1876764528?i=1876764532&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/492595002'
  }, {
    key: 'bgm17', pool: 'bgm', file: 'bgm17', remote: 'assets/music/bgm17.ogg',
    catalogue: '1090',
    name: 'Mirror Fall OST 04 - Procession Of The Luminaries',
    spotifyUrl: 'https://open.spotify.com/track/3So9yqTyhftNXjTxUQM2Dz',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/mirror-fall-ost-04-procession-of-the-luminaries',
    appleUrl: 'https://geo.music.apple.com/us/album/mirror-fall-official-original-soundtrack-04-procession/1871886164?i=1871886165&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/492595000'
  }, {
    key: 'bgm18', pool: 'bgm', file: 'bgm18', remote: 'assets/music/bgm18.ogg',
    catalogue: '1091',
    name: 'Mirror Fall OST 05 - Bobbing And Weaving',
    spotifyUrl: 'https://open.spotify.com/track/0BYDFN2usZR3L62ZWFdzDC',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/mirror-fall-ost-05-bobbing-and-weaving',
    appleUrl: 'https://geo.music.apple.com/us/album/bobbing-and-weaving-track-05/1872521924?i=1872521929&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/492594427'
  }, {
    key: 'bgm19', pool: 'bgm', file: 'bgm19', remote: 'assets/music/bgm19.ogg',
    catalogue: '0627',
    name: 'Damage Per Second',
    spotifyUrl: 'https://open.spotify.com/track/4tkTXDctJPH1JZNongygeu',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/damage-per-second',
    appleUrl: 'https://geo.music.apple.com/us/album/damage-per-second/1695276542?i=1695276543&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/302753357'
  }, {
    key: 'bgm20', pool: 'bgm', file: 'bgm20', remote: 'assets/music/bgm20.ogg',
    catalogue: '0687',
    name: 'Whimsy Number 5',
    spotifyUrl: 'https://open.spotify.com/track/2KLJ2pDtem8CrPFSw0JbZF',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/whimsy-number-5',
    appleUrl: 'https://geo.music.apple.com/au/album/whimsy-number-5/1705647659?i=1705647660&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/314313051'
  }, {
    key: 'bgm21', pool: 'bgm', file: 'bgm21', remote: 'assets/music/bgm21.ogg',
    catalogue: '0578',
    name: 'Odd Little Ways, Parte the First',
    spotifyUrl: 'https://open.spotify.com/track/0VOSRRLmahZMImyaZjgPQk',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/odd-little-ways-parte-the-first',
    appleUrl: 'https://geo.music.apple.com/us/album/odd-little-ways-parte-the-first/1687453402?i=1687453406&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/294365649'
  }, {
    key: 'bgm22', pool: 'bgm', file: 'bgm22', remote: 'assets/music/bgm22.ogg',
    catalogue: '0623A',
    name: 'Odd Little Ways, Parte The Third (Alpha Remaster)',
    spotifyUrl: 'https://open.spotify.com/track/5TqIlkv4q5citVLkImB4oX',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/olw3-alpha-remaster',
    appleUrl: 'https://geo.music.apple.com/us/album/odd-little-ways-parte-the-third-alpha-remaster/1812628122?i=1812628287&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/433815623'
  }, {
    key: 'bgm23', pool: 'bgm', file: 'bgm23', remote: 'assets/music/bgm23.ogg',
    catalogue: '0606',
    name: 'Licence To Crenellate',
    spotifyUrl: 'https://open.spotify.com/track/1wTH95nDwgwQLBAeArVb3J',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/crenelwav',
    appleUrl: 'https://geo.music.apple.com/us/album/licence-to-crenellate/1689979019?i=1689979020&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/297191792'
  }, {
    key: 'bgm24', pool: 'bgm', file: 'bgm24', remote: 'assets/music/bgm24.ogg',
    catalogue: '0949',
    name: 'The Crystal Castle',
    spotifyUrl: 'https://open.spotify.com/track/7IF6p3Ct3fWG7J9BcTIynU',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/exedexes1-wncj4-crystal-castle-v2',
    appleUrl: 'https://geo.music.apple.com/us/album/the-crystal-castle-submission-for-weekly-note/1795462300?i=1795462301&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/416399865'
  }, {
    key: 'bgm25', pool: 'bgm', file: 'bgm25', remote: 'assets/music/bgm25.ogg',
    catalogue: '0970',
    name: 'Kaleidoscopic Revelry Riff',
    spotifyUrl: 'https://open.spotify.com/track/4cEOk3hCgMe5Ak4qaF5pjT',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/kaleidoscopic-revelry-riff',
    appleUrl: 'https://geo.music.apple.com/us/album/kaleidoscopic-revelry-riff-submission-for-broken-telephone/1806023425?i=1806023426&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/427652687'
  }, {
    key: 'bgm26', pool: 'bgm', file: 'bgm26', remote: 'assets/music/bgm26.ogg',
    catalogue: '0972',
    name: 'Neon Brick Scream',
    spotifyUrl: 'https://open.spotify.com/track/0GZ8gmL9DK6n4CtkfWCiic',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/neon-brick-scream-submission-for-wncj-13-hosted-by-emscottish-for-itchio-april-2025',
    appleUrl: 'https://geo.music.apple.com/us/album/neon-brick-scream-submission-for-wncj-13-hosted-by/1808137269?i=1808137270&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/429670749'
  }, {
    key: 'bgm27', pool: 'bgm', file: 'bgm27', remote: 'assets/music/bgm27.ogg',
    catalogue: '0975',
    name: 'Elysian Armament Bazaar',
    spotifyUrl: 'https://open.spotify.com/track/3W5z5uHJflqDdZncd2dqe4',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/elysian-armament-bazaar',
    appleUrl: 'https://geo.music.apple.com/us/album/elysian-armament-bazaar-submission-for-wncj14-hosted/1809489628?i=1809489629&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/430970980'
  }, {
    key: 'bgm28', pool: 'bgm', file: 'bgm28', remote: 'assets/music/bgm28.ogg',
    catalogue: '0807',
    name: 'Action - Meander!',
    spotifyUrl: 'https://open.spotify.com/track/0nUzaIFn8w94IwH4jJJWEI',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/action-meander',
    appleUrl: 'https://geo.music.apple.com/us/album/action-meander/1729668029?i=1729668030&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/344945036'
  }, {
    key: 'bgm29', pool: 'bgm', file: 'bgm29', remote: 'assets/music/bgm29.ogg',
    catalogue: '0780',
    name: 'Flow State Ramble',
    spotifyUrl: 'https://open.spotify.com/track/31rr83GNha4dXls0uZ4eQd',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/flow-state-ramble',
    appleUrl: 'https://geo.music.apple.com/us/album/flow-state-ramble/1722919736?i=1722919737&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/336884779'
  }, {
    key: 'bgm30', pool: 'bgm', file: 'bgm30', remote: 'assets/music/bgm30.ogg',
    catalogue: '0795',
    name: 'Liquid Metallic Hydrogen',
    spotifyUrl: 'https://open.spotify.com/track/1JDgDvRtUO4yVBv8rILm7h',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/liquid-metallic-hydrogen',
    appleUrl: 'https://geo.music.apple.com/us/album/liquid-metallic-hydrogen/1725927785?i=1725927786&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/339993018'
  }, {
    key: 'bgm31', pool: 'bgm', file: 'bgm31', remote: 'assets/music/bgm31.ogg',
    catalogue: '0802',
    name: 'Zero-Sum Games',
    spotifyUrl: 'https://open.spotify.com/track/6cO54EhWkgHI8mJkrbU9jS',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/zero-sum-games',
    appleUrl: 'https://geo.music.apple.com/us/album/zero-sum-games/1728522864?i=1728522865&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/344945031'
  }, {
    key: 'bgm32', pool: 'bgm', file: 'bgm32', remote: 'assets/music/bgm32.ogg',
    catalogue: '0821',
    name: 'Radiant Reverie',
    spotifyUrl: 'https://open.spotify.com/track/0sQWWAvPs89M6xjXXjOpLT',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/radiant-reverie',
    appleUrl: 'https://geo.music.apple.com/us/album/radiant-reverie/1733144894?i=1733144896&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/349120398'
  }, {
    key: 'bgm33', pool: 'bgm', file: 'bgm33', remote: 'assets/music/bgm33.ogg',
    catalogue: '0850',
    name: 'Spherical Cow Problem',
    spotifyUrl: 'https://open.spotify.com/track/4jJQAv5xtTbubVOs0dNFcO',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/spherical-cow-problem',
    appleUrl: 'https://geo.music.apple.com/us/album/spherical-cow-problem/1741202890?i=1741203052&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/357740551'
  }, {
    key: 'bgm34', pool: 'bgm', file: 'bgm34', remote: 'assets/music/bgm34.ogg',
    catalogue: '1007',
    name: 'Venetian Blind Blues',
    spotifyUrl: 'https://open.spotify.com/track/1ZUSm8HKOxjaTQFGm3kE9z',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/venetian-blind-blues',
    appleUrl: 'https://geo.music.apple.com/us/album/venetian-blind-blues-submission-for-wncj26-hosted-by/1829177295?i=1829177296&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/450400959'
  }, {
    key: 'bgm35', pool: 'bgm', file: 'bgm35', remote: 'assets/music/bgm35.ogg',
    catalogue: '1010',
    name: 'Scintillations of Ariosche',
    spotifyUrl: 'https://open.spotify.com/track/1NjEbdVYrJ4NVrdhthAeUD',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/scintillations-of-ariosche',
    appleUrl: 'https://geo.music.apple.com/us/album/scintillations-of-ariosche-submission-for-wncj27/1830775863?i=1830775872&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/451749568'
  }, {
    key: 'bgm36', pool: 'bgm', file: 'bgm36', remote: 'assets/music/bgm36.ogg',
    catalogue: '1112',
    name: 'Lab-Born Vengeance',
    spotifyUrl: 'https://open.spotify.com/track/78KUxMpsn2tdsMVk3UUf5A',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/lab-born-vengeance',
    appleUrl: 'https://geo.music.apple.com/us/album/lab-born-vengeance/1883628601?i=1883628602&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/508282022'
  }, {
    key: 'bgm37', pool: 'bgm', file: 'bgm37', remote: 'assets/music/bgm37.ogg',
    catalogue: '1002',
    name: 'Fluxwobble\'s Hidden Chute',
    spotifyUrl: 'https://open.spotify.com/track/0uRhc7NkFm6JJEIO7X9a5D',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/fluxwobbles-hidden-chute-submission-for-wncj-23-hosted-by-emscottish-for-itchio-july-2025',
    appleUrl: 'https://geo.music.apple.com/us/album/fluxwobbles-hidden-chute-submission-for-wncj-23-hosted/1824984601?i=1824984602&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/446205231'
  }, {
    key: 'bgm38', pool: 'bgm', file: 'bgm38', remote: 'assets/music/bgm38.ogg',
    catalogue: '1046',
    name: 'Ferromagnetic Frolic',
    spotifyUrl: 'https://open.spotify.com/track/4tUUQnWs1EA8Y0v7NI32Y8',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/ferromagnetic-frolic',
    appleUrl: 'https://geo.music.apple.com/us/album/ferromagnetic-frolic/1845846064?i=1845846215&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/469275466'
  }, {
    key: 'bgm39', pool: 'bgm', file: 'bgm39', remote: 'assets/music/bgm39.ogg',
    catalogue: '1051',
    name: 'Zenith Of The Celestial Clockwork',
    spotifyUrl: 'https://open.spotify.com/track/7LugTJymqX0XWrOCwpQjoe',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/zenith-of-the-celestial-clockwork',
    appleUrl: 'https://geo.music.apple.com/us/album/smells-like-terran-spirit-iii-zenith-of-the/1848194427?i=1848194431&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/469275473'
  }, {
    key: 'bgm40', pool: 'bgm', file: 'bgm40', remote: 'assets/music/bgm40.ogg',
    catalogue: '1137',
    name: 'Hamiltonian',
    spotifyUrl: 'https://open.spotify.com/track/6NPfXUqTNr4U2QNkWgT4il',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/hamiltonian',
    appleUrl: 'https://geo.music.apple.com/us/album/hamiltonian/6769605147?i=6769605148&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/524832471'
  }, {
    key: 'bossmusic1', pool: 'boss', file: 'bossmusic1', remote: R + 'bossmusic1.mp3?E6Qs',
    catalogue: '0819',
    name: 'Boss Stage Karen',
    spotifyUrl: 'https://open.spotify.com/track/0TjTAcrt6Id2XS8wFgR88B',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/boss-stage-karen',
    appleUrl: 'https://geo.music.apple.com/us/album/boss-stage-karen/1728526980?i=1728526981&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/342457194'
  }, {
    key: 'bossmusic2', pool: 'boss', file: 'bossmusic2', remote: R + 'bossmusic2.mp3?9HzM',
    catalogue: '0769',
    name: 'This Is Making Me Positively Truculent',
    spotifyUrl: 'https://open.spotify.com/track/4Hx2VUYNuOz6WxStaC1dBC',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/this-is-making-me-positively-truculent',
    appleUrl: 'https://geo.music.apple.com/us/album/this-is-making-me-positively-truculent/1715230230?i=1715230231&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/329334293'
  }, {
    key: 'bossmusic3', pool: 'boss', file: 'bossmusic3', remote: R + 'bossmusic3.mp3?79LB',
    catalogue: '0841',
    name: 'Angst Nearing The Ides',
    spotifyUrl: 'https://open.spotify.com/track/11HRYfQ6pD6S1EBQrFBeMJ',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/angst-nearing-the-ides',
    appleUrl: 'https://geo.music.apple.com/us/album/angst-nearing-the-ides/1735664149?i=1735664150&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/351612381'
  }, {
    key: 'bossmusic4', pool: 'boss', file: 'bossmusic4', remote: R + 'bossmusic4.mp3?A8If',
    catalogue: '0804',
    name: 'Toxoplasma Of Rage',
    spotifyUrl: 'https://open.spotify.com/track/02TPTePxopunfEgX8ZTzUD',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/toxoplasma-of-rage',
    appleUrl: 'https://geo.music.apple.com/us/album/toxoplasma-of-rage/1723438410?i=1723438415&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/339396111'
  }, {
    key: 'bossmusic5', pool: 'boss', file: 'bossmusic5', remote: R + 'bossmusic5.mp3?r1ZU',
    catalogue: '0650A',
    name: 'Dealing With Incarnate Mockery (Alpha Remaster)',
    spotifyUrl: 'https://open.spotify.com/track/4yhlAZE6E1OAqueLsD2M5w',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/dealing-with-incarnate-mockery-alpha-remaster',
    appleUrl: 'https://geo.music.apple.com/us/album/dealing-with-incarnate-mockery-alpha-remaster/1780063547?i=1780063548&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/399569125'
  }, {
    key: 'dogShipMusic', pool: 'dogship', file: 'dogship', remote: R + 'dogship.mp3?avIM',
    name: 'Complete And Utter Dog-Ship',
    spotifyUrl: R + 'dogship.mp3?avIM'
  }];

  // the desktop exe plays the 96 kbps Opus twins; browsers the Vorbis Ogg; no Ogg at all, the fallback
  const probe = typeof document !== 'undefined' && document.createElement ? document.createElement('audio') : null;
  const canOgg = !!(probe && probe.canPlayType && probe.canPlayType('audio/ogg; codecs="vorbis"'));
  const desktop = !!g.dpsDesktop;
  const urlFor = (t) => (desktop ? 'assets/music/' + t.file + '.opus' : canOgg ? 'assets/music/' + t.file + '.ogg' : t.remote);

  // one element for every track: it is the one iOS unlocks on the first gesture
  const el = typeof Audio !== 'undefined' ? new Audio() : { preload: '', style: {}, pause() {}, play: () => Promise.resolve(), addEventListener() {}, getAttribute: () => null };
  el.preload = 'auto';
  el.preservesPitch = el.mozPreservesPitch = el.webkitPreservesPitch = false; // rate moves pitch, like 2.05
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  let unlocked = false;
  let pendingPlay = false; // a play the browser refused before any gesture; retried on the next one
  let userMuted = false;
  const onGesture = () => {
    if (!unlocked && !el.getAttribute('src')) {
      el.src = SILENT;
      el.play().then(() => el.pause()).catch(() => {});
    }
    unlocked = true;
    if (pendingPlay && current && !focusWants && !adWants) {
      pendingPlay = false;
      el.play().catch(() => {});
    }
  };
  if (g.addEventListener) {
    ['pointerdown', 'keydown', 'touchend'].forEach((ev) => g.addEventListener(ev, onGesture, { capture: true, passive: true }));
  }

  // the next shuffle pick per pool, fetched ahead so it cues instantly
  const blobs = new Map();
  const inflight = new Set();
  const upcoming = {};
  const randomFrom = (pool, avoid) => {
    const list = TRACKS.filter((t) => t.pool === pool);
    const pick = list.filter((t) => t !== avoid);
    return (pick.length ? pick : list)[Math.floor(Math.random() * (pick.length || list.length))];
  };
  function prefetch(t) {
    if (!t || blobs.has(t.key) || inflight.has(t.key) || (typeof location !== 'undefined' && location.protocol === 'file:') || typeof fetch !== 'function') return;
    inflight.add(t.key);
    fetch(urlFor(t))
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(r.status))))
      .then((b) => blobs.set(t.key, URL.createObjectURL(b)))
      .catch(() => {})
      .finally(() => inflight.delete(t.key));
  }
  function releaseUnused() {
    const keep = new Set(Object.values(upcoming).map((t) => t.key));
    if (current) keep.add(current.track.key);
    for (const [k, u] of blobs) {
      if (!keep.has(k)) {
        URL.revokeObjectURL(u);
        blobs.delete(k);
      }
    }
  }

  let current = null;
  let log = []; // what played and when (game clock), for the harness's soundtrack rebuild
  class Handle {
    constructor(track) {
      this.track = track;
      this.key = track.key;
      this._vol = 1;
      this._done = [];
    }
    get isPlaying() {
      return current === this && !el.paused && !el.ended;
    }
    get volume() {
      return this._vol;
    }
    set volume(v) {
      this._vol = v;
      if (current === this) el.volume = Math.max(0, Math.min(1, v));
    }
    stop() {
      if (current === this) {
        el.pause();
        current = null;
        pendingPlay = false;
      }
    }
    // the Command Reference screen pauses and resumes the music (Phaser-sound API the game already uses)
    pause() {
      if (current === this) el.pause();
    }
    resume() {
      if (current === this && el.paused && !focusWants && !adWants) el.play().catch(() => {});
    }
    on(ev, fn) {
      if (ev === 'complete') this._done.push(fn);
      return this;
    }
  }
  el.addEventListener('ended', () => {
    const h = current;
    current = null;
    if (h) h._done.forEach((fn) => fn());
  });

  // Focus loss and an ad break both silence this element. Phaser's sound.mute does not.
  // A release resumes only when neither one still wants silence, and only if this hold
  // was the one that paused a track that was already playing.
  let focusWants = false;
  let adWants = false;
  let resumeTrack = false;
  function applySilence() {
    const want = focusWants || adWants;
    if (want) {
      if (current && !el.paused) {
        el.pause();
        resumeTrack = true;
      }
    } else if (resumeTrack && current) {
      resumeTrack = false;
      el.play().catch(() => {});
    }
  }
  const hold = () => { focusWants = true; applySilence(); };
  const release = () => { focusWants = false; applySilence(); };
  function pauseForAd() { adWants = true; applySilence(); }
  function resumeForAd() { adWants = false; applySilence(); }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', () => (document.hidden ? hold() : release()));
  }
  if (g.addEventListener) {
    g.addEventListener('blur', hold);
    g.addEventListener('focus', release);
  }

  function selfCheck() {
    const bgm = TRACKS.filter((t) => t.pool === 'bgm');
    const boss = TRACKS.filter((t) => t.pool === 'boss');
    const dog = TRACKS.filter((t) => t.pool === 'dogship');
    if (bgm.length !== 40) throw new Error('CattyMusic.selfCheck: expected 40 bgm tracks, got ' + bgm.length);
    if (boss.length !== 5) throw new Error('CattyMusic.selfCheck: expected 5 boss tracks, got ' + boss.length);
    if (dog.length !== 1) throw new Error('CattyMusic.selfCheck: expected 1 dogship track, got ' + dog.length);
    const keys = new Set();
    const names = new Set();
    for (const t of TRACKS) {
      if (keys.has(t.key)) throw new Error('CattyMusic.selfCheck: duplicate key ' + t.key);
      if (names.has(t.name)) throw new Error('CattyMusic.selfCheck: duplicate name ' + t.name);
      keys.add(t.key);
      names.add(t.name);
      if (t.pool === 'bgm' || t.pool === 'boss') {
        for (const uField of ['spotifyUrl', 'soundCloudUrl', 'appleUrl', 'tidalUrl']) {
          if (!t[uField] || typeof t[uField] !== 'string' || !/^https?:\/\//.test(t[uField])) {
            throw new Error('CattyMusic.selfCheck: missing ' + uField + ' on ' + t.key);
          }
        }
      }
    }
    return { ok: true, version: '5.55', bgm: bgm.length, boss: boss.length, dogship: dog.length, total: TRACKS.length };
  }

  g.CattyMusic = {
    VERSION: '5.55',
    selfCheck: selfCheck,
    pauseForAd: pauseForAd,
    resumeForAd: resumeForAd,
    isMuted: () => userMuted,
    setMuted(on) {
      userMuted = !!on;
      el.muted = userMuted;
      const sound = g.phaserGame && g.phaserGame.sound;
      if (sound) {
        sound.mute = userMuted || focusWants || adWants;
        const gain = sound.masterMuteNode && sound.masterMuteNode.gain;
        if (gain) gain.setValueAtTime(sound.mute ? 0 : 1, sound.context.currentTime);
        const scene = g.phaserGame.scene.getScene('GameScene');
        if (scene) {
          scene._cattyMuted = sound.mute;
          if (scene.focusHeld) scene._muteBeforeHold = userMuted;
        }
      }
    },
    TRACKS,
    // the on-screen song table: names and streaming links, as main.js's songDatabase
    database: () => TRACKS.map(({ name, spotifyUrl, soundCloudUrl, appleUrl, tidalUrl }) => ({ name, spotifyUrl, soundCloudUrl, appleUrl, tidalUrl })),
    // the next shuffle pick for a pool (already fetched), and queue the one after it
    pick(pool) {
      const t = upcoming[pool] || randomFrom(pool);
      upcoming[pool] = randomFrom(pool, t);
      prefetch(upcoming[pool]);
      return t;
    },
    warm(pool) {
      if (!upcoming[pool]) upcoming[pool] = randomFrom(pool);
      prefetch(upcoming[pool]);
    },
    // play a track at a total playback rate (speed and pitch together); returns a Phaser-sound-like handle
    play(track, rate, gameTime) {
      if (current) current.stop();
      const h = new Handle(track);
      current = h;
      el.pause();
      el.src = blobs.get(track.key) || urlFor(track);
      el.defaultPlaybackRate = el.playbackRate = rate;
      el.volume = 1;
      el.muted = userMuted;
      if (focusWants || adWants) {
        resumeTrack = true;
        pendingPlay = true;
      } else el.play().catch(() => { pendingPlay = true; });
      log.push({ key: track.key, file: track.file, rate, at: gameTime });
      releaseUnused();
      return h;
    },
    takeLog() {
      const l = log;
      log = [];
      return l;
    },
    element: el,
  };
  TRACKS.forEach((t) => Object.freeze(t));
  g.CattyMusic.warm('bgm');
})(typeof window !== 'undefined' ? window : globalThis);
