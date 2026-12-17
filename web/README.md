# 星爪识字队 · HTML

[打开游戏](https://snorlax-143.github.io/star-paws-hanzi/) 或下载 [StarPaws.html](https://github.com/snorlax-143/star-paws-hanzi/raw/refs/heads/main/game-build/StarPaws.html) 后直接双击。推荐使用近期版本的 Edge 或 Chrome，电脑横屏游玩。首次点击、按键或手柄操作会尝试启动浏览器音频。qinqin 领读、游戏对白和配乐都随单文件打包。

## 快速开始

- 点击首页左边的汉字变形车开车，点「选关」挑路线。点右边画面玩正在演的故事，点「字词剧场」挑故事。键盘 **0** 开车，**9** 打开剧场，空格随机抽小游戏。方向键或左摇杆选择，回车或手柄 A 确认。
- 「萌宠伙伴」里有六只萌宠。「工程车学字」可以直接开 18 辆车。每辆车有三个动作和五个优先学习的字。
- 抽到小游戏或按 1–7 后，课前会自动演示五张字卡并用 qinqin 领读，读完进入游戏。按回车、空格或手柄 A 可立即开玩。P 暂停或继续领读，点字看详解，也能按 1–5 选字。
- 开局时就记下下一组，换玩法、提前退出或刷新后继续换字。结算时「再抽一个」是默认选项，「重练这组」不消耗新字。错字复习、星球任务、查字练习使用自己的题目。启航后每 220 组轮完 1,100 字。
- 首页直接打拼音就能查字。也可以按 / 再用输入法打汉字，回车确认。点击齿轮里的「教学与存档」可关闭课前教学、导出和导入存档。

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

## 首页、随机小游戏与工程车

[首页测试](test-home.cjs) 验证预览与点击目的地一致，并在浏览器支持时模拟 WebGL 上下文丢失。[首页](home.js) 用同一个渲染器生成两个玩法预览和工程车配对图。预览使用独立状态，不修改存档。「随机小游戏」将七种游戏洗牌，每种抽一次才重新洗牌，跨轮避免连续抽到相同的游戏。确认或自动开始时才消费抽签，返回可取消，结算可重练原组。未抽完的顺序随进度保存。

- [工程车学字](https://snorlax-143.github.io/star-paws-hanzi/#yard) 支持 `#yard/1` 至 `#yard/18`。[操作与奖励](siteplay/yard.js) 负责点按、拖动、键盘、手柄和首次完工奖励。[车辆模型](toybox/vehicles.js) 根据作业进度驱动铲斗、吊钩、滚筒和升降台。[手势引导](siteplay/hands.js) 对准对应部件。
- 在查字和识字本的动画页，点右上角的车辆、按 V 或手柄 Select 可跳转到相关车辆。工地会标记刚查过的字，返回可继续看原字卡。
- [作业表](siteplay/fleet.js) 与[场景字卡](siteplay/words.js) 共 90 个学习位置、53 个不同汉字和 79 个不同例词。选定一辆车后用 `priority` 暂存下一局的五个字。练完接回原课本位置。复习、任务、查字均不占用优先组，手动指定课本起点可以取消优先组。存档中的 `truck` 仍记住上次开的车，`siteStamps` 记完工车辆。
- [整车测试](test-site.cjs) 逐一验证 54 个动作、90 个词位、上下文读音、配对图、奖励、存档、手柄和两轮随机抽取。[触屏测试](test-toys.cjs) 在离线成品中连续操作教学、剧场、工程车和小游戏，验证横竖屏切换、按钮可点和「钻」的两个读音。

## 汉字变形车和伙伴乐队

首页按 **0** 出发，或打开[选关页](https://snorlax-143.github.io/star-paws-hanzi/#rescue)。`#rescue/1` 至 `#rescue/12` 直达指定路线。直达时先点画面或按一个控制键启动。除了点击两边的字，还能用左右方向键、A/D、1/2、手柄方向键、X/Y 或肩键选择。空格、回车和手柄 A 跳跃，海中转圈。按 P、Esc 或手柄菜单键暂停，随时可以进教学或选关。关闭课前教学会取消自动提示，仍可主动按 R 或点喇叭。查到对应的字，也可以从讲解页进入相关关卡。

- [初始路线](rescue/route.js) 和[新增路线](rescue/expansion.js) 共十二关，每关有两套机关和三枚可选爪印。[行驶逻辑](rescue/ride.js) 把时间步进限制在 1/60 秒以内。形态大小、浮力、跳跃高度、水火持续时间、磁铁载荷和推进速度都会影响过关效果。[六种新装置](rescue/rigs.js) 负责伸缩、轻重、推拉、升降、冷热和近远。
- [交互](rescue/index.js) 管理输入、暂停、回教学、到站和奖励。`rescue` 下的 `trips` 按关保存安全位置，`paws` 用三位掩码保留各关收集，`clears` 决定下次路线。通关结算一次，实际用过并过关的字才计入已学字。普通课、错字和星球任务的顺序独立。
- [车体](rescue/rover.js)、[机关](rescue/props.js)、[跑道](rescue/scenery.js) 和[伙伴乐队](rescue/parade.js) 共用教学的立体玩具和摄像机变换。WebGL 2 不可用或中途丢失时，[软件渲染器](rescue/soft.js) 使用同一组网格和深度缓冲，按需要降低分辨率。
- [乐队](rescue/parade.js) 可以换 11 组字。在选关页的工程线进乐队，就从后六组开始。[新乐器](rescue/instruments.js) 把长短和时值、轻重和鼓声力度、升降和音高对应起来。还可以推拉手风琴、给杯子加冰或加热、走远听回声。点乐器切换效果，点伙伴换音高。
- [声音](rescue/sound.js) 用 Web Audio 合成节拍、连击旋律和奖励音效。[原有配音](rescue/voices.js) 和[新增路线提示](rescue/expansion.js) 随游戏打包。英文仅用于教学。
- [路线测试](rescue/test.cjs) 逐条验证只靠提示也能通关、爪印全收集、228 个存档点和特殊解法。[浏览器测试](rescue/test-browser.cjs) 覆盖两种渲染方式、手柄、断线恢复、查字、奖励和乐队。[触摸测试](rescue/test-touch.cjs) 在离线成品中验证竖屏、刷新、旋转和返回教学。

## 字词剧场和教学

首页按 **9** 打开[字词剧场](https://snorlax-143.github.io/star-paws-hanzi/#theater)。链接末尾用 `#theater/1` 至 `#theater/12` 可指定分组。第 1、2 组是启航课，第 3–6 组是正式前 20 字。每字先听讲解再动手，回车或手柄 A 随时跳到互动。查字页和识字本也可以进入当前词的故事。

[stories.js](stories.js) 保存原有短剧和精简讲解。[新增场次](siteplay/bills.js) 与[互动演示](siteplay/nouns.js) 覆盖六组名词。第 7–12 组分别是小小农场、天气魔法、动物朋友、花园厨房、生活发明和海边野餐。编号按原链接保留，剧场先展示修车与名词。

[theater.js](theater.js) 处理点按、拖动、滑动、键盘和手柄。[job.js](job.js) 记录收集到的物品和顺序。完成一次任务才会计入已学字和奖励。`shows` 保存剧场里完成过的字，普通课程的 `book` 和 `half` 保持原值。[剧场测试](test-theater.cjs) 覆盖 60 个故事、139 次有效操作、错误重试、手柄、读档和两种渲染方式。[手势测试](test-gestures.cjs) 在离线成品中实际点按、连续划过物品、拖动道具。

### 建模清单

[逐字清单](../docs/汉字建模清单.csv) 对照 `ec4dc47` 的旧版。原先 1,043 张卡的主道具是插图浮雕，去重为 809 个例词。现在 1,100 张卡中有 664 张实物展示、238 张动作演示、154 张关系或情境演示、30 张专属短剧、14 张复用短剧。一个模型可用于多个词，多个字也可以使用同一例词。插图仍用于菜单、识字本和部分通用游戏。

- [教学动画](scene.js) 使用[例词注册表](toybox/catalog.js)、[角色和道具](toys.js)、[布景](world.js) 和[渲染器](diorama.js)。可用鼠标或触摸拖动画面、按 A/D 或使用手柄右摇杆来转动展品或来回播放动作。WebGL 2 不可用时仍可用软件渲染。这些动画由代码实时绘制。
- 访问 `#learn/土` 可直达单字教学。修改词表、玩法分配或道具后，在 `web/` 执行 `node model-audit.cjs --write` 更新清单。正常构建会检查清单与代码是否一致。[建模测试](test-models.cjs) 按字逐帧验证主体在视野内、有不同姿态、没有非法变换。新增内容还要人工检查动作与例词是否吻合。

教学会读字词、英语、短剧台词、说文解字和例句，字幕跟着语音切换。按「说文解字」可重听原有字义和字形提示。英语只在教学页播放。[english.txt](english.txt) 每行是主词、空格和对应的英语。[dialogue.cjs](dialogue.cjs) 按字卡编号生成朗读稿。`e` 表示英语，`j`、`k`、`t` 分别表示角色台词、简短解释和任务提示，`act/` 包括互动反馈与报数，`ride/` 是变形车和乐队的配音。`site/` 和 `esite/` 存放本轮新增对白、场景讲解和英语。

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
- [audio.js](audio.js) 用 Web Audio 播放配乐、音效和语音。[film.js](film.js) 按动画节奏合成喇叭、弹跳和水滴等声音。原有 4,490 条中文领读与对白，加上 130 条中文短剧、讲解和互动提示、70 条变形车与乐队配音和 1,100 条教学英语，再加上 434 条工程车、剧场、变形车和伙伴相关语音，共 6,224 个索引，合并同文案后为 4,675 段 Ogg Opus。[打包脚本](pack-audio.cjs) 核对两套朗读稿摘要，按课组织文件。在线版按需加载，录音地址带内容版本。离线版使用内嵌数据。
- [progress.js](progress.js) 使用与 Windows 版兼容的存档字段，存于浏览器本地，保留上一份作为备份。首次使用会读取旧网页版的星星、课程、已学字、错字、已完成任务、伙伴和车辆。旧版只记通关的任务以基础 10 星记入纪录，原星星余额保持不变。首页设置中可手动导入或导出存档。
- [build.cjs](build.cjs) 读取现有的 [字卡](../game/data/cards.json)、[故事](../game/data/missions.json)、[车辆](../game/data/trucks.json) 和项目自有插图，生成压缩后的 WebP 图集、笔顺数据及网页。运行时不依赖 Godot、外部字库、字体或 CDN。
- 字形故事参考[香港中文大学《汉语多功能字库》](https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=大)。简短讲解里也有帮助记忆的形状联想，不能当作字源解释。笔顺动画是书写轨迹示意。
- 笔顺数据取自 [Hanzi Writer Data 2.0.1](https://github.com/chanind/hanzi-writer-data) 的 Make Me a Hanzi 字形，遵循 [Arphic Public License](../game/licenses/ARPHICPL.TXT)。可执行 `python ../game-source/tools/strokes.py` 从带校验值的归档重建 [数据子集](../game/data/handwriting.json)。图片与字表的出处见 [credits.txt](credits.txt)。构建时将完整许可文本一并写入站点和离线版。
