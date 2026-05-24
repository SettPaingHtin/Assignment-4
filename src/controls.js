const state = {
  lightAngle: 45,
  lightY:     3,
  lightR:     5,
  camAngle:   30,
  camH:       6,
  spotAngle:  25,
  animSpeed:  0.5,
  lightOn:    true,
  spotOn:     true,
  normVis:    false,
  animate:    true,
  lightR2:    1.0,
  lightG:     0.85,
  lightB:     0.7,
};

function bindSlider(id, key, dispId, fmt) {
  const el   = document.getElementById(id);
  const disp = document.getElementById(dispId);
  if (!el || !disp) return;
  el.addEventListener('input', () => {
    state[key]       = parseFloat(el.value);
    disp.textContent = fmt ? fmt(state[key]) : state[key].toFixed(2);
  });
}

function bindToggle(id, key, onLabel, offLabel) {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.addEventListener('click', () => {
    state[key]      = !state[key];
    btn.textContent = state[key] ? onLabel : offLabel;
    btn.classList.toggle('on', state[key]);
  });
}

function initControls() {
  bindSlider('lx',      'lightAngle', 'lxv',      v => `${Math.round(v)}°`);
  bindSlider('ly',      'lightY',     'lyv');
  bindSlider('lr',      'lightR',     'lrv');
  bindSlider('cam',     'camAngle',   'camv',     v => `${Math.round(v)}°`);
  bindSlider('camh',    'camH',       'camhv');
  bindSlider('spotang', 'spotAngle',  'spotangv', v => `${Math.round(v)}°`);
  bindSlider('lr2',     'lightR2',    'lr2v');
  bindSlider('lg',      'lightG',     'lgv');
  bindSlider('lb',      'lightB',     'lbv');
  bindSlider('spd',     'animSpeed',  'spdv');

  bindToggle('btnLight',   'lightOn',  'Point Light ON',  'Point Light OFF');
  bindToggle('btnSpot',    'spotOn',   'Spot Light ON',   'Spot Light OFF');
  bindToggle('btnNorm',    'normVis',  'Normal Vis ON',   'Normal Vis OFF');
  bindToggle('btnAnimate', 'animate',  'Animate ON',      'Animate OFF');
}
