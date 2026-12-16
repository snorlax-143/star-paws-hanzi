# 汉字小图鉴 · PC 识字游戏前期素材

用浏览器打开 [离线图鉴](index.html)。选一课，点右边的字卡，左侧就会显示米字格、读音、组词和大图。按左右方向键翻卡，按 `/` 搜索。试试输入“车”“xié dài”或“挖土”。在“工程车”页可以搜动作，在“看图识词”页可以按主题筛选。一部分词有多张图，点击“插图 2”即可切换。

## 字表与课次

采用简体中文和普通话拼音，共 1,100 字、110 课，每课 10 字，每 10 课一组。每字有一个主词或短语、一张对应的主图以及可用组词列表。可从 [课次表](tables/lessons.csv) 快速查看每课的十个字。

| 课次 | 学习重点 | 选字与排序 |
| --- | --- | --- |
| 1–30 | 数字、身体、家庭、学校、自然和日常动作 | 覆盖[《义务教育语文课程标准（2022 年版）》附录的 300 个基本字](https://www.moe.gov.cn/srcsite/A26/s8001/202204/W020220420582344386456.pdf#page=73)，按情境重新编排 |
| 31–40 | 称呼、礼貌用语、问答和常用句子 | 结合“哥哥”“哪一个”“系鞋带”“为什么”等生活场景 |
| 41–110 | 拓展到衣食住行、动植物、科技和较复杂字形 | 综合笔画、熟悉程度、词长和可组词数量排序 |

课次是为这套素材设计的建议顺序，难度按整体递进。同一课可以出现笔画数不同的字。例句中可以出现尚未学过的字，适合家长伴读或以后配音。

[一级字表总索引](tables/common-3500.csv) 收录 3,500 字，保留规范序号、笔画和基本字标记。已配图的 1,100 字填写了学习次序。另有 2,400 字仅作扩充索引。字表范围参照[教育部关于通用规范汉字表的说明](https://www.moe.gov.cn/jyb_xwfb/s271/202009/t20200915_488073.html)，字序核对了 [ChineseCharacters](https://github.com/lqfeng/ChineseCharacters/tree/6f6538e0ecc780c3e73d1c12ca3c7ba91fee82e1) 的一级表和[汉语典](https://www.hanyudian.com/zidian/guifanhanzi-1)。本版将原表的字序与学习次序分列，加入笔画、字词和图片关联。附有 [Apache 2.0 许可文本](licenses/ChineseCharacters-Apache-2.0.txt)。

## 词语和图片

- [字卡表](tables/characters.csv) 与 [词语表](tables/words.csv) 可用 Excel 打开。1,232 条图词含日常词、量词短语和简短口语。392 条例句对应 486 张主字卡，前 400 张均有例句。没有例句的条目保留空字符串。
- 对实物可以直接提问“这是什么”。对“明天”“没有”“所以”等词，建议同时展示句子和场景。近义词、指称同一物件的词和同一场景的不同表达会共用插画。做看图选择题时，请排除共用同一图片的选项。
- 汉语拼音以 [pypinyin](https://github.com/mozillazg/python-pinyin) 为初稿，按语境修订轻声和多音字。“一”“不”保留本调。例词只展示当前词中的读音，如“系鞋带”读 jì xié dài，“系”在别的词里还可以读 xì。
- [工程车表](tables/vehicles.csv) 收录挖掘机、推土机、装载机、自卸车、压路机、混凝土搅拌车等 18 种车辆或施工设备。每项有名称、拼音、典型动作、外形辨认要点和用途。图片为儿童识物插图，机械细节经过简化。

| 图片目录 | 数量 | 文件规格与出处 |
| --- | ---: | --- |
| `materials/words/u*.png` | 778 | [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji/tree/1ffb34c752ecf5d402f04cfb4b392c77f57c54bc) 的 3D 图标，通常为 256 × 256，行星图为 256 × 264 |
| `materials/words/scene_*.png` | 288 | 用内置 imagegen 生成的白底生活插图，336 × 336 |
| `materials/words/count_*.png` 和 `day_*.png` | 14 | 用 Fluent Emoji 组合的数数与时间图，384 × 384 |
| `materials/vehicles/*.png` | 18 | 用内置 imagegen 生成的工程车单图，透明背景，560 × 560 |

共 1,098 张 PNG。每张的出处见[图片来源表](tables/sources.csv)。原图中的编号按从左到右、从上到下排列。生成提示见[词语插图记录](source/dictionary-prompts.txt)和[工程车记录](source/vehicle-prompts.txt)。原始大图保存在工作目录的 `source` 下，精简包仅保留拆好的图片及提示词。

使用和分发上述图标及组合图时请保留 [Microsoft 的 MIT 声明](licenses/Fluent-Emoji-MIT.txt)。部署这套素材时一并保留 `licenses` 和来源表。第三方影视角色资料单独存放，识字包内没有这些角色图。

## 在 Godot 4 中读取

把整个 `materials` 文件夹放到项目根目录，保持图片相对路径。导出时将 `*.json` 加入非资源文件包含规则。文件为 UTF-8，JSON 顶层均为数组。CSV 带 UTF-8 BOM，适合用表格软件查看。

```gdscript
var cards = JSON.parse_string(FileAccess.get_file_as_string("res://materials/characters.json"))
var card: Dictionary = cards[0]
var illustration := load("res://materials/" + card["image"]) as Texture2D
print(card["hanzi"], "  ", card["word"], "  ", card["word_pinyin"])
```

| 文件 | 用法 |
| --- | --- |
| [characters.json](materials/characters.json) | `rank`、`level` 和 `lesson` 从 1 开始。`hanzi` 是目标字，`strokes` 是笔画数。`pinyin` 为字音，`context_pinyin` 为词中读音。`target_index` 从 0 开始，指向主词内目标字第一次出现的位置。 |
| [words.json](materials/words.json) | 用字卡的 `word_id` 对词条的 `id`，`word_ids` 给出全部组词。`syllables` 与原词逐字对齐。`image` 是主图，`images` 包含主图和备选图。 |
| [levels.json](materials/levels.json) | 每组的名称、起止次序，两端都计入。 |
| [vehicles.json](materials/vehicles.json) | 包含车型 `name`、动作 `action`、读音、特征 `feature`、用途句 `sentence` 和单图路径 `image`。 |

本次准备的是图文素材和离线查阅页，未制作游戏关卡、语音或笔顺动画。
