# 折叠舞台 · The Folding Stage

Three.js 专家平台跳跃题。小狐要在跳跃中转动四层剧场，让落点从背景切到前景。三幕共十二颗星芒。

**立即试玩**　解压后用桌面 Chromium 打开 [solution/dist/index.html](solution/dist/index.html)，保留旁边的 JS、CSS 和许可文件。可断网运行。按 Enter 开幕，D 与空格同时按，约半秒后松开 D。第二跳在起跳后点 E。每次看目标平台下方的数字，只有当前层的亮台可以站立。

![换层瞬间](evidence/rotate.jpg)

## 从源码运行

实测 macOS arm64、Node.js 22.22.3、npm 10.9.8、Playwright 1.66.0、Chromium 160.0.8195.19。两个子目录各有 .nvmrc 与 package-lock.json。使用 Node 22.18 以上的 22.x 版本，测试依赖原生 TypeScript 类型擦除。首次安装需要 npm 仓库及浏览器下载服务，已装匹配版本可复用。浏览器需支持 WebGL 2 和中文显示，建议桌面 1280×720 或更大。

从本目录开始，在两个终端分别执行以下命令。

~~~sh
cd starter
npm ci
npm run dev
~~~

访问 http://127.0.0.1:35208 ，按数字 1 至 3 切换布景。起始工程提供图形素材、数据、固定步长与键盘事件，答题任务见 [starter/README.md](starter/README.md)。

~~~sh
cd solution
npm ci
npm run dev
~~~

访问 http://127.0.0.1:35207 。开发服务器仅绑定本机，修改源码后刷新页面，Ctrl+C 停止。若端口占用，可用 `PORT=0 npm run dev` 自动分配端口。

## 构建与回归

两边均完成 npm ci 后，从交付根目录运行以下命令。

~~~sh
cd starter
npm run build
cd ../solution
npm run build
npx playwright install chromium
npm test
node tests/offline.mjs
~~~

Linux 缺少浏览器系统库时，可按所在环境的权限配置安装 Playwright Chromium 所需系统依赖。测试会自启随机本机端口，无需先开开发服务。单独验收成品时，只需在 solution 安装依赖及匹配浏览器后运行 npm test。额外的 offline.mjs 用于跨工程和离线构建检查，须同时保留两个工程。失败返回非零，日志打印到终端，截图写入 solution/test-output。若要留档，将命令输出重定向到新文件，或用环境变量 EVIDENCE 指定截图目录。

| 内容 | 入口 |
| --- | --- |
| 平台原始需求与开发题面 | [brief](brief/README.md) |
| 可编辑成品 | [规则](solution/src/game.ts) · [输入与界面](solution/src/main.ts) · [几何与动画](solution/src/art.ts) · [程序布景](solution/src/sky.ts) |
| 预设输入与判定 | [路线](solution/tests/route.mjs) · [逻辑](solution/tests/rules.mjs) · [浏览器](solution/tests/play.mjs) · [离线](solution/tests/offline.mjs) |
| 验收 | [需求矩阵](ACCEPTANCE.md) · [Agent 试玩评分](PLAYTEST.md) · [实测日志](evidence/verification.log) |
| 设计与权利 | [迭代及试玩记录](DESIGN.md) · [授权与依赖](SOURCES.md) |

游戏使用桌面键盘，无触屏移动键、账号或云端存档。字体从系统选择。不同设备的字形、渲染速度和抗锯齿效果可能不同。游戏时间只累计实际游玩逻辑帧，暂停、跌落复位等待和结算不计时。
