// Declarative definition of the CHURCHCAST scene collections.
// build-obs.mjs turns this into real OBS exports by driving a running OBS.

export const VERSION = '0.1.0';
export const installRoot = (pkg) => `C:/ChurchCast/${pkg.folder}`;
export const HYMNFLOW_ROOT = 'C:/HymnFlow';

const WHITE = 0xFFFFFFFF;
const ACCENT = 0xFF3DB8F5; // OBS colours are ABGR: this is #F5B83D

const text = (value, size, { color = WHITE, bold = true } = {}) => ({
  kind: 'text_gdiplus_v3',
  settings: {
    text: value,
    font: { face: 'Segoe UI', size, style: bold ? 'Bold' : 'Regular', flags: bold ? 1 : 0 },
    color, opacity: 100, align: 'center', valign: 'center', outline: false,
  },
});
const image = (file) => ({ kind: 'image_source', media: { file }, settings: {} });
const browser = (settings) => ({
  kind: 'browser_source',
  settings: { width: 1920, height: 1080, fps: 30, shutdown: true, restart_when_active: true, ...settings },
});

// Shared sources: edit once, every scene that uses them updates.
export const SOURCES = {
  'IMG Logo': image('logo.png'),
  'IMG Starting Soon BG': image('bg-starting-soon.png'),
  'IMG Welcome BG': image('bg-welcome.png'),
  'IMG Worship BG': image('bg-worship.png'),
  'IMG Sermon BG': image('bg-sermon.png'),
  'IMG Scripture BG': image('bg-scripture.png'),
  'IMG Intermission BG': image('bg-intermission.png'),
  'IMG Announcements BG': image('bg-announcements.png'),
  'IMG Offering BG': image('bg-offering.png'),
  'IMG Closing BG': image('bg-closing.png'),
  'IMG Lower Third': image('lower-third.png'),
  'IMG Speaker Lower Third': image('lower-third-speaker.png'),
  'IMG Lyrics Shade': image('lyrics-scrim.png'),
  'IMG PiP Frame': image('pip-frame.png'),
  'IMG Split Frame': image('split-frame.png'),
  'TXT Church Name': text('Your Church Name', 64),
  'TXT Service Title': text('Sunday Worship Service', 44, { color: ACCENT, bold: false }),
  'TXT Starting Soon': text('Starting Soon', 130),
  'TXT Welcome': text('Welcome', 72),
  'TXT Speaker Name': text('Pastor Name', 60),
  'TXT Speaker Role': text('Senior Pastor', 40, { color: ACCENT, bold: false }),
  'TXT Announcements Title': text('Announcements', 96),
  'TXT Announcements Body': text('Bible study: Wednesday 6:00 PM\nYouth fellowship: Saturday 4:00 PM\nEdit this text in OBS', 56, { bold: false }),
  'TXT Offering Title': text('Offering & Giving', 96),
  'TXT Giving Details': text('Add your official giving details here\nCheck them twice before going live', 52, { bold: false }),
  'TXT Closing Title': text('Thank You For Joining Us', 96),
  'TXT Contact': text('Add your website, phone or social handle', 44, { bold: false }),
  'TXT Intermission': text('We Will Be Right Back', 96),
  'TXT Scripture Reference': text('John 3:16 (KJV)', 56, { color: ACCENT }),
  'TXT Scripture Text': text('For God so loved the world, that he gave\nhis only begotten Son, that whosoever\nbelieveth in him should not perish,\nbut have everlasting life.', 58, { bold: false }),
  'Countdown Timer': browser({ url: '{ROOT}/media/countdown.html?minutes=10', width: 900, height: 300 }),
  'HymnFlow Lyrics': browser({ url: '{HYMNFLOW}/obs-overlay/index.html' }),
  'HymnFlow Scripture': browser({ url: '{HYMNFLOW}/obs-overlay/scripture.html' }),
};

// Placement helpers. All values are pixels on a 1920x1080 canvas.
const full = (source, extra = {}) => ({ source, x: 0, y: 0, w: 1920, h: 1080, ...extra });
const at = (source, x, y, w, h, extra = {}) => ({ source, x, y, w, h, ...extra });
const centred = (source, y, w = 1700, h = 220) => ({ source, x: 960, y, w, h, text: 'center' });
const left = (source, x, y, w, h = 90) => ({ source, x, y, w, h, text: 'left' });

