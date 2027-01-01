// Surge 时间卡 · 北京时间，仅在节日或节气当天提醒。Panel 与 cron 可共用此文件。
// 原脚本 https://github.com/smartmimi/conf/blob/master/surge/timecard.js
// 农历和节气编码来自原脚本引用的 Jea杨 (JJonline) calendar.js v1.0.3
// https://github.com/jjonline/calendar.js/blob/master/calendar.js
const NOTICE_HOUR = 6;
const TERMS = "小寒 大寒 立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至".split(" ");
const LUNAR = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
  0x06566, 0x0d4a0, 0x0ea50, 0x16a95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0,
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
  0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0,
  0x092e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4,
  0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0,
  0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160,
  0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252,
  0x0d520,
];

const SOLAR = [
  "9778397bd097c36b0b6fc9274c91aa", "97b6b97bd19801ec9210c965cc920e", "97bcf97c3598082c95f8c965cc920f",
  "97bd0b06bdb0722c965ce1cfcc920f", "b027097bd097c36b0b6fc9274c91aa", "97b6b97bd19801ec9210c965cc920e",
  "97bcf97c359801ec95f8c965cc920f", "97bd0b06bdb0722c965ce1cfcc920f", "b027097bd097c36b0b6fc9274c91aa",
  "97b6b97bd19801ec9210c965cc920e", "97bcf97c359801ec95f8c965cc920f", "97bd0b06bdb0722c965ce1cfcc920f",
  "b027097bd097c36b0b6fc9274c91aa", "9778397bd19801ec9210c965cc920e", "97b6b97bd19801ec95f8c965cc920f",
  "97bd09801d98082c95f8e1cfcc920f", "97bd097bd097c36b0b6fc9210c8dc2", "9778397bd197c36c9210c9274c91aa",
  "97b6b97bd19801ec95f8c965cc920e", "97bd09801d98082c95f8e1cfcc920f", "97bd097bd097c36b0b6fc9210c8dc2",
  "9778397bd097c36c9210c9274c91aa", "97b6b97bd19801ec95f8c965cc920e", "97bcf97c3598082c95f8e1cfcc920f",
  "97bd097bd097c36b0b6fc9210c8dc2", "9778397bd097c36c9210c9274c91aa", "97b6b97bd19801ec9210c965cc920e",
  "97bcf97c3598082c95f8c965cc920f", "97bd097bd097c35b0b6fc920fb0722", "9778397bd097c36b0b6fc9274c91aa",
  "97b6b97bd19801ec9210c965cc920e", "97bcf97c3598082c95f8c965cc920f", "97bd097bd097c35b0b6fc920fb0722",
  "9778397bd097c36b0b6fc9274c91aa", "97b6b97bd19801ec9210c965cc920e", "97bcf97c359801ec95f8c965cc920f",
  "97bd097bd097c35b0b6fc920fb0722", "9778397bd097c36b0b6fc9274c91aa", "97b6b97bd19801ec9210c965cc920e",
  "97bcf97c359801ec95f8c965cc920f", "97bd097bd097c35b0b6fc920fb0722", "9778397bd097c36b0b6fc9274c91aa",
  "97b6b97bd19801ec9210c965cc920e", "97bcf97c359801ec95f8c965cc920f", "97bd097bd07f595b0b6fc920fb0722",
  "9778397bd097c36b0b6fc9210c8dc2", "9778397bd19801ec9210c9274c920e", "97b6b97bd19801ec95f8c965cc920f",
  "97bd07f5307f595b0b0bc920fb0722", "7f0e397bd097c36b0b6fc9210c8dc2", "9778397bd097c36c9210c9274c920e",
  "97b6b97bd19801ec95f8c965cc920f", "97bd07f5307f595b0b0bc920fb0722", "7f0e397bd097c36b0b6fc9210c8dc2",
  "9778397bd097c36c9210c9274c91aa", "97b6b97bd19801ec9210c965cc920e", "97bd07f1487f595b0b0bc920fb0722",
  "7f0e397bd097c36b0b6fc9210c8dc2", "9778397bd097c36b0b6fc9274c91aa", "97b6b97bd19801ec9210c965cc920e",
  "97bcf7f1487f595b0b0bb0b6fb0722", "7f0e397bd097c35b0b6fc920fb0722", "9778397bd097c36b0b6fc9274c91aa",
  "97b6b97bd19801ec9210c965cc920e", "97bcf7f1487f595b0b0bb0b6fb0722", "7f0e397bd097c35b0b6fc920fb0722",
  "9778397bd097c36b0b6fc9274c91aa", "97b6b97bd19801ec9210c965cc920e", "97bcf7f1487f531b0b0bb0b6fb0722",
  "7f0e397bd097c35b0b6fc920fb0722", "9778397bd097c36b0b6fc9274c91aa", "97b6b97bd19801ec9210c965cc920e",
  "97bcf7f1487f531b0b0bb0b6fb0722", "7f0e397bd07f595b0b6fc920fb0722", "9778397bd097c36b0b6fc9274c91aa",
  "97b6b97bd19801ec9210c9274c920e", "97bcf7f0e47f531b0b0bb0b6fb0722", "7f0e397bd07f595b0b0bc920fb0722",
  "9778397bd097c36b0b6fc9210c91aa", "97b6b97bd197c36c9210c9274c920e", "97bcf7f0e47f531b0b0bb0b6fb0722",
  "7f0e397bd07f595b0b0bc920fb0722", "9778397bd097c36b0b6fc9210c8dc2", "9778397bd097c36c9210c9274c920e",
  "97b6b7f0e47f531b0723b0b6fb0722", "7f0e37f5307f595b0b0bc920fb0722", "7f0e397bd097c36b0b6fc9210c8dc2",
  "9778397bd097c36b0b70c9274c91aa", "97b6b7f0e47f531b0723b0b6fb0721", "7f0e37f1487f595b0b0bb0b6fb0722",
  "7f0e397bd097c35b0b6fc9210c8dc2", "9778397bd097c36b0b6fc9274c91aa", "97b6b7f0e47f531b0723b0b6fb0721",
  "7f0e27f1487f595b0b0bb0b6fb0722", "7f0e397bd097c35b0b6fc920fb0722", "9778397bd097c36b0b6fc9274c91aa",
  "97b6b7f0e47f531b0723b0b6fb0721", "7f0e27f1487f531b0b0bb0b6fb0722", "7f0e397bd097c35b0b6fc920fb0722",
  "9778397bd097c36b0b6fc9274c91aa", "97b6b7f0e47f531b0723b0b6fb0721", "7f0e27f1487f531b0b0bb0b6fb0722",
  "7f0e397bd097c35b0b6fc920fb0722", "9778397bd097c36b0b6fc9274c91aa", "97b6b7f0e47f531b0723b0b6fb0721",
  "7f0e27f1487f531b0b0bb0b6fb0722", "7f0e397bd07f595b0b0bc920fb0722", "9778397bd097c36b0b6fc9274c91aa",
  "97b6b7f0e47f531b0723b0787b0721", "7f0e27f0e47f531b0b0bb0b6fb0722", "7f0e397bd07f595b0b0bc920fb0722",
  "9778397bd097c36b0b6fc9210c91aa", "97b6b7f0e47f149b0723b0787b0721", "7f0e27f0e47f531b0723b0b6fb0722",
  "7f0e397bd07f595b0b0bc920fb0722", "9778397bd097c36b0b6fc9210c8dc2", "977837f0e37f149b0723b0787b0721",
  "7f07e7f0e47f531b0723b0b6fb0722", "7f0e37f5307f595b0b0bc920fb0722", "7f0e397bd097c35b0b6fc9210c8dc2",
  "977837f0e37f14998082b0787b0721", "7f07e7f0e47f531b0723b0b6fb0721", "7f0e37f1487f595b0b0bb0b6fb0722",
  "7f0e397bd097c35b0b6fc9210c8dc2", "977837f0e37f14998082b0787b06bd", "7f07e7f0e47f531b0723b0b6fb0721",
  "7f0e27f1487f531b0b0bb0b6fb0722", "7f0e397bd097c35b0b6fc920fb0722", "977837f0e37f14998082b0787b06bd",
  "7f07e7f0e47f531b0723b0b6fb0721", "7f0e27f1487f531b0b0bb0b6fb0722", "7f0e397bd097c35b0b6fc920fb0722",
  "977837f0e37f14998082b0787b06bd", "7f07e7f0e47f531b0723b0b6fb0721", "7f0e27f1487f531b0b0bb0b6fb0722",
  "7f0e397bd07f595b0b0bc920fb0722", "977837f0e37f14998082b0787b06bd", "7f07e7f0e47f531b0723b0b6fb0721",
  "7f0e27f1487f531b0b0bb0b6fb0722", "7f0e397bd07f595b0b0bc920fb0722", "977837f0e37f14998082b0787b06bd",
  "7f07e7f0e47f149b0723b0787b0721", "7f0e27f0e47f531b0b0bb0b6fb0722", "7f0e397bd07f595b0b0bc920fb0722",
  "977837f0e37f14998082b0723b06bd", "7f07e7f0e37f149b0723b0787b0721", "7f0e27f0e47f531b0723b0b6fb0722",
  "7f0e397bd07f595b0b0bc920fb0722", "977837f0e37f14898082b0723b02d5", "7ec967f0e37f14998082b0787b0721",
  "7f07e7f0e47f531b0723b0b6fb0722", "7f0e37f1487f595b0b0bb0b6fb0722", "7f0e37f0e37f14898082b0723b02d5",
  "7ec967f0e37f14998082b0787b0721", "7f07e7f0e47f531b0723b0b6fb0722", "7f0e37f1487f531b0b0bb0b6fb0722",
  "7f0e37f0e37f14898082b0723b02d5", "7ec967f0e37f14998082b0787b06bd", "7f07e7f0e47f531b0723b0b6fb0721",
  "7f0e37f1487f531b0b0bb0b6fb0722", "7f0e37f0e37f14898082b072297c35", "7ec967f0e37f14998082b0787b06bd",
  "7f07e7f0e47f531b0723b0b6fb0721", "7f0e27f1487f531b0b0bb0b6fb0722", "7f0e37f0e37f14898082b072297c35",
  "7ec967f0e37f14998082b0787b06bd", "7f07e7f0e47f531b0723b0b6fb0721", "7f0e27f1487f531b0b0bb0b6fb0722",
  "7f0e37f0e366aa89801eb072297c35", "7ec967f0e37f14998082b0787b06bd", "7f07e7f0e47f149b0723b0787b0721",
  "7f0e27f1487f531b0b0bb0b6fb0722", "7f0e37f0e366aa89801eb072297c35", "7ec967f0e37f14998082b0723b06bd",
  "7f07e7f0e47f149b0723b0787b0721", "7f0e27f0e47f531b0723b0b6fb0722", "7f0e37f0e366aa89801eb072297c35",
  "7ec967f0e37f14998082b0723b06bd", "7f07e7f0e37f14998083b0787b0721", "7f0e27f0e47f531b0723b0b6fb0722",
  "7f0e37f0e366aa89801eb072297c35", "7ec967f0e37f14898082b0723b02d5", "7f07e7f0e37f14998082b0787b0721",
  "7f07e7f0e47f531b0723b0b6fb0722", "7f0e36665b66aa89801e9808297c35", "665f67f0e37f14898082b0723b02d5",
  "7ec967f0e37f14998082b0787b0721", "7f07e7f0e47f531b0723b0b6fb0722", "7f0e36665b66a449801e9808297c35",
  "665f67f0e37f14898082b0723b02d5", "7ec967f0e37f14998082b0787b06bd", "7f07e7f0e47f531b0723b0b6fb0721",
  "7f0e36665b66a449801e9808297c35", "665f67f0e37f14898082b072297c35", "7ec967f0e37f14998082b0787b06bd",
  "7f07e7f0e47f531b0723b0b6fb0721", "7f0e26665b66a449801e9808297c35", "665f67f0e37f1489801eb072297c35",
  "7ec967f0e37f14998082b0787b06bd", "7f07e7f0e47f531b0723b0b6fb0721", "7f0e27f1487f531b0b0bb0b6fb0722",

];

