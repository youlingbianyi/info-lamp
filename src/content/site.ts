export const site = {
  name: "前路灯",
  nameEn: "Path Lamp",
  tagline: "先点亮一盏灯，再照亮下一个人。",
  description:
    "农村大学生出身，走过择校、专业、行业、公司的弯路后，我把真实经历放在这里。你也可以按模板分享——分享之后，就能看见别人点亮的灯。",
  videoCta: "视频简介里的链接，就是这里。",
  contactEmail: "", // 可填你的投稿邮箱，例如 story@example.com
};

export const purpose = {
  title: "为什么做前路灯",
  paragraphs: [
    "我是农村出来的大学生。一路上要做很多选择：考哪所学校、读什么专业、进哪个行业、去哪家公司。每一个看起来只是“填个志愿”“签个约”的瞬间，错了，可能要用好多年才能纠回来。",
    "信息差在这种地方最伤人。城里同学有人可问，行业里有人带路；更多人只能靠短视频标题和别人滤过后的成功学。真正关键的细节——工资怎么谈、转行要补什么、哪些坑不能踩——往往散落在各人嘴里，进不了公开场。",
    "我后来转行做成了测试工程师。不是因为我多聪明，是因为终于撞上了几盏“灯”：有人口头跟我说了真话。我想把这件事做成一个固定地方：先把我的经历摊开建立信任，再请各行各业的人按模板留下一手信息。你点亮一盏，也能看见别人的灯——这样转行、择业、看清社会，会容易一点。",
  ],
  principles: [
    "先分享，再索取：你留下真实经历，才能看到更完整的他人故事。",
    "先选侧重点，再填固定项；选填项按你有的经历勾选，不必全写。",
    "先审后发。匿名可以，造谣、攻击、广告不行。",
    "这里不是成功学秀场，是“社会真实样子”的便签本。",
  ],
};

export const founderStory = {
  title: "我的故事：从农村大学生到测试工程师",
  subtitle: "先把灯点在自己脚下",
  badge: "站长经历 · 可对照模板阅读",
  sections: [
    {
      heading: "出身与起点",
      body: "我从农村走到大学。家里没有现成的行业人脉，很多选择只能自己摸。那时候最缺的不是励志，而是有人告诉我：这个专业就业大概什么样、这家公司培训期坑在哪、转行测试到底要会什么。",
    },
    {
      heading: "那些需要好多年才能纠的错",
      body: "择校、选专业、选行业、选公司——我都走过弯路。有些决定当时觉得“先就业再说”，后来才发现：方向错了，努力会变成原地耗时间。一个错误选择，真的可能要用好几年工资、自信和机会成本去还。",
    },
    {
      heading: "转行测试工程师",
      body: "后来我转行做了测试工程师。过程里补过基础、投过很多简历、也踩过“培训班话术”和“岗位名不符”的坑。能转成，离不开几条具体信息：岗位真实要求、作品/项目怎么准备、面试常问什么、什么阶段该放弃什么机会。这些，才是我想公开沉淀下来的东西。",
    },
    {
      heading: "我想请你一起做的事",
      body: "如果你也在某个行业有一手经历——成功或失败都值得——请按旁边的模板写下来。你点亮一盏灯之后，就能看见其他人的分享。我们不一定能替谁做决定，但可以让下一个人少走几年弯路。",
    },
  ],
  facts: [
    { label: "起点", value: "农村大学生" },
    { label: "现在", value: "测试工程师" },
    { label: "主题", value: "择校 / 专业 / 行业 / 公司 / 转行" },
  ],
};

export type TemplateId =
  | "career-switch"
  | "school"
  | "major"
  | "industry"
  | "company";

export type FieldDef = {
  key: string;
  label: string;
  placeholder?: string;
  hint?: string;
  required?: boolean;
  multiline?: boolean;
};

/** 所有人共用的固定项（必填） */
export const commonRequiredFields: FieldDef[] = [
  {
    key: "title",
    label: "标题",
    required: true,
    placeholder: "一句话概括你这次分享的重点",
  },
  {
    key: "industry",
    label: "相关行业 / 岗位",
    required: true,
    placeholder: "例如：测试工程师 / 教培 / 制造业 / 在读",
    hint: "方便别人按行业筛选",
  },
  {
    key: "oneTruth",
    label: "一句真话（给后来者）",
    required: true,
    multiline: true,
    placeholder: "可以泼冷水。例如：别信培训班包就业；或：先搞清加班费怎么算再签。",
    hint: "这是整篇里最值钱的一句，必填",
  },
];

