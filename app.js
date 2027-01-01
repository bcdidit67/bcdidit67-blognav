'use strict';
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const escapeText = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const icon = (name, slot = '') => `<svg ${slot ? `slot="${slot}"` : ''} class="icon" aria-hidden="true" viewBox="0 -960 960 960">${Material.icons[name] || Material.icons.link}</svg>`;
const picture = name => `<img alt="" src="./art/${name}.svg">`;
const photo = (name, alt = '', attrs = '') => {
  const src = typeof embeddedArt !== 'undefined' && embeddedArt[name] ? embeddedArt[name] : `./art/${name}.jpg`;
  return `<img src="${src}" alt="${escapeText(alt)}"${attrs ? ' ' + attrs : ''}>`;
};
const external = 'target="_blank" rel="noopener noreferrer"';
const sheet = $('#sheet');
const sheetBody = $('#body');
const isReduced = () => document.documentElement.dataset.reduce === 'true';

function readSetting(key, fallback) {
  try { return JSON.parse(localStorage.getItem('bcd:' + key)) ?? fallback; }
  catch { return fallback; }
}
function saveSetting(key, value) {
  try { localStorage.setItem('bcd:' + key, JSON.stringify(value)); return true; }
  catch { notify('浏览器未能保存设置，仅在当前页面生效'); return false; }
}
let toastTimer;
function notify(text) {
  const el = sheet.open ? $('#sheet-message') : $('#toast');
  clearTimeout(toastTimer);
  for (const node of $$('#toast, #sheet-message')) node.textContent = '';
  el.textContent = text;
  toastTimer = setTimeout(() => el.textContent = '', 2600);
}
function openSheet(title, html, kind = '') {
  $('#sheet-title').textContent = title;
  $('#sheet-message').textContent = '';
  sheet.className = kind;
  sheetBody.innerHTML = html;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  $('[autofocus]', sheet)?.focus();
}
$('#dismiss').onclick = () => sheet.close();
sheet.addEventListener('click', event => {
  if (event.target !== sheet) return;
  const r = sheet.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) sheet.close();
});
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); notify('已复制 ' + text); }
  catch {
    openSheet('手动复制', `<input class="field" aria-label="待复制内容" readonly value="${escapeText(text)}">`);
    $('input', sheet).select();
  }
}
for (const el of $$('[data-icon]')) el.outerHTML = icon(el.dataset.icon, el.slot);
$('#empty-folder').onclick = () => {
  const folder = $('#empty-folder');
  const opened = folder.classList.toggle('open');
  $('m3e-shape',folder).name = opened ? '4-leaf-clover' : '12-sided-cookie';
  $('svg',folder).outerHTML = icon(opened ? 'folder_open' : 'folder-fill');
  folder.setAttribute('aria-label', opened ? '关闭空文件夹' : '打开空文件夹');
};
const routes = {
  home: ['首页', 'home'], nav: ['导航', 'explore'], projects: ['项目', 'folder'], blog: ['博客','article']
};
const navigation = Object.entries(routes).map(([id, [label, symbol]]) =>
  `<m3e-nav-item data-page="${id}" href="#/${id === 'home' ? '' : id}">${icon(symbol, 'icon')}${icon(symbol + '-fill','selected-icon')}${label}</m3e-nav-item>`).join('');
for (const bar of $$('m3e-nav-bar, m3e-nav-rail')) {
  bar.innerHTML = navigation;
  bar.addEventListener('click', event => {
    if (event.target.closest('m3e-nav-item')?.dataset.page === page) {
      window.scrollTo({top:0,behavior:isReduced() ? 'instant' : 'smooth'});
    }
  });
}

let page = '';
const positions = new Map();
let activeTransition = null;
function route() {
  const key = location.hash.slice(2) || 'home';
  if (location.hash === '#main') { $('#main').focus(); return; }
  const next = key === 'nav/t2' ? 't2'
    : key.startsWith('blog/') ? (posts.some(post => post.slug === key.slice(5)) ? 'blog' : 'not-found')
    : Object.hasOwn(routes, key) ? key : 'not-found';
  const tab = next === 't2' ? 'nav' : next;
  if (sheet.open) sheet.close();
  const previous = page;
  if (previous) positions.set(previous, window.scrollY);
  page = next;
  const change = () => {
    for (const node of $$('.page')) node.hidden = node.id !== next;
    for (const item of $$('m3e-nav-item')) {
      item.selected = item.dataset.page === tab;
      if (item.selected) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    document.title = next === 'home' ? 'bcdidit67' : `${routes[next]?.[0] || (next === 't2' ? 'T2 Linux' : '404')} · bcdidit67`;
    document.dispatchEvent(new CustomEvent('site:route', { detail: next }));
    if (previous) $('#main').focus({preventScroll: true});
    window.scrollTo(0, previous === 't2' && next === 'nav' ? positions.get('nav') || 0 : 0);
  };
  if (previous && document.startViewTransition && !isReduced() && !activeTransition) {
    activeTransition = document.startViewTransition(change);
    activeTransition.finished.finally(() => { activeTransition = null; }).catch(() => {});
  } else change();
}
history.scrollRestoration = 'manual';
$('.skip').onclick = e => { e.preventDefault(); $('#main').focus(); };
window.addEventListener('hashchange', route);
document.addEventListener('DOMContentLoaded', route);
