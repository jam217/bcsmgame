(function (root) {
  'use strict';
  root.Palace = root.Palace || {};
  root.Palace.Config = Object.freeze({
    gameName: '未定名',
    version: '0.1.0',
    storageKey: 'palace_avg_local_v1',
    introLines: [
      { speaker: '旁白', text: '暮色渐沉，宫门深处传来一声悠长的更鼓。' },
      { speaker: '旁白', text: '从此处起，故事的每一步都将由你的选择落笔。' }
    ],
    initialTime: {
      dynasty: '大晟',
      reign: '景和三年',
      date: '三月 上旬',
      period: '辰时'
    }
  });
})(window);
