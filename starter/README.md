# 起始工程

在本目录执行 `npm ci`、`npm run dev`，打开终端给出的本地地址。也可直接打开 dist/index.html 预览。按 1、2、3 查看不同幕的场景、星芒、平台和旋刃。此处仅有素材预览与输入脚手架。

1. 阅读 ../brief/README.md。保留 src/sky.ts 的程序布景与 src/art.ts 的 Three.js 渲染器，按需修改。
2. 从 src/game.ts 的 Game.key 和 Game.tick 开始补齐物理、碰撞、转层、计分、状态切换。固定帧内只改游戏数据，渲染器读取该数据。
3. 将 src/main.ts 的按数字切幕替换为开始、游戏、暂停、幕间和胜负流程。补齐 UI 与测试。
4. 用 `npm run build` 运行类型检查和静态构建。参考验收标准见 ../ACCEPTANCE.md。
