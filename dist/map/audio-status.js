(function () {
  'use strict';
  var labels = {vs:'Вход',fs:'Фудкорт',ms:'Морская площадь',ns:'Набережная',ps:'Поле',bs:'Барная линия',as:'Атриум',bv:'Вход',br:'Ресторан',bt:'Театр',bp:'Площадь',bc:'Пьяцца',bo:'Открытый парк',bn:'Набережная'};
  var sprites = {vs:[5,6],fs:[7,13],ms:[8,14],ns:[9,15],ps:[10,16],bs:[11,17],as:[12,18],bv:[5,6],br:[7,13],bt:[8,14],bp:[9,15],bc:[10,16],bo:[11,17],bn:[12,18]};
  var current = null;
  var panel = document.createElement('div');
  panel.id = 'audio-status';
  panel.setAttribute('role','status');
  panel.setAttribute('aria-live','polite');
  panel.hidden = true;
  document.body.appendChild(panel);
  function update() {
    panel.hidden = !current;
    panel.textContent = current ? 'Звучит: ' + (labels[current] || current) : '';
  }
  function resetIcon(runtime, tag) {
    var pair = sprites[tag];
    if (!pair) return;
    pair.forEach(function (typeIndex, index) {
      var type = runtime.types_by_index[typeIndex];
      if (!type) return;
      type.instances.forEach(function (instance) {
        cr.plugins_.Sprite.prototype.acts.SetVisible.call(instance, index === 0 ? 1 : 0);
      });
    });
  }
  var acts = cr.plugins_.Audio.prototype.acts;
  var setMuted = acts.SetMuted, setPaused = acts.SetPaused, stopAll = acts.StopAll;
  acts.SetMuted = function(tag, muted) {
    if (muted === 1) {
      if (current && current !== tag) {
        setPaused.call(this, current, 0);
        setMuted.call(this, current, 0);
        resetIcon(this.runtime, current);
      }
      current = tag;
      var result = setMuted.apply(this, arguments);
      setPaused.call(this, tag, 1);
      update();
      return result;
    }
    var result = setMuted.apply(this, arguments);
    if (current === tag) {
      setPaused.call(this, tag, 0);
      current = null;
    }
    update();
    return result;
  };
  acts.StopAll = function() { current = null; update(); return stopAll.apply(this, arguments); };
}());
