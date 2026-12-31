'use strict';
(() => {
  const entries = Object.entries(sections).flatMap(([group, rows]) => rows.map(([name, url, desc, art, action]) => ({
    group, category: group.split(' / ')[0], name, url: url.replace(/^gh:/, 'https://github.com/'), desc, art, action,
  })));
  const categories = [...new Set(entries.map(e => e.category))];
  const symbols = ['psychology','code','build','android','extension','devices','terminal','laptop_mac','computer','public','sports_esports'];
  const local = readSetting('bookmarks', []);
  const valid = item => item && typeof item.name === 'string' && !!item.name.trim() && item.name.length <= 100 &&
    typeof item.url === 'string' && item.url.length < 2048 && /^https?:\/\//i.test(item.url) && URL.canParse(item.url);
  let favorites = Array.isArray(local) ? local.filter(valid).map(({name,url}) => ({name,url})) : [];
  let list = !!readSetting('list', false);
  let details = !!readSetting('details', true);
  let category = '全部';
  const query = $('#query'), filters = $('#filters'), results = $('#results'), engine = $('#engine');
  const engines = {
    google: 'https://www.google.com/search?q=', bing: 'https://www.bing.com/search?q=',
    baidu: 'https://www.baidu.com/s?wd=', ddg: 'https://duckduckgo.com/?q=',
    github: 'https://github.com/search?q=', bili: 'https://search.bilibili.com/all?keyword=',
  };
  const savedEngine = readSetting('engine', 'local');
  engine.value = Object.hasOwn(engines,savedEngine) ? savedEngine : 'local';
  const isFavorite = e => favorites.some(item => item.url === e.url);
  const favoriteRows = () => favorites.map(({ name, url }) => ({
    ...entries.find(e => e.url === url), name, url, group: '我的收藏', desc: new URL(url).hostname,
  }));
  const special = {
    'T2 Linux': {url:'#/nav/t2',art:'linux-tux'},
    'Android 玩机': {url:'#/nav',art:'android-icon'},
  };
  $('#shortcuts').innerHTML = shortcuts.map(name => {
    const site = special[name] || entries.find(e => e.name === name);
    if (!site) return '';
    return `<a class="shortcut" href="${escapeText(site.url)}" ${special[name] ? '' : external} data-shortcut="${escapeText(name)}"><m3e-ripple></m3e-ripple>${site.art ? picture(site.art) : icon('link')}${escapeText(name)}</a>`;
  }).join('');
  $('#shortcuts').onclick = event => {
    if (event.target.closest('a')?.dataset.shortcut === 'Android 玩机') {
      category = 'Android 玩机'; query.value = '';
    }
  };
  $('.section-head a').onclick = () => { category = '全部'; query.value = ''; };

  function card(e) {
    const index = categories.indexOf(e.category);
    const marked = isFavorite(e), name = escapeText(e.name);
    const release = ['release','recommended'].includes(e.action);
    const badge = e.action === 'recommended' ? '<small>站长推荐</small>' : '';
    const art = e.art ? picture(e.art) : icon(symbols[index] || 'link');
    return `<article class="site" data-url="${escapeText(e.url)}">
      <a href="${escapeText(e.url)}" ${external} class="site-main"><span class="site-logo tone-${index % 4}">${art}</span>
      <span class="site-text"><strong>${name} ${badge}</strong><span class="site-desc">${escapeText(e.desc)}</span></span></a>
      <div class="site-buttons">
        <button data-do="star" title="${marked?'取消收藏':'收藏'}" aria-label="收藏 ${name}" aria-pressed="${marked}">${icon(marked ? 'star-fill' : 'star')}</button>
        <button data-do="more" title="更多操作" aria-label="${name} 更多操作">${icon('more_vert')}</button>
      </div>
      ${release ? `<a href="${escapeText(e.url)}/releases" class="aux" ${external}>Releases ${icon('north_east')}</a>` : ''}
      ${e.action === 'vector' ? `<a class="aux" href="https://github.com/JingMatrix/Vector" ${external}>查看 Vector ${icon('arrow_forward')}</a>` : ''}
    </article>`;
  }
  function groups(rows, isT2) {
    const sets = new Map();
    for (const e of rows) {
      if (!sets.has(e.group)) sets.set(e.group, []);
      sets.get(e.group).push(e);
    }
    let html = '', t2Shown = false;
    for (const [section, items] of sets) {
      if (!isT2 && category === '全部' && !query.value.trim() && items[0].category === 'T2 Linux') {
        if (!t2Shown) html += `<a href="#/nav/t2" class="t2-link">${picture('linux-tux')}<span><strong>T2 Linux 专区</strong><span>发行版、内核驱动与安装教程</span></span>${icon('arrow_forward')}</a>`;
        t2Shown = true;
        continue;
      }
      const title = isT2 || category === items[0].category ? section.split(' / ').at(-1) : section;
      html += `<section class="collection"><h2>${escapeText(title)} <span>${items.length}</span></h2><div class="site-grid">${items.map(card).join('')}</div></section>`;
    }
    return html || `<section class="no-results">${icon(category === '我的收藏' && !query.value ? 'star' : 'search_off')}<h2>${category === '我的收藏' && !query.value ? '还没有收藏' : '没找到匹配的网站'}</h2><button class="chip" data-do="reset">查看全部网站</button></section>`;
  }
  function render() {
    const isT2 = page === 't2';
    const display = isT2 ? $('#t2-links') : results;
    display.classList.toggle('list',list || isT2);
    display.classList.toggle('no-desc',!details);
    if (isT2) {
      display.innerHTML = groups(entries.filter(e => e.category === 'T2 Linux'), true);
      return;
    }
    $('#layout').innerHTML = icon(list ? 'grid_view' : 'view_list');
    const hint = list ? '切换网格视图' : '切换列表视图';
    $('#layout').title = hint;
    $('#layout').setAttribute('aria-label',hint);
    const search = engine.value === 'local' ? query.value.toLowerCase().trim().split(/\s+/) : [''];
    const source = category === '我的收藏' ? favoriteRows() : category === '全部'
      ? [...favoriteRows().filter(f => !entries.some(e => e.url === f.url)), ...entries]
      : entries.filter(e => e.category === category);
    const matches = source.filter(e => search.every(word => `${e.group} ${e.name} ${e.desc} ${e.url}`.toLowerCase().includes(word)));
    results.innerHTML = groups(matches, false);
    if (category === '我的收藏' && favorites.length) results.insertAdjacentHTML('afterbegin','<p class="explain">收藏仅保存在本机浏览器。通过「更多」可重命名或置顶。</p>');
  }
  function selectCategory(name) {
    category = name;
    for (const chip of $$('[data-category]', filters)) chip.setAttribute('aria-pressed', chip.dataset.category === name);
    render();
  }
  filters.innerHTML = ['全部','我的收藏',...categories].map(name =>
    `<button class="chip" data-category="${name}">${name === '我的收藏' ? icon('star') : ''}${name}${name === 'T2 Linux' ? icon('chevron_right') : ''}</button>`).join('');
  filters.onclick = event => {
    const name = event.target.closest('button')?.dataset.category;
    if (!name) return;
    if (name === 'T2 Linux') { location.hash = '/nav/t2'; return; }
    selectCategory(name);
  };
  document.addEventListener('site:route', ({detail}) => {
    if (detail === 'nav') selectCategory(category);
    if (detail === 't2') render();
  });
  $('#layout').onclick = () => { list = !list; saveSetting('list',list); render(); };
  query.oninput = () => {
    if (window.scrollY > filters.offsetTop) $('#nav').scrollIntoView();
    render();
  };
  function setEngine() {
    query.placeholder = engine.value === 'local' ? '搜索网站、项目或关键词' : '用' + engine.selectedOptions[0].text + '搜索';
  }
  setEngine();
  engine.onchange = () => { saveSetting('engine',engine.value); setEngine(); render(); query.focus(); };
  $('#find').onsubmit = event => {
    event.preventDefault();
    const term = query.value.trim();
    if (!term) return query.focus();
    if (engine.value !== 'local') window.open(engines[engine.value] + encodeURIComponent(term),'_blank','noopener,noreferrer');
    else { render(); $('.site-main',results)?.focus(); }
  };
  window.addEventListener('keydown', event => {
    if (event.key === '/' && !sheet.open && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.matches('input,select,textarea')) {
      event.preventDefault();
      if (page === 'nav') query.focus();
      else {
        document.addEventListener('site:route', () => requestAnimationFrame(() => query.focus()), {once:true});
        location.hash = '/nav';
      }
    }
  });

  function commit(message) {
    if (sheet.open) sheet.close();
    if (saveSetting('bookmarks',favorites)) notify(message);
    render();
  }
  function editLink(item) {
    openSheet(item ? '编辑收藏' : '添加到我的收藏', `<form id="edit-site" class="edit-site">
      <label>名称<input autofocus class="field" name="label" required maxlength="100" value="${escapeText(item?.name ?? '')}" placeholder="网站名称"></label>
      <label>网址<input class="field" name="url" type="url" required maxlength="2047" value="${escapeText(item?.url ?? '')}" placeholder="https://"></label>
      <button class="primary">保存</button></form>`);
    $('#edit-site').onsubmit = event => {
      event.preventDefault();
      const form = new FormData(event.target);
      const link = {name:form.get('label').trim(),url:form.get('url').trim()};
      if (!valid(link)) return notify('请填写名称和完整的 HTTP 或 HTTPS 网址');
      if (favorites.some(e => e.url === link.url && e.url !== item?.url)) return notify('已经收藏过这个网址');
      if (item) favorites.splice(favorites.findIndex(e => e.url === item.url),1,link);
      else favorites.unshift(link);
      query.value = '';
      selectCategory('我的收藏');
      commit('已保存');
    };
  }
  $('#new-link').onclick = () => editLink();
  function actionButton(id, symbol, label) { return `<button type="button" id="${id}" class="row">${icon(symbol)}${label}</button>`; }
  function more(item) {
    const fullUrl = item.url;
    const saved = favorites.find(f => f.url === fullUrl);
    openSheet(saved?.name || item.name,`<p class="web-address">${escapeText(fullUrl)}</p>
      ${actionButton('copy-link','content_copy','复制链接')}
      ${navigator.share ? actionButton('share-link','share','分享') : ''}
      ${saved ? actionButton('pin-link','upload','置顶到我的收藏') + actionButton('edit-link','edit','编辑收藏') + actionButton('delete-link','delete','移除收藏') : ''}`);
    $('#copy-link').onclick = () => copyText(fullUrl);
    if (navigator.share) $('#share-link').onclick = () => navigator.share({title:item.name,url:fullUrl}).catch(err => { if (err.name !== 'AbortError') copyText(fullUrl); });
    if (!saved) return;
    $('#edit-link').onclick = () => editLink(saved);
    $('#pin-link').onclick = () => { favorites = [saved, ...favorites.filter(f => f !== saved)]; commit('已置顶到我的收藏'); };
    $('#delete-link').onclick = () => { favorites = favorites.filter(f => f !== saved); commit('已移除收藏'); };
  }
  for (const container of [results,$('#t2-links')]) {
    container.onclick = event => {
      const action = event.target.closest('button')?.dataset.do;
      if (!action) return;
      if (action === 'reset') { query.value = ''; return selectCategory('全部'); }
      const url = event.target.closest('.site').dataset.url;
      const item = entries.find(e => e.url === url) || favorites.find(f => f.url === url);
      if (action === 'more') return more(item);
      const marked = isFavorite(item);
      if (marked) favorites = favorites.filter(f => f.url !== url);
      else favorites.unshift({name:item.name,url});
      const index = $$('[data-do="star"]',container).indexOf(event.target.closest('button'));
      commit(marked ? '已取消收藏' : '已加入我的收藏');
      $$('[data-do="star"]',container)[index]?.focus({preventScroll:true});
    };
  }
  $('#options').onclick = () => {
    openSheet('导航选项', `<div class="row">显示网站简介<m3e-switch aria-label="显示网站简介" id="details" ${details?'checked':''}></m3e-switch></div>
      ${actionButton('export','download','导出我的收藏')}${actionButton('import','upload','导入收藏并合并')}
      <input id="json" type="file" accept=".json,application/json" hidden><p class="explain">仅在当前浏览器中保存。可通过 JSON 文件在不同设备间转移收藏。</p>`);
    $('#details').onchange = event => {details = event.target.checked; saveSetting('details',details); render();};
    $('#export').onclick = () => {
      const anchor = document.createElement('a');
      anchor.href = URL.createObjectURL(new Blob([JSON.stringify(favorites,null,2)], {type:'application/json'}));
      anchor.download = 'bcdidit67-bookmarks.json'; anchor.click();
      setTimeout(() => URL.revokeObjectURL(anchor.href),1000);
    };
    $('#import').onclick = () => $('#json').click();
    $('#json').onchange = async event => {
      const file = event.target.files[0];
      if (!file) return;
      try {
        if (file.size > 1024 * 1024) throw Error();
        const items = JSON.parse(await file.text());
        if (!Array.isArray(items) || items.length > 1500 || !items.every(valid)) throw Error();
        const seen = new Set(favorites.map(f => f.url));
        let count = 0;
        for (const {name,url} of items) if (!seen.has(url)) {seen.add(url); favorites.push({name,url}); count++;}
        query.value = ''; selectCategory('我的收藏'); commit(`新增 ${count} 个收藏`);
      } catch {notify('文件无效。请选择本站导出的 JSON（最多 1 MB、1500 条）。');}
    };
  };
})();
