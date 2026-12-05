/**
 * 英语复习工作台 · 教材数据（唯一数据源）。
 *
 * 结构说明（可自行扩展）：
 * MATERIALS = [{ id, name, group, desc, units: [{ id, title, en,
 *   vocab: [{en, ipa, pos, zh}],
 *   phrases: [{en, zh}],
 *   grammar: [{title, points: []}],
 *   patterns: [{p, cn, ex}]
 * }]}]
 */
export type VocabItem = { en: string; ipa: string; pos: string; zh: string };
export type PhraseItem = { en: string; zh: string };
export type GrammarTopic = { title: string; points: string[] };
export type PatternItem = { p: string; cn: string; ex: string };

export type Unit = {
  id: string;
  title: string;
  en: string;
  vocab: VocabItem[];
  phrases: PhraseItem[];
  grammar: GrammarTopic[];
  patterns: PatternItem[];
};

export type Material = {
  id: string;
  name: string;
  group: "grade" | "exam";
  desc: string;
  units: Unit[];
};

export const MATERIALS: Material[] = [
  {
    id: "pep-pri", name: "人教版 PEP 小学核心", group: "grade", desc: "人教版 PEP 小学英语（三年级起点）核心词汇与日常句型",
    units: [
      {
        id: "u1", title: "Unit 1", en: "Hello! 学校与文具",
        vocab: [
          {en:"pen", ipa:"/pen/", pos:"n.", zh:"钢笔"},
          {en:"pencil", ipa:"/ˈpensl/", pos:"n.", zh:"铅笔"},
          {en:"ruler", ipa:"/ˈruːlə(r)/", pos:"n.", zh:"尺子"},
          {en:"eraser", ipa:"/ɪˈreɪsə(r)/", pos:"n.", zh:"橡皮"},
          {en:"crayon", ipa:"/ˈkreɪən/", pos:"n.", zh:"蜡笔"},
          {en:"bag", ipa:"/bæɡ/", pos:"n.", zh:"书包；袋子"},
          {en:"book", ipa:"/bʊk/", pos:"n.", zh:"书"},
          {en:"school", ipa:"/skuːl/", pos:"n.", zh:"学校"},
          {en:"teacher", ipa:"/ˈtiːtʃə(r)/", pos:"n.", zh:"老师"},
          {en:"student", ipa:"/ˈstjuːdnt/", pos:"n.", zh:"学生"}
        ],
        phrases: [
          {en:"good morning", zh:"早上好"},
          {en:"good afternoon", zh:"下午好"},
          {en:"see you", zh:"再见"},
          {en:"open the book", zh:"打开书"},
          {en:"thank you", zh:"谢谢你"}
        ],
        grammar: [
          {title:"问候与告别", points:[
            "Hello! / Hi! 用于打招呼，回答也用 Hello! / Hi!。",
            "早上用 Good morning.，下午用 Good afternoon.。",
            "告别说 Goodbye! / See you!，回答 See you!"
          ]},
          {title:"I'm = I am 介绍自己", points:[
            "介绍自己：I'm + 名字，如 I'm Sarah.",
            "询问对方名字：What's your name? 回答 I'm... / My name is..."
          ]}
        ],
        patterns: [
          {p:"Hello! I'm Wu Binbin. What's your name?", cn:"你好！我是吴彬彬。你叫什么名字？", ex:"I'm = I am，介绍自己时最常用。"},
          {p:"This is my new bag.", cn:"这是我的新书包。", ex:"This is... 用来介绍身边的人或物。"},
          {p:"I have a ruler and an eraser.", cn:"我有一把尺子和一块橡皮。", ex:"an 用于元音音素开头的单词，如 an eraser。"}
        ]
      },
      {
        id: "u2", title: "Unit 2", en: "Colours & Numbers 颜色与数字",
        vocab: [
          {en:"red", ipa:"/red/", pos:"n./adj.", zh:"红色（的）"},
          {en:"yellow", ipa:"/ˈjeləʊ/", pos:"n./adj.", zh:"黄色（的）"},
          {en:"green", ipa:"/ɡriːn/", pos:"n./adj.", zh:"绿色（的）"},
          {en:"blue", ipa:"/bluː/", pos:"n./adj.", zh:"蓝色（的）"},
          {en:"black", ipa:"/blæk/", pos:"n./adj.", zh:"黑色（的）"},
          {en:"white", ipa:"/waɪt/", pos:"n./adj.", zh:"白色（的）"},
          {en:"orange", ipa:"/ˈɒrɪndʒ/", pos:"n./adj.", zh:"橙色（的）；橙子"},
          {en:"brown", ipa:"/braʊn/", pos:"n./adj.", zh:"棕色（的）"},
          {en:"one", ipa:"/wʌn/", pos:"num.", zh:"一"},
          {en:"ten", ipa:"/ten/", pos:"num.", zh:"十"}
        ],
        phrases: [
          {en:"how many", zh:"多少；几个"},
          {en:"how old", zh:"多大年纪；几岁"},
          {en:"happy birthday", zh:"生日快乐"},
          {en:"excuse me", zh:"打扰一下；劳驾"},
          {en:"over there", zh:"在那边"}
        ],
        grammar: [
          {title:"What colour is it?", points:[
            "问颜色：What colour is it? 回答 It's + 颜色，如 It's green.",
            "颜色词可以修饰名词：a yellow banana."
          ]},
          {title:"数字与 How many", points:[
            "How many + 名词复数：How many books? — Ten books.",
            "数量回答直接用数字，注意名词要加复数 -s。"
          ]}
        ],
        patterns: [
          {p:"What colour is your bag? — It's blue and white.", cn:"你的书包是什么颜色？——蓝白相间。", ex:"两种颜色用 and 连接。"},
          {p:"How many crayons do you have? — I have ten.", cn:"你有多少支蜡笔？——我有十支。", ex:"How many 后接可数名词复数。"},
          {p:"Happy birthday to you! — Thank you!", cn:"祝你生日快乐！——谢谢！", ex:"接受祝福要道谢。"}
        ]
      },
      {
        id: "u3", title: "Unit 3", en: "Animals & Body 动物与身体",
        vocab: [
          {en:"cat", ipa:"/kæt/", pos:"n.", zh:"猫"},
          {en:"dog", ipa:"/dɒɡ/", pos:"n.", zh:"狗"},
          {en:"duck", ipa:"/dʌk/", pos:"n.", zh:"鸭子"},
          {en:"rabbit", ipa:"/ˈræbɪt/", pos:"n.", zh:"兔子"},
          {en:"monkey", ipa:"/ˈmʌŋki/", pos:"n.", zh:"猴子"},
          {en:"bird", ipa:"/bɜːd/", pos:"n.", zh:"鸟"},
          {en:"eye", ipa:"/aɪ/", pos:"n.", zh:"眼睛"},
          {en:"ear", ipa:"/ɪə(r)/", pos:"n.", zh:"耳朵"},
          {en:"nose", ipa:"/nəʊz/", pos:"n.", zh:"鼻子"},
          {en:"mouth", ipa:"/maʊθ/", pos:"n.", zh:"嘴"}
        ],
        phrases: [
          {en:"look at", zh:"看着"},
          {en:"act like", zh:"扮演；像……一样做动作"},
          {en:"touch your nose", zh:"摸摸你的鼻子"},
          {en:"big eyes", zh:"大眼睛"},
          {en:"on the farm", zh:"在农场"}
        ],
        grammar: [
          {title:"I have... / It has...", points:[
            "表达拥有：I have a dog. 它有：It has big eyes.（第三人称单数用 has）",
            "Look at + 名词：Look at the elephant!"
          ]},
          {title:"It's a / an...", points:[
            "介绍动物：It's a cat. 元音音素开头用 an：It's an elephant."
          ]}
        ],
        patterns: [
          {p:"Look at the monkey! It's so funny.", cn:"看那只猴子！太有趣了。", ex:"so 修饰形容词表示『这么、如此』。"},
          {p:"I like pandas. They're black and white.", cn:"我喜欢熊猫。它们是黑白相间的。", ex:"like + 名词复数表示喜欢一类事物。"},
          {p:"Touch your nose and close your eyes.", cn:"摸摸你的鼻子，闭上眼睛。", ex:"祈使句以动词原形开头。"}
        ]
      },
      {
        id: "u4", title: "Unit 4", en: "Food 食物与用餐",
        vocab: [
          {en:"rice", ipa:"/raɪs/", pos:"n.", zh:"米饭"},
          {en:"noodles", ipa:"/ˈnuːdlz/", pos:"n.", zh:"面条（常用复数）"},
          {en:"beef", ipa:"/biːf/", pos:"n.", zh:"牛肉"},
          {en:"fish", ipa:"/fɪʃ/", pos:"n.", zh:"鱼；鱼肉"},
          {en:"egg", ipa:"/eɡ/", pos:"n.", zh:"鸡蛋"},
          {en:"juice", ipa:"/dʒuːs/", pos:"n.", zh:"果汁"},
          {en:"water", ipa:"/ˈwɔːtə(r)/", pos:"n.", zh:"水"},
          {en:"hungry", ipa:"/ˈhʌŋɡri/", pos:"adj.", zh:"饥饿的"},
          {en:"thirsty", ipa:"/ˈθɜːsti/", pos:"adj.", zh:"口渴的"},
          {en:"dinner", ipa:"/ˈdɪnə(r)/", pos:"n.", zh:"晚餐；正餐"}
        ],
        phrases: [
          {en:"would like", zh:"想要"},
          {en:"help yourself", zh:"请随便吃；请自便"},
          {en:"a glass of milk", zh:"一杯牛奶"},
          {en:"have dinner", zh:"吃晚饭"},
          {en:"good idea", zh:"好主意"}
        ],
        grammar: [
          {title:"Would you like...?", points:[
            "Would you like some rice? 用于礼貌询问，肯定回答 Yes, please.，否定回答 No, thanks.",
            "some 用于疑问句表示希望得到肯定回答。"
          ]},
          {title:"I'm hungry / thirsty", points:[
            "be + 形容词表达状态：I'm hungry. / I'm thirsty.",
            "想要吃喝：I'd like some water.（I'd like = I would like）"
          ]}
        ],
        patterns: [
          {p:"What would you like for dinner? — I'd like some fish and rice.", cn:"晚饭你想吃什么？——我想吃些鱼和米饭。", ex:"What would you like...? 是点餐核心句型。"},
          {p:"Would you like some juice? — Yes, please.", cn:"你想喝点果汁吗？——好的，麻烦了。", ex:"接受用 Yes, please，拒绝用 No, thanks。"},
          {p:"Let's have dinner together. — Good idea!", cn:"我们一起吃晚饭吧。——好主意！", ex:"Let's + 动词原形表示建议。"}
        ]
      }
    ]
  },
  {
    id: "pep7a", name: "人教版 七年级上册", group: "grade", desc: "人教版初中英语（Go for it!）七年级上册重点单元",
    units: [
      {
        id: "u1", title: "Unit 1", en: "My name's Gina.",
        vocab: [
          {en:"name", ipa:"/neɪm/", pos:"n.", zh:"名字；名称"},
          {en:"nice", ipa:"/naɪs/", pos:"adj.", zh:"令人愉快的；友好的"},
          {en:"meet", ipa:"/miːt/", pos:"v.", zh:"遇见；结识"},
          {en:"your", ipa:"/jɔː(r)/", pos:"pron.", zh:"你的；你们的"},
          {en:"his", ipa:"/hɪz/", pos:"pron.", zh:"他的"},
          {en:"her", ipa:"/hɜː(r)/", pos:"pron.", zh:"她的"},
          {en:"number", ipa:"/ˈnʌmbə(r)/", pos:"n.", zh:"号码；数字"},
          {en:"phone", ipa:"/fəʊn/", pos:"n.", zh:"电话；电话机"},
          {en:"card", ipa:"/kɑːd/", pos:"n.", zh:"卡片；身份证"},
          {en:"middle", ipa:"/ˈmɪdl/", pos:"adj.", zh:"中间的"}
        ],
        phrases: [
          {en:"first name", zh:"名字"},
          {en:"last name", zh:"姓氏"},
          {en:"phone number", zh:"电话号码"},
          {en:"an ID card", zh:"一张身份证"},
          {en:"middle school", zh:"中学"}
        ],
        grammar: [
          {title:"be 动词（am / is / are）", points:[
            "I 用 am，you / we / they 用 are，he / she / it 及单数名词用 is。",
            "缩写：I am = I'm；what is = what's；name is = name's。",
            "否定式在 be 后加 not，如：She is not (isn't) my sister."
          ]},
          {title:"形容词性物主代词", points:[
            "my（我的）、your（你的）、his（他的）、her（她的）后必须接名词。",
            "对比：This is my book. / This book is mine.（mine = my + 名词）"
          ]}
        ],
        patterns: [
          {p:"What's your name? — My name's Gina. / I'm Gina.", cn:"你叫什么名字？——我叫吉娜。", ex:"What's his name? His name is Jack."},
          {p:"Nice to meet you. — Nice to meet you, too.", cn:"很高兴认识你。——我也很高兴认识你。", ex:"初次见面的礼貌用语，too 放句尾。"},
          {p:"What's your phone number? — It's 281-9176.", cn:"你的电话号码是多少？——是 281-9176。", ex:"问号码用 What，回答用 It's。"}
        ]
      },
      {
        id: "u2", title: "Unit 2", en: "This is my sister.",
        vocab: [
          {en:"sister", ipa:"/ˈsɪstə(r)/", pos:"n.", zh:"姐；妹"},
          {en:"brother", ipa:"/ˈbrʌðə(r)/", pos:"n.", zh:"兄；弟"},
          {en:"mother", ipa:"/ˈmʌðə(r)/", pos:"n.", zh:"妈妈"},
          {en:"father", ipa:"/ˈfɑːðə(r)/", pos:"n.", zh:"爸爸"},
          {en:"parent", ipa:"/ˈpeərənt/", pos:"n.", zh:"父/母（parent）→ parents 父母"},
          {en:"grandparent", ipa:"/ˈɡrænpeərənt/", pos:"n.", zh:"祖父/母；外祖父/母"},
          {en:"family", ipa:"/ˈfæməli/", pos:"n.", zh:"家；家庭"},
          {en:"who", ipa:"/huː/", pos:"pron.", zh:"谁"},
          {en:"these", ipa:"/ðiːz/", pos:"pron.", zh:"这些"},
          {en:"those", ipa:"/ðəʊz/", pos:"pron.", zh:"那些"}
        ],
        phrases: [
          {en:"family tree", zh:"家谱；家谱图"},
          {en:"have a good day", zh:"过得愉快"},
          {en:"a photo of my family", zh:"一张我家的全家福"},
          {en:"two nice photos", zh:"两张漂亮的照片"},
          {en:"in the first photo", zh:"在第一张照片里"}
        ],
        grammar: [
          {title:"指示代词 this / that / these / those", points:[
            "this（这，近处单数）、that（那，远处单数）；these 是 this 的复数，those 是 that 的复数。",
            "介绍他人：This is...（不用 These are 介绍一个人）。",
            "答语中用 it 代替 this/that，用 they 代替 these/those。"
          ]},
          {title:"名词复数", points:[
            "一般加 -s：sisters；以 s/x/ch/sh 结尾加 -es：boxes。",
            "不规则：family → families（变 y 为 ies）；man → men；child → children。"
          ]}
        ],
        patterns: [
          {p:"This is my sister.", cn:"这是我妹妹/姐姐。", ex:"These are my parents. 那是我的父母用 Those are..."},
          {p:"Who's she? — She's my mother.", cn:"她是谁？——她是我妈妈。", ex:"Who're they? They're my grandparents."},
          {p:"Is he your brother? — Yes, he is. / No, he isn't.", cn:"他是你弟弟吗？——是的。/不是。", ex:"一般疑问句用 Is/Are 提前回答。"}
        ]
      },
      {
        id: "u6", title: "Unit 6", en: "Do you like bananas?",
        vocab: [
          {en:"banana", ipa:"/bəˈnɑːnə/", pos:"n.", zh:"香蕉"},
          {en:"hamburger", ipa:"/ˈhæmbɜːɡə(r)/", pos:"n.", zh:"汉堡包"},
          {en:"tomato", ipa:"/təˈmɑːtəʊ/", pos:"n.", zh:"西红柿（复数 tomatoes）"},
          {en:"strawberry", ipa:"/ˈstrɔːbəri/", pos:"n.", zh:"草莓（复数 strawberries）"},
          {en:"pear", ipa:"/peə(r)/", pos:"n.", zh:"梨"},
          {en:"milk", ipa:"/mɪlk/", pos:"n.", zh:"牛奶（不可数）"},
          {en:"bread", ipa:"/bred/", pos:"n.", zh:"面包（不可数）"},
          {en:"rice", ipa:"/raɪs/", pos:"n.", zh:"大米（不可数）"},
          {en:"chicken", ipa:"/ˈtʃɪkɪn/", pos:"n.", zh:"鸡肉（不可数）"},
          {en:"like", ipa:"/laɪk/", pos:"v.", zh:"喜欢"}
        ],
        phrases: [
          {en:"next week", zh:"下周"},
          {en:"think about", zh:"考虑；思索"},
          {en:"How about...?", zh:"……怎么样？"},
          {en:"some fruit", zh:"一些水果"},
          {en:"eating habits", zh:"饮食习惯"}
        ],
        grammar: [
          {title:"可数名词与不可数名词", points:[
            "可数：banana, tomato, egg… 可用 a/an，有复数。",
            "不可数：milk, bread, rice… 无复数，用量词表达：a glass of milk。",
            "some 既可修饰可数复数也可修饰不可数。"
          ]},
          {title:"like 的一般现在时", points:[
            "第三人称单数：He likes strawberries（likes + 名词复数/不可数）。",
            "否定/疑问借助 do / does：She doesn't like ice-cream. Do you like...?"
          ]}
        ],
        patterns: [
          {p:"Do you like bananas? — Yes, I do. / No, I don't.", cn:"你喜欢香蕉吗？——喜欢。/不喜欢。", ex:"Does he like pears? Yes, he does."},
          {p:"I like tomatoes, but I don't like onions.", cn:"我喜欢西红柿，但不喜欢洋葱。", ex:"but 连接前后转折。"},
          {p:"Let's have strawberries and apples.", cn:"我们吃些草莓和苹果吧。", ex:"Let's = Let us，后接动词原形。"}
        ]
      }
    ]
  },
  {
    id: "pep7b", name: "人教版 七年级下册", group: "grade", desc: "人教版初中英语（Go for it!）七年级下册重点单元",
    units: [
      {
        id: "u1", title: "Unit 1", en: "Can you play the guitar?",
        vocab: [
          {en:"guitar", ipa:"/ɡɪˈtɑː(r)/", pos:"n.", zh:"吉他"},
          {en:"sing", ipa:"/sɪŋ/", pos:"v.", zh:"唱歌"},
          {en:"swim", ipa:"/swɪm/", pos:"v.", zh:"游泳"},
          {en:"dance", ipa:"/dɑːns/", pos:"v.", zh:"跳舞"},
          {en:"draw", ipa:"/drɔː/", pos:"v.", zh:"画画"},
          {en:"chess", ipa:"/tʃes/", pos:"n.", zh:"国际象棋"},
          {en:"speak", ipa:"/spiːk/", pos:"v.", zh:"说（某种语言）"},
          {en:"join", ipa:"/dʒɔɪn/", pos:"v.", zh:"加入；参加"},
          {en:"club", ipa:"/klʌb/", pos:"n.", zh:"俱乐部"},
          {en:"drum", ipa:"/drʌm/", pos:"n.", zh:"鼓"}
        ],
        phrases: [
          {en:"play the guitar", zh:"弹吉他"},
          {en:"play chess", zh:"下国际象棋"},
          {en:"join the club", zh:"加入俱乐部"},
          {en:"be good at", zh:"擅长"},
          {en:"talk to", zh:"与……交谈"}
        ],
        grammar: [
          {title:"can 情态动词", points:[
            "can 后接动词原形：I can swim. 否定式为 can't。",
            "疑问句把 can 提前：Can you sing? 回答 Yes, I can. / No, I can't."
          ]},
          {title:"play 的用法", points:[
            "play + the + 乐器：play the guitar / the drums.",
            "play + 球类/棋类不加 the：play chess, play basketball."
          ]}
        ],
        patterns: [
          {p:"Can you play the guitar? — Yes, I can. I'm in the music club.", cn:"你会弹吉他吗？——会。我在音乐俱乐部。", ex:"join the... club 表示加入某个俱乐部。"},
          {p:"What club do you want to join? — I want to join the art club.", cn:"你想加入什么俱乐部？——我想加入美术俱乐部。", ex:"want to do sth. 想要做某事。"},
          {p:"She is good at telling stories.", cn:"她擅长讲故事。", ex:"be good at + doing / 名词。"}
        ]
      },
      {
        id: "u3", title: "Unit 3", en: "How do you get to school?",
        vocab: [
          {en:"train", ipa:"/treɪn/", pos:"n.", zh:"火车"},
          {en:"bus", ipa:"/bʌs/", pos:"n.", zh:"公共汽车"},
          {en:"subway", ipa:"/ˈsʌbweɪ/", pos:"n.", zh:"地铁"},
          {en:"ride", ipa:"/raɪd/", pos:"v.", zh:"骑；乘"},
          {en:"bike", ipa:"/baɪk/", pos:"n.", zh:"自行车"},
          {en:"minute", ipa:"/ˈmɪnɪt/", pos:"n.", zh:"分钟"},
          {en:"kilometer", ipa:"/ˈkɪləmiːtə(r)/", pos:"n.", zh:"千米；公里"},
          {en:"far", ipa:"/fɑː(r)/", pos:"adj.", zh:"远的"},
          {en:"village", ipa:"/ˈvɪlɪdʒ/", pos:"n.", zh:"村庄"},
          {en:"bridge", ipa:"/brɪdʒ/", pos:"n.", zh:"桥"}
        ],
        phrases: [
          {en:"take the bus", zh:"乘公共汽车"},
          {en:"by bike", zh:"骑自行车"},
          {en:"how far", zh:"多远"},
          {en:"how long", zh:"多长时间"},
          {en:"every day", zh:"每天"}
        ],
        grammar: [
          {title:"How 引导的特殊疑问句", points:[
            "How do you get to school? 问方式，回答用 by + 交通工具或 take/ride 动词短语。",
            "How long 问时长，How far 问距离。"
          ]},
          {title:"It takes... 句型", points:[
            "It takes sb. + 时间 + to do sth. 花费某人多长时间做某事。",
            "具体数字 + hundred：two hundred；泛指用 hundreds of（成百上千）。"
          ]}
        ],
        patterns: [
          {p:"How do you get to school? — I usually ride my bike.", cn:"你怎么去上学？——我通常骑自行车。", ex:"问交通方式最常用的句型。"},
          {p:"How long does it take? — About twenty minutes.", cn:"要花多长时间？——大约二十分钟。", ex:"It takes... 句型对时间提问用 How long。"},
          {p:"How far is it from your home to school? — About two kilometers.", cn:"从你家到学校有多远？——大约两公里。", ex:"How far 问距离，from... to... 表起点终点。"}
        ]
      },
      {
        id: "u4", title: "Unit 4", en: "Don't eat in class.",
        vocab: [
          {en:"rule", ipa:"/ruːl/", pos:"n.", zh:"规则；规章"},
          {en:"arrive", ipa:"/əˈraɪv/", pos:"v.", zh:"到达"},
          {en:"hallway", ipa:"/ˈhɔːlweɪ/", pos:"n.", zh:"走廊"},
          {en:"listen", ipa:"/ˈlɪsn/", pos:"v.", zh:"听"},
          {en:"fight", ipa:"/faɪt/", pos:"v./n.", zh:"打架；搏斗"},
          {en:"sorry", ipa:"/ˈsɒri/", pos:"adj.", zh:"抱歉的；难过的"},
          {en:"outside", ipa:"/ˌaʊtˈsaɪd/", pos:"adv.", zh:"在外面"},
          {en:"wear", ipa:"/weə(r)/", pos:"v.", zh:"穿；戴"},
          {en:"important", ipa:"/ɪmˈpɔːtnt/", pos:"adj.", zh:"重要的"},
          {en:"quiet", ipa:"/ˈkwaɪət/", pos:"adj.", zh:"安静的"}
        ],
        phrases: [
          {en:"in class", zh:"在课堂上"},
          {en:"be quiet", zh:"保持安静"},
          {en:"arrive late for", zh:"……迟到"},
          {en:"on time", zh:"准时"},
          {en:"have to", zh:"必须；不得不"}
        ],
        grammar: [
          {title:"祈使句与 Don't...", points:[
            "肯定祈使句以动词原形开头：Please be quiet.",
            "否定祈使句：Don't + 动词原形：Don't run in the hallways."
          ]},
          {title:"have to 与 must", points:[
            "have to 表示客观要求『不得不』，有人称和时态变化：She has to wear the uniform.",
            "must 表示主观必须，否定 mustn't 表示『禁止』。"
          ]}
        ],
        patterns: [
          {p:"Don't eat in class. — Sorry, Miss Zhao.", cn:"上课不要吃东西。——对不起，赵老师。", ex:"违反规则时道歉常用 Sorry。"},
          {p:"We have to wear the school uniform at school.", cn:"在学校我们必须穿校服。", ex:"have to + 动词原形，强调规章制度。"},
          {p:"Can we listen to music in the classroom? — No, we can't.", cn:"我们可以在教室里听音乐吗？——不可以。", ex:"Can we...? 用来征求许可。"}
        ]
      },
      {
        id: "u5", title: "Unit 5", en: "Why do you like pandas?",
        vocab: [
          {en:"panda", ipa:"/ˈpændə/", pos:"n.", zh:"熊猫"},
          {en:"zoo", ipa:"/zuː/", pos:"n.", zh:"动物园"},
          {en:"tiger", ipa:"/ˈtaɪɡə(r)/", pos:"n.", zh:"老虎"},
          {en:"elephant", ipa:"/ˈelɪfənt/", pos:"n.", zh:"大象"},
          {en:"koala", ipa:"/kəʊˈɑːlə/", pos:"n.", zh:"树袋熊；考拉"},
          {en:"lion", ipa:"/ˈlaɪən/", pos:"n.", zh:"狮子"},
          {en:"giraffe", ipa:"/dʒəˈrɑːf/", pos:"n.", zh:"长颈鹿"},
          {en:"animal", ipa:"/ˈænɪml/", pos:"n.", zh:"动物"},
          {en:"cute", ipa:"/kjuːt/", pos:"adj.", zh:"可爱的"},
          {en:"dangerous", ipa:"/ˈdeɪndʒərəs/", pos:"adj.", zh:"危险的"}
        ],
        phrases: [
          {en:"kind of", zh:"有点儿；稍微"},
          {en:"all day", zh:"整天"},
          {en:"get lost", zh:"迷路；走失"},
          {en:"be in (great) danger", zh:"处于（极大）危险之中"},
          {en:"cut down", zh:"砍倒"}
        ],
        grammar: [
          {title:"Why...? Because...", points:[
            "Why 问原因，Because 回答：Why do you like pandas? Because they're cute.",
            "常用形容词描述动物：friendly, smart, beautiful, scary."
          ]},
          {title:"单复数谈论动物", points:[
            "单数用 is / has：The tiger is dangerous.",
            "复数用 are / have：Elephants have long noses."
          ]}
        ],
        patterns: [
          {p:"Why do you like koalas? — Because they're kind of cute.", cn:"你为什么喜欢考拉？——因为它们有点可爱。", ex:"kind of + 形容词表示程度。"},
          {p:"Where are lions from? — They're from Africa.", cn:"狮子来自哪里？——来自非洲。", ex:"be from 表示『来自』。"},
          {p:"We must save the animals in danger.", cn:"我们必须拯救濒危动物。", ex:"must + 动词原形表示『必须』。"}
        ]
      }
    ]
  },
  {
    id: "pep8a", name: "人教版 八年级上册", group: "grade", desc: "人教版初中英语（Go for it!）八年级上册重点单元",
    units: [
      {
        id: "u1", title: "Unit 1", en: "Where did you go on vacation?",
        vocab: [
          {en:"anyone", ipa:"/ˈeniwʌn/", pos:"pron.", zh:"任何人"},
          {en:"anywhere", ipa:"/ˈeniweə(r)/", pos:"adv.", zh:"任何地方"},
          {en:"wonderful", ipa:"/ˈwʌndəfl/", pos:"adj.", zh:"精彩的；极好的"},
          {en:"few", ipa:"/fjuː/", pos:"adj.", zh:"不多的；很少的"},
          {en:"most", ipa:"/məʊst/", pos:"adj.", zh:"最多的；大多数的"},
          {en:"something", ipa:"/ˈsʌmθɪŋ/", pos:"pron.", zh:"某事；某物"},
          {en:"nothing", ipa:"/ˈnʌθɪŋ/", pos:"pron.", zh:"没有什么"},
          {en:"myself", ipa:"/maɪˈself/", pos:"pron.", zh:"我自己"},
          {en:"hen", ipa:"/hen/", pos:"n.", zh:"母鸡"},
          {en:"seem", ipa:"/siːm/", pos:"v.", zh:"好像；似乎"}
        ],
        phrases: [
          {en:"quite a few", zh:"相当多；不少"},
          {en:"go on vacation", zh:"去度假"},
          {en:"take photos", zh:"拍照"},
          {en:"of course", zh:"当然"},
          {en:"seem to be", zh:"似乎是"}
        ],
        grammar: [
          {title:"一般过去时", points:[
            "规则动词加 -ed：visited, stayed；不规则需单独记：go → went, eat → ate。",
            "否定/疑问用 did + 动词原形：I didn't go anywhere. Where did you go?",
            "常见时间标志：yesterday, last week, two days ago, in 2020。"
          ]},
          {title:"不定代词", points:[
            "some- 系列一般用于肯定句，any- 系列用于否定和疑问。",
            "形容词修饰不定代词要后置：something special, nothing much。",
            "everyone / nobody 作主语时谓语用第三人称单数。"
          ]}
        ],
        patterns: [
          {p:"Where did you go on vacation? — I went to New York City.", cn:"你假期去哪儿了？——我去了纽约。", ex:"went 是 go 的过去式。"},
          {p:"Did you go with anyone? — Yes, I went with my mother.", cn:"你和谁一起去的吗？——我和妈妈一起去的。", ex:"肯定回答中 anyone 变 someone。"},
          {p:"How was the food? — Everything tasted really good.", cn:"食物怎么样？——每样都很好吃。", ex:"taste 系动词后接形容词。"}
        ]
      },
      {
        id: "u2", title: "Unit 2", en: "How often do you exercise?",
        vocab: [
          {en:"housework", ipa:"/ˈhaʊswɜːk/", pos:"n.", zh:"家务劳动"},
          {en:"hardly", ipa:"/ˈhɑːdli/", pos:"adv.", zh:"几乎不"},
          {en:"ever", ipa:"/ˈevə(r)/", pos:"adv.", zh:"曾经"},
          {en:"once", ipa:"/wʌns/", pos:"adv.", zh:"一次；曾经"},
          {en:"twice", ipa:"/twaɪs/", pos:"adv.", zh:"两次；两倍"},
          {en:"Internet", ipa:"/ˈɪntənet/", pos:"n.", zh:"互联网"},
          {en:"program", ipa:"/ˈprəʊɡræm/", pos:"n.", zh:"节目；程序"},
          {en:"full", ipa:"/fʊl/", pos:"adj.", zh:"忙的；满的"},
          {en:"swing", ipa:"/swɪŋ/", pos:"n.", zh:"摆动；秋千"},
          {en:"maybe", ipa:"/ˈmeɪbi/", pos:"adv.", zh:"大概；或许"}
        ],
        phrases: [
          {en:"how often", zh:"多久一次"},
          {en:"hardly ever", zh:"几乎从不"},
          {en:"at least", zh:"至少"},
          {en:"stay up late", zh:"熬夜到很晚"},
          {en:"such as", zh:"例如"}
        ],
        grammar: [
          {title:"频率副词与 how often", points:[
            "频率从高到低：always > usually > often > sometimes > hardly ever > never。",
            "提问频率用 How often，回答可用次数：once a week, twice a month, three times a day。",
            "次数表达：一次 once、两次 twice、三次及以上用 times。"
          ]}
        ],
        patterns: [
          {p:"How often do you exercise? — Twice a week.", cn:"你多久锻炼一次？——一周两次。", ex:"对次数提问的固定句式。"},
          {p:"What do you usually do on weekends? — I usually watch TV.", cn:"你周末通常做什么？——我通常看电视。", ex:"usually 位于实义动词之前。"},
          {p:"It's good to relax by using the Internet or watching movies.", cn:"通过上网或看电影来放松是不错的。", ex:"It's + adj. + to do 结构，by + doing 表方式。"}
        ]
      }
    ]
  },
  {
    id: "pep8b", name: "人教版 八年级下册", group: "grade", desc: "人教版初中英语（Go for it!）八年级下册重点单元",
    units: [
      {
        id: "u1", title: "Unit 1", en: "What's the matter?",
        vocab: [
          {en:"matter", ipa:"/ˈmætə(r)/", pos:"n.", zh:"问题；麻烦事"},
          {en:"stomachache", ipa:"/ˈstʌməkeɪk/", pos:"n.", zh:"胃痛；腹痛"},
          {en:"fever", ipa:"/ˈfiːvə(r)/", pos:"n.", zh:"发烧；发热"},
          {en:"cough", ipa:"/kɒf/", pos:"v./n.", zh:"咳嗽"},
          {en:"toothache", ipa:"/ˈtuːθeɪk/", pos:"n.", zh:"牙痛"},
          {en:"headache", ipa:"/ˈhedeɪk/", pos:"n.", zh:"头痛"},
          {en:"rest", ipa:"/rest/", pos:"n./v.", zh:"休息"},
          {en:"passenger", ipa:"/ˈpæsɪndʒə(r)/", pos:"n.", zh:"乘客；旅客"},
          {en:"trouble", ipa:"/ˈtrʌbl/", pos:"n.", zh:"问题；苦恼"},
          {en:"throat", ipa:"/θrəʊt/", pos:"n.", zh:"喉咙"}
        ],
        phrases: [
          {en:"have a cold", zh:"感冒"},
          {en:"have a stomachache", zh:"胃疼"},
          {en:"take one's temperature", zh:"量体温"},
          {en:"right away", zh:"立刻；马上"},
          {en:"lie down", zh:"躺下"}
        ],
        grammar: [
          {title:"What's the matter?", points:[
            "询问身体状况：What's the matter (with you)?",
            "回答用 have + a + 疾病：I have a fever / a cough."
          ]},
          {title:"should 表建议", points:[
            "should 后接动词原形：You should drink some hot tea with honey.",
            "否定：You shouldn't eat so much junk food."
          ]}
        ],
        patterns: [
          {p:"What's the matter? — I have a sore throat.", cn:"你怎么了？——我喉咙痛。", ex:"sore + 身体部位表示『疼痛的』。"},
          {p:"You should lie down and rest.", cn:"你应该躺下休息。", ex:"lie down 躺下；should 用于给出建议。"},
          {p:"Do you have a fever? — Yes, I do. / No, I don't.", cn:"你发烧吗？——是的。/没有。", ex:"have 表示『患病』时疑问句借助 do。"}
        ]
      },
      {
        id: "u2", title: "Unit 2", en: "I'll help to clean up the city parks.",
        vocab: [
          {en:"volunteer", ipa:"/ˌvɒlənˈtɪə(r)/", pos:"n./v.", zh:"志愿者；自愿做"},
          {en:"cheer", ipa:"/tʃɪə(r)/", pos:"v.", zh:"欢呼；使振奋"},
          {en:"lonely", ipa:"/ˈləʊnli/", pos:"adj.", zh:"孤独的；寂寞的"},
          {en:"sick", ipa:"/sɪk/", pos:"adj.", zh:"生病的；有病的"},
          {en:"raise", ipa:"/reɪz/", pos:"v.", zh:"筹集；举起"},
          {en:"repair", ipa:"/rɪˈpeə(r)/", pos:"v.", zh:"修理；修补"},
          {en:"imagine", ipa:"/ɪˈmædʒɪn/", pos:"v.", zh:"想象"},
          {en:"support", ipa:"/səˈpɔːt/", pos:"v./n.", zh:"支持"},
          {en:"several", ipa:"/ˈsevrəl/", pos:"adj./pron.", zh:"几个；数个"},
          {en:"difficulty", ipa:"/ˈdɪfɪkəlti/", pos:"n.", zh:"困难"}
        ],
        phrases: [
          {en:"clean up", zh:"打扫干净；清理"},
          {en:"cheer up", zh:"使振奋；使高兴起来"},
          {en:"give out", zh:"分发；发放"},
          {en:"set up", zh:"建立；设立"},
          {en:"come up with", zh:"想出；提出"}
        ],
        grammar: [
          {title:"动词不定式作宾语", points:[
            "help to do / volunteer to do：I'll help to clean up the city parks.",
            "plan / decide / hope + to do 也常见。"
          ]},
          {title:"动词短语与代词宾语", points:[
            "clean up 是『动词 + 副词』短语，代词作宾语必须放中间：clean it up.",
            "give out = hand out 分发。"
          ]}
        ],
        patterns: [
          {p:"We need to come up with a plan for the city park clean-up.", cn:"我们需要为清理城市公园想出一个计划。", ex:"need to do sth. 需要做某事。"},
          {p:"Volunteering here is a dream come true for me.", cn:"在这里做志愿者对我来说是梦想成真。", ex:"动名词作主语，谓语用单数。"},
          {p:"I can fix up the bikes and give them away to kids.", cn:"我会修理自行车，并把它们捐赠给孩子们。", ex:"代词 them 必须放在 give away 中间。"}
        ]
      }
    ]
  },
  {
    id: "pep9", name: "人教版 九年级全册", group: "grade", desc: "人教版初中英语（Go for it!）九年级全一册重点单元（中考核心）",
    units: [
      {
        id: "u1", title: "Unit 1", en: "How can we become good learners?",
        vocab: [
          {en:"textbook", ipa:"/ˈtekstbʊk/", pos:"n.", zh:"教科书"},
          {en:"conversation", ipa:"/ˌkɒnvəˈseɪʃn/", pos:"n.", zh:"交谈；谈话"},
          {en:"aloud", ipa:"/əˈlaʊd/", pos:"adv.", zh:"大声地；出声地"},
          {en:"pronunciation", ipa:"/prəˌnʌnsiˈeɪʃn/", pos:"n.", zh:"发音"},
          {en:"sentence", ipa:"/ˈsentəns/", pos:"n.", zh:"句子"},
          {en:"patient", ipa:"/ˈpeɪʃnt/", pos:"adj./n.", zh:"有耐心的；病人"},
          {en:"expression", ipa:"/ɪkˈspreʃn/", pos:"n.", zh:"表达方式；表情"},
          {en:"discover", ipa:"/dɪˈskʌvə(r)/", pos:"v.", zh:"发现；发觉"},
          {en:"secret", ipa:"/ˈsiːkrət/", pos:"n.", zh:"秘密"},
          {en:"grammar", ipa:"/ˈɡræmə(r)/", pos:"n.", zh:"语法"}
        ],
        phrases: [
          {en:"study for a test", zh:"备考"},
          {en:"word by word", zh:"逐词地"},
          {en:"the secret to...", zh:"……的秘诀"},
          {en:"be afraid of doing", zh:"害怕做某事"},
          {en:"fall in love with", zh:"爱上；喜爱"}
        ],
        grammar: [
          {title:"by + doing 表方式方法", points:[
            "by 后接动名词（v-ing），表示通过某种手段：by making word cards, by reading aloud。",
            "对 by 短语提问用 How：How do you learn English? By watching movies."
          ]},
          {title:"so...that / such...that 与 too...to", points:[
            "It's too hard to understand spoken English. = The English is so hard that it can't be understood.",
            "so + 形容词/副词，such + 名词（短语）。"
          ]}
        ],
        patterns: [
          {p:"How do you study for a test? — By working with friends.", cn:"你怎样备考？——通过和朋友一起学习。", ex:"by + v-ing 是本单元核心句型。"},
          {p:"I study by making word cards.", cn:"我通过制作单词卡学习。", ex:"类似：by asking the teacher for help。"},
          {p:"It's too hard to understand spoken English.", cn:"听懂英语口语太难了。", ex:"too...to... 表示『太……而不能』。"}
        ]
      },
      {
        id: "u5", title: "Unit 5", en: "What are the shirts made of?",
        vocab: [
          {en:"chopsticks", ipa:"/ˈtʃɒpstɪks/", pos:"n.", zh:"筷子"},
          {en:"coin", ipa:"/kɔɪn/", pos:"n.", zh:"硬币"},
          {en:"fork", ipa:"/fɔːk/", pos:"n.", zh:"餐叉"},
          {en:"silver", ipa:"/ˈsɪlvə(r)/", pos:"n./adj.", zh:"银；银色的"},
          {en:"glass", ipa:"/ɡlɑːs/", pos:"n.", zh:"玻璃"},
          {en:"cotton", ipa:"/ˈkɒtn/", pos:"n.", zh:"棉；棉花"},
          {en:"steel", ipa:"/stiːl/", pos:"n.", zh:"钢"},
          {en:"fair", ipa:"/feə(r)/", pos:"n./adj.", zh:"展览会；公平的"},
          {en:"grass", ipa:"/ɡrɑːs/", pos:"n.", zh:"草；草地"},
          {en:"produce", ipa:"/prəˈdjuːs/", pos:"v.", zh:"生产；制造"}
        ],
        phrases: [
          {en:"be made of", zh:"由……制成（看得出原料）"},
          {en:"be made from", zh:"由……制成（看不出原料）"},
          {en:"be made in", zh:"在……制造"},
          {en:"be famous for", zh:"以……而闻名"},
          {en:"as far as I know", zh:"据我所知"}
        ],
        grammar: [
          {title:"一般现在时被动语态", points:[
            "结构：am / is / are + 过去分词（p.p.）。",
            "The shirts are made of cotton. Tea is grown in the southeast of China.",
            "变疑问把 be 提前：Is tea grown in Hangzhou?"
          ]}
        ],
        patterns: [
          {p:"What is the ring made of? — It's made of silver.", cn:"这枚戒指由什么制成？——银制的。", ex:"原料可见用 of，化学变化用 from。"},
          {p:"Where is tea produced in China?", cn:"在中国哪些地方生产茶叶？", ex:"produce 常用于被动语态。"},
          {p:"The paper is made from wood.", cn:"纸是由木材制成的。", ex:"纸看不出木材原形 → from。"}
        ]
      },
      {
        id: "u2", title: "Unit 2", en: "I think that mooncakes are delicious!",
        vocab: [
          {en:"lantern", ipa:"/ˈlæntən/", pos:"n.", zh:"灯笼"},
          {en:"stranger", ipa:"/ˈstreɪndʒə(r)/", pos:"n.", zh:"陌生人"},
          {en:"relative", ipa:"/ˈrelətɪv/", pos:"n.", zh:"亲属；亲戚"},
          {en:"folk", ipa:"/fəʊk/", pos:"adj./n.", zh:"民间的；人们"},
          {en:"dessert", ipa:"/dɪˈzɜːt/", pos:"n.", zh:"甜点；餐后甜食"},
          {en:"garden", ipa:"/ˈɡɑːdn/", pos:"n.", zh:"花园；园子"},
          {en:"tradition", ipa:"/trəˈdɪʃn/", pos:"n.", zh:"传统"},
          {en:"admire", ipa:"/ədˈmaɪə(r)/", pos:"v.", zh:"欣赏；仰慕"},
          {en:"tie", ipa:"/taɪ/", pos:"n./v.", zh:"领带；系"},
          {en:"treat", ipa:"/triːt/", pos:"n./v.", zh:"招待；请客"}
        ],
        phrases: [
          {en:"the Water Festival", zh:"泼水节"},
          {en:"eat out", zh:"出去吃饭"},
          {en:"put on", zh:"增加（体重）；发胖"},
          {en:"in two weeks", zh:"两周以后"},
          {en:"the Dragon Boat Festival", zh:"端午节"}
        ],
        grammar: [
          {title:"that / if / whether 宾语从句", points:[
            "I think (that) mooncakes are delicious. think 后接 that 从句，that 常省略。",
            "I wonder if/whether... 表示『想知道是否……』。"
          ]},
          {title:"感叹句 What / How", points:[
            "What + a/an + adj. + 名词：What a fun day!",
            "How + adj./adv.：How delicious the mooncakes are!"
          ]}
        ],
        patterns: [
          {p:"I think that they're fun to watch.", cn:"我觉得它们看起来很有趣。", ex:"think that... 表达个人看法。"},
          {p:"What do you like about the Dragon Boat Festival? — The dragon boat races.", cn:"你喜欢端午节的什么？——赛龙舟。", ex:"What do you like about...? 问『喜欢……的哪一点』。"},
          {p:"How do you like the mooncakes? — They're delicious.", cn:"你觉得月饼怎么样？——很好吃。", ex:"How do you like...? 用来询问评价。"}
        ]
      },
      {
        id: "u9", title: "Unit 9", en: "I like music that I can dance to.",
        vocab: [
          {en:"prefer", ipa:"/prɪˈfɜː(r)/", pos:"v.", zh:"更喜欢"},
          {en:"electronic", ipa:"/ɪˌlekˈtrɒnɪk/", pos:"adj.", zh:"电子的"},
          {en:"suppose", ipa:"/səˈpəʊz/", pos:"v.", zh:"推断；假定"},
          {en:"smooth", ipa:"/smuːð/", pos:"adj.", zh:"平滑的；流畅的"},
          {en:"spare", ipa:"/speə(r)/", pos:"adj.", zh:"空闲的；不用的"},
          {en:"case", ipa:"/keɪs/", pos:"n.", zh:"情况；实例"},
          {en:"war", ipa:"/wɔː(r)/", pos:"n.", zh:"战争"},
          {en:"dialogue", ipa:"/ˈdaɪəlɒɡ/", pos:"n.", zh:"对话；对白"},
          {en:"documentary", ipa:"/ˌdɒkjuˈmentri/", pos:"n.", zh:"纪录片"},
          {en:"drama", ipa:"/ˈdrɑːmə/", pos:"n.", zh:"戏剧；剧本"}
        ],
        phrases: [
          {en:"dance to", zh:"随着……跳舞"},
          {en:"in that case", zh:"既然那样；假使那样的话"},
          {en:"spare time", zh:"空闲时间"},
          {en:"feel like doing", zh:"想要做某事"},
          {en:"stick to", zh:"坚持；固守"}
        ],
        grammar: [
          {title:"that / who 引导的定语从句", points:[
            "先行词是物用 that/which：I like music that I can dance to.",
            "先行词是人用 who/that：I prefer singers who write their own songs.",
            "关系词在从句中作主语时，从句谓语与先行词保持一致。"
          ]},
          {title:"prefer 的用法", points:[
            "prefer + 名词/doing：I prefer documentaries.",
            "prefer A to B：比起 B 更喜欢 A。"
          ]}
        ],
        patterns: [
          {p:"I like music that I can dance to.", cn:"我喜欢能跟着跳舞的音乐。", ex:"that 从句修饰 music，作定语。"},
          {p:"I prefer movies that give me something to think about.", cn:"我更喜欢能给我思考空间的电影。", ex:"定语从句使表达更具体。"},
          {p:"When I'm down or tired, I prefer movies that can cheer me up.", cn:"当我沮丧或疲惫时，我更喜欢能让我振作的电影。", ex:"cheer up 使振奋。"}
        ]
      }
    ]
  },
  {
    id: "pep-hs", name: "高中英语必修核心（人教版）", group: "grade", desc: "人教版高中英语必修教材核心单元：词汇、语法与写作句型",
    units: [
      {
        id: "u1", title: "必修一 Unit 1", en: "Teenage Life 青少年生活",
        vocab: [
          {en:"teenage", ipa:"/ˈtiːneɪdʒ/", pos:"adj.", zh:"青少年的"},
          {en:"movement", ipa:"/ˈmuːvmənt/", pos:"n.", zh:"运动；动作"},
          {en:"debate", ipa:"/dɪˈbeɪt/", pos:"n./v.", zh:"辩论；争论"},
          {en:"literature", ipa:"/ˈlɪtrətʃə(r)/", pos:"n.", zh:"文学"},
          {en:"extra-curricular", ipa:"/ˌekstrə kəˈrɪkjələ(r)/", pos:"adj.", zh:"课外的"},
          {en:"responsible", ipa:"/rɪˈspɒnsəbl/", pos:"adj.", zh:"负责的；有责任心的"},
          {en:"adventure", ipa:"/ədˈventʃə(r)/", pos:"n.", zh:"冒险；奇遇"},
          {en:"expert", ipa:"/ˈekspɜːt/", pos:"n.", zh:"专家；能手"},
          {en:"generation", ipa:"/ˌdʒenəˈreɪʃn/", pos:"n.", zh:"一代（人）"},
          {en:"focus", ipa:"/ˈfəʊkəs/", pos:"v./n.", zh:"集中；焦点"}
        ],
        phrases: [
          {en:"be responsible for", zh:"对……负责"},
          {en:"focus on", zh:"集中于；专注于"},
          {en:"on one's own", zh:"独立地；独自"},
          {en:"keep up with", zh:"跟上；不落后"},
          {en:"a sense of responsibility", zh:"责任感"}
        ],
        grammar: [
          {title:"复合形容词与形容词排序", points:[
            "extra-curricular activities，复合形容词用连字符连接，只作定语。",
            "多个形容词排序：观点 → 形状 → 年龄 → 颜色 → 来源 → 材料。"
          ]},
          {title:"recommend / suggest + that 从句", points:[
            "I recommend that you (should) talk to your teacher. 从句谓语用 (should) + 动词原形。"
          ]}
        ],
        patterns: [
          {p:"I'm interested in discussions about literature.", cn:"我对文学讨论感兴趣。", ex:"be interested in + 名词/doing。"},
          {p:"My adviser recommended that I sign up for advanced literature.", cn:"指导老师建议我选进阶文学课。", ex:"recommend that... (should) do 虚拟语气。"},
          {p:"Being a volunteer makes me feel responsible.", cn:"做志愿者让我有责任感。", ex:"make + sb. + adj. 使某人处于某种状态。"}
        ]
      },
      {
        id: "u2", title: "必修一 Unit 2", en: "Travelling Around 环游世界",
        vocab: [
          {en:"destination", ipa:"/ˌdestɪˈneɪʃn/", pos:"n.", zh:"目的地"},
          {en:"castle", ipa:"/ˈkɑːsl/", pos:"n.", zh:"城堡"},
          {en:"package", ipa:"/ˈpækɪdʒ/", pos:"n.", zh:"包裹；一套"},
          {en:"credit", ipa:"/ˈkredɪt/", pos:"n.", zh:"信用；学分"},
          {en:"arrange", ipa:"/əˈreɪndʒ/", pos:"v.", zh:"安排；筹备"},
          {en:"passport", ipa:"/ˈpɑːspɔːt/", pos:"n.", zh:"护照"},
          {en:"sight", ipa:"/saɪt/", pos:"n.", zh:"景象；视力"},
          {en:"comment", ipa:"/ˈkɒment/", pos:"n./v.", zh:"评论"},
          {en:"narrow", ipa:"/ˈnærəʊ/", pos:"adj.", zh:"狭窄的"},
          {en:"powerful", ipa:"/ˈpaʊəfl/", pos:"adj.", zh:"强大的"}
        ],
        phrases: [
          {en:"apply for a visa", zh:"申请签证"},
          {en:"book tickets", zh:"订票"},
          {en:"make a reservation", zh:"预订"},
          {en:"get around", zh:"四处走动；出行"},
          {en:"take control of", zh:"控制；管理"}
        ],
        grammar: [
          {title:"现在进行时表将来", points:[
            "表示已计划的将来行程用现在进行时：I'm travelling to Paris next week.",
            "常用动词：come, go, leave, arrive, take."
          ]},
          {title:"will 与 be going to", points:[
            "will 表临时决定或预测；be going to 表事先计划或有迹象的将来。"
          ]}
        ],
        patterns: [
          {p:"I'm taking the high-speed train to Xi'an this weekend.", cn:"这个周末我要乘高铁去西安。", ex:"现在进行时表已安排好的行程。"},
          {p:"Could you tell me the best way to get around the city?", cn:"你能告诉我游览这座城市最好的方式吗？", ex:"Could you tell me...? 礼貌询问信息。"},
          {p:"It is known for its ancient castles and narrow streets.", cn:"它以古老的城堡和狭窄的街道而闻名。", ex:"be known for 因……而闻名。"}
        ]
      },
      {
        id: "u3", title: "必修二 Unit 3", en: "Wildlife Protection 野生动物保护",
        vocab: [
          {en:"endangered", ipa:"/ɪnˈdeɪndʒəd/", pos:"adj.", zh:"濒危的"},
          {en:"habitat", ipa:"/ˈhæbɪtæt/", pos:"n.", zh:"栖息地"},
          {en:"species", ipa:"/ˈspiːʃiːz/", pos:"n.", zh:"物种（单复数同形）"},
          {en:"hunt", ipa:"/hʌnt/", pos:"v.", zh:"打猎；猎杀"},
          {en:"illegal", ipa:"/ɪˈliːɡl/", pos:"adj.", zh:"非法的"},
          {en:"reserve", ipa:"/rɪˈzɜːv/", pos:"n./v.", zh:"保护区；预订"},
          {en:"awareness", ipa:"/əˈweənəs/", pos:"n.", zh:"意识；认识"},
          {en:"threat", ipa:"/θret/", pos:"n.", zh:"威胁"},
          {en:"survive", ipa:"/səˈvaɪv/", pos:"v.", zh:"生存；幸存"},
          {en:"rate", ipa:"/reɪt/", pos:"n.", zh:"速度；比率"}
        ],
        phrases: [
          {en:"die out", zh:"灭绝；逐渐消失"},
          {en:"be concerned about", zh:"关心；担忧"},
          {en:"make progress", zh:"取得进展"},
          {en:"on the rise", zh:"正在增加"},
          {en:"adapt to", zh:"适应"}
        ],
        grammar: [
          {title:"现在进行时的被动语态", points:[
            "结构：am/is/are + being + 过去分词。",
            "Wildlife is being protected by laws. 野生动物正在受到法律保护。"
          ]},
          {title:"不定式表目的", points:[
            "To protect wildlife, we set up nature reserves. 目的状语可用 to do / in order to do."
          ]}
        ],
        patterns: [
          {p:"Many species are dying out at an alarming rate.", cn:"许多物种正以惊人的速度灭绝。", ex:"at a... rate 以……的速度。"},
          {p:"Only when we live in harmony with nature can we solve the problem.", cn:"只有与自然和谐相处，我们才能解决这个问题。", ex:"Only + 状语从句提前，主句部分倒装。"},
          {p:"It is illegal to hunt endangered animals.", cn:"猎杀濒危动物是违法的。", ex:"It is + adj. + to do 结构。"}
        ]
      }
    ]
  },
  {
    id: "cet4", name: "大学英语四级 (CET-4)", group: "exam", desc: "四级高频词汇·短语·写作句型，按主题单元组织",
    units: [
      {
        id: "campus", title: "主题单元 1", en: "Campus & Study 校园与学习",
        vocab: [
          {en:"academic", ipa:"/ˌækəˈdemɪk/", pos:"adj.", zh:"学术的；学业的"},
          {en:"assignment", ipa:"/əˈsaɪnmənt/", pos:"n.", zh:"任务；作业"},
          {en:"compulsory", ipa:"/kəmˈpʌlsəri/", pos:"adj.", zh:"必修的；强制的"},
          {en:"deadline", ipa:"/ˈdedlaɪn/", pos:"n.", zh:"截止日期"},
          {en:"graduate", ipa:"/ˈɡrædʒueɪt/", pos:"v./n.", zh:"毕业；毕业生"},
          {en:"lecture", ipa:"/ˈlektʃə(r)/", pos:"n.", zh:"讲座；讲课"},
          {en:"scholarship", ipa:"/ˈskɒləʃɪp/", pos:"n.", zh:"奖学金"},
          {en:"semester", ipa:"/sɪˈmestə(r)/", pos:"n.", zh:"学期"},
          {en:"tuition", ipa:"/tjuˈɪʃn/", pos:"n.", zh:"学费"},
          {en:"postgraduate", ipa:"/ˌpəʊstˈɡrædʒuət/", pos:"n.", zh:"研究生"}
        ],
        phrases: [
          {en:"sign up for", zh:"报名参加"},
          {en:"fall behind", zh:"落后；跟不上"},
          {en:"catch up with", zh:"赶上"},
          {en:"put off", zh:"推迟；拖延"},
          {en:"be addicted to", zh:"沉迷于"}
        ],
        grammar: [
          {title:"定语从句关系词辨析", points:[
            "who/that 指人，which/that 指物，whose 表所属，where 表地点。",
            "只能用 that 的情形：先行词被序数词/最高级/不定代词（all, everything）修饰。",
            "非限制性定语从句（逗号隔开）不能用 that，用 which/who。"
          ]},
          {title:"虚拟语气（if 条件句）", points:[
            "与现在相反：If I were you, I would take the course.",
            "与过去相反：If he had studied harder, he would have passed.",
            "wish 后的从句用过去式/过去完成式表愿望。"
          ]}
        ],
        patterns: [
          {p:"There is no denying that...", cn:"不可否认……", ex:"写作开头万能句：There is no denying that English matters." },
          {p:"It is widely acknowledged that...", cn:"人们普遍认为……", ex:"替换 People all think，更书面。"},
          {p:"Only in this way can we...", cn:"只有这样我们才能……", ex:"Only 状语提前引起部分倒装（四级写作加分句）。"}
        ]
      },
      {
        id: "career", title: "主题单元 2", en: "Career & Society 职场与社会",
        vocab: [
          {en:"applicant", ipa:"/ˈæplɪkənt/", pos:"n.", zh:"申请人"},
          {en:"candidate", ipa:"/ˈkændɪdət/", pos:"n.", zh:"候选人；应试者"},
          {en:"interview", ipa:"/ˈɪntəvjuː/", pos:"n./v.", zh:"面试；采访"},
          {en:"resume", ipa:"/ˈrezjumeɪ/", pos:"n.", zh:"简历"},
          {en:"salary", ipa:"/ˈsæləri/", pos:"n.", zh:"薪水"},
          {en:"promotion", ipa:"/prəˈməʊʃn/", pos:"n.", zh:"晋升；促销"},
          {en:"colleague", ipa:"/ˈkɒliːɡ/", pos:"n.", zh:"同事"},
          {en:"negotiate", ipa:"/nɪˈɡəʊʃieɪt/", pos:"v.", zh:"谈判；协商"},
          {en:"unemployment", ipa:"/ˌʌnɪmˈplɔɪmənt/", pos:"n.", zh:"失业"},
          {en:"qualification", ipa:"/ˌkwɒlɪfɪˈkeɪʃn/", pos:"n.", zh:"资格；资历"}
        ],
        phrases: [
          {en:"apply for", zh:"申请"},
          {en:"be qualified for", zh:"胜任；有资格"},
          {en:"keep pace with", zh:"跟上……的步伐"},
          {en:"carry out", zh:"执行；实施"},
          {en:"take over", zh:"接管；接任"}
        ],
        grammar: [
          {title:"非谓语动词", points:[
            "to do 表目的/将来：He came here to attend the interview.",
            "doing 表主动/进行：Working hard, she got promoted.",
            "done 表被动/完成：Seen from the hill, the city looks beautiful."
          ]}
        ],
        patterns: [
          {p:"With the development of..., ...", cn:"随着……的发展……", ex:"With the development of AI, many jobs are changing."},
          {p:"... play(s) an increasingly important role in...", cn:"……在……中扮演越来越重要的角色", ex:"Communication plays an increasingly important role in teamwork."},
          {p:"It is essential that... (should) do", cn:"……是至关重要的", ex:"It is essential that every applicant (should) be well prepared."}
        ]
      },
      {
        id: "env", title: "主题单元 3", en: "Environment & Health 环境与健康",
        vocab: [
          {en:"pollution", ipa:"/pəˈluːʃn/", pos:"n.", zh:"污染"},
          {en:"recycle", ipa:"/ˌriːˈsaɪkl/", pos:"v.", zh:"回收利用"},
          {en:"resource", ipa:"/rɪˈsɔːs/", pos:"n.", zh:"资源"},
          {en:"consumption", ipa:"/kənˈsʌmpʃn/", pos:"n.", zh:"消耗；消费"},
          {en:"emission", ipa:"/ɪˈmɪʃn/", pos:"n.", zh:"排放"},
          {en:"balance", ipa:"/ˈbæləns/", pos:"n.", zh:"平衡"},
          {en:"nutrition", ipa:"/njuˈtrɪʃn/", pos:"n.", zh:"营养"},
          {en:"treatment", ipa:"/ˈtriːtmənt/", pos:"n.", zh:"治疗；处理"},
          {en:"extreme", ipa:"/ɪkˈstriːm/", pos:"adj.", zh:"极端的"},
          {en:"sufficient", ipa:"/səˈfɪʃnt/", pos:"adj.", zh:"充足的"}
        ],
        phrases: [
          {en:"keep fit", zh:"保持健康"},
          {en:"lead to", zh:"导致；引起"},
          {en:"take measures", zh:"采取措施"},
          {en:"be aware of", zh:"意识到"},
          {en:"cut down on", zh:"减少；削减"}
        ],
        grammar: [
          {title:"情态动词表推测", points:[
            "must / may / might / can't + 动词原形，可能性从高到低。",
            "He must be tired after the long journey.（很有把握的肯定推测）"
          ]},
          {title:"动词 + doing 作宾语", points:[
            "enjoy / avoid / consider / suggest + doing：We should avoid wasting resources.",
            "这些动词后面不能接 to do。"
          ]}
        ],
        patterns: [
          {p:"Air pollution poses a serious threat to public health.", cn:"空气污染对公众健康构成严重威胁。", ex:"pose a threat to 是写作高频搭配。"},
          {p:"Only by taking measures now can we leave a greener world to the next generation.", cn:"只有现在采取措施，我们才能给下一代留下更绿色的世界。", ex:"Only by + doing 引起部分倒装。"},
          {p:"Regular exercise contributes to a healthy lifestyle.", cn:"经常锻炼有助于形成健康的生活方式。", ex:"contribute to 有助于；促成。"}
        ]
      },
      {
        id: "culture", title: "主题单元 4", en: "Culture & Communication 文化与交流",
        vocab: [
          {en:"heritage", ipa:"/ˈherɪtɪdʒ/", pos:"n.", zh:"遗产；传统"},
          {en:"custom", ipa:"/ˈkʌstəm/", pos:"n.", zh:"习俗；风俗"},
          {en:"festival", ipa:"/ˈfestɪvl/", pos:"n.", zh:"节日"},
          {en:"communicate", ipa:"/kəˈmjuːnɪkeɪt/", pos:"v.", zh:"交流；沟通"},
          {en:"misunderstanding", ipa:"/ˌmɪsʌndəˈstændɪŋ/", pos:"n.", zh:"误解"},
          {en:"barrier", ipa:"/ˈbæriə(r)/", pos:"n.", zh:"障碍"},
          {en:"respect", ipa:"/rɪˈspekt/", pos:"v./n.", zh:"尊重"},
          {en:"appropriate", ipa:"/əˈprəʊpriət/", pos:"adj.", zh:"恰当的"},
          {en:"exchange", ipa:"/ɪksˈtʃeɪndʒ/", pos:"v./n.", zh:"交流；交换"},
          {en:"global", ipa:"/ˈɡləʊbl/", pos:"adj.", zh:"全球的"}
        ],
        phrases: [
          {en:"body language", zh:"肢体语言"},
          {en:"cultural differences", zh:"文化差异"},
          {en:"communicate with", zh:"与……交流"},
          {en:"keep in contact with", zh:"与……保持联系"},
          {en:"make friends with", zh:"与……交朋友"}
        ],
        grammar: [
          {title:"分词作定语", points:[
            "现在分词表主动：the people living in the city（住在城里的人）。",
            "过去分词表被动：customs passed down for generations（世代相传的习俗）。"
          ]},
          {title:"It + be + adj. + to do", points:[
            "It is appropriate to ask about culture politely. It 作形式主语，不定式为真正主语。"
          ]}
        ],
        patterns: [
          {p:"Communication plays an increasingly important role in a global world.", cn:"在全球化的世界里，交流扮演着越来越重要的角色。", ex:"play a role in 四级写作常见模板。"},
          {p:"Learning about cultural differences helps avoid misunderstandings.", cn:"了解文化差异有助于避免误解。", ex:"动名词短语作主语，谓语用单数（helps）。"},
          {p:"We should respect customs that are different from our own.", cn:"我们应该尊重与自己不同的习俗。", ex:"that 引导定语从句修饰 customs。"}
        ]
      }
    ]
  },
  {
    id: "cet6", name: "大学英语六级 (CET-6)", group: "exam", desc: "六级高阶词汇·复杂句式，冲刺 550+",
    units: [
      {
        id: "tech", title: "主题单元 1", en: "Technology & Innovation 科技与创新",
        vocab: [
          {en:"innovation", ipa:"/ˌɪnəˈveɪʃn/", pos:"n.", zh:"创新"},
          {en:"algorithm", ipa:"/ˈælɡərɪðəm/", pos:"n.", zh:"算法"},
          {en:"autonomous", ipa:"/ɔːˈtɒnəməs/", pos:"adj.", zh:"自动的；自主的"},
          {en:"breakthrough", ipa:"/ˈbreɪkθruː/", pos:"n.", zh:"突破"},
          {en:"collaborate", ipa:"/kəˈlæbəreɪt/", pos:"v.", zh:"合作"},
          {en:"transform", ipa:"/trænsˈfɔːm/", pos:"v.", zh:"转变；改造"},
          {en:"sustainable", ipa:"/səˈsteɪnəbl/", pos:"adj.", zh:"可持续的"},
          {en:"substitute", ipa:"/ˈsʌbstɪtjuːt/", pos:"n./v.", zh:"替代品；替代"},
          {en:"prevail", ipa:"/prɪˈveɪl/", pos:"v.", zh:"盛行；获胜"},
          {en:"disrupt", ipa:"/dɪsˈrʌpt/", pos:"v.", zh:"颠覆；扰乱"}
        ],
        phrases: [
          {en:"keep abreast of", zh:"及时了解（最新情况）"},
          {en:"pave the way for", zh:"为……铺平道路"},
          {en:"give rise to", zh:"引起；导致"},
          {en:"in the long run", zh:"从长远来看"},
          {en:"at the forefront of", zh:"处于……的最前沿"}
        ],
        grammar: [
          {title:"倒装句", points:[
            "否定副词提前部分倒装：Never before has technology changed so fast.",
            "Only + 状语提前：Only through innovation can companies survive.",
            "So/Such 提前：So powerful is AI that it reshapes industries."
          ]},
          {title:"强调句", points:[
            "结构：It is/was + 被强调部分 + that/who + 其余部分。",
            "It is innovation that drives social progress.（去掉 It is...that 句子仍完整）"
          ]}
        ],
        patterns: [
          {p:"Never before have... done...", cn:"以前从未……", ex:"Never before have we witnessed such rapid change."},
          {p:"It is imperative that... (should) do", cn:"……是当务之急", ex:"It is imperative that regulations keep pace with technology."},
          {p:"... has become an integral part of...", cn:"……已成为……不可或缺的一部分", ex:"AI has become an integral part of daily life."}
        ]
      },
      {
        id: "econ", title: "主题单元 2", en: "Society & Economy 社会与经济",
        vocab: [
          {en:"economy", ipa:"/ɪˈkɒnəmi/", pos:"n.", zh:"经济"},
          {en:"inflation", ipa:"/ɪnˈfleɪʃn/", pos:"n.", zh:"通货膨胀"},
          {en:"entrepreneur", ipa:"/ˌɒntrəprəˈnɜː(r)/", pos:"n.", zh:"企业家"},
          {en:"investment", ipa:"/ɪnˈvestmənt/", pos:"n.", zh:"投资"},
          {en:"welfare", ipa:"/ˈwelfeə(r)/", pos:"n.", zh:"福利"},
          {en:"urban", ipa:"/ˈɜːbən/", pos:"adj.", zh:"城市的"},
          {en:"poverty", ipa:"/ˈpɒvəti/", pos:"n.", zh:"贫困"},
          {en:"reform", ipa:"/rɪˈfɔːm/", pos:"n./v.", zh:"改革"},
          {en:"stimulate", ipa:"/ˈstɪmjuleɪt/", pos:"v.", zh:"刺激；激励"},
          {en:"prosperity", ipa:"/prɒˈsperəti/", pos:"n.", zh:"繁荣"}
        ],
        phrases: [
          {en:"economic growth", zh:"经济增长"},
          {en:"the gap between rich and poor", zh:"贫富差距"},
          {en:"in terms of", zh:"就……而言"},
          {en:"a wide range of", zh:"各种各样的"},
          {en:"play a part in", zh:"在……中起作用"}
        ],
        grammar: [
          {title:"主语从句与主谓一致", points:[
            "What the government plans to do remains unclear. 主语从句作主语，谓语用单数。",
            "分词短语作主语按单数处理，并列结构按复数处理。"
          ]},
          {title:"分词状语", points:[
            "Having experienced the crisis, the economy began to recover. 完成式分词强调动作先后。",
            "分词的逻辑主语必须与主句一致，否则成垂悬分词。"
          ]}
        ],
        patterns: [
          {p:"The government has taken a series of measures to stimulate economic growth.", cn:"政府已采取一系列措施刺激经济增长。", ex:"take measures to do 采取措施做某事。"},
          {p:"It is imperative that the gap between rich and poor be narrowed.", cn:"缩小贫富差距是当务之急。", ex:"It is imperative that... (should) do 虚拟语气。"},
          {p:"Urbanization has become an integral part of economic development.", cn:"城市化已成为经济发展不可或缺的一部分。", ex:"an integral part of 不可或缺的一部分。"}
        ]
      }
    ]
  },
  {
    id: "kaoyan", name: "考研英语 (一/二)", group: "exam", desc: "考研阅读核心词·长难句·写作句型",
    units: [
      {
        id: "reading", title: "主题单元 1", en: "Reading Core 阅读核心词",
        vocab: [
          {en:"phenomenon", ipa:"/fəˈnɒmɪnən/", pos:"n.", zh:"现象（复数 phenomena）"},
          {en:"perspective", ipa:"/pəˈspektɪv/", pos:"n.", zh:"观点；视角"},
          {en:"advocate", ipa:"/ˈædvəkeɪt/", pos:"v./n.", zh:"提倡；拥护者"},
          {en:"comprehensive", ipa:"/ˌkɒmprɪˈhensɪv/", pos:"adj.", zh:"全面的；综合的"},
          {en:"controversy", ipa:"/ˈkɒntrəvɜːsi/", pos:"n.", zh:"争论；争议"},
          {en:"legislation", ipa:"/ˌledʒɪsˈleɪʃn/", pos:"n.", zh:"立法；法规"},
          {en:"priority", ipa:"/praɪˈɒrəti/", pos:"n.", zh:"优先事项"},
          {en:"hypothesis", ipa:"/haɪˈpɒθəsɪs/", pos:"n.", zh:"假设"},
          {en:"empirical", ipa:"/ɪmˈpɪrɪkl/", pos:"adj.", zh:"经验主义的；实证的"},
          {en:"undermine", ipa:"/ˌʌndəˈmaɪn/", pos:"v.", zh:"削弱；损害"}
        ],
        phrases: [
          {en:"point out", zh:"指出"},
          {en:"be concerned with", zh:"与……有关"},
          {en:"in favor of", zh:"支持；赞同"},
          {en:"as a result of", zh:"由于"},
          {en:"take... into account", zh:"把……考虑在内"}
        ],
        grammar: [
          {title:"长难句拆解三步法", points:[
            "① 找谓语动词，确定主句主干；② 识别从句引导词（that/which/while...）切分层次；③ 处理插入语与分词结构。",
            "例：What strikes the researcher, who has studied the field for years, is that the phenomenon remains unexplained.",
            "主干 = What strikes the researcher is that...；who 引导定语从句作插入。"
          ]},
          {title:"分词作状语", points:[
            " doing 表主动伴随，done 表被动：Judged by history, the policy was progressive.",
            "逻辑主语须与主句主语一致，否则为垂悬分词（考研改错高频）。"
          ]}
        ],
        patterns: [
          {p:"It is suggested that... (should) do", cn:"有人建议……", ex:"It is suggested that the legislation be revised."},
          {p:"... remains to be seen.", cn:"……仍有待观察", ex:"Whether the hypothesis holds remains to be seen."},
          {p:"What strikes... is that...", cn:"令……震惊的是……", ex:"主语从句开头，写作阅读双高分句型。"}
        ]
      },
      {
        id: "writing", title: "主题单元 2", en: "Writing Essentials 写作核心句型",
        vocab: [
          {en:"demonstrate", ipa:"/ˈdemənstreɪt/", pos:"v.", zh:"证明；演示"},
          {en:"emphasize", ipa:"/ˈemfəsaɪz/", pos:"v.", zh:"强调"},
          {en:"illustrate", ipa:"/ˈɪləstreɪt/", pos:"v.", zh:"说明；（举例）图示"},
          {en:"reflect", ipa:"/rɪˈflekt/", pos:"v.", zh:"反映；反思"},
          {en:"issue", ipa:"/ˈɪʃuː/", pos:"n.", zh:"议题；问题"},
          {en:"trend", ipa:"/trend/", pos:"n.", zh:"趋势"},
          {en:"consequence", ipa:"/ˈkɒnsɪkwəns/", pos:"n.", zh:"后果；结果"},
          {en:"inevitable", ipa:"/ɪnˈevɪtəbl/", pos:"adj.", zh:"不可避免的"},
          {en:"remarkable", ipa:"/rɪˈmɑːkəbl/", pos:"adj.", zh:"显著的"},
          {en:"significant", ipa:"/sɪɡˈnɪfɪkənt/", pos:"adj.", zh:"重要的；显著的"}
        ],
        phrases: [
          {en:"on account of", zh:"由于"},
          {en:"bear... in mind", zh:"把……记在心上"},
          {en:"attach importance to", zh:"重视"},
          {en:"in the absence of", zh:"在缺乏……的情况下"},
          {en:"to a large extent", zh:"在很大程度上"}
        ],
        grammar: [
          {title:"图表/图画作文描述句", points:[
            "As is vividly shown in the picture, ... 常用于开头。",
            "The number of... increased / decreased by X% from A to B. 描述数据变化。"
          ]},
          {title:"倒装与强调（加分句型）", points:[
            "Not only does the picture reflect..., but it also... Not only 提前用部分倒装。",
            "It is... that... 强调句可在写作中突出重点。"
          ]}
        ],
        patterns: [
          {p:"As is vividly portrayed in the cartoon, ...", cn:"正如漫画生动描绘的那样……", ex:"图画作文开头万能句。"},
          {p:"It is high time that we attached due importance to this trend.", cn:"现在是时候重视这一趋势了。", ex:"It is high time that + 过去式/should do。"},
          {p:"Only by recognizing the consequences can we avoid similar mistakes.", cn:"只有认识到后果，我们才能避免类似的错误。", ex:"Only + by 短语引起部分倒装。"}
        ]
      }
    ]
  }
];
