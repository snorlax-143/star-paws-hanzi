# 星爪识字队 · HTML

[打开游戏](https://snorlax-143.github.io/star-paws-hanzi/) 或下载 [StarPaws.html](https://github.com/snorlax-143/star-paws-hanzi/raw/refs/heads/main/game-build/StarPaws.html) 后直接双击。推荐使用近期版本的 Edge 或 Chrome，电脑横屏游玩。首次点击、按键或手柄操作会尝试启动浏览器音频。qinqin 领读、游戏对白和配乐都随单文件打包。

## 快速开始

- 点游戏或按 1–7 后，课前会自动演示五张字卡并用 qinqin 领读，读完进入游戏。按回车、空格或手柄 A 可立即开玩。P 暂停或继续领读，点字看详解，也能按 1–5 选字。
- 开局时就记下下一组，换玩法、提前退出或刷新后继续换字。结算时「换字再玩」是默认选项，「重练这组」不消耗新字。错字复习、星球任务、查字练习使用自己的题目。启航后每 220 组轮完 1,100 字。
- 地图上直接打拼音就能查字。也可以按 / 再用输入法打汉字，回车确认。点击齿轮里的「教学与存档」可关闭课前教学、导出和导入存档。

## 在本地构建

构建需要 Node.js 22 和 Python 3.10 或更高版本。脚本默认调用 `python`，也可通过环境变量 `PYTHON` 指定解释器。在本目录执行以下命令。

```sh
npm ci
npm run build
npm test
```

测试使用 Playwright 对应版本的 Chromium。如果尚未安装，可在本目录运行 `npx playwright-core install chromium`。[场景测试](test-rules.cjs) 参照桌面版的 [键鼠测试](../game-source/tools/test_game.gd) 和 [手柄测试](../game-source/tools/test_pad.gd)，在浏览器内按 60 Hz 模拟输入。覆盖七种游戏、奖励、选课、错字、断开手柄、全部 36 关和 1,100 个组词。[换字测试](test-rounds.cjs) 覆盖中途返回、切换游戏、读档、指定重练、整套课程循环和课前自动教学。[发布测试](test.cjs) 逐条校验录音和拼音，用浏览器解码全部领读，实际加载网站与单文件，测试中文输入、笔顺、单字挖宝、存档、课前教学和断网启动。

- `dist/` 是 GitHub Pages 的站点目录，发布到 `gh-pages` 分支根目录。首页只取地图需要的图，进入教学后再取词图和笔顺。
- `../game-build/StarPaws.html` 内嵌图片、课程、语音、笔顺和许可文本，单文件可在本地打开。无需启动服务器。
- 只改了游戏代码、文案或样式时，已有完整的 `dist/` 后可运行 `node build.cjs --quick` 复用图片。改变图集顺序、图片或字库后需要重新完整构建。

## 汉字变形车和伙伴乐队

地图按 **0** 出发，或打开[选关页](https://snorlax-143.github.io/star-paws-hanzi/#rescue)。`#rescue/1` 至 `#rescue/6` 直达指定路线。直达时先点画面或按一个控制键启动。除了点击两边的字，还能用左右方向键、A/D、1/2、手柄方向键、X/Y 或肩键选择。空格、回车和手柄 A 跳跃，海中转圈。按 P、Esc 或手柄菜单键暂停，随时可以进教学或选关。关闭课前教学会取消自动提示，仍可主动按 R 或点喇叭。查到对应的十个字，也可以从讲解页进入相关关卡。

- [路线](rescue/route.js) 定义六关，每关有两套机关和三枚可选爪印。[行驶逻辑](rescue/ride.js) 把时间步进限制在 1/60 秒以内。形态大小、浮力、跳跃高度、水火持续时间、磁铁载荷和推进速度都会影响过关效果。
- [交互](rescue/index.js) 管理输入、暂停、回教学、到站和奖励。`rescue` 下的 `trips` 按关保存安全位置，`paws` 用三位掩码保留各关收集，`clears` 决定下次路线。通关结算一次，实际用过并过关的字才计入已学字。普通课、错字和星球任务的顺序独立。
- [车体](rescue/rover.js)、[机关](rescue/props.js)、[跑道](rescue/scenery.js) 和[伙伴乐队](rescue/parade.js) 共用教学的立体玩具和摄像机变换。WebGL 2 不可用或中途丢失时，[软件渲染器](rescue/soft.js) 使用同一组网格和深度缓冲，按需要降低分辨率。
- [声音](rescue/sound.js) 用 Web Audio 合成节拍、连击旋律和奖励音效。[70 句普通话](rescue/voices.js) 随游戏打包。英文仅用于教学。
- [路线测试](rescue/test.cjs) 逐条验证只靠提示也能通关、爪印全收集、123 个存档点和特殊解法。[浏览器测试](rescue/test-browser.cjs) 覆盖两种渲染方式、手柄、断线恢复、查字、奖励和乐队。[触摸测试](rescue/test-touch.cjs) 在离线成品中验证竖屏、刷新、旋转和返回教学。

## 字词剧场和教学

地图按 **9** 打开[字词剧场](https://snorlax-143.github.io/star-paws-hanzi/#theater)。链接末尾用 `#theater/1` 至 `#theater/6` 可指定分组。第 1、2 组是启航课，第 3–6 组是正式前 20 字。每字先听讲解再动手，回车或手柄 A 随时跳到互动。查字页和识字本也可以进入当前词的故事。

[stories.js](stories.js) 保存台词、精简讲解和中文任务。[diorama.js](diorama.js) 用 WebGL 2 绘制立体模型、阴影和道具上的字。[角色道具](toys.js)、[布景](world.js)、[循环动画](scene.js) 和[互动场景](jobs.js) 共用模型。后续字卡按[例词](casting.js)选用 14 种[动作和布景组合](interludes.js)，例如磁铁吊起机器人、飞碟起飞、萌宠坐弹簧。部分主词复用已有立体角色，其余例词使用从插图轮廓生成的浮雕。点动画可听角色回应。全程复用一块画布，帧率持续偏低时自动降低渲染分辨率。浏览器不支持 WebGL 2 时使用静态例图和可点击的目标。没有视频下载。

[theater.js](theater.js) 处理点按、拖动、滑动、键盘和手柄。[job.js](job.js) 记录收集到的物品和顺序，快速划动时只保留最近的待播报数。完成一次任务才会计入已学字和奖励。`shows` 保存剧场里完成过的字，普通课程的 `book` 和 `half` 保持原值。[剧场测试](test-theater.cjs) 覆盖 30 个故事、67 次有效操作、错误重试、手柄、读档和关闭 3D 时的交互。[操作测试](test-gestures.cjs)从离线成品打开剧场，实际划过星星、树叶和牙齿上的黑点，拖动轮子和道具。

教学会读字词、英语、短剧台词、说文解字和例句，字幕跟着语音切换。按「说文解字」可重听原有字义和字形提示。英语只在教学页播放。[english.txt](english.txt) 每行是主词、空格和对应的英语。[dialogue.cjs](dialogue.cjs) 按字卡编号生成朗读稿。`e` 表示英语，`j`、`k`、`t` 分别表示角色台词、简短解释和任务提示，`act/` 包括互动反馈与报数，`ride/` 是变形车和乐队的配音。

### 更新新增语音

常规构建直接读仓库中的两个语音包。只有修改上述文案或配音才需在仓库根目录用 [story_voice.py](../game-source/tools/story_voice.py) 重建 `web/dialogue.bank`。

1. 中文使用与 [qinqin 领读](../game-source/README.md#qinqin-领读) 相同的本地推理环境。执行 `python game-source/tools/story_voice.py chinese --speed .99`，可用 `--ref` 和 `--prompt` 指定配套样音和文本。
2. 英文用 [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) 和 [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx)。在含 kokoro-onnx 0.6.1、NumPy 和 soundfile 的环境执行 `python game-source/tools/story_voice.py english --model <模型路径> --voices <音色库路径>`。当前使用 v1.0 模型和音色库，主要音色为 af_heart。
3. 分段音频保存在 `.cache/story/wav/`。用 `--only e16 e37 --take 1` 等参数补录后，检查读音和停顿。语音识别不能区分所有同音字或近音字。用包含 SciPy、NumPy 和支持 Opus 的 soundfile 的环境执行 `python game-source/tools/story_voice.py pack`。可加 `--selection .cache/story/selection.json`，按首次出现的语音编号选择轮次，其余用第 0 轮。
4. 回到 `web/` 重新构建并测试。参考音频、模型、原始录音和本地检查文件均不用提交。

## 内容与源码

- [compile.py](compile.py) 在构建时读取 [原版脚本](../game/code)，把项目使用的 GDScript 语法子集转为 JavaScript。七个游戏的物理、状态、绘制、奖励，课程调度、任务解锁、手柄菜单均从这些脚本生成。修改游戏玩法时改对应的 `.gd` 文件，并同时跑两个平台的测试。添加新语法或引擎 API 时检查转换器与运行时是否支持。
- [engine.js](engine.js) 提供向量、矩形、数组等运算。[canvas.js](canvas.js) 用 HTML Canvas 2D 实现 1600 × 900 绘图，字体来自操作系统。[input.js](input.js) 将键鼠、触屏和 Gamepad API 映射到原版事件。[main.js](main.js) 处理浏览器生命周期，连接原版场景和 [教学界面](teacher.js)。按 `/` 快速查字。
- [learn.js](learn.js) 包含汉字与拼音匹配、字形讲解和笔顺动画。[meaning.txt](meaning.txt) 按课本顺序写每个字在例词里的常见意思，每条开头为目标汉字。造词练习用词语拼音，字卡顶部用单字读音。
- [audio.js](audio.js) 用 Web Audio 播放配乐、音效和语音。[film.js](film.js) 按动画节奏合成喇叭、弹跳和水滴等声音。原有 4,490 条中文领读与对白，加上 130 条中文短剧、讲解和互动提示、70 条变形车与乐队配音和 1,100 条教学英语，共 5,790 个索引，合并同文案后为 4,261 段 Ogg Opus。[打包脚本](pack-audio.cjs) 核对两套朗读稿摘要，按课组织文件。在线版按需加载，录音地址带内容版本。离线版使用内嵌数据。
- [progress.js](progress.js) 使用与 Windows 版兼容的存档字段，存于浏览器本地，保留上一份作为备份。首次使用会读取旧网页版的星星、课程、已学字、错字、已完成任务、伙伴和车辆。旧版只记通关的任务以基础 10 星记入纪录，原星星余额保持不变。地图设置中可手动导入或导出存档。
- [build.cjs](build.cjs) 读取现有的 [字卡](../game/data/cards.json)、[故事](../game/data/missions.json)、[车辆](../game/data/trucks.json) 和项目自有插图，生成压缩后的 WebP 图集、笔顺数据及网页。运行时不依赖 Godot、外部字库、字体或 CDN。
- 字形故事参考[香港中文大学《汉语多功能字库》](https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=大)。简短讲解里也有帮助记忆的形状联想，不能当作字源解释。笔顺动画是书写轨迹示意。
- 笔顺数据取自 [Hanzi Writer Data 2.0.1](https://github.com/chanind/hanzi-writer-data) 的 Make Me a Hanzi 字形，遵循 [Arphic Public License](../game/licenses/ARPHICPL.TXT)。可执行 `python ../game-source/tools/strokes.py` 从带校验值的归档重建 [数据子集](../game/data/handwriting.json)。图片与字表的出处见 [credits.txt](credits.txt)。构建时将完整许可文本一并写入站点和离线版。
