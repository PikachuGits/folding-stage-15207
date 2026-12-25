# 来源与授权

## 本题原创部分

《折叠舞台》1.0.0 由本题交付方使用 Codex 辅助设计、编码和验证。开发任务原文由需求方提供，保留在 brief。三幕布局、物理参数、角色及平台几何、画布布景、交互音效、玩法代码、测试脚本与文档均在本项目中制作。源文件在 starter 和 solution 下，程序素材入口是 src/art.ts 与 src/sky.ts，合成音效见 solution/src/main.ts。evidence 是本地运行这些程序生成的截图和状态日志。无外采模型、图像、音乐、字体文件或玩家数据。中文字体调用系统回退。无遥测、登录、生产数据或凭证。

在交付方有权授权的范围内，允许需求方及其受托方在全球范围永久、非独占、免版税地使用、复制、存储、分发、展示、修改、加工和再开发上述原创部分，包括用于 AI 模型训练、微调、评测、数据集构建及衍生作品制作。需求方提供的文字和下表第三方组件分别依其原有权利和许可使用。

## 第三方清单

运行时仅捆绑 Three.js。两个 dist 目录均保留 THREE-LICENSE.txt。其他依赖只在开发、类型检查、打包和测试时安装。两份 package-lock.json 给出精确下载地址及完整性校验。下表链接指向对应版本或项目，许可原文在 [licenses](licenses) 目录，作用域名称中的斜杠换成连字符。Playwright 的 NOTICE 另附，工具包上游组件的补充声明随 npm 安装保留在各自包中。

| 组件与版本 | 作者或维护方 | 许可与用途 |
|---|---|---|
| [three 0.170.0](https://www.npmjs.com/package/three/v/0.170.0) | three.js authors | MIT，WebGL 渲染 |
| [@types/three 0.170.0](https://www.npmjs.com/package/@types/three/v/0.170.0) | DefinitelyTyped 贡献者、Microsoft | MIT，类型声明 |
| [@types/stats.js 0.17.4](https://www.npmjs.com/package/@types/stats.js/v/0.17.4) | DefinitelyTyped 贡献者、Microsoft | MIT，传递类型 |
| [@types/webxr 0.5.24](https://www.npmjs.com/package/@types/webxr/v/0.5.24) | DefinitelyTyped 贡献者、Microsoft | MIT，传递类型 |
| [@webgpu/types 0.1.74](https://www.npmjs.com/package/@webgpu/types/v/0.1.74) | WebGPU Developers | BSD-3-Clause，传递类型 |
| [@tweenjs/tween.js 23.1.3](https://www.npmjs.com/package/@tweenjs/tween.js/v/23.1.3) | Tween.js authors、Robert Penner | MIT，类型包传递依赖 |
| [fflate 0.8.4](https://www.npmjs.com/package/fflate/v/0.8.4) | Arjun Barrett | MIT，类型包传递依赖 |
| [meshoptimizer 0.18.1](https://www.npmjs.com/package/meshoptimizer/v/0.18.1) | Arseny Kapoulkine | MIT，类型包传递依赖 |
| [esbuild 0.28.2](https://www.npmjs.com/package/esbuild/v/0.28.2) 及 @esbuild/* 0.28.2 | Evan Wallace 及贡献者 | MIT，打包。各平台可选二进制同源同版本同许可，清单见锁文件 |
| [typescript 5.9.3](https://www.npmjs.com/package/typescript/v/5.9.3) | Microsoft 及贡献者 | Apache-2.0，类型检查 |
| [playwright 1.66.0](https://www.npmjs.com/package/playwright/v/1.66.0) | Microsoft 及贡献者 | Apache-2.0，自动化测试 |
| [playwright-core 1.66.0](https://www.npmjs.com/package/playwright-core/v/1.66.0) | Microsoft 及贡献者 | Apache-2.0，浏览器驱动 |

Node.js 22.22.3、npm 10.9.8、Chromium 160.0.8195.19 为实测外部环境，Prettier 3.5.3 用于开发时格式化。上述工具本体、浏览器、依赖目录与缓存未随包分发。外部工具可分别从 [Node.js](https://nodejs.org/)、[npm](https://github.com/npm/cli)、[Playwright 浏览器安装器](https://playwright.dev/) 和 [Prettier](https://prettier.io/) 获取。游戏离线运行不需要安装这些开发工具。
