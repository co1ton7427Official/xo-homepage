/* Xiaotao Pet - Julian pixel desktop companion */
(function () {
  'use strict';
  var SRC = './assets/img/media-generation-xiaotao-pixel-0-ca4c5761-aa2f-4bf9-aca6-82171a6d3f39.webp';
  function taskbarH() { var tb = document.getElementById('taskbar'); return tb ? tb.offsetHeight : 40; }
  var pet = document.createElement('img');
  pet.id = 'xiaotao-pet'; pet.src = SRC; pet.alt = '像素小桃'; pet.title = '像素小桃';
  pet.style.cssText = 'position:fixed;left:40px;width:72px;height:72px;object-fit:contain;image-rendering:pixelated;z-index:9998;cursor:pointer;user-select:none;-webkit-user-drag:none;';
  var bubble = document.createElement('div');
  bubble.textContent = '我是小桃 🍑';
  bubble.style.cssText = 'position:fixed;display:none;background:#ffffe1;border:1px solid #000;padding:4px 8px;font:12px Tahoma,sans-serif;z-index:9999;box-shadow:2px 2px 0 rgba(0,0,0,.3);';
  document.body.appendChild(pet); document.body.appendChild(bubble);
  var x = 40, dir = 1, tick = 0;
  pet.addEventListener('click', function () { bubble.style.display = 'block'; setTimeout(function(){ bubble.style.display='none'; }, 2200); });
  setInterval(function () {
    tick++;
    x += dir * 1.2;
    var max = Math.max(0, window.innerWidth - 84);
    if (x >= max) { x = max; dir = -1; }
    if (x <= 0) { x = 0; dir = 1; }
    var bob = Math.abs(Math.sin(tick / 3)) * 5;
    pet.style.left = x + 'px';
    pet.style.bottom = (taskbarH() + bob) + 'px';
    pet.style.transform = dir > 0 ? 'scaleX(1)' : 'scaleX(-1)';
    bubble.style.left = (x + 56) + 'px';
    bubble.style.bottom = (taskbarH() + 76 + bob) + 'px';
  }, 50);
})();