/** 所有人共用的选填项（默认折叠，可勾选展开） */
export const commonOptionalFields: FieldDef[] = [
  {
    key: "name",
    label: "怎么称呼",
    placeholder: "昵称或真名（选匿名则前台不展示）",
  },
  {
    key: "city",
    label: "城市 / 地区",
    placeholder: "可写大概，如：二线南方 / 县域",
  },
  {
    key: "years",
    label: "年限说明",
    placeholder: "例如：从业 3 年 / 转行第 2 年 / 大三",
  },
  {
    key: "freeNote",
    label: "补充自由叙述",
    multiline: true,
    placeholder: "模板装不下的细节、时间线、情绪，写在这里",
  },
];

export type Template = {
  id: TemplateId;
  title: string;
  shortTitle: string;
  subtitle: string;
  /** 该侧重点下的固定必填 */
  requiredFields: FieldDef[];
  /** 该侧重点下的选填（勾选后才出现） */
  optionalFields: FieldDef[];
};

export const templates: Template[] = [
  {
    id: "career-switch",
    title: "转行经历",
    shortTitle: "转行",
    subtitle: "换行业 / 换岗位 / 跨行求职",
    requiredFields: [
      {
        key: "fromRole",
        label: "转行前",
        required: true,
        placeholder: "原行业 / 岗位",
      },
      {
        key: "toRole",
        label: "转行后",
        required: true,
        placeholder: "新行业 / 岗位",
      },
      {
        key: "whySwitch",
        label: "为什么转（导火索）",
        required: true,
        multiline: true,
        placeholder: "收入、兴趣、城市、健康、家庭……真实原因即可",
      },
    ],
    optionalFields: [
      {
        key: "duration",
        label: "准备了多久",
        placeholder: "例如：边工作边准备 8 个月",
      },
      {
        key: "uselessEffort",
        label: "哪些准备其实没用",
        multiline: true,
        placeholder: "证书、培训班、盲目刷题……",
      },
      {
        key: "howGotOffer",
        label: "第一份新工作怎么拿到的",
        multiline: true,
      },
      {
        key: "salaryGap",
        label: "薪资 vs 预期",
        placeholder: "可写区间或“低了约 X%”",
      },
      {
        key: "checkAgain",
        label: "若重来会提前查清的三件事",
        multiline: true,
      },
    ],
  },
  {
    id: "school",
    title: "择校 / 升学",
    shortTitle: "学校",
    subtitle: "高考志愿、专升本、考研、出国",
    requiredFields: [
      {
        key: "schoolName",
        label: "学校（可模糊）",
        required: true,
        placeholder: "例如：某省属一本 / 某双非",
      },
      {
        key: "whySchool",
        label: "为什么选它",
        required: true,
        multiline: true,
        placeholder: "分数、家人、老师、城市、专业……",
      },
      {
        key: "expectationGap",
        label: "入学后和想象差最大的一点",
        required: true,
        multiline: true,
      },
    ],
    optionalFields: [
      {
        key: "scoreBand",
        label: "分数 / 层级（可模糊）",
        placeholder: "例如：超一本线不多 / 二本中上",
      },
      {
        key: "realResource",
        label: "学校真正有用的资源",
        multiline: true,
      },
      {
        key: "missingResource",
        label: "宣传有、实际没有的",
        multiline: true,
      },
      {
        key: "rechoose",
        label: "若重填志愿会怎么选",
        multiline: true,
      },
    ],
  },
  {
    id: "major",
    title: "选专业",
    shortTitle: "专业",
    subtitle: "大学专业、转专业、第二学位",
    requiredFields: [
      {
        key: "majorName",
        label: "专业名称",
        required: true,
        placeholder: "例如：工商管理 / 软件工程",
      },
      {
        key: "whyMajor",
        label: "当时为什么选",
        required: true,
        multiline: true,
        placeholder: "好就业？好考？父母意愿？名字好听？",
      },
      {
        key: "biggestPitfall",
        label: "这个专业最容易踩的坑",
        required: true,
        multiline: true,
      },
    ],
    optionalFields: [
      {
        key: "courseVsJob",
        label: "课程 / 实习 / 就业分别什么体验",
        multiline: true,
      },
      {
        key: "classmatePath",
        label: "同学大多去了哪（vs 招生宣传）",
        multiline: true,
      },
      {
        key: "whoFits",
        label: "什么性格适合 / 不适合",
        multiline: true,
      },
    ],
  },
  {
    id: "industry",
    title: "选行业",
    shortTitle: "行业",
    subtitle: "毕业选赛道、考虑换赛道",
    requiredFields: [
      {
        key: "industryName",
        label: "行业名称",
        required: true,
        placeholder: "例如：互联网测试 / 新能源销售",
      },
      {
        key: "realityCheck",
        label: "外人不知道的真实一面",
        required: true,
        multiline: true,
        placeholder: "强度、收入结构、上升空间、淘汰节奏……",
      },
      {
        key: "jdVsReal",
        label: "招聘话术 vs 实际差别",
        required: true,
        multiline: true,
      },
    ],
    optionalFields: [
      {
        key: "entryBarrier",
        label: "进门前要具备什么",
        multiline: true,
      },
      {
        key: "firstYearPain",
        label: "进门第一年最痛苦的是什么",
        multiline: true,
      },
      {
        key: "worthEntering",
        label: "还值得新人进来吗（分情况）",
        multiline: true,
      },
      {
        key: "misconception",
        label: "外人最大的误解",
        multiline: true,
      },
    ],
  },
  {
    id: "company",
    title: "选公司 / 第一份工作",
    shortTitle: "公司",
    subtitle: "校招、社招、实习转正",
    requiredFields: [
      {
        key: "companyAlias",
        label: "公司（可匿名）",
        required: true,
        placeholder: "例如：某外包 / 某本地国企 / 某大厂事业部",
      },
      {
        key: "roleName",
        label: "岗位",
        required: true,
        placeholder: "岗位名称",
      },
      {
        key: "interviewVsJob",
        label: "面试承诺 vs 入职落差",
        required: true,
        multiline: true,
      },
    ],
    optionalFields: [
      {
        key: "probationTrap",
        label: "培训期 / 试用期坑点",
        multiline: true,
      },
      {
        key: "leaveOrStay",
        label: "留下或离开的真实原因",
        multiline: true,
      },
      {
        key: "reOffer",
        label: "若重选 offer，排序标准会怎么改",
        multiline: true,
      },
      {
        key: "companySizeCity",
        label: "规模与城市",
        placeholder: "例如：500 人左右 · 杭州",
      },
    ],
  },
];

