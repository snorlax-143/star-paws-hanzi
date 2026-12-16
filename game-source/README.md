# 星爪识字队 · 工程说明

可直接运行的 Windows 版本在 `game-build/StarPaws.exe`。项目使用 Godot 4.7.2，渲染器为 GL Compatibility。用 Godot 打开 `game/project.godot` 后按 F5 即可运行。游戏所需的插图、字体配置、语音索引、音频和授权文本均已放进工程。中文字体由操作系统提供。

## 目录与修改入口

- `game/code/main.gd` 负责选课、五字一局、错字复习、结算、输入和本地存档。`canvas.gd` 负责绘制、音效和语音播放，`menus.gd` 负责地图、识字本、车库和设置。
- `game/code/mine.gd`、`pairs.gd`、`flight.gd`、`arena.gd`、`race.gd`、`jump.gd` 和 `factory.gd` 依次对应挖宝、翻牌、星舰、机甲、飞车、弹跳和造词。
- `game/code/controller.gd` 处理手柄按键和摇杆、菜单焦点、长按重复、断开暂停和屏幕提示。星舰把左摇杆留给驾驶，选字用十字键。其他界面可以用十字键或左摇杆。
- `game/code/missions.gd` 读取 `game/data/missions.json`，每个星球三关，每关的五个字必须互不重复并已在课本中。关卡编号按星球顺序保存。扩充时保留已有关卡顺序，变更故事后用 `prepare.py --voice` 重新合成语音。
- `game-source/art` 保存原始场景、角色图集和提示词。`game-source/tools/sprites.cjs` 使用 Node.js 和 ImageMagick 7 按当前图集坐标切图。
- `game-source/tools/prepare.py` 从 `materials` 整理课本和车辆资源。带 `--voice` 运行时还会使用 Windows 的 Microsoft Huihui 普通话语音重新合成领读，需安装 Python 的 pywin32、numpy 和 soundfile。核对多音字时可以查看 `game-source/narration.json` 中的实际朗读稿。
- `game-source/tools/score.py` 使用 numpy、scipy 和 soundfile 生成音乐与音效。上述资源处理工具只在更新素材时需要运行。
- `reference` 只用于原资料库查阅。游戏只打包 `game` 目录内的资源。分发时一并保留 `game/licenses` 下的文本。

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
