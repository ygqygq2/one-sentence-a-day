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
      }
    ]
  }
];
