(function (root) {
  'use strict';
  root.Palace = root.Palace || {};

  // 素材统一入口。图片沿用项目提供的远程地址；若需完全离线运行，可将文件下载到 assets/images/ 后替换为相对路径。
  root.Palace.Assets = Object.freeze({
    cover: 'https://i.postimg.cc/L4VVncYm/1.png',
    playerPortrait: 'https://i.postimg.cc/kMyyB06X/1.png',
    ornaments: {
      dialogue: 'https://cool-king-51ee.jam34222220han.workers.dev/',
      cloudA: 'https://u-cdn.myrightone.com/app/puppy/feed/file/12413346/12413346-1798026676752.svg',
      cloudB: 'https://u-cdn.myrightone.com/app/puppy/feed/file/12413346/12413346-1798026902180.svg'
    },
    settingBackground: 'https://i.postimg.cc/zBQHgkrv/1.jpg',
    scenes: {
      outskirts: { name: '郊外', image: 'https://i.postimg.cc/Y2xxh5GK/1.png', hint: '宫墙之外，山野清寂' },
      palace: { name: '宫内', image: 'https://i.postimg.cc/sggHjVw5/1.png', hint: '宫阙深深，礼序森严' },
      harem: { name: '后宫', image: 'https://i.postimg.cc/sfJJvkBt/1.png', hint: '朱墙深处，暗香浮动' },
      city: { name: '宫外', image: 'https://i.postimg.cc/PfMMPgpG/1.png', hint: '市井往来，人声渐近' },
      emperorChamber: { name: '皇帝寝殿', image: 'https://i.postimg.cc/NGxx53y3/1.png', hint: '灯影疏落，静候传召' },
      playerChamber: { name: '用户寝殿', image: 'https://i.postimg.cc/sXLGhJr1/1.png', hint: '一方小院，暂得清宁' }
    },
    characters: {
      emperor: { name: '皇帝', role: '九五之尊', image: 'https://i.postimg.cc/QNqqH298/1.png' },
      consort: { name: '妃子', role: '后宫人物', image: 'https://i.postimg.cc/Wp77hBFp/1.png' },
      male: { name: '人物', role: '待设定', image: 'https://i.postimg.cc/kMyyB06X/1.png' }
    },
    audio: {
      bgm: null,
      click: null
    }
  });
})(window);