const camera = (n) => full(`[SRC] Camera ${n}`);
const audio = { source: '[SRC] Church Audio' };
const bug = at('IMG Logo', 1740, 40, 140, 140);

// Nested "device" scenes: the volunteer assigns each device exactly once.
const cameraNest = (n) => ({
  name: `[SRC] Camera ${n}`,
  items: [
    full(`IMG Placeholder Camera ${n}`),
    full(`Video Capture ${n} (assign device)`),
  ],
});
const deviceSources = (n) => {
  const out = {
    'Church Audio Input (assign device)': { kind: 'wasapi_input_capture', settings: { device_id: 'default' } },
    'IMG Placeholder Presentation': image('placeholder-presentation.png'),
    'Presentation Window (assign window)': { kind: 'window_capture', settings: {} },
  };
  for (let i = 1; i <= n; i++) {
    out[`IMG Placeholder Camera ${i}`] = image(`placeholder-camera-${i}.png`);
    out[`Video Capture ${i} (assign device)`] = { kind: 'dshow_input', settings: {} };
  }
  return out;
};
const nests = (n) => [
  ...Array.from({ length: n }, (_, i) => cameraNest(i + 1)),
  { name: '[SRC] Presentation', items: [full('IMG Placeholder Presentation'), full('Presentation Window (assign window)')] },
  { name: '[SRC] Church Audio', items: [{ source: 'Church Audio Input (assign device)' }] },
];

// Reusable scene bodies.
const S = {
  countdown: [full('IMG Starting Soon BG'), at('IMG Logo', 860, 60, 200, 200), centred('TXT Starting Soon', 390),
    at('Countdown Timer', 510, 510, 900, 300), centred('TXT Church Name', 875, 1700, 100), centred('TXT Service Title', 970, 1700, 70)],
  welcome: [camera(1), full('IMG Lower Third'), left('TXT Welcome', 130, 850, 1050), left('TXT Church Name', 130, 932, 1050, 70), bug, audio],
  worship: [camera(1), bug, audio],
  speaker: [camera(1), full('IMG Speaker Lower Third'), left('TXT Speaker Name', 130, 852, 850, 80), left('TXT Speaker Role', 130, 935, 850, 60), bug, audio],
  presentation: [full('[SRC] Presentation'), audio],
  scripture: [camera(1), full('HymnFlow Lyrics'), full('HymnFlow Scripture'), bug, audio],
  scriptureManual: [full('IMG Scripture BG'), centred('TXT Scripture Reference', 260, 1450, 100), centred('TXT Scripture Text', 580, 1450, 560), audio],
  lyrics: [camera(1), full('IMG Lyrics Shade'), full('HymnFlow Lyrics'), bug, audio],
  hymnFull: [full('IMG Worship BG'), full('HymnFlow Lyrics'), audio],
  announcements: [full('IMG Announcements BG'), centred('TXT Announcements Title', 180), centred('TXT Announcements Body', 620, 1500, 560), bug, audio],
  offering: [full('IMG Offering BG'), centred('TXT Offering Title', 240), centred('TXT Giving Details', 640, 1100, 420), bug, audio],
  closing: [full('IMG Closing BG'), at('IMG Logo', 840, 110, 240, 240), centred('TXT Closing Title', 480), centred('TXT Church Name', 660, 1700, 110), centred('TXT Contact', 780, 1700, 80)],
  intermission: [full('IMG Intermission BG'), at('IMG Logo', 860, 170, 200, 200), centred('TXT Intermission', 540), centred('TXT Church Name', 720, 1700, 100)],
  pip: [camera(1), at('[SRC] Camera 2', 1248, 684, 608, 342), full('IMG PiP Frame'), audio],
  split: [full('IMG Sermon BG'), at('[SRC] Camera 1', 40, 270, 900, 506), at('[SRC] Camera 2', 980, 270, 900, 506), full('IMG Split Frame'), centred('TXT Church Name', 130, 1700, 100), centred('TXT Service Title', 900, 1700, 80), audio],
  sermonSlides: [full('IMG Sermon BG'), at('[SRC] Presentation', 40, 140, 1180, 664), at('[SRC] Camera 1', 1250, 140, 630, 354), left('TXT Speaker Name', 1250, 540, 630, 80), left('TXT Speaker Role', 1250, 630, 630, 60), left('TXT Church Name', 40, 900, 1840, 90), audio],
  lowerThirdCam: [camera(1), full('IMG Lower Third'), left('TXT Service Title', 130, 862, 1050, 70), left('TXT Church Name', 130, 932, 1050, 70), audio],
};
const scenes = (list) => list.map(([name, body]) => ({ name, items: body }));

