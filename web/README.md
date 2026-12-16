# 星爪识字队 · HTML

[打开游戏](https://snorlax-143.github.io/star-paws-hanzi/) 或下载 [StarPaws.html](https://github.com/snorlax-143/star-paws-hanzi/raw/refs/heads/main/game-build/StarPaws.html) 后直接双击。推荐使用近期版本的 Edge 或 Chrome。要离线听普通话领读，需要设备提供可离线使用的中文合成语音。

## 在本地构建

在本目录使用 Node.js 22，执行以下命令。

```sh
npm ci
npm run build
npm test
```

测试使用 Playwright 对应版本的 Chromium。如果尚未安装，可在本目录运行 `npx playwright-core install chromium`。自动测试覆盖 1,100 字的汉字与拼音查询、输入法组合事件、笔顺加载、七种游戏、36 关、模拟手柄、重新加载和离线模式。

- `dist/` 是 GitHub Pages 的站点目录，发布到 `gh-pages` 分支根目录。首页只取地图需要的图，进入教学后再取词图和笔顺。
- `../game-build/StarPaws.html` 内嵌图片、课程、笔顺和许可文本，单文件可在本地打开。无需启动服务器。
- 只改了游戏代码、文案或样式时，已有完整的 `dist/` 后可运行 `node build.cjs --quick` 复用图片。改变图集顺序、图片或字库后需要重新完整构建。

## 内容与源码

- [main.js](main.js) 处理地图、课前学习、识字本、任务、车库和输入。键盘查字支持汉字、拼音、数字声调和输入法，按 `/` 快速定位输入框。
- [learn.js](learn.js) 包含汉字与拼音匹配、字形讲解和笔顺动画。[meaning.txt](meaning.txt) 按课本顺序写每个字在例词里的常见意思，每条开头为目标汉字。造词练习用词语拼音，字卡顶部用单字读音。
- [play.js](play.js) 负责游戏规则与动画。识字进度、星星、错字和最近查字保存在浏览器本地，无需账号。设置里可分别控制音效与普通话领读。
- [build.cjs](build.cjs) 读取现有的 [字卡](../game/data/cards.json)、[故事](../game/data/missions.json)、[车辆](../game/data/trucks.json) 和项目自有插图，生成压缩后的 WebP 图集、笔顺数据及网页。运行时不依赖 Godot、外部字库、字体或 CDN。
- 字形故事参考[香港中文大学《汉语多功能字库》](https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=大)。字卡用「字的来历」标记字源解说，用「记字妙招」标记形状联想。笔顺动画是书写轨迹示意。
- 笔顺数据取自 [Hanzi Writer Data 2.0.1](https://github.com/chanind/hanzi-writer-data) 的 Make Me a Hanzi 字形，遵循 [Arphic Public License](../game/licenses/ARPHICPL.TXT)。可执行 `python ../game-source/tools/strokes.py` 从带校验值的归档重建 [数据子集](../game/data/handwriting.json)。图片与字表的出处见 [credits.txt](credits.txt)。构建时将完整许可文本一并写入站点和离线版。
