// Setup Wizard UI. Runs entirely in the browser; nothing is uploaded anywhere.
(function () {
  const D = window.CC_DATA, L = window.CCLogic;
  const host = document.getElementById('wizard');
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter((k) => k !== null && k !== undefined));
    return n;
  };
  const DETAILS = L.DETAILS;

  const form = el('form');
  for (const q of L.QUESTIONS) {
    const set = el('fieldset', {}, el('legend', { textContent: q.title }));
    for (const [value, label] of q.options) {
      const def = [].concat(L.DEFAULTS[q.id]).includes(value);
      set.append(el('label', { className: 'opt' }, el('input', { type: q.multi ? 'checkbox' : 'radio', name: q.id, value, checked: def }), ' ' + label));
    }
    form.append(set);
  }
  const brandSet = el('fieldset', {}, el('legend', { textContent: 'Make it yours (all optional)' }));
  const field = (label, props) => el('label', { className: 'field' }, label, el('input', props));
  for (const [id, label] of DETAILS) brandSet.append(field(label, { name: id, maxLength: 80 }));
  brandSet.append(
    field('Accent colour', { name: 'accent', type: 'color', value: D.brand.accent.toLowerCase() }),
    field('Church logo (square PNG or JPG)', { name: 'logo', type: 'file', accept: 'image/png,image/jpeg' }),
    field('Countdown length in minutes', { name: 'minutes', type: 'number', min: 1, max: 180, value: 10 }),
  );
  form.append(brandSet, el('button', { type: 'submit', textContent: 'Show my recommendation' }));
  const output = el('section', { id: 'result', tabIndex: -1 });
  host.append(form, output);

  function read() {
    const data = new FormData(form);
    const answers = {};
    for (const q of L.QUESTIONS) answers[q.id] = q.multi ? data.getAll(q.id) : data.get(q.id);
    const details = {};
    for (const [id] of DETAILS) details[id] = String(data.get(id) || '').trim();
    details.accent = data.get('accent');
    details.minutes = Math.min(180, Math.max(1, Math.round(Number(data.get('minutes')) || 10)));
    details.logo = form.elements.logo.files[0] || null;
    return { answers, details };
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { answers, details } = read();
    const rec = L.recommend(answers);
    const pkg = { ...D.packages.find((p) => p.id === rec.package), };
    const profile = D.profiles.find((p) => p.id === rec.profile);
    const planText = L.plan(rec, pkg, profile, details);
    const status = el('p', { role: 'status' });
    const build = el('button', { type: 'button', textContent: 'Download my configuration ZIP' });
    build.addEventListener('click', async () => {
      build.disabled = true;
      try {
        status.textContent = 'Building your package…';
        await download(pkg, profile, rec, details, planText);
        status.textContent = 'Done. Extract the ZIP to C:\\ChurchCast and open SETUP-PLAN.md.';
      } catch (err) {
        status.replaceChildren(
          location.protocol === 'file:' ? 'The ZIP cannot be built when this page is opened straight from a folder. Download the standard package instead: ' : `Could not build the ZIP (${err.message}). Download the standard package instead: `,
          el('a', { href: `downloads/${pkg.zip}`, textContent: pkg.zip }));
      }
      build.disabled = false;
    });
    output.replaceChildren(
      el('h2', { textContent: `Recommended: ${pkg.name}` }),
      el('p', { textContent: `${pkg.description} ${pkg.scenes} scenes · ${pkg.status}. Streaming profile: ${profile.name}.` }),
      ...[...rec.warnings, L.accentWarning(details.accent)].filter(Boolean).map((w) => el('p', { className: 'warn', textContent: w })),
      build, status,
      el('details', {}, el('summary', { textContent: 'Read the setup plan' }), el('pre', { textContent: planText })),
    );
    output.focus();
  });

  function loadImage(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob), img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image could not be read')); };
      img.src = url;
    });
  }
  async function toPng(img, w, h) {
    const canvas = el('canvas', { width: w, height: h });
    const scale = Math.min(w / img.width, h / img.height);
    canvas.getContext('2d').drawImage(img, (w - img.width * scale) / 2, (h - img.height * scale) / 2, img.width * scale, img.height * scale);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
    return new Uint8Array(await blob.arrayBuffer());
  }

  async function download(pkg, profile, rec, details, planText) {
    const enc = new TextEncoder(), files = [];
    const recolour = details.accent.toLowerCase() !== D.brand.accent.toLowerCase();
    for (const path of pkg.files) {
      if (path.startsWith('profiles/') && !path.startsWith(`profiles/${profile.folder}/`)) continue;
      const res = await fetch(`packages/${pkg.id}/${path.split('/').map(encodeURIComponent).join('/')}`);
      if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
      let data = new Uint8Array(await res.arrayBuffer());
      const name = path.split('/').pop();
      if (path === pkg.collection) {
        data = enc.encode(JSON.stringify(L.customise(JSON.parse(new TextDecoder().decode(data)), rec, details, D.brand.accent), null, 2));
      } else if (path === 'media/logo.png' && details.logo) {
        data = await toPng(await loadImage(details.logo), 512, 512);
      } else if (path.startsWith('media/') && recolour && D.svgs[name]) {
        const svg = D.svgs[name].split(D.brand.accent).join(details.accent);
        const size = name === 'logo.png' ? [512, 512] : [1920, 1080];
        data = await toPng(await loadImage(new Blob([svg], { type: 'image/svg+xml' })), ...size);
      }
      files.push({ name: `${pkg.folder}/${path}`, data });
    }
    files.push({ name: `${pkg.folder}/SETUP-PLAN.md`, data: enc.encode(planText.replace(/\n/g, '\r\n')) });
    files.push({ name: `${pkg.folder}/wizard-choices.json`, data: enc.encode(JSON.stringify({ version: D.version, answers: rec.answers, package: pkg.id, profile: profile.id }, null, 2)) });
    const blob = new Blob(window.CCZip.zipParts(files), { type: 'application/zip' });
    const a = el('a', { href: URL.createObjectURL(blob), download: `${pkg.folder}-v${D.version}-custom.zip` });
    window.CCLastZip = blob;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
})();
