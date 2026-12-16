# 星爪识字队 · 工程说明

可直接运行的 Windows 版本在 `game-build/StarPaws.exe`。项目使用 Godot 4.7.2，渲染器为 GL Compatibility。用 Godot 打开 `game/project.godot` 后按 F5 即可运行。游戏所需的插图、字体配置、语音索引、音频和授权文本均已放进工程。中文字体由操作系统提供。

## 目录与修改入口

- `game/code/main.gd` 负责选课、五字一局、错字复习、结算、输入和本地存档。`canvas.gd` 负责绘制、音效和语音播放，`menus.gd` 负责地图、识字本、车库和设置。
- `game/code/mine.gd`、`pairs.gd`、`flight.gd`、`arena.gd`、`race.gd`、`jump.gd` 和 `factory.gd` 依次对应挖宝、翻牌、星舰、机甲、飞车、弹跳和造词。
- `game/code/controller.gd` 处理手柄按键和摇杆、菜单焦点、长按重复、断开暂停和屏幕提示。星舰把左摇杆留给驾驶，选字用十字键。其他界面可以用十字键或左摇杆。
- `game/code/missions.gd` 读取 `game/data/missions.json`，每个星球三关，每关的五个字必须互不重复并已在课本中。关卡编号按星球顺序保存。扩充时保留已有关卡顺序，变更故事后按下方步骤更新语音。
- `game-source/art` 保存原始场景、角色图集和提示词。`game-source/tools/sprites.cjs` 使用 Node.js 和 ImageMagick 7 按当前图集坐标切图。
- `game-source/tools/prepare.py` 从 `materials` 整理课本和车辆资源。字词、例句、任务、字义和字形说明的实际朗读稿见 [narration.json](narration.json)。
- `game-source/tools/score.py` 使用 numpy、scipy 和 soundfile 生成音乐与音效。上述资源处理工具只在更新素材时需要运行。
- `reference` 只用于原资料库查阅。游戏只打包 `game` 目录内的资源。分发时一并保留 `game/licenses` 下的文本。

## qinqin 领读

普通构建直接读取随仓库提供的语音包。桌面版使用 `game/data/speech.bank` 和 `speech.json` 中的 2,290 个语音条目。网页版的 `web/qinqin.bank` 还包含全部 1,100 个字的字义讲解和字形提示。两端从同一批录音编码，运行时均无合成服务。

更新台词需要本地 GPT-SoVITS V2ProPlus、qinqin 模型、配套参考音频和 Python 推理环境。请在仓库根目录执行以下步骤。模型、参考音频、识别结果与未压缩录音不随仓库发布。

1. 如有课程或车辆变动，先运行 `python game-source/tools/prepare.py`。运行 `node game-source/tools/narration.cjs` 更新朗读稿。数字编号是字词，`s`、`m`、`h` 加编号依次为例句、字义和字形提示。
2. 用推理环境运行 `python game-source/tools/qinqin.py --sample` 试读。默认读取本地 gpt-sovits-inference 的 qinqin 配置，可用 `--helper` 和 `--repo` 指定辅助脚本和引擎路径，或用 `--ref` 和 `--prompt` 一起指定配套样音和文本。确认后去掉 `--sample` 生成缺少的录音。`prepare.py --voice` 会依次整理素材、生成朗读稿并执行此合成步骤。
3. 录音存放在 `.cache/qinqin/wav/`。用安装了 FunASR、pypinyin、cn2an 的环境运行 `python game-source/tools/review_voice.py --model <本地普通话识别模型目录>`，结合听辨检查多音字、轻声、漏字与长停顿。自动比对允许同音字，不能判断声调。`qinqin.py --only 18 322 --take 1` 可补录指定编号，检查时同样指定 `--take 1`。短句可加 `--lead`，工具会裁掉引导语，找不到切分停顿时跳过该条并报错。
4. 使用含 numpy、scipy 和 soundfile 0.13 或更高版本的环境运行 `python game-source/tools/pack_voice.py`。若有补录，加 `--selection .cache/qinqin/selection.json`，选择表以语音编号为键、录制轮次为值，例如 `{"18":1}`，未列出的按第 0 轮处理。相同文案只需指定首次出现的编号。
5. 重新执行 Windows 导出与网页版的构建、测试。网页版会拒绝使用与朗读稿不一致的语音包。

## 导出与回归测试

以下 PowerShell 命令在 `hanzi-pc` 根目录执行。导出需要与引擎版本匹配的 Windows 导出模板。先关闭正在运行的游戏，导出命令会更新本地可执行文件。

```powershell
$godot = (Resolve-Path '..\..\Godot_v4.7.2-stable_win64_console.exe').Path
New-Item -ItemType Directory -Force -Path game-tests | Out-Null
& $godot --headless --editor --path game --import
& $godot --headless --path game --export-release 'Windows Desktop' "$PWD\game-build\StarPaws.exe"
& $godot --headless --main-pack "$PWD\game-build\StarPaws.exe" --script "$PWD\game-source\tools\test_game.gd" -- --test "$PWD\game-tests"
& $godot --headless --main-pack "$PWD\game-build\StarPaws.exe" --script "$PWD\game-source\tools\test_pad.gd" -- --test "$PWD\game-tests"
python game-source/tools/package_win.py
```

测试使用 `game-tests` 里的独立存档，通过时最后一行含有 `0 failures`。第一组测试覆盖七种玩法、资源读取、复习、解锁、切换车辆与存档恢复。第二组通过 Godot 事件模拟手柄，检查长按、菜单焦点、断开和重连、36 关、全字库拼词和旧存档迁移。移除 `--headless` 后还会打印 Windows 连接的手柄及映射状态。运行打包脚本会生成 ZIP，校验每一个文件并保存校验值。

正式版存档位于 `%APPDATA%\StarPawsHanzi`。修改学习记录的结构时，请保留旧进度读取能力。