// 每项三首。逗号仅用于断句，标题和通知共用同一首。
const VERSES = {
  元旦: ['新历轻翻第一篇，愿君日日有晴天','一窗曙色开新岁，万里春风送好音','今朝共举迎年盏，岁岁相逢笑满堂'],
  除夕: ['一桌家常围岁暮，满堂灯火照团圆','旧岁烦忧随夜尽，新年喜乐伴春来','守岁炉边添一盏，愿君岁岁享团圆'],
  春节: ['红联贴出千门喜，春色迎来万事兴','爆竹声中开福户，梅花香里报平安','巧剪窗花映日红，愿君岁岁笑春风'],
  元宵: ['一碗汤圆甜到心，愿君此夜遇知音','花灯照亮归家路，明月常圆人常聚','灯市春风吹万户，良宵喜气满千门'],
  劳动节: ['一双巧手织春光，愿你辛劳换稻香','汗落田畴禾渐满，愿君所种尽成金','今日且将忙事放，清茶一盏慰辛劳'],
  端午: ['门悬艾叶清香远，愿你安康又一年','粽叶层层包好愿，龙舟一路载平安','江上千帆争渡急，愿君破浪顺风行'],
  中秋: ['一轮明月千家共，愿你年年有此圆','桂影摇香盈小院，良宵长伴意中人','月满西楼人满座，愿家和美岁长安'],
  国庆: ['万里山河披锦绣，千家灯火庆安宁','红旗漫卷长天阔，愿我中华岁岁兴','金秋共举团圆盏，国泰民安福满堂'],
  小寒: ['小寒窗外梅初绽，愿你围炉有笑声','霜重天寒添厚衣，愿君一路暖风随','一壶热茗消寒意，半日清闲解万忧'],
  大寒: ['大寒已近春归日，愿你心头暖似春','炉火映红窗上雪，愿家灯暖待人归','腊尽寒消梅报信，愿君早日遇佳音'],
  立春: ['东风先绿门前柳，愿你春来万事新','一剪春风开冻土，愿君新愿尽生根','春到人间花有信，福临庭院喜无边'],
  雨水: ['一夜轻霖滋绿野，愿君心愿似苗长','檐前细雨润新芽，愿有春风常到家','好雨知时催柳绿，愿君所盼正逢时'],
  惊蛰: ['一声春雷醒万物，愿君振翅向云天','桃花初绽雷初响，愿你心花次第开','春雷敲响千山鼓，愿君逐梦步生风'],
  春分: ['春分昼夜平分色，愿你忙闲两相宜','燕剪春光分两半，一半分君作笑颜','风筝高挂晴空里，愿你扶摇上九霄'],
  清明: ['一束青枝寄远思，愿君珍重度春时','细雨沾衣思故人，愿将温暖付今春','春山静处寄追思，愿与亲人常相守'],
  谷雨: ['谷雨新茶香满盏，愿君岁月有回甘','一场时雨催新谷，愿君秋日满仓金','牡丹带雨开庭下，愿你花前笑意浓'],
  立夏: ['小荷初展迎长夏，愿有清风常伴君','绿荫渐满来时路，愿你从容向夏行','樱桃红透春归后，愿你尝来尽是甜'],
  小满: ['麦穗初盈风正好，愿君小满亦常欢','一分留白容新梦，几缕清风解旧愁','小满田间青穗重，愿你年年有好收'],
  芒种: ['芒种风吹千顷麦，愿君收获满仓金','手插青秧心种梦，愿逢好雨助苗生','一边收麦一边种，愿你忙中亦有闲'],
  夏至: ['夏至榴花红似火，愿你欢心似日长','树荫铺满青石巷，愿有清凉到你家','日长好与亲朋聚，愿得人间好景长'],
  小暑: ['小暑荷香浮水面，愿君心静自然凉','蒲扇轻摇消暑气，愿你安眠好梦长','一瓢井水冰瓜果，愿你清甜度夏时'],
  大暑: ['大暑炎蒸蝉唱晚，愿风送爽入君怀','竹席凉茶消永昼，愿君安适过三伏','骤雨一场收暑气，愿你眉间散尽愁'],
  立秋: ['一叶梧桐知秋意，愿君满载好时光','暑去凉来风有信，愿君所盼有回音','秋风吹起金波浪，愿你辛勤结硕果'],
  处暑: ['处暑天高云渐淡，愿君心境似晴空','余暑渐消新谷熟，愿君安稳享丰年','风过荷塘凉一夏，愿君舒畅入清秋'],
  白露: ['白露凝珠缀草尖，愿君心似碧潭清','蒹葭带露晨风起，愿有知音在水边','露白天凉添件衣，愿君无恙度秋时'],
  秋分: ['秋色平分金满地，愿君收获满心欢','昼夜均分秋正好，愿君劳逸总相宜','一半秋光分予你，愿添喜色上眉梢'],
  寒露: ['寒露初凝枫渐赤，愿君心暖似朝霞','一行归雁书秋信，愿你平安抵故乡','菊香盈袖秋凉重，愿有温茶暖手心'],
  霜降: ['霜染层林红胜火，愿君岁晚亦生辉','霜降枝头甜柿软，愿君事事遂心期','秋深露冷添衣早，愿你身安心亦安'],
  立冬: ['一碗热汤迎入冬，愿君长暖笑颜浓','冬来万物归藏日，愿君夜夜得安眠','初冬围坐闲谈夜，愿有亲朋常在旁'],
  小雪: ['小雪轻敲窗外竹，愿君好梦到天明','初雪无声铺小径，愿君步步有晴光','新雪煮茶香入室，愿君冬日有清欢'],
  大雪: ['大雪纷飞铺玉路，愿君出入总平安','千山素裹梅添色，愿你冬来喜满枝','瑞雪盈田滋宿麦，愿君来岁好收成'],
  冬至: ['冬至阳回春渐近，愿君此后日添光','一碗汤圆驱夜冷，愿家常聚月常圆','饺子出锅香满屋，愿君冬暖岁平安']
};