export const seedStories = [
  {
    id: "seed-founder",
    name: "站长",
    industry: "互联网 / 测试",
    topic: "career-switch" as TemplateId,
    title: "农村大学生转行测试：我用几年才搞懂的信息",
    summary:
      "择校和专业没有人指路；转行测试时最有用的不是鸡汤，而是岗位真实要求与避坑细节。",
    body: `我是农村大学生，后来转行做了测试工程师。

择校、专业、第一份工作，我都有过后悔。那时候没有可靠的信息源，短视频很热闹，但很少有人把“工资结构、加班、培训班水分、简历该写什么”说清楚。

转行时我补了基础、做了练习项目、也面试挂过不少。回头看，真正值钱的是这些具体信息：
1）岗位 JD 里哪些是空话；
2）作品集最小可交付是什么；
3）哪些公司名字好听但不适合新人；
4）什么时候该接受 offer，什么时候该再等一轮。

我把前路灯做出来，是想让后来的人少用“好几年”去还一次错误选择的债。如果你也有一手经历，请按模板写下来——你点亮之后，也能看见别人的灯。`,
    city: "未填写",
    years: "已转行",
    anonymous: false,
    status: "approved" as const,
    createdAt: "2026-03-15T00:00:00.000Z",
    honestyConfirmed: true,
    trustLevel: "founder" as const,
    emailVerified: true,
    reportCount: 0,
  },
];

export const disclaimer = {
  title: "内容说明与免责",
  bullets: [
    "本站内容多为个人亲身经历陈述，经人工审核后公开，但不构成就业、转行、择校或投资建议。",
    "我们会做合理审核与标注可信度，不对每一条事实做司法级鉴定；请结合多方信息自行判断。",
    "禁止泄露他人隐私、虚构经历骗取信任、广告引流与人身攻击；违规内容将被下架。",
    "匿名可投，但会标注「未验证」；验证邮箱或经站长核对的内容会显示对应可信度标签。",
  ],
};

/** 侧栏目录 */
export const tocItems = [
  { id: "top", label: "前路" },
  { id: "purpose", label: "初衷" },
  { id: "story", label: "我的故事" },
  { id: "templates", label: "模板" },
  { id: "share", label: "点亮" },
  { id: "lamps", label: "他人的灯" },
  { id: "disclaimer", label: "免责" },
] as const;
