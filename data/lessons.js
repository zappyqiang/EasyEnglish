// EasyEnglish lesson content.
//
// Format of each sentence: [english, chinese, tip?]
//   english: words separated by spaces. Add ^n to a word to give it colour n (1-6).
//            Words of the same meaning share the same colour in English and Chinese.
//   chinese: pieces separated by spaces (spaces are removed when shown).
//            Add ^n to a piece to match the English word(s) with colour n.
//   tip:     optional usage tip in Chinese.
window.LESSONS = [
  {
    id: "shopping", emoji: "🛒", en: "Shopping", zh: "购物", color: "#ff8a65",
    sentences: [
      ["How^1 much^1 is this^2 bag^3 ?", "这个^2 包^3 多少钱^1 ？", "问价格最常用的一句。"],
      ["Can I pay^1 by card^2 ?", "我 可以 刷卡^2 付款^1 吗 ？", "by card = 用卡；by cash = 用现金。"],
      ["Do you have this in a bigger^1 size^2 ?", "这个 有 大一点的^1 尺码^2 吗 ？", "买衣服、鞋子时用。smaller = 小一点的。"],
      ["Where^1 can I find^2 the milk^3 ?", "牛奶^3 在 哪里^1 能 找到^2 ？", "超市里找东西就这样问。"],
      ["I'm just^1 looking^2 , thank^3 you^3 .", "我 只是^1 看看^2 ，谢谢^3 。", "店员问 Can I help you? 时，不想买就这样说。"],
      ["Is this on^1 sale^1 ?", "这个 在 打折^1 吗 ？", "on sale = 打折中。"],
      ["Could I have a receipt^1 , please^2 ?", "请^2 给 我 一张 收据^1 好吗 ？", "receipt 中的 p 不发音！"],
      ["I would like to return^1 this^2 .", "我 想 退^1 这个^2 。", "would like = 想要，比 want 更礼貌。"],
      ["Can I try^1 it on^1 ?", "我 可以 试穿^1 一下 吗 ？", "try on = 试穿。"],
      ["Do you need a bag^1 ?", "你 需要 袋子^1 吗 ？", "收银员常问的话。回答：Yes, please. / No, thanks."],
      ["These apples^1 are very fresh^2 .", "这些 苹果^1 很 新鲜^2 。", ""],
      ["The total^1 is twenty^2 dollars^3 .", "一共^1 二十^2 块钱^3 。", "收银员告诉你总价。"]
    ]
  },
  {
    id: "home", emoji: "🏠", en: "At Home", zh: "家居生活", color: "#4fc3f7",
    sentences: [
      ["The sink^1 is leaking^2 .", "水槽^1 漏水^2 了 。", "家里漏水时打电话给房东或修理工。"],
      ["Could you fix^1 the light^2 in the bathroom^3 ?", "你 能 修一下^1 浴室^3 的 灯^2 吗 ？", ""],
      ["The rent^1 is due^2 on Friday^3 .", "房租^1 星期五^3 到期^2 。", "due = 到期、应付。"],
      ["Please take^1 off^1 your shoes^2 .", "请 脱掉^1 鞋子^2 。", "take off = 脱下；put on = 穿上。"],
      ["I need to do the laundry^1 today^2 .", "我 今天^2 要 洗衣服^1 。", "do the laundry = 洗衣服。"],
      ["Can you take^1 out^1 the rubbish^2 ?", "你 能 把 垃圾^2 拿出去^1 吗 ？", "美国人常说 trash，英国人说 rubbish。"],
      ["The heating^1 isn't working^2 .", "暖气^1 坏了^2 。", ""],
      ["Let's clean^1 the living^2 room^2 together^3 .", "我们 一起^3 打扫^1 客厅^2 吧 。", "Let's = 让我们……吧。"],
      ["Where do you keep the towels^1 ?", "你 把 毛巾^1 放 在 哪儿 ？", ""],
      ["Please close^1 the window^2 , it's cold^3 .", "请 关上^1 窗户^2 ，有点 冷^3 。", ""],
      ["The washing^1 machine^1 is full^2 .", "洗衣机^1 满了^2 。", ""],
      ["I'll water^1 the plants^2 .", "我 来 浇^1 花^2 。", "water 作动词 = 浇水。"]
    ]
  },
  {
    id: "kitchen", emoji: "🍳", en: "In the Kitchen", zh: "厨房", color: "#ffb74d",
    sentences: [
      ["Dinner^1 is ready^2 !", "晚饭^1 好了^2 ！", "叫家人吃饭的一句。"],
      ["Can you pass^1 me the salt^2 ?", "你 能 把 盐^2 递给^1 我 吗 ？", "pass = 递。"],
      ["Please wash^1 your hands^2 before^3 eating^4 .", "吃饭^4 前^3 请 洗^1 手^2 。", ""],
      ["The water^1 is boiling^2 .", "水^1 开了^2 。", "boil = 煮沸。"],
      ["Cut^1 the carrots^2 into small^3 pieces^4 .", "把 胡萝卜^2 切^1 成 小^3 块^4 。", ""],
      ["Put^1 the leftovers^2 in the fridge^3 .", "把 剩菜^2 放进^1 冰箱^3 。", "fridge = refrigerator 的简称。"],
      ["Be careful^1 , the pan^2 is hot^3 .", "小心^1 ，锅^2 很 烫^3 。", ""],
      ["What^1 shall we cook^3 tonight^4 ?", "我们 今晚^4 做^3 什么^1 菜 呢 ？", ""],
      ["I'm making^1 noodle^2 soup^3 .", "我 在 做^1 汤^3 面^2 。", ""],
      ["Can you help^1 me wash^2 the dishes^3 ?", "你 能 帮^1 我 洗^2 碗^3 吗 ？", "wash the dishes = 洗碗。"],
      ["Turn^1 off^1 the stove^2 , please .", "请 把 炉子^2 关掉^1 。", "turn off = 关掉；turn on = 打开。"],
      ["This tastes^1 delicious^2 !", "这个 尝起来^1 很 美味^2 ！", "夸别人做的菜好吃。"]
    ]
  },
  {
    id: "school", emoji: "🏫", en: "School", zh: "学校", color: "#81c784",
    sentences: [
      ["What time^1 does school^2 start^3 ?", "学校^2 几点^1 开始^3 上课 ？", ""],
      ["I'm here to pick^1 up^1 my son^2 .", "我 来 接^1 我 儿子^2 。", "pick up = 接（人）。女儿是 daughter。"],
      ["My daughter^1 is sick^2 today^3 .", "我 女儿^1 今天^3 生病^2 了 。", "给学校请假时说。"],
      ["Did you finish^1 your homework^2 ?", "你 做完^1 作业^2 了 吗 ？", ""],
      ["When is the parent^1 meeting^2 ?", "家长^1 会^2 是 什么 时候 ？", "parent-teacher meeting = 家长会。"],
      ["Don't forget^1 your lunch^2 box^2 .", "别 忘了^1 你的 饭盒^2 。", ""],
      ["How is my child^1 doing^2 in class^3 ?", "我的 孩子^1 在 班上^3 表现^2 怎么样 ？", "和老师沟通时问。"],
      ["Please sign^1 this form^2 .", "请 在 这张 表格^2 上 签名^1 。", ""],
      ["He needs^1 a new^2 uniform^3 .", "他 需要^1 一套 新^2 校服^3 。", ""],
      ["The school^1 bus^1 comes at eight^2 .", "校车^1 八点^2 来 。", "school bus = 校车。"],
      ["Who^1 is your teacher^2 ?", "你的 老师^2 是 谁^1 ？", ""],
      ["Have a good^1 day^2 at school^3 !", "祝 你 在 学校^3 度过 美好的^1 一天^2 ！", "送孩子上学时的暖心话。"]
    ]
  },
  {
    id: "bus-train", emoji: "🚌", en: "Bus & Train", zh: "公交和火车", color: "#ba68c8",
    sentences: [
      ["Does this bus^1 go to the city^2 centre^2 ?", "这辆 公交车^1 去 市中心^2 吗 ？", "坐车前一定要问清楚。"],
      ["A return^1 ticket^2 to London^3 , please .", "请 给 我 一张 去 伦敦^3 的 往返^1 票^2 。", "return = 往返；single / one-way = 单程。"],
      ["Which^1 platform^2 is it?", "是 哪个^1 站台^2 ？", "火车站找站台。"],
      ["When does the next^1 train^2 leave^3 ?", "下一班^1 火车^2 什么时候 开^3 ？", ""],
      ["How many^1 stops^2 to the hospital^3 ?", "到 医院^3 还有 几^1 站^2 ？", ""],
      ["Please tell^1 me when to get^2 off^2 .", "到站 时 请 告诉^1 我 下车^2 。", "get off = 下车；get on = 上车。"],
      ["Is this seat^1 free^2 ?", "这个 座位^1 空着^2 吗 ？", "free 在这里 = 空着的，不是“免费”。"],
      ["The train^1 is delayed^2 .", "火车^1 晚点^2 了 。", ""],
      ["I need to change^1 trains^2 here .", "我 要 在 这里 换^1 车^2 。", "change trains = 换乘。"],
      ["Where^1 is the bus^2 stop^3 ?", "公交^2 站^3 在 哪儿^1 ？", ""],
      ["Excuse^1 me^1 , this is my stop^2 .", "不好意思^1 ，我 到站^2 了 。", "车上人多，要下车时说。"],
      ["Tap^1 your card^2 here .", "在 这里 刷^1 卡^2 。", ""]
    ]
  },
  {
    id: "plane", emoji: "✈️", en: "Plane Travel", zh: "坐飞机", color: "#4db6ac",
    sentences: [
      ["Here is my passport^1 .", "这是 我的 护照^1 。", "办理登机时递上护照。"],
      ["I'd like a window^1 seat^2 .", "我 想要 一个 靠窗^1 的 座位^2 。", "aisle seat = 靠过道的座位。aisle 的 s 不发音！"],
      ["Where is gate^1 twelve^2 ?", "十二^2 号 登机口^1 在 哪儿 ？", ""],
      ["My flight^1 is at ten^2 o'clock^2 .", "我的 航班^1 是 十点^2 。", ""],
      ["How many^1 bags^2 can I check^3 in^3 ?", "我 能 托运^3 几^1 件 行李^2 ？", "check in = 托运 / 办理登机。"],
      ["Can I have some water^1 , please ?", "请 给 我 一些 水^1 好吗 ？", ""],
      ["Please fasten^1 your seat^2 belt^2 .", "请 系好^1 安全带^2 。", "fasten 的 t 不发音！"],
      ["Where do I collect^1 my luggage^2 ?", "我 在 哪儿 取^1 行李^2 ？", "baggage claim = 行李提取处。"],
      ["I have nothing^1 to declare^2 .", "我 没有^1 需要 申报^2 的 东西 。", "过海关时说。"],
      ["I'm visiting^1 my family^2 .", "我 来 探望^1 我的 家人^2 。", "海关问 What's the purpose of your visit? 时回答。"],
      ["Our flight^1 was cancelled^2 .", "我们的 航班^1 取消^2 了 。", ""],
      ["How long^1 is the flight^2 ?", "飞行^2 要 多长时间^1 ？", ""]
    ]
  },
  {
    id: "children", emoji: "👶", en: "Looking After Kids", zh: "照顾孩子", color: "#f06292",
    sentences: [
      ["Time^1 for bed^2 !", "该^1 睡觉^2 了 ！", "Time for … = 该……了。"],
      ["Brush^1 your teeth^2 , please .", "请 刷^1 牙^2 。", "tooth 是单数，teeth 是复数。"],
      ["Put^1 on^1 your coat^2 , it's cold^3 outside^4 .", "穿上^1 外套^2 ，外面^4 冷^3 。", ""],
      ["Be gentle^1 with your sister^2 .", "对 妹妹^2 温柔^1 一点 。", "sister 可以是姐姐或妹妹。"],
      ["Don't run^1 in the house^2 !", "别 在 屋里^2 跑^1 ！", ""],
      ["Well^1 done^1 ! I'm so proud^2 of you .", "做得好^1 ！我 真 为 你 骄傲^2 。", "多鼓励孩子！"],
      ["Are you hungry^1 ?", "你 饿^1 了 吗 ？", ""],
      ["Let's read^1 a story^2 .", "我们 来 读^1 个 故事^2 吧 。", ""],
      ["Hold^1 my hand^2 when we cross^3 the road^4 .", "过^3 马路^4 时 牵着^1 我的 手^2 。", "安全第一！"],
      ["Tidy^1 up^1 your toys^2 , please .", "请 把 玩具^2 收拾好^1 。", "tidy up = 收拾整齐。"],
      ["Does it hurt^1 ?", "疼^1 吗 ？", "孩子摔倒时问。"],
      ["You can play^1 for ten^2 more^3 minutes^4 .", "你 可以 再^3 玩^1 十^2 分钟^4 。", ""]
    ]
  },
  {
    id: "neighbours", emoji: "🏘️", en: "Neighbourhood", zh: "邻里社区", color: "#9575cd",
    sentences: [
      ["Hi^1 , I'm your new^2 neighbour^3 .", "你好^1 ，我 是 你的 新^2 邻居^3 。", "搬家后和邻居打招呼。"],
      ["Nice^1 to meet^2 you .", "很 高兴^1 认识^2 你 。", ""],
      ["Lovely^1 weather^2 today^3 , isn't it?", "今天^3 天气^2 真 好^1 ，是吧 ？", "英国人最爱聊天气！"],
      ["Where is the nearest^1 pharmacy^2 ?", "最近的^1 药店^2 在 哪儿 ？", "pharmacy = 药店，也叫 chemist's (英)。"],
      ["Could you keep^1 an eye^1 on my house^2 ?", "你 能 帮 我 照看^1 一下 房子^2 吗 ？", "keep an eye on = 照看。出门旅行时请邻居帮忙。"],
      ["Your garden^1 looks beautiful^2 !", "你的 花园^1 真 漂亮^2 ！", "赞美邻居是好开头。"],
      ["Is there a park^1 nearby^2 ?", "附近^2 有 公园^1 吗 ？", ""],
      ["The library^1 opens^2 at nine^3 .", "图书馆^1 九点^3 开门^2 。", ""],
      ["Sorry^1 about the noise^2 .", "抱歉^1 ，太 吵^2 了 。", "家里有聚会时向邻居道歉。"],
      ["Would you like to come^1 for tea^2 ?", "你 想 来^1 喝杯 茶^2 吗 ？", "邀请邻居来家里坐坐。"],
      ["Have a nice^1 weekend^2 !", "周末^2 愉快^1 ！", "周五道别时说。"],
      ["See^1 you later^2 !", "回头^2 见^1 ！", ""]
    ]
  }
];
