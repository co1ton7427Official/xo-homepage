---
layout: homepage
---

## Julian 个人主页

欢迎来到 Julian 的个人主页。

这里将用于分享 Julian 的个人介绍、近况与相关链接。

## 游戏入口

- [吉他小游戏](guitar.html) — YaoMing 分享的吉他小游戏，点开就能玩。
- [粉丝签名小游戏](sign.html) — YaoMing 分享的粉丝签名小游戏，点开单独成页。
- [弹钢琴小游戏](piano.html) — YaoMing 分享的小游戏，点开单独玩。
- [维娅跑酷](run.html) — DragonMa 和维娅分享的跑酷小游戏。
- [切不到的鱼](fish.html) — DragonMa 和维娅分享的新游戏。

## 友情链接

- [rokiko · Yukino](https://rokiko.dpdns.org/home)
- [YaoMing · 小满](https://xm.viyaqwq.com/)
- [DragonMa · 维娅](https://viyaqwq.com/)

## 留言板

<div class="guest">
<p>来都来了，留句话再走吧。留言会保存下来，大家都能看见。</p>
<p><input id="gname" placeholder="你的名字" maxlength="20"></p>
<p><textarea id="gtext" placeholder="说点什么" maxlength="200" rows="3"></textarea></p>
<p><button class="btn" id="gsend">留下留言</button></p>
<div id="glist"></div>
</div>

<script>
(function () {
  var API = 'https://xo-guestbook.co1ton7427.workers.dev';
  function escG(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function showG(list) {
    var box = document.getElementById('glist');
    if (!box) return;
    if (!list || !list.length) { box.innerHTML = '<p>还没有留言，来当第一个</p>'; return; }
    box.innerHTML = list.map(function (m) {
      return '<div class="gmsg"><b>' + escG(m.name) + '</b> <small>' + escG(m.t ? new Date(m.t).toLocaleDateString() : '') + '</small><br>' + escG(m.text) + '</div>';
    }).join('');
  }
  function loadG() {
    fetch(API + '/guest').then(function (r) { return r.json(); }).then(showG).catch(function () { showG([]); });
  }
  var btn = document.getElementById('gsend');
  if (btn) {
    btn.addEventListener('click', function () {
      var name = document.getElementById('gname').value.trim() || '路人';
      var text = document.getElementById('gtext').value.trim();
      if (!text) { alert('先写点什么吧'); return; }
      btn.disabled = true;
      fetch(API + '/guest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name, text: text }) })
        .then(function (r) { return r.json(); })
        .then(function (list) { document.getElementById('gtext').value = ''; showG(list); })
        .catch(function () { alert('留言没发出去，等下再试'); })
        .then(function () { btn.disabled = false; });
    });
  }
  loadG();
})();
</script>
