// AI Business Overview - 6 Metric Cards
export interface MetricCard {
  id: string;
  label: string;
  value: string;
  numericValue: number;
  prefix?: string;
  suffix?: string;
  yoy: string;
  yoyPositive: boolean; // true = good (green), false = bad (red)
  benchmark: string;
  benchmarkBetter: boolean; // true = above benchmark (green arrow)
  aiComment: string;
}

export const metricCards: MetricCard[] = [
  {
    id: 'revenue',
    label: '营收',
    value: '¥128,500',
    numericValue: 128500,
    prefix: '¥',
    yoy: '+12.3%',
    yoyPositive: true,
    benchmark: '行业均值: ¥96,000',
    benchmarkBetter: true,
    aiComment: '本月营收表现优秀，护肤项目贡献显著',
  },
  {
    id: 'traffic',
    label: '到店客流',
    value: '186人',
    numericValue: 186,
    suffix: '人',
    yoy: '+8.5%',
    yoyPositive: true,
    benchmark: '行业均值: 142人',
    benchmarkBetter: true,
    aiComment: '客流稳步增长，周末高峰时段建议增加人手',
  },
  {
    id: 'newCustomers',
    label: '新客数',
    value: '24人',
    numericValue: 24,
    suffix: '人',
    yoy: '+15.2%',
    yoyPositive: true,
    benchmark: '行业均值: 18人',
    benchmarkBetter: true,
    aiComment: '新客获取效率高于同业，建议优化转化漏斗',
  },
  {
    id: 'repurchaseRate',
    label: '复购率',
    value: '68%',
    numericValue: 68,
    suffix: '%',
    yoy: '+3.1%',
    yoyPositive: true,
    benchmark: '行业均值: 61%',
    benchmarkBetter: true,
    aiComment: '老客复购率良好，可尝试会员积分激励',
  },
  {
    id: 'laborCost',
    label: '人力成本占比',
    value: '32%',
    numericValue: 32,
    suffix: '%',
    yoy: '-2.1%',
    yoyPositive: true, // lower is good
    benchmark: '行业均值: 38%',
    benchmarkBetter: true, // lower than benchmark is good
    aiComment: '人力成本占比控制得当，人效有提升空间',
  },
  {
    id: 'satisfaction',
    label: '客户满意度',
    value: '4.8分',
    numericValue: 4.8,
    suffix: '分',
    yoy: '+0.2',
    yoyPositive: true,
    benchmark: '行业均值: 4.5',
    benchmarkBetter: true,
    aiComment: '客户满意度领先同业，保持服务标准',
  },
];

// Traffic trend data (last 30 days)
export const trafficTrendData = [
  { date: '2/15', value: 120 },
  { date: '2/18', value: 145 },
  { date: '2/21', value: 138 },
  { date: '2/24', value: 162 },
  { date: '2/27', value: 155 },
  { date: '3/01', value: 170 },
  { date: '3/04', value: 158 },
  { date: '3/07', value: 182 },
  { date: '3/10', value: 175 },
  { date: '3/13', value: 186 },
];

// Revenue structure pie chart data
export const revenueStructureData = [
  { name: '护肤项目', value: 42, color: '#7A8BFF' },
  { name: '美甲项目', value: 23, color: '#F72585' },
  { name: '养生项目', value: 18, color: '#4ECDC4' },
  { name: '美睫项目', value: 10, color: '#B76CFD' },
  { name: '其他', value: 7, color: '#FFB347' },
];

// Beautician efficiency ranking
export const beauticianEfficiencyData = [
  { name: '小陈', revenue: 28500, orders: 56 },
  { name: '小李', revenue: 26200, orders: 52 },
  { name: '小王', revenue: 24100, orders: 48 },
  { name: '小张', revenue: 21800, orders: 44 },
  { name: '小赵', revenue: 18900, orders: 38 },
];

// AI Smart Warnings
export interface Warning {
  id: string;
  level: 'red' | 'yellow';
  label: string;
  title: string;
  content: string;
  reason: string;
  actions: string[];
}

