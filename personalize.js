'use strict';
(() => {
  const html = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const defaults = {mode:'system',seed:'avatar',motion:true};
  let prefs = {...defaults,...readSetting('appearance',{})};
  let avatarSeed = '#2fb3fa'; // Fallback when a local file cannot be sampled via canvas.
  const presets = {'头像':'avatar','蓝莓':'#2765dc','薰衣草':'#9352ce','薄荷':'#00886c','柿子':'#df6422','玫瑰':'#da4682'};
  const modes = {light:['light_mode','浅色'],dark:['dark_mode','深色'],system:['settings_brightness','跟随系统']};
  const validColor = color => /^#[\da-f]{6}$/i.test(color);
  function applyTheme() {
    const night = prefs.mode === 'system' ? dark.matches : prefs.mode === 'dark';
    const {Hct,TonalPalette,argbFromHex,hexFromArgb} = Material;
    const base = Hct.fromInt(argbFromHex(validColor(prefs.seed) ? prefs.seed : avatarSeed));
    // A slightly deeper blue for contrast against the very pale sky.
    const hue = base.hue + (prefs.seed === 'avatar' && Math.abs(base.hue - 246) < 22 ? 23 : 0);
    const palettes = {};
    function tone(chroma, lightTone, darkTone, offset = 0) {
      const id = `${chroma}:${offset}`;
      palettes[id] ??= TonalPalette.fromHueAndChroma(hue + offset,chroma);
      return hexFromArgb(palettes[id].tone(night ? darkTone : lightTone));
    }
    const colors = {
      bg:tone(6,98.5,9), paper:tone(7,100,20), soft:tone(11,95.6,15), line:tone(14,89,27),
      ink:tone(17,16,93), muted:tone(15,33,80), primary:tone(68,44,81), 'on-primary':tone(54,100,19),
      pill:tone(31,90,27), strong:tone(48,30,91), sky:tone(37,85,39,-18), mist:tone(16,95.5,16,-11),
      lilac:tone(24,93.8,21,32), plum:tone(32,22,92,32), violet:tone(54,40,82,32),
    };
    for (const [name,value] of Object.entries(colors)) html.style.setProperty('--'+name,value);
    html.style.setProperty('--rotation', (hue - 265) + 'deg');
    html.style.colorScheme = night ? 'dark' : 'light';
    html.toggleAttribute('data-dark', night);
    html.dataset.reduce = String(!prefs.motion || reduced.matches);
    $('meta[name="theme-color"]').content = colors.bg;
    const mode = $('#mode');
    mode.title = night ? '切换到浅色' : '切换到深色';
    mode.setAttribute('aria-label',mode.title);
    mode.innerHTML = icon(night ? 'light_mode' : 'dark_mode');
  }
  function saveTheme() { applyTheme(); saveSetting('appearance',prefs); }
  applyTheme();
  dark.addEventListener('change', applyTheme);
  reduced.addEventListener('change', applyTheme);
  if (location.protocol !== 'file:') {
    // The library samples image.width × image.height. Use intrinsic size, not the small avatar in the header.
    const image = new Image();
    image.src = $('.avatar img').src;
    image.decode().then(() => Material.sourceColorFromImage(image)).then(seed => {
      avatarSeed = Material.hexFromArgb(seed);
      if (prefs.seed === 'avatar') applyTheme();
    }).catch(() => { /* The built-in color also works offline. */ });
  }
  $('#mode').onclick = event => {
    prefs.mode = html.hasAttribute('data-dark') ? 'light' : 'dark';
    if (!document.startViewTransition || isReduced()) return saveTheme();
    const x = event.clientX || innerWidth - 70, y = event.clientY || 32;
    const radius = Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    html.classList.add('revealing');
    const transition = document.startViewTransition(saveTheme);
    transition.ready.then(() => html.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${radius}px at ${x}px ${y}px)`]},
      {duration:460,easing:'ease-out',pseudoElement:'::view-transition-new(root)'})).catch(() => {});
    transition.finished.finally(() => html.classList.remove('revealing'));
  };
  function appearance() {
    openSheet('外观设置', `<h3>颜色模式</h3>
      <div class="segmented">${Object.entries(modes).map(([key,[symbol,title]]) => `<button data-mode="${key}">${icon(symbol)}${title}</button>`).join('')}</div>
      <h3>主题色</h3><div class="swatches">${Object.entries(presets).map(([label,seed]) =>
        `<button class="swatch" style="background:${seed === 'avatar' ? `url('./avatar.png') center/cover` : seed}" title="${label}" aria-label="${label}" data-seed="${seed}">${icon('check')}</button>`).join('')}
      <label class="swatch custom" title="自定义颜色">${icon('add')}<input type="color" id="custom" aria-label="自定义颜色" value="${validColor(prefs.seed) ? prefs.seed : avatarSeed}"></label></div>
      <p class="explain" id="tone-name"></p>
      <div class="row">动画效果<m3e-switch id="motion" aria-label="动画效果" ${prefs.motion ? 'checked' : ''}></m3e-switch></div>
      <div class="actions"><button id="defaults">${icon('restart_alt')}恢复默认</button><m3e-button variant="filled" id="done">完成</m3e-button></div>`);
    function sync() {
      for (const btn of $$('[data-mode]',sheet)) btn.setAttribute('aria-pressed',btn.dataset.mode === prefs.mode);
      for (const btn of $$('[data-seed]',sheet)) btn.setAttribute('aria-pressed',btn.dataset.seed === prefs.seed);
      const label = Object.keys(presets).find(key => presets[key] === prefs.seed);
      $('.custom').classList.toggle('selected',!label);
      $('.custom').style.backgroundColor = !label && validColor(prefs.seed) ? prefs.seed : '';
      $('#tone-name').textContent = (label === '头像' ? '自动从头像取色' : label || '自定义颜色') + (reduced.matches ? ' · 系统已开启减少动态效果' : '');
    }
    sync();
    for (const btn of $$('[data-mode],[data-seed]',sheet)) btn.onclick = () => {
      if (btn.dataset.seed) prefs.seed = btn.dataset.seed;
      else prefs.mode = btn.dataset.mode;
      saveTheme(); sync();
    };
    $('#custom').oninput = event => {prefs.seed = event.target.value; saveTheme(); sync();};
    $('#motion').onchange = event => {prefs.motion = event.target.checked; saveTheme();};
    $('#done').onclick = () => sheet.close();
    $('#defaults').onclick = () => { prefs = {...defaults}; saveTheme(); appearance(); };
  }
  $('#settings').onclick = appearance;

  function terminal() {
    openSheet('bcdidit67@website: ~',`<div id="history" role="log"></div>
      <form id="shell"><label for="command">~ $</label><input id="command" autofocus autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="120" aria-label="模拟命令"><button aria-label="执行">${icon('keyboard_return')}</button></form>`, 'terminal');
    const history = $('#history'), input = $('#command');
    const commands = {
      help:'whoami · cat status · ls · ls projects · ls blog · date · clear · exit\n也许可以试试 sudo apt install money',
      whoami:'用AI开发的穷初中生', 'cat status':'正在尝试学习 Linux',
      ls:'status   projects/   blog/', 'ls projects':'DroidSMB', 'ls blog':posts.length ? posts.map(p => p.title).join(' / ') : '没有',
      'sudo apt install money':'E: Unable to locate package money',
    };
    function print(line) {
      const p = document.createElement('div'); p.textContent = line;
      history.append(p); history.scrollTop = history.scrollHeight;
    }
    print('模拟终端 · 输入 help 查看命令');
    const issued = [];
    let pos = 0;
    input.onkeydown = e => {
      if (!['ArrowUp','ArrowDown'].includes(e.key)) return;
      e.preventDefault(); pos = Math.min(issued.length,Math.max(0,pos+(e.key === 'ArrowUp' ? -1 : 1)));
      input.value = issued[pos] || '';
    };
    $('#shell').onsubmit = e => {
      e.preventDefault();
      const command = input.value.trim().replace(/\s+/g,' ').replace(/\/$/,'');
      if (!command) return;
      print('~ $ ' + command); issued.push(command); pos = issued.length; input.value = '';
      if (command === 'exit') return sheet.close();
      if (command === 'clear') history.replaceChildren();
      else if (command === 'date') print(new Date().toLocaleString('zh-CN'));
      else print(Object.hasOwn(commands,command) ? commands[command] : `找不到命令：${command}，输入 help 查看帮助。`);
      input.focus();
    };
  }
  $('#console').onclick = terminal;
  const shapes = ['12-sided-cookie','4-leaf-clover','sunny','heart','pixel-circle','6-sided-cookie'];
  let count = 0, step = 0, last = 0;
  $('.avatar').onclick = () => {
    const now = performance.now();
    count = now - last < 1000 ? count + 1 : 1; last = now;
    $('.avatar m3e-shape').name = shapes[++step % shapes.length];
    if (count === 5) { count = 0; terminal(); }
  };
})();