const DAY = 86400000;
const dayOf = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;

// 从庚子年正月初一累计月长。低四位标记闰月，第 16 位标记闰月大小。
function lunarMonths(year) {
  const bits = LUNAR[year - 1900];
  const starts = [0];
  for (let m = 1; m <= 12; m++) {
    let days = bits & (0x10000 >> m) ? 30 : 29;
    if ((bits & 15) === m) days += bits & 0x10000 ? 30 : 29;
    starts.push(starts[m - 1] + days);
  }
  return starts;
}

function upcoming(today, year) {
  const events = [];
  function add(day, name) {
    if (day < today) return;
    const same = events.find(e => e.day === day);
    if (same) same.names.push(name);
    else events.push({day, names: [name]});
  }
  let newYear = dayOf(1900, 1, 31);
  for (let y = 1900; y <= Math.min(year + 1, 2100); y++) {
    const months = lunarMonths(y);
    if (y >= year) {
      add(dayOf(y, 1, 1), '元旦');
      add(dayOf(y, 5, 1), '劳动节');
      add(dayOf(y, 10, 1), '国庆');
      add(newYear - 1, '除夕');
      add(newYear, '春节');
      add(newYear + 14, '元宵');
      add(newYear + months[4] + 4, '端午');
      add(newYear + months[7] + 14, '中秋');
      // 每五位十六进制数对应两个月，解码后日号宽度依次为 1、2、1、2。
      const code = SOLAR[y - 1900];
      for (let i = 0; i < 6; i++) {
        const s = String(parseInt(code.slice(i * 5, i * 5 + 5), 16));
        [s[0], s.slice(1, 3), s[3], s.slice(4)].forEach((d, j) => {
          add(dayOf(y, i * 2 + 1 + Math.floor(j / 2), Number(d)), TERMS[i * 4 + j]);
        });
      }
    }
    newYear += months[12];
  }
  return events.sort((a, b) => a.day - b.day).slice(0, 3);
}