export const warnings: Warning[] = [
  {
    id: 'w1',
    level: 'red',
    label: '红标 · 业绩下滑',
    title: '本周业绩较上周下降 8.3%',
    content: '本周业绩较上周下降 8.3%，主要原因是周末预约量减少',
    reason: '数据显示本周六、日预约量分别下降 15% 和 22%，与周边竞品推出限时活动有关',
    actions: [
      '推出周末专属优惠套餐，激活沉睡客户',
      '增加周末热门时段美容师排班',
      '分析竞品活动内容，制定差异化策略',
    ],
  },
  {
    id: 'w2',
    level: 'yellow',
    label: '黄标 · 资源闲置',
    title: '热门项目人手不足',
    content: '热门项目人手不足，周末高峰时段 3 位客户等待超过 30 分钟',
    reason: '周末护肤师排班为 2 人，但高峰时段需求量为 4 人，存在明显缺口',
    actions: [
      '调整周末护肤师排班至 3-4 人',
      '引导客户预约非高峰时段，提供时段优惠',
      '临时聘请兼职美容师补充人力',
    ],
  },
];

// AI Business Briefing
export interface Briefing {
  id: string;
  title: string;
  date: string;
  points: string[];
  linkText: string;
}

export const briefings: Briefing[] = [
  {
    id: 'b1',
    title: '今日经营简报',
    date: '2024 年 3 月 15 日',
    points: [
      '今日预约量 32 单，较昨日 +12%',
      '新客 3 人，老客复购 8 人',
      '美容师人均服务 4 单，效率良好',
    ],
    linkText: '查看详情 →',
  },
  {
    id: 'b2',
    title: '本周经营简报',
    date: '3 月 9 日 - 3 月 15 日',
    points: [
      '本周营收 ¥28,600，完成目标 105%',
      '护肤项目占比 42%，环比增长 15%',
      '客户满意度 4.8 分，领先同业',
    ],
    linkText: '查看详情 →',
  },
  {
    id: 'b3',
    title: '本月经营白皮书',
    date: '2024 年 3 月',
    points: [
      '本月做得好的点：新客获取效率提升 15%',
      '存在问题：美甲项目占比下降 5%',
      '下周建议：推出美甲+护肤组合套餐',
    ],
    linkText: '导出 PDF →',
  },
];

// Customer Churn Warning
export interface ChurnCustomer {
  id: string;
  name: string;
  avatar: string;
  lastVisit: string;
  frequency: string;
  satisfaction: number;
  tag: string;
  tagColor: 'red' | 'yellow' | 'blue';
  strategy: string;
}

export const churnCustomers: ChurnCustomer[] = [
  {
    id: 'c1',
    name: '张女士',
    avatar: '张',
    lastVisit: '35 天前',
    frequency: '2.3次/月',
    satisfaction: 3.2,
    tag: '谨慎挽留',
    tagColor: 'red',
    strategy: '发送 5 折专属护理券 + 提供免费皮肤检测 + 回访话术："张姐，我们新到了一款适合您肤质的精华，想邀请您来体验"',
  },
  {
    id: 'c2',
    name: '李女士',
    avatar: '李',
    lastVisit: '21 天前',
    frequency: '1.8次/月',
    satisfaction: 4.1,
    tag: '重点维护',
    tagColor: 'yellow',
    strategy: '发送会员日 8 折券 + 推荐新到养生项目 + 回访话术："李姐，您上次的面部护理效果很好，我们推出了配套的颈部护理"',
  },
  {
    id: 'c3',
    name: '王女士',
    avatar: '王',
    lastVisit: '60 天前',
    frequency: '0.8次/月',
    satisfaction: 4.5,
    tag: '沉睡激活',
    tagColor: 'blue',
    strategy: '发送新客体验价 3 折券 + 邀请参加 VIP 品鉴会 + 回访话术："王女士，好久不见，我们为您准备了专属的回归礼遇"',
  },
];

// Industry Benchmarking
export interface Benchmark {
  metric: string;
  storeValue: string;
  industryValue: string;
  better: boolean; // true = store better
}

export const benchmarks: Benchmark[] = [
  { metric: '客单价', storeValue: '¥286', industryValue: '¥245', better: true },
  { metric: '复购率', storeValue: '68%', industryValue: '61%', better: true },
  { metric: '客户满意度', storeValue: '4.8', industryValue: '4.5', better: true },
  { metric: '人力成本占比', storeValue: '32%', industryValue: '38%', better: true },
  { metric: '新客转化率', storeValue: '22%', industryValue: '28%', better: false },
];

// Competitor activities
export interface CompetitorActivity {
  id: string;
  competitor: string;
  content: string;
}

export const competitorActivities: CompetitorActivity[] = [
  {
    id: 'comp1',
    competitor: '竞品 A',
    content: '推出春季焕肤套餐，原价 888 现 688，活动持续至月底',
  },
  {
    id: 'comp2',
    competitor: '竞品 B',
    content: '新增微针项目，定价 1280，由资深美容师操作',
  },
  {
    id: 'comp3',
    competitor: '竞品 C',
    content: '会员充值满 1000 送 200，额外赠送一次面部护理',
  },
];

