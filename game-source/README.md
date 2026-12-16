# 星爪识字队 · 工程说明

可直接运行的 Windows 版本在 `game-build/StarPaws.exe`。项目使用 Godot 4.7.2，渲染器为 GL Compatibility。用 Godot 打开 `game/project.godot` 后按 F5 即可运行。游戏所需的插图、字体配置、语音索引、音频和授权文本均已放进工程。中文字体由操作系统提供。

## 目录与修改入口

- `game/code/main.gd` 负责选课、五字一局、错字复习、结算、输入和本地存档。`canvas.gd` 负责绘制、音效和语音播放，`menus.gd` 负责地图、识字本、车库和设置。
- `game/code/mine.gd`、`pairs.gd`、`flight.gd`、`arena.gd` 和 `race.gd` 依次对应挖宝、翻牌、星舰、机甲、飞车。
- `game-source/art` 保存原始场景、角色图集和提示词。`game-source/tools/sprites.cjs` 使用 Node.js 和 ImageMagick 7 按当前图集坐标切图。
- `game-source/tools/prepare.py` 从 `materials` 整理课本和车辆资源。带 `--voice` 运行时还会使用 Windows 的 Microsoft Huihui 普通话语音重新合成领读，需安装 Python 的 pywin32、numpy 和 soundfile。核对多音字时可以查看 `game-source/narration.json` 中的实际朗读稿。
- `game-source/tools/score.py` 使用 numpy、scipy 和 soundfile 生成音乐与音效。上述资源处理工具只在更新素材时需要运行。
- `reference` 只用于原资料库查阅。游戏只打包 `game` 目录内的资源。分发时一并保留 `game/licenses` 下的文本。

## 导出与回归测试

以下 PowerShell 命令在 `hanzi-pc` 根目录执行。导出需要与引擎版本匹配的 Windows 导出模板。先关闭正在运行的游戏，导出命令会更新本地可执行文件。

```powershell
$godot = (Resolve-Path '..\..\Godot_v4.7.2-stable_win64_console.exe').Path
& $godot --headless --editor --path game --import
& $godot --headless --path game --export-release 'Windows Desktop' "$PWD\game-build\StarPaws.exe"
& $godot --headless --main-pack "$PWD\game-build\StarPaws.exe" --script "$PWD\game-source\tools\test_game.gd" -- --test "$PWD\game-tests"
```

测试使用 `game-tests` 里的独立存档，覆盖五种玩法、资源读取、复习、解锁、切换车辆与存档恢复。通过时最后一行含有 `0 failures`。截图、测试日志和本次发布的文件校验值都在 `game-tests`。再次导出后需要重新制作便携包并更新校验值。

正式版存档位于 `%APPDATA%\StarPawsHanzi`。修改学习记录的结构时，请保留旧进度读取能力。
