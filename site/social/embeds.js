/* DailyDrop social embeds — 채팅 메시지 안의 소셜 링크를 각 서비스의 공식 임베드(원래 디자인)로 바꾼다.
 * 사용: <script src="/social/embeds.js" defer></script>
 *       DDEmbed.render(el)        // el 안의 텍스트에서 링크를 찾아 메시지 아래에 카드를 붙인다
 *       DDEmbed.card(url)         // 카드 DOM(없으면 null)
 * 지원: X/Twitter, Instagram, Threads, Facebook, Reddit, TikTok, YouTube, Bluesky, LinkedIn, Pinterest, Spotify, Vimeo
 * API 키 불필요. 공식 스크립트는 해당 링크가 처음 나올 때만 불러온다. 지원하지 않거나 실패하면 그냥 링크로 남는다. */
(function () {
  'use strict';
  var loaded = {};
  function load(src, after) {
    if (loaded[src]) { if (loaded[src] === true) after && after(); else after && loaded[src].push(after); return; }
    loaded[src] = after ? [after] : [];
    var s = document.createElement('script'); s.src = src; s.async = true; s.charset = 'utf-8';
    s.onload = function () { var q = loaded[src]; loaded[src] = true; q.forEach(function (f) { try { f(); } catch (e) {} }); };
    document.head.appendChild(s);
  }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) { if (k === 'style') e.style.cssText = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function a(url, text) { return el('a', { href: url, target: '_blank', rel: 'noopener' }, [text || url]); }
  function iframe(src, w, h, extra) {
    return el('iframe', Object.assign({ src: src, width: String(w), height: String(h), frameborder: '0', loading: 'lazy',
      allow: 'autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: '',
      style: 'border:0;max-width:100%;border-radius:12px;display:block' }, extra || {}));
  }

  // 각 서비스: [정규식, 카드 만들기]
  var RULES = [
    { name: 'x', re: /^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status(?:es)?\/(\d+)/i,
      make: function (m) {
        var u = 'https://twitter.com/' + m[1] + '/status/' + m[2];
        var b = el('blockquote', { class: 'twitter-tweet', 'data-dnt': 'true' }, [a(u)]);
        load('https://platform.twitter.com/widgets.js', function () { window.twttr && twttr.widgets && twttr.widgets.load(b.parentNode); });
        return b;
      } },
    { name: 'instagram', re: /^https?:\/\/(?:www\.)?instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i,
      make: function (m) {
        var u = 'https://www.instagram.com/' + (m[1] === 'reels' ? 'reel' : m[1]) + '/' + m[2] + '/';
        var b = el('blockquote', { class: 'instagram-media', 'data-instgrm-permalink': u + '?utm_source=ig_embed', 'data-instgrm-version': '14',
          style: 'max-width:540px;min-width:280px;width:100%;margin:0' }, [a(u)]);
        load('https://www.instagram.com/embed.js', function () { window.instgrm && instgrm.Embeds.process(); });
        return b;
      } },
    { name: 'threads', re: /^https?:\/\/(?:www\.)?threads\.(?:net|com)\/@([A-Za-z0-9_.]+)\/post\/([A-Za-z0-9_-]+)/i,
      make: function (m) {
        var u = 'https://www.threads.com/@' + m[1] + '/post/' + m[2];
        var b = el('blockquote', { class: 'text-post-media', 'data-text-post-permalink': u, 'data-text-post-version': '0',
          style: 'max-width:540px;min-width:270px;width:100%;margin:0' }, [a(u)]);
        load('https://www.threads.com/embed.js', function () { window.ThreadsEmbed && ThreadsEmbed.process && ThreadsEmbed.process(); });
        return b;
      } },
    { name: 'facebook', re: /^https?:\/\/(?:www\.|m\.|web\.)?facebook\.com\/(?:[^\s?#]+\/(?:posts|videos|photos)\/|watch\/?\?v=|reel\/|permalink\.php\?|story\.php\?|share\/[pvr]\/)[^\s]+|^https?:\/\/fb\.watch\/[A-Za-z0-9_-]+/i,
      make: function (m) {
        var u = m[0].replace(/^https?:\/\/(m|web)\./, 'https://www.');
        var video = /\/videos\/|watch|reel|fb\.watch|share\/[vr]\//.test(u);
        return iframe('https://www.facebook.com/plugins/' + (video ? 'video' : 'post') + '.php?show_text=true&width=500&href=' + encodeURIComponent(u),
          500, video ? 400 : 560, { scrolling: 'no' });
      } },
    { name: 'reddit', re: /^https?:\/\/(?:www\.|old\.|new\.)?reddit\.com\/r\/([A-Za-z0-9_]+)\/comments\/([a-z0-9]+)(?:\/[^\s?#]*)?/i,
      make: function (m) {
        var u = 'https://www.reddit.com/r/' + m[1] + '/comments/' + m[2] + '/';
        var b = el('blockquote', { class: 'reddit-embed-bq', 'data-embed-height': '500', style: 'height:500px;margin:0' }, [a(u)]);
        load('https://embed.reddit.com/widgets.js');
        return b;
      } },
    { name: 'tiktok', re: /^https?:\/\/(?:www\.)?tiktok\.com\/@([A-Za-z0-9_.]+)\/video\/(\d+)/i,
      make: function (m) {
        var u = 'https://www.tiktok.com/@' + m[1] + '/video/' + m[2];
        var b = el('blockquote', { class: 'tiktok-embed', cite: u, 'data-video-id': m[2], style: 'max-width:605px;min-width:325px;margin:0' },
          [el('section', {}, [a(u)])]);
        load('https://www.tiktok.com/embed.js');
        return b;
      } },
    { name: 'youtube', re: /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^\s]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i,
      make: function (m, url) {
        var shorts = /\/shorts\//.test(url);
        return iframe('https://www.youtube-nocookie.com/embed/' + m[1], shorts ? 315 : 560, shorts ? 560 : 315, { title: 'YouTube' });
      } },
    { name: 'bluesky', re: /^https?:\/\/bsky\.app\/profile\/([^\/\s]+)\/post\/([a-z0-9]+)/i,
      make: function (m) {
        var box = el('div', { class: 'dd-embed-bsky' }, [a(m[0])]);
        var didP = /^did:/.test(m[1]) ? Promise.resolve(m[1]) :
          fetch('https://public.api.bsky.app/xrpc/com.atproto.identity.resolveHandle?handle=' + encodeURIComponent(m[1]))
            .then(function (r) { return r.json(); }).then(function (j) { return j.did; });
        didP.then(function (did) {
          if (!did) return;
          var b = el('blockquote', { class: 'bluesky-embed', 'data-bluesky-uri': 'at://' + did + '/app.bsky.feed.post/' + m[2] }, [a(m[0])]);
          box.replaceChildren(b);
          if (loaded['https://embed.bsky.app/static/embed.js'] === true && window.bluesky && bluesky.scan) bluesky.scan(box);
          else load('https://embed.bsky.app/static/embed.js');
        }).catch(function () {});
        return box;
      } },
    { name: 'linkedin', re: /^https?:\/\/(?:www\.)?linkedin\.com\/(?:feed\/update\/(urn:li:(?:share|activity|ugcPost):\d+)|posts\/[^\s]*?-(share|activity|ugcPost)-(\d+))/i,
      make: function (m) {
        var urn = m[1] || ('urn:li:' + m[2] + ':' + m[3]);
        return iframe('https://www.linkedin.com/embed/feed/update/' + urn, 504, 560, { title: 'LinkedIn' });
      } },
    { name: 'pinterest', re: /^https?:\/\/(?:[a-z]{2}\.|www\.)?pinterest\.[a-z.]+\/pin\/(?:[^\/\s]*--)?(\d+)/i,
      make: function (m) {
        return iframe('https://assets.pinterest.com/ext/embed.html?id=' + m[1], 345, 620, { scrolling: 'no', title: 'Pinterest' });
      } },
    { name: 'spotify', re: /^https?:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/i,
      make: function (m) {
        var tall = m[1] !== 'track' && m[1] !== 'episode';
        return iframe('https://open.spotify.com/embed/' + m[1] + '/' + m[2], '100%', tall ? 352 : 152, { title: 'Spotify' });
      } },
    { name: 'video', re: /^https?:\/\/[^\s?#]+\.(mp4|webm|mov|m4v|ogv)(?:[?#][^\s]*)?$/i,
      make: function (m, url) { return el('video', { src: url, controls: '', playsinline: '', preload: 'metadata', style: 'max-width:100%;max-height:70vh;border-radius:12px;display:block;background:#000' }); } },
    { name: 'vimeo', re: /^https?:\/\/(?:www\.)?vimeo\.com\/(\d+)/i,
      make: function (m) { return iframe('https://player.vimeo.com/video/' + m[1] + '?dnt=1', 560, 315, { title: 'Vimeo' }); } }
  ];

  function card(url) {
    url = String(url || '').trim().replace(/[)\].,!?'"»」』]+$/, '');
    for (var i = 0; i < RULES.length; i++) {
      var m = url.match(RULES[i].re);
      if (m) {
        try {
          var c = RULES[i].make(m, url);
          if (!c) return null;
          var wrap = el('div', { class: 'dd-embed dd-embed-' + RULES[i].name, 'data-src': url }, [c]);
          return wrap;
        } catch (e) { return null; }
      }
    }
    return null;
  }

  var URL_RE = /https?:\/\/[^\s<>"']+/g;
  function render(root, opts) {
    if (!root) return 0;
    opts = opts || {};
    var max = opts.max || 3, n = 0, seen = {};
    var text = root.textContent || '';
    var urls = text.match(URL_RE) || [];
    root.querySelectorAll('a[href]').forEach(function (x) { urls.push(x.href); });
    urls.forEach(function (u) {
      if (n >= max) return;
      var c = card(u);
      if (!c) return;
      var key = c.getAttribute('data-src');
      if (seen[key] || root.querySelector('.dd-embed[data-src="' + CSS.escape(key) + '"]')) return;
      seen[key] = 1; n++;
      root.appendChild(c);
    });
    return n;
  }

  var st = document.createElement('style');
  st.textContent = '.dd-embed{margin:8px 0;max-width:min(560px,100%)}.dd-embed blockquote{margin:0}.dd-embed iframe{width:100%}';
  (document.head || document.documentElement).appendChild(st);

  function videoFile(file) {
    if (!file || !/^video\//.test(file.type)) return null;
    var v = el('video', { controls: '', playsinline: '', preload: 'metadata', style: 'max-width:100%;max-height:70vh;border-radius:12px;display:block;background:#000' });
    v.src = URL.createObjectURL(file);
    return el('div', { class: 'dd-embed dd-embed-upload' }, [v]);
  }
  window.DDEmbed = { render: render, card: card, videoFile: videoFile, services: RULES.map(function (r) { return r.name; }) };
})();