// AI Competitive Strategy
export const competitiveStrategy = {
  conclusion: '建议推出差异化组合套餐，避开竞品价格战',
  reason: '竞品均在护肤项目降价，但美甲和养生项目未受波及',
  actions: [
    '推出"美甲+护肤"组合套餐，定价 799（原价 968）',
    '养生项目推出"买三送一"活动',
    '针对老客推出"专属定制护理"高端服务',
  ],
};

// AI Q&A Chat
export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content?: string;
  conclusion?: string;
  reason?: string;
  actions?: string[];
}

export const presetQuestions = [
  '本月业绩为什么下滑？',
  '怎么提高老客复购率？',
  '美容师排班怎么优化？',
  '耗材成本怎么降？',
];

export const chatHistory: ChatMessage[] = [
  {
    id: 'm1',
    role: 'user',
    content: '本月业绩为什么下滑？',
  },
  {
    id: 'm2',
    role: 'ai',
    conclusion: '本月业绩下滑主要受周末预约量下降影响。',
    reason: '数据显示本月周末预约量较上月下降 18%，主要原因是周边 2 家竞品推出限时活动分流了客户。',
    actions: [
      '推出周末专属"闺蜜同行"优惠，两人同行第二人半价',
      '增加周末热门时段美容师排班至 4 人',
      '针对沉睡客户推送"回归礼遇"专属券',
    ],
  },
  {
    id: 'm3',
    role: 'user',
    content: '怎么提高老客复购率？',
  },
  {
    id: 'm4',
    role: 'ai',
    conclusion: '老客复购率有 5-8% 的提升空间，关键在于精准触达和个性化服务。',
    reason: '当前复购率为 68%，但沉睡客户（60 天未消费）占比 15%，这部分客户转化潜力最大。',
    actions: [
      '建立客户分层体系，针对不同层级推送差异化优惠',
      '推出"会员积分商城"，消费积分可兑换护理项目',
      '每月举办"会员专属体验日"，增强客户粘性',
    ],
  },
];

// Decision Tracking
export interface Decision {
  id: string;
  title: string;
  source: string;
  progress: number;
  progressColor: string;
  steps: string[];
  completedSteps: number;
  effectText: string;
  actionText: string;
}

export const decisions: Decision[] = [
  {
    id: 'd1',
    title: '推出周末"闺蜜同行"优惠',
    source: 'AI 业绩下滑预警 → 策略推荐',
    progress: 75,
    progressColor: '#7A8BFF',
    steps: ['已创建活动', '已推送至管理员', '已配置优惠券', '待上线推广'],
    completedSteps: 3,
    effectText: '预计周末客流量提升 15-20%',
    actionText: '查看详情',
  },
  {
    id: 'd2',
    title: '调整周末护肤师排班至 4 人',
    source: 'AI 人手不足预警 → 策略推荐',
    progress: 100,
    progressColor: '#22C55E',
    steps: ['已调整排班', '已通知美容师', '已完成'],
    completedSteps: 3,
    effectText: '客户平均等待时间从 32 分钟降至 12 分钟',
    actionText: '决策复盘',
  },
  {
    id: 'd3',
    title: '推出美甲+护肤组合套餐',
    source: 'AI 竞品分析 → 策略推荐',
    progress: 30,
    progressColor: '#FFB347',
    steps: ['已设计套餐方案', '待定价审批', '待上线'],
    completedSteps: 1,
    effectText: '预计美甲项目营收占比提升 8-10%',
    actionText: '催促审批',
  },
];

// Bottom nav items
export const bottomNavItems = [
  { label: '经营总览', icon: 'BarChart3', active: true },
  { label: 'AI 智能分析', icon: 'Brain', active: false },
  { label: '行业对标', icon: 'Target', active: false },
  { label: '我的', icon: 'User', active: false },
];

// AI Summary below charts
export const chartAISummary =
  '本月护肤项目贡献了 42% 的营收，环比增长 15%，建议增加热门时段的护肤师排班。美甲项目占比下降 5%，建议推出美甲+护肤组合套餐。';

// Project revenue share data
export const projectRevenueData = [
  { name: '面部护理', value: 42000 },
  { name: '美甲美睫', value: 28000 },
  { name: '身体养生', value: 22000 },
  { name: '其他', value: 8000 },
];
