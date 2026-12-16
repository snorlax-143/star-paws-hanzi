# 星爪识字队 · HTML

[打开游戏](https://snorlax-143.github.io/star-paws-hanzi/) 或下载 [StarPaws.html](https://github.com/snorlax-143/star-paws-hanzi/raw/refs/heads/main/game-build/StarPaws.html) 后直接双击。推荐使用近期版本的 Edge 或 Chrome，电脑横屏游玩。首次点击、按键或手柄操作会尝试启动浏览器音频。原版字词、例句和任务录音都随单文件打包。

## 在本地构建

构建需要 Node.js 22 和 Python 3.10 或更高版本。脚本默认调用 `python`，也可通过环境变量 `PYTHON` 指定解释器。在本目录执行以下命令。

```sh
npm ci
npm run build
npm test
```

测试使用 Playwright 对应版本的 Chromium。如果尚未安装，可在本目录运行 `npx playwright-core install chromium`。[场景测试](test-rules.cjs) 参照桌面版的 [键鼠测试](../game-source/tools/test_game.gd) 和 [手柄测试](../game-source/tools/test_pad.gd)，在浏览器内按 60 Hz 模拟输入。覆盖七种游戏、奖励、选课、错字、断开手柄、全部 36 关和 1,100 个组词。[发布测试](test.cjs) 逐条校验录音和拼音，实际加载网站与单文件，测试中文输入、笔顺、单字挖宝、存档、课前教学和断网启动。

- `dist/` 是 GitHub Pages 的站点目录，发布到 `gh-pages` 分支根目录。首页只取地图需要的图，进入教学后再取词图和笔顺。
- `../game-build/StarPaws.html` 内嵌图片、课程、笔顺和许可文本，单文件可在本地打开。无需启动服务器。
- 只改了游戏代码、文案或样式时，已有完整的 `dist/` 后可运行 `node build.cjs --quick` 复用图片。改变图集顺序、图片或字库后需要重新完整构建。

## 内容与源码

- [compile.py](compile.py) 在构建时读取 [原版脚本](../game/code)，把项目使用的 GDScript 语法子集转为 JavaScript。七个游戏的物理、状态、绘制、奖励，课程调度、任务解锁、手柄菜单均从这些脚本生成。修改游戏玩法时改对应的 `.gd` 文件，并同时跑两个平台的测试。添加新语法或引擎 API 时检查转换器与运行时是否支持。
- [engine.js](engine.js) 提供向量、矩形、数组等运算。[canvas.js](canvas.js) 用 HTML Canvas 2D 实现 1600 × 900 绘图，字体来自操作系统。[input.js](input.js) 将键鼠、触屏和 Gamepad API 映射到原版事件。[main.js](main.js) 处理浏览器生命周期，连接原版场景和 [教学界面](teacher.js)。按 `/` 快速查字。
- [learn.js](learn.js) 包含汉字与拼音匹配、字形讲解和笔顺动画。[meaning.txt](meaning.txt) 按课本顺序写每个字在例词里的常见意思，每条开头为目标汉字。造词练习用词语拼音，字卡顶部用单字读音。
- [audio.js](audio.js) 用 Web Audio 播放两首循环配乐、16 个音效及 2,287 条原版语音。[打包脚本](pack-audio.cjs) 合并重复片段并共用相同的 Vorbis 编码头。在线按需读取录音，运行时还原完整片段。教学中额外的字义说明在设备有本地普通话语音时朗读。
- [progress.js](progress.js) 使用与 Windows 版兼容的存档字段，存于浏览器本地，保留上一份作为备份。首次使用会读取旧网页版的星星、课程、已学字、错字、已完成任务、伙伴和车辆。旧版只记通关的任务以基础 10 星记入纪录，原星星余额保持不变。地图设置中可手动导入或导出存档。
- [build.cjs](build.cjs) 读取现有的 [字卡](../game/data/cards.json)、[故事](../game/data/missions.json)、[车辆](../game/data/trucks.json) 和项目自有插图，生成压缩后的 WebP 图集、笔顺数据及网页。运行时不依赖 Godot、外部字库、字体或 CDN。
- 字形故事参考[香港中文大学《汉语多功能字库》](https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=大)。字卡用「字的来历」标记字源解说，用「记字妙招」标记形状联想。笔顺动画是书写轨迹示意。
- 笔顺数据取自 [Hanzi Writer Data 2.0.1](https://github.com/chanind/hanzi-writer-data) 的 Make Me a Hanzi 字形，遵循 [Arphic Public License](../game/licenses/ARPHICPL.TXT)。可执行 `python ../game-source/tools/strokes.py` 从带校验值的归档重建 [数据子集](../game/data/handwriting.json)。图片与字表的出处见 [credits.txt](credits.txt)。构建时将完整许可文本一并写入站点和离线版。