function blessing(event, date, hour) {
  const key = 'timecard.choice.v2';
  // 同日优先使用节日祝福，所有名称都在面板和通知中展示。
  const choices = VERSES[event.names[0]];
  const cached = ($persistentStore.read(key) || '').split('|');
  let text = cached[1];
  if (cached[0] !== date || !choices.includes(text)) {
    text = choices[Math.floor(Math.random() * choices.length)];
    $persistentStore.write(date + '|' + text, key);
    if ($persistentStore.read(key) !== date + '|' + text) return choices[event.day % 3];
  }
  const pushed = 'timecardpushed';
  if (hour >= NOTICE_HOUR && $persistentStore.read(pushed) !== date) {
    $persistentStore.write(date, pushed);
    if ($persistentStore.read(pushed) !== date) return text;
    try {
      $notification.post('今天是' + event.names.join(' · '), date, text);
    } catch (error) {
      $persistentStore.write('', pushed);
      console.log('时间卡通知失败 ' + error);
    }
  }
  return text;
}

// Surge 自定义图标时不传 style。节日与节气重合时，图标与祝福采用相同优先级。
const FESTIVAL_STYLE = {
  元旦: ['sparkles', '#FFB300'], 除夕: ['house.fill', '#D9363E'],
  春节: ['gift.fill', '#E53935'], 元宵: ['lightbulb.fill', '#FF9500'],
  劳动节: ['hammer.fill', '#FF9500'], 端午: ['sailboat.fill', '#26966F'],
  中秋: ['moon.stars.fill', '#E5AB24'], 国庆: ['flag.fill', '#D9363E']
};
const SEASONS = [
  ['#789262', {立春:'leaf.fill', 雨水:'cloud.rain.fill', 惊蛰:'cloud.bolt.fill', 春分:'sun.horizon.fill', 清明:'leaf.fill', 谷雨:'cloud.sun.rain.fill'}],
  ['#FF4C00', {立夏:'sun.max.fill', 小满:'leaf.fill', 芒种:'leaf.arrow.circlepath', 夏至:'sun.max.fill', 小暑:'thermometer.sun.fill', 大暑:'flame.fill'}],
  ['#D9A441', {立秋:'wind', 处暑:'cloud.sun.fill', 白露:'drop.fill', 秋分:'sunset.fill', 寒露:'drop.degreesign.fill', 霜降:'snowflake'}],
  ['#5B9BD5', {立冬:'wind.snow', 小雪:'cloud.snow.fill', 大雪:'snowflake', 冬至:'moon.stars.fill', 小寒:'thermometer.snowflake', 大寒:'snowflake.circle.fill'}]
];

