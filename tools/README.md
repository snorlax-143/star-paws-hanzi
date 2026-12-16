# 本地维护

直接打开上一级的 `index.html` 查阅。浏览素材无需安装 Python、Node.js 或 Godot。工程车和识字数据与角色参考图鉴分别构建。

## 更新文字或课次

在素材根目录用 PowerShell 运行。用本地依赖目录可以避免改动系统 Python 环境。

```powershell
python -m pip install --target .cache/packages -r tools/requirements.txt
$env:PYTHONPATH = ".cache/packages"
python tools/build.py
python tools/render.py
python tools/check.py
python tools/package.py
python game-source/tools/prepare.py --voice
```

- `source/basic-300.txt` 与 `source/common-3500.txt` 以行号对应笔画数。`primary.txt` 和 `conversation-order.txt` 控制前四十课。每项的首字为目标字，其余是完整主词。拓展字可在 `choices.txt` 覆盖主词。
- `words.txt` 关联 Fluent 图标，资源表保存在 `fluent-map.json`。`scenes.txt` 一行对应一张原始图页，按行优先排列。共用图的词在 `word-links.txt` 指向另一词条。
- `contexts.txt` 记录需结合语境的例句，`examples.txt` 记录其他例句。`tones.txt` 按每字一个音节修订读音，`vehicles.txt` 记录车辆特征和用途。
- 语音生成依赖本机 Windows 的 Microsoft Huihui 语音以及 pywin32、numpy 和 soundfile，详情见 [工程说明](../game-source/README.md)。
- 如果增减条目，检查脚本里当前版本的数量、课次和分组断言也需要随之更新。运行 `package.py` 可将独立的图鉴和数据表打包到 `hanzi-materials.zip`。角色参考图鉴由本地另行保存，只有在本地资料齐备时才会额外校验和打包。

## 可选的图片和交互检查

画好的单图已经在 `materials` 目录内。仅在需要按原图页重新切出插图时，使用 Node.js 和 ImageMagick 7 执行 `node tools/unpack.cjs`。坐标在 `source/regions.json`。只处理第 18 页可用 `node tools/unpack.cjs dictionary-18`。使用 `node tools/diagrams.cjs` 可从已有图标重建计数和时间图。

```powershell
npm.cmd install --prefix .cache/qa jsdom@24.1.3
node tools/verify-viewer.cjs
Set-Content -LiteralPath .cache/qa/project.godot -Value "config_version=5" -Encoding ascii
& ..\..\Godot_v4.7.2-stable_win64_console.exe --headless --path .cache/qa --script "$PWD\tools\verify.gd" -- "$PWD\materials"
```

离线交互检查用 jsdom 测试分页、搜索、筛选、组词切换和图像路径，弹窗由测试替身模拟。Godot 检查读取 JSON、逐一解码图像、比对字词关系并检查车辆透明通道。记录在上一级的 `checks` 目录里。