export const PACKAGES = [
  {
    id: 'small-church', folder: 'ChurchCast-Small-Church', title: 'ChurchCast Small Church', cameras: 1,
    scenes: scenes([
      ['01 Starting Soon', S.countdown], ['02 Welcome', S.welcome], ['03 Live Worship', S.worship],
      ['04 Live Preaching', S.speaker], ['05 Full-Screen Presentation', S.presentation],
      ['06 Bible Scripture', S.scripture], ['07 Hymn and Lyrics', S.lyrics], ['08 Announcements', S.announcements],
      ['09 Offering', S.offering], ['10 Closing Thank You', S.closing],
    ]),
  },
  {
    id: 'standard-church', folder: 'ChurchCast-Standard-Church', title: 'ChurchCast Standard Church', cameras: 3,
    scenes: scenes([
      ['01 Countdown', S.countdown], ['02 Welcome', S.welcome], ['03 Main Camera', S.worship],
      ['04 Camera 2', [camera(2), bug, audio]], ['05 Camera 3', [camera(3), bug, audio]],
      ['06 Camera with Lower Third', S.lowerThirdCam], ['07 Picture-in-Picture', S.pip],
      ['08 Worship Lyrics', S.lyrics], ['09 Hymn Presentation', S.hymnFull], ['10 Bible Verse', S.scripture],
      ['11 Sermon Presentation', S.sermonSlides], ['12 Preacher Identification', S.speaker],
      ['13 Announcements', S.announcements], ['14 Offering', S.offering], ['15 Closing', S.closing],
    ]),
  },
  {
    id: 'advanced-church', folder: 'ChurchCast-Advanced-Church', title: 'ChurchCast Advanced Church', cameras: 4,
    scenes: scenes([
      ['01 Countdown', S.countdown], ['02 Welcome', S.welcome], ['03 Camera 1', S.worship],
      ['04 Camera 2', [camera(2), bug, audio]], ['05 Camera 3', [camera(3), bug, audio]], ['06 Camera 4', [camera(4), bug, audio]],
      ['07 Camera with Lower Third', S.lowerThirdCam], ['08 Picture-in-Picture', S.pip], ['09 Split Screen', S.split],
      ['10 Worship Lyrics', S.lyrics], ['11 Hymn Full Screen', S.hymnFull], ['12 Bible Verse', S.scripture],
      ['13 Scripture Full Screen (manual)', S.scriptureManual], ['14 Sermon with Slides', S.sermonSlides],
      ['15 Speaker Identification', S.speaker], ['16 Full-Screen Presentation', S.presentation],
      ['17 Announcements', S.announcements], ['18 Offering', S.offering], ['19 Intermission', S.intermission], ['20 Closing', S.closing],
    ]),
  },
];

export const resolve = (pkg) => ({
  ...pkg,
  nests: nests(pkg.cameras),
  sources: { ...SOURCES, ...deviceSources(pkg.cameras) },
});

// Audio filter starting points. "enabled" is the default shipped in the collection.
export const AUDIO_FILTERS = [
  { name: 'Noise Suppression (microphones only)', kind: 'noise_suppress_filter_v2', enabled: false, settings: { method: 'rnnoise' } },
  { name: 'Gain', kind: 'gain_filter', enabled: true, settings: { db: 0.0 } },
  { name: 'Compressor', kind: 'compressor_filter', enabled: true, settings: { ratio: 3.0, threshold: -18.0, attack_time: 6, release_time: 60, output_gain: 0.0 } },
  { name: 'Limiter', kind: 'limiter_filter', enabled: true, settings: { threshold: -3.0, release_time: 60 } },
];