function appearance(left, name) {
  if (left > 7) return ['tortoise.fill', '#8E9AAF'];
  if (left > 3) return ['hare.fill', '#409EFF'];
  if (left > 0) return ['timer', '#FF9500'];
  if (FESTIVAL_STYLE[name]) return FESTIVAL_STYLE[name];
  for (const [color, icons] of SEASONS) {
    if (icons[name]) return [icons[name], color];
  }
  return ['calendar', '#8E9AAF'];
}

function eventLabel(event, today) {
  const name = event.names.join('/');
  if (event.day !== today) return name + ':' + (event.day - today) + '天';
  return FESTIVAL_STYLE[event.names[0]] ? name + '🎉' : '今日' + name;
}

function panel(now) {
  const local = new Date(now + 8 * 3600000);
  const today = Math.floor(local.getTime() / DAY);
  const date = local.toISOString().slice(0, 10);
  const events = upcoming(today, local.getUTCFullYear());
  if (!events.length) return {title: date, content: '日历数据截至 2100 年，请更新脚本', icon: 'calendar'};
  const left = events[0].day - today;
  const [icon, color] = appearance(left, events[0].names[0]);
  const ordinary = ['加油，明天会更好！', '今天给自己加个鸡腿！', '生活本该如此轻松', '用力生活，用力摸鱼'];
  return {
    title: left === 0 ? blessing(events[0], date, local.getUTCHours()) : ordinary[today % ordinary.length],
    icon,
    'icon-color': color,
    content: events.map(e => eventLabel(e, today)).join(' · ')
  };
}

const card = panel(Date.now());
//console.log("[TimeCard v3] " + card.icon + " " + card["icon-color"] + " " + card.content);
$done(card);
