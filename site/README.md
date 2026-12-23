# 古风宫斗 AVG · 单机外壳

## 启动

直接使用现代浏览器打开 `index.html` 即可。建议通过静态服务器运行，以获得更稳定的本地存储、文件导入导出和全屏体验：

```bash
cd site
python -m http.server 8000
```

然后访问 `http://localhost:8000`。

## 目录

- `index.html`：入口与页面骨架。
- `css/main.css`：16:9 横屏布局、墨色暗金主题和响应式样式。
- `js/config.js`：游戏名称、版本、开场对白和初始时间。
- `js/assets.js`：图片、装饰 SVG、场景和音频素材统一入口。
- `js/state.js`：集中式游戏状态与旧存档默认值合并。
- `js/storage.js`：本地存档、最近进度、JSON 导入导出与持久化申请。
- `js/audio.js`：音频加载与音量控制；未配置素材时静默跳过。
- `js/dialogue.js`：逐字对白、点击显示全文和自动播放。
- `js/ui.js`：封面、全屏页面、地图弹窗、导航和界面渲染。
- `js/main.js`：事件入口与模块协调。

## 存档兼容

沿用 `palace_avg_local_v1` 本地存储键、原有存档槽结构和 `palace-avg-save` JSON 导出格式。新增的 `settings.autoPlaySpeed` 与 `dialogue.autoPlay` 会在读取旧存档时由默认值补齐，不覆盖已有字段。

## 素材

图片和装饰地址集中在 `js/assets.js`。当前素材使用项目提供的远程地址；如需离线运行，可将素材下载到 `assets/images/`，再将 `assets.js` 中的地址替换为对应相对路径。设置背景直接按原图方向显示，不使用旋转或翻转变换。

## 当前范围

本版本为单机 UI 外壳，不包含登录、联机、云端 API 或完整剧情/制霸系统。记事页为预留空页；多人入口保持未开放。
