// Pure recommendation rules for the Setup Wizard. No DOM access, so it can be tested with Node.
(function (root) {
  const QUESTIONS = [
    { id: 'size', title: 'How big is your production?', options: [['small', 'Small church'], ['medium', 'Medium-sized church'], ['large', 'Large church'], ['broadcast', 'Advanced broadcast setup']] },
    { id: 'cameras', title: 'How many cameras? (count phones too)', options: [['1', 'One'], ['2', 'Two'], ['3', 'Three'], ['4', 'Four or more']] },
    { id: 'phones', title: 'Are any cameras smartphones?', options: [['no', 'No'], ['yes', 'Yes']] },
    { id: 'audio', title: 'Where does your sound come from?', options: [['mixer', 'Church audio mixer'], ['interface', 'USB audio interface'], ['usbmic', 'USB microphone'], ['multimic', 'Several microphones, no mixer'], ['cameramic', 'Camera microphone']] },
    { id: 'presentation', title: 'What do you present? (choose all that apply)', multi: true, options: [['hymnflow', 'HymnFlow hymns'], ['bible', 'Bible and scripture'], ['powerpoint', 'PowerPoint'], ['browser', 'Browser-based presentation']] },
    { id: 'platform', title: 'Where will you stream?', options: [['youtube', 'YouTube'], ['facebook', 'Facebook'], ['both', 'Both'], ['rtmp', 'Custom RTMP platform']] },
    { id: 'computer', title: 'Your streaming computer', options: [['basic', 'Basic laptop'], ['mid', 'Mid-range laptop'], ['high', 'High-performance desktop'], ['dedicated', 'Dedicated production computer']] },
    { id: 'upload', title: 'Measured internet UPLOAD speed at church', options: [['unknown', 'I have not measured it'], ['low', 'Under 3 Mbps'], ['limited', '3 to 7 Mbps'], ['standard', '7 to 10 Mbps'], ['high', '10 Mbps or more']] },
    { id: 'resolution', title: 'Preferred picture', options: [['480', '480p (poor internet)'], ['720', '720p'], ['1080', '1080p']] },
  ];
  const DEFAULTS = { size: 'small', cameras: '1', phones: 'no', audio: 'mixer', presentation: ['hymnflow', 'bible'], platform: 'youtube', computer: 'mid', upload: 'unknown', resolution: '720' };
  const LEVELS = ['limited', 'standard', 'high'];

  function recommend(input) {
    const a = { ...DEFAULTS, ...input };
    const warnings = [];
    const cameras = Number(a.cameras);
    let pkg = cameras >= 4 ? 'advanced-church' : cameras >= 2 ? 'standard-church' : 'small-church';
    if (cameras >= 2 && a.size === 'broadcast') pkg = 'advanced-church';
    if (cameras === 1 && (a.size === 'large' || a.size === 'broadcast')) warnings.push('With one camera the Small Church package fits best. Move up when you add cameras.');
    if (pkg !== 'small-church') warnings.push('The Standard and Advanced packages are previews. Rehearse fully before using them in a service.');
    if (pkg === 'advanced-church' && a.computer === 'basic') warnings.push('A basic laptop is unlikely to handle four cameras. Test early.');

    const want = { 480: 0, 720: 1, 1080: 2 }[a.resolution];
    const upload = { unknown: 1, low: 0, limited: 0, standard: 1, high: 2 }[a.upload];
    const cpu = { basic: 1, mid: 2, high: 2, dedicated: 2 }[a.computer];
    let level = Math.min(want, upload, cpu);
    if (a.platform === 'both') {
      level = Math.max(0, level - 1);
      warnings.push('Sending to two platforms from this computer needs double the upload. A restreaming service avoids that.');
    }
    if (a.computer === 'basic' && pkg !== 'small-church') level = 0;
    if (a.upload === 'unknown') warnings.push('Measure your upload speed at church before the first stream.');
    if (a.upload === 'low') warnings.push('Under 3 Mbps upload may not carry a stable stream even at the lowest profile. Record locally and test first.');
    if (level < want) warnings.push('A lower profile than your preferred picture was chosen to protect stability.');
    const profile = LEVELS[level];

    const noiseSuppression = a.audio === 'usbmic' || a.audio === 'cameramic';
    const audioAdvice = {
      mixer: 'Send a mixer aux output through a USB audio interface (or the mixer USB out). Noise suppression stays off.',
      interface: 'Select the interface in [SRC] Church Audio. Noise suppression stays off.',
      usbmic: 'Place the microphone close to the speaker. Noise suppression is switched on.',
      multimic: 'Plug the microphones into a small mixer or multi-input interface and feed OBS one mix.',
      cameramic: 'Camera microphones sound distant. Noise suppression is on; plan for a mixer or USB microphone.',
    }[a.audio];

    const required = ['OBS Studio (includes Browser Source, OBS WebSocket and the audio filters)'];
    const presentation = [].concat(a.presentation);
    if (presentation.includes('hymnflow') || presentation.includes('bible')) required.push('HymnFlow 2.12.0 or newer');
    const optional = [];
    if (a.phones === 'yes') optional.push('DroidCam OBS');
    if (a.platform === 'both') optional.push('Multiple RTMP Output');
    if (pkg === 'advanced-church') optional.push('Move Transition', 'Downstream Keyer', 'Advanced Scene Switcher');

    return { package: pkg, profile, noiseSuppression, audioAdvice, required, optional, warnings, answers: { ...a, presentation } };
  }

  function plan(rec, pkg, profile, details) {
    const a = rec.answers;
    const platform = {
      youtube: ['Verify the channel and enable live streaming (first time: up to 24 hours).', 'YouTube Studio > Create > Go live > Stream.', 'OBS Settings > Stream > YouTube - RTMPS.'],
      facebook: ['Account at least 60 days old; Page or professional profile with 100+ followers.', 'Copy the stream key from Live Producer.', 'OBS Settings > Stream > Facebook Live.'],
      both: ['Set up YouTube and Facebook as above.', 'Use a restreaming service or the Multiple RTMP Output plugin (needs double upload).'],
      rtmp: ['Get the server URL and key from your provider.', 'OBS Settings > Stream > Custom.'],
    }[a.platform];
    const pres = [];
    if (a.presentation.includes('hymnflow')) pres.push('HymnFlow: extract to C:\\HymnFlow, add the custom dock (guides/hymnflow.html).');
    if (a.presentation.includes('bible')) pres.push('Bible: use HymnFlow Quick Scripture and the Bible scene.');
    if (a.presentation.includes('powerpoint')) pres.push('PowerPoint: assign its window in [SRC] Presentation.');
    if (a.presentation.includes('browser')) pres.push('Browser presentation: capture its window in [SRC] Presentation, or add a Browser Source there.');
    const cams = Array.from({ length: pkg.cameras }, (_, i) => `[SRC] Camera ${i + 1}: double-click Video Capture ${i + 1} and choose the device.`);
    const list = (items) => items.map((x) => `- ${x}`).join('\n');
    const checks = (items) => items.map((x) => `- [ ] ${x}`).join('\n');
    return `# Setup plan for ${details.church || 'your church'}

## 1. Scene collection
${pkg.name} (${pkg.status}). File: ${pkg.collection}

## 2. Software
Required:
${list(rec.required)}
Optional:
${list(rec.optional.length ? rec.optional : ['none'])}

## 3. Streaming profile
${profile.name}: ${profile.width}x${profile.height}, ${profile.fps} fps, ${profile.videoKbps} kbps video, ${profile.audioKbps} kbps audio.
Needs about ${profile.minUploadMbps} Mbps upload or more.

## 4. Audio
${rec.audioAdvice}
Filters: compressor and limiter on; noise suppression ${rec.noiseSuppression ? 'on' : 'off'}.

## 5. Graphics
Included in media/, with your accent colour. Edit TXT sources in OBS to change words.

## 6. Presentation
${list(pres.length ? pres : ['No presentation software selected.'])}

## 7. Cameras
${list(cams)}${a.phones === 'yes' ? '\n- Phones: see guides/audio-video.html.' : ''}

## 8. Streaming platform
${list(platform)}

## 9. Installation checklist
${checks(['Install OBS from obsproject.com/download', `Extract this ZIP to C:\\ChurchCast`, `Close OBS, then double-click Install-ChurchCast.bat (or by hand: Scene Collection > Import > ${pkg.collection}, and Profile > Import > profiles/${profile.folder})`, 'Install HymnFlow if listed above', 'Assign cameras and audio in the [SRC] scenes', 'Enter your stream key (never share it)'])}

## 10. Pre-broadcast tests
${checks(['Record 3 minutes and play it back', 'Check lip sync with a clap', 'Show a hymn and a scripture', 'Click through every scene', 'Private test stream for 10 minutes', 'Dropped frames under 1%'])}
${rec.warnings.length ? `\n## Please note\n${list(rec.warnings)}\n` : ''}`;
  }

  const DETAILS = [
    ['church', 'Church name', 'TXT Church Name'], ['service', 'Service title', 'TXT Service Title'],
    ['pastor', "Pastor or speaker's name", 'TXT Speaker Name'], ['role', 'Their title', 'TXT Speaker Role'],
    ['reference', 'Opening scripture reference (optional)', 'TXT Scripture Reference'],
    ['contact', 'Website, phone or social handle', 'TXT Contact'],
  ];

  // OBS stores colours as ABGR integers.
  const obsColour = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 + ((n & 255) << 16) + (n & 0xff00) + (n >> 16)) >>> 0;
  };

  // Apply the church's choices to an OBS scene collection (parsed JSON).
  function customise(collection, rec, details, defaultAccent) {
    const byName = new Map(collection.sources.map((s) => [s.name, s]));
    for (const [id, , source] of DETAILS) {
      const s = byName.get(source);
      if (s && details[id]) s.settings.text = details[id];
    }
    const accent = obsColour(details.accent), oldAccent = obsColour(defaultAccent);
    for (const s of collection.sources) if (s.settings && s.settings.color === oldAccent) s.settings.color = accent;
    const timer = byName.get('Countdown Timer');
    if (timer) timer.settings.url = timer.settings.url.replace(/minutes=\d+/, `minutes=${details.minutes}`);
    const mic = byName.get('Church Audio Input (assign device)');
    const filter = mic && (mic.filters || []).find((f) => f.name.startsWith('Noise Suppression'));
    if (filter) filter.enabled = rec.noiseSuppression;
    return collection;
  }

  // The accent colour is used for text on the dark navy background (#0B1426).
  function accentWarning(accent, background = '#0b1426') {
    const lum = (hex) => {
      const n = parseInt(hex.slice(1), 16);
      return [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
        .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
    };
    const [a, b] = [lum(accent), lum(background)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    return ratio < 4.5 ? 'This accent colour is dark, so small accent-coloured text will be hard to read on the dark background. Pick a brighter colour.' : null;
  }

  const api = { QUESTIONS, DEFAULTS, DETAILS, recommend, plan, customise, accentWarning };
  if (typeof module !== 'undefined') module.exports = api;
  else root.CCLogic = api;
})(this);
