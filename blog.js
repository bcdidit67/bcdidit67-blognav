'use strict';
(() => {
  const list = $('#blog-list'), postView = $('#blog-post'), empty = $('#empty-blog'), postList = $('#post-list');
  const dateText = iso => { const [year, month, day] = iso.split('-').map(Number); return `${year} 年 ${month} 月 ${day} 日`; };
  const meta = post => `<span class="post-meta"><span class="post-tag">${escapeText(post.category)}</span><time datetime="${escapeText(post.date)}">${dateText(post.date)}</time></span>`;
  const cover = post => photo(post.image, post.imageAlt || post.title);
  function card(post) {
    return `<a class="post-card" href="#/blog/${escapeText(post.slug)}">
      <span class="post-cover">${photo(post.image, post.imageAlt || post.title, 'loading="lazy"')}</span>
      <span class="post-copy">${meta(post)}
        <h2>${escapeText(post.title)}</h2>
        <span class="post-summary">${escapeText(post.summary)}</span>
        <span class="post-more">阅读全文${icon('arrow_forward')}</span>
      </span>
    </a>`;
  }
  function body(post) {
    return (post.body || []).map(block => typeof block === 'string'
      ? `<p>${escapeText(block)}</p>`
      : `<pre class="post-log">${escapeText(block.log)}</pre>`).join('');
  }
  function showList() {
    list.hidden = false; postView.hidden = true; empty.hidden = true;
    document.title = '博客 · bcdidit67';
  }
  function showPost(post) {
    list.hidden = true; empty.hidden = true; postView.hidden = false;
    document.title = `${post.title} · bcdidit67`;
    const caption = post.caption ? `<figcaption>${escapeText(post.caption)}</figcaption>` : '';
    postView.innerHTML = `<a class="back" href="#/blog">${icon('arrow_back')}返回博客</a>
      <header class="post-layout">
        <div class="post-heading">${meta(post)}<h1>${escapeText(post.title)}</h1><p class="post-lead">${escapeText(post.summary)}</p></div>
        <figure class="post-figure">${cover(post)}${caption}</figure>
      </header>
      <div class="post-body">${body(post)}</div>`;
  }
  let rendered = false;
  function render() {
    if (!posts.length) { list.hidden = true; postView.hidden = true; empty.hidden = false; return; }
    if (!rendered) { postList.innerHTML = posts.map(card).join(''); rendered = true; }
    const match = /^#\/blog\/(.+)$/.exec(location.hash);
    const post = match ? posts.find(p => p.slug === decodeURIComponent(match[1])) : null;
    if (post) showPost(post); else showList();
  }
  document.addEventListener('site:route', event => { if (event.detail === 'blog') render(); });
})();
