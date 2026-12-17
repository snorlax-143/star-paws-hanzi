// A reused word gets the same performance, but its new target hanzi keeps
// its own reading, definition and handwriting. Only the 30 story cards have jobs.
const reprises={小鸟:'小',飞机:'飞',高山:'山',爱心:'心',汽车:'车',八只小鸡:'八',一颗星:'一',
  刷牙:'牙',车轮:'车',种树:'大',摘苹果:'五',望远镜:'目',爆米花:'火'}

// Words that share a setting also share a physical gag. Choose by the full
// word: for example, a seahorse and a horse would need different sets.
const sets={
  magnet:'叉车 推车 挖掘机 自卸车 履带起重机 铺路 混凝土搅拌车 压路机 滑移装载机 装载机 摊铺机 剪叉式升降平台 施工 修车 洒水车 卡车 警车 出租车 货车 消防车 越野车 摩托车 车厢 单轨列车 车库 铁轨 等车 机械臂 扳手 电线 钉子 锤子 锯子 螺丝 钢管 铁链 挂钩 锁头 螺母 齿轮 磁铁 砖头 搬运 工人 工厂 运输 公路 交通 隧道 大桥 建筑 过桥 石头 木头 乘客 快递 灭火器 铁塔 消防员 拉车 包裹 纸箱',
  rocket:'机器人 飞碟 火箭 卫星 航天员 流星 夜晚 地球 电脑 游戏手柄 插头 显示器 软盘 电量低 操纵杆 键盘 程序员 鼠标 暂停 快退 播放 录像带 电视 摄影机 摄像机 传真机 电话 时间 秒表 月亮 满月 弯月 明亮 很酷 世界地图 科学家 试管 显微镜 望远镜',
  bubble:'小鱼 海浪 贝壳 螃蟹 鲸鱼 章鱼 小河 大虾 牡蛎 鲨鱼 海边 河豚 游泳 冲浪 珊瑚 钓竿 池塘 吹泡泡 泡泡 喷泉 露珠 青蛙 水桶 乌龟 水田 长江 划船 小船 游艇 渡轮 船锚 帆船 荷花 小岛 有水',
  kitchen:'午饭 饼干 大米 西瓜 苹果 豆子 吃饭 米饭 牛肉 面条 果皮 一锅菜 吃饱 肚子饿 煮面 菜市场 做饭 买菜 卖菜 布丁 勺子 胡萝卜 果汁 寿司 饭团 鸡蛋 汤圆 玉米 巧克力 春卷 芒果 西兰花 刨冰 饮料 月饼 围裙 咖啡 水杯 油条 茄子 炒菜 糖葫芦 茶壶 南瓜 三明治 饺子 白菜 生姜 桃子 食盐 炸虾 浓汤 水壶 柠檬 香蕉 洋葱 面粉 烤肉 栗子 西红柿 莲藕 培根 甜瓜 米粒 冰激凌 菠萝 梨子 豆浆 葡萄 椰子 青椒 蘑菇 厨房 蜂蜜 奶酪 小碗 筷子 橄榄 大蒜 煎蛋 冰箱 辣椒 馒头 薯条 小蛋糕 橘子 餐具 罐头 糖果 豌豆 喝水',
  bounce:'力量 足球 跑步 跳绳 运动 打球 比赛 领先 终点 杂耍 体育 健身 网球 乒乓球 举重 攀岩 篮球 名次 金牌 银牌 铜牌 快跑 跑得快 成功 第一名 保龄球 操场 翻跟头 旋转木马 跳舞 滑板 奖杯 高而且壮 骑车 弹簧 更高',
  breeze:'向上 向下 天空 白云 大风 闪电 风筝 太阳 气球 晴天 阴天 阳光 彩虹 放风筝 雷雨 下雨 雨点 雨伞 早上 清晨 翅膀 羽毛 直升机 朝阳 日出 降落 自由 东方 鸽子 老鹰 蝙蝠 蝴蝶 蜜蜂 无云 黄昏 温度计 一把伞 雾气',
  snow:'雪花 冰块 冬天 寒冷 围巾 北极熊 松树 圣诞树 企鹅 雨靴 织围巾 山顶 爬山 登山鞋',
  spring:'兔子 小马 小羊 奶牛 虫子 爪子 恐龙 仓鼠 孔雀 甲虫 导盲犬 小猫 大象 小狗 灰狼 毛驴 驼鹿 苍蝇 骨头 老虎 刺猬 狐狸 蚂蚁 狮子 骆驼 豹子 鸭子 蚊子 野牛 小猪 小鹿 破壳 蚯蚓 臭鼬 独角兽 绵羊 火烈鸟 小蛇 双峰驼 白鹅 老鼠 斑马 猴子 棕熊 蜘蛛 猩猩 犀牛 长颈鹿 熊猫 鸟窝 猛犸象 鹦鹉 蜗牛 瓢虫 树懒 鳄鱼 蟋蟀 霸王龙 泥土 禾苗 花朵 小草 竹子 森林 村庄 花园 花束 采花 仙人掌 发芽 庭院 秋千 玫瑰 枯萎 盆栽 浇水 向日葵 露营 帐篷 鲜花 春天 樱花',
  leaf:'枫叶 落叶 一片叶子 丰收 稻穗 稻田 农民 山谷',
  music:'钢琴 音符 乐谱 鼓掌 笛子 萨克斯 铃铛 音乐 吉他 听歌 说话 叫声 欢呼 庆祝 快乐 生日 烟花 焰火 元旦 过年 过节 戏剧 放映机 才艺'
}
const byWord=new Map()
for(const [key,words] of Object.entries(sets))for(const word of words.split(' '))byWord.set(word,key)
// Several neutral routines keep abstract vocabulary visually distinct.
const neutral=['gift','playmate','dance','trick']
function cast(d){
  return byWord.get(d.word)||neutral[d.rank%neutral.length]
}

// The first beat is the moment of contact in the animation. Character lines
// are available on tap without extending the time needed to hear the lesson.
const routines={
  magnet:['road',1.52,'knock','hey'],
  rocket:['night',1.23,'fly','yip'],
  bubble:['sea',2.72,'drop','chuckle'],
  kitchen:['room',1.92,'bell','tada'],
  bounce:['stadium',1.04,'jump','boing'],
  breeze:['sky',1.4,'fly','yip'],
  snow:['snow',2.07,'sneeze','huh'],
  spring:['park',1.23,'jump','boing'],
  leaf:['fall',1.23,'jump','boing'],
  music:['dusk',.47,'sing','chuckle'],
  gift:['room',1.18,'pop','tada'],
  playmate:['park',1.67,'meow','peek'],
  dance:['room',1.16,'sing','chuckle'],
  trick:['dusk',2.05,'shine','got']
}
function castRoutine(d){
  const kind=cast(d)
  const [theme,at,fx,cue]=routines[kind]
  return {kind,theme,beat:[at,fx],voice:'act/'+cue}
}
module.exports={reprises,castRoutine}
