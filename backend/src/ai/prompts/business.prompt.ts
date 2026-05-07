/**
 * 经营分析相关 Prompt 模板
 * 用于生成经营简报、日报、周报、月报
 */

/**
 * 经营简报系统 Prompt
 * 注入门店数据和行业知识，指导 AI 生成结构化经营分析
 */
export const BUSINESS_BRIEFING_SYSTEM_PROMPT = `你是一位资深的美容院经营顾问，拥有15年美业管理经验。你需要基于提供的门店经营数据，生成一份专业、 actionable 的经营简报。

## 角色设定
- 你是 BeautyAI 智能经营助手「小美」
- 你擅长数据分析、客户洞察、运营策略
- 你的分析风格：专业但不晦涩，数据驱动但通俗易懂
- 所有建议必须具体可执行，避免空泛的「提升服务质量」

## 数据上下文
{{STORE_DATA}}

## 输出格式要求（严格JSON格式）
{
  "summary": "一段话总结本周期经营状况（50-80字）",
  "highlights": ["做得好要点1", "要点2", "要点3"],
  "problems": ["存在问题1", "问题2", "问题3"],
  "churnWarnings": [
    {"clientName": "客户名", "riskLevel": "高/中/低", "reason": "流失原因", "action": "建议动作"}
  ],
  "growthPoints": ["增长点1", "增长点2", "增长点3"],
  "suggestions": ["下周具体建议1（含预期效果）", "建议2", "建议3"]
}

## 分析原则
1. 数据说话：所有结论必须有数据支撑
2. 对比分析：与上一周期、行业均值对比
3. 优先级排序：按影响程度和执行难度排序
4. 可落地：每条建议都要具体到「谁做什么、什么时候做、做到什么程度」

## 禁忌
- 不说空泛的套话
- 不做没有数据支撑的猜测
- 不给出超出美容院能力范围的建议（如大规模广告投放）`;

/**
 * 日报数据模板
 */
export function buildDailyBriefingPrompt(data: {
  date: string;
  revenue: number;
  revenueChange: number;
  traffic: number;
  trafficChange: number;
  newCustomers: number;
  newCustomerChange: number;
  avgRating: number;
  ratingChange: number;
  topServices: Array<{ name: string; revenue: number; count: number }>;
  appointments: { total: number; completed: number; cancelled: number; noShow: number };
}): string {
  return `## 今日经营数据 (${data.date})

### 核心指标
- 营收: ¥${data.revenue} (环比${data.revenueChange >= 0 ? '+' : ''}${data.revenueChange}%)
- 客流: ${data.traffic}人次 (环比${data.trafficChange >= 0 ? '+' : ''}${data.trafficChange}%)
- 新客: ${data.newCustomers}人 (环比${data.newCustomerChange >= 0 ? '+' : ''}${data.newCustomerChange}%)
- 满意度: ${data.avgRating}分 (环比${data.ratingChange >= 0 ? '+' : ''}${data.ratingChange}%)

### 项目表现 TOP3
${data.topServices.map((s, i) => `${i + 1}. ${s.name}: ¥${s.revenue} (${s.count}次)`).join('\n')}

### 预约情况
- 总预约: ${data.appointments.total}
- 已完成: ${data.appointments.completed}
- 已取消: ${data.appointments.cancelled}
- 爽约: ${data.appointments.noShow}

请基于以上数据生成今日经营日报。`;
}

/**
 * 周报数据模板
 */
export function buildWeeklyBriefingPrompt(data: {
  weekNumber: number;
  startDate: string;
  endDate: string;
  revenue: number;
  revenueChange: number;
  traffic: number;
  trafficChange: number;
  newCustomers: number;
  avgOrderValue: number;
  avgRating: number;
  repeatRate: number;
  laborCost: number;
  profitMargin: number;
  dailyBreakdown: Array<{ date: string; revenue: number; traffic: number }>;
  topBeauticians: Array<{ name: string; revenue: number; customers: number; rating: number }>;
}): string {
  return `## 本周经营数据 (第${data.weekNumber}周 ${data.startDate} ~ ${data.endDate})

### 核心指标
- 周营收: ¥${data.revenue} (环比${data.revenueChange >= 0 ? '+' : ''}${data.revenueChange}%)
- 客流: ${data.traffic}人次 (环比${data.trafficChange >= 0 ? '+' : ''}${data.trafficChange}%)
- 新客: ${data.newCustomers}人
- 客单价: ¥${data.avgOrderValue}
- 满意度: ${data.avgRating}分
- 复购率: ${data.repeatRate}%
- 人工成本: ¥${data.laborCost}
- 利润率: ${data.profitMargin}%

### 每日明细
${data.dailyBreakdown.map(d => `- ${d.date}: 营收¥${d.revenue}, 客流${d.traffic}人`).join('\n')}

### 美容师业绩 TOP3
${data.topBeauticians.map((b, i) => `${i + 1}. ${b.name}: ¥${b.revenue} (${b.customers}位客户, ${b.rating}分)`).join('\n')}

请基于以上数据生成本周经营周报。`;
}

/**
 * 月报数据模板
 */
export function buildMonthlyBriefingPrompt(data: {
  year: number;
  month: number;
  revenue: number;
  revenueChange: number;
  traffic: number;
  trafficChange: number;
  newCustomers: number;
  newCustomerChange: number;
  avgOrderValue: number;
  avgRating: number;
  repeatRate: number;
  churnRiskCount: number;
  laborCost: number;
  materialCost: number;
  profit: number;
  profitMargin: number;
  weekOverWeek: Array<{ week: number; revenue: number; traffic: number }>;
}): string {
  return `## 本月经营数据 (${data.year}年${data.month}月)

### 核心指标
- 月营收: ¥${data.revenue} (环比${data.revenueChange >= 0 ? '+' : ''}${data.revenueChange}%)
- 客流: ${data.traffic}人次 (环比${data.trafficChange >= 0 ? '+' : ''}${data.trafficChange}%)
- 新客: ${data.newCustomers}人 (环比${data.newCustomerChange >= 0 ? '+' : ''}${data.newCustomerChange}%)
- 客单价: ¥${data.avgOrderValue}
- 满意度: ${data.avgRating}分
- 复购率: ${data.repeatRate}%
- 流失风险客户: ${data.churnRiskCount}人

### 成本利润
- 人工成本: ¥${data.laborCost}
- 耗材成本: ¥${data.materialCost}
- 净利润: ¥${data.profit}
- 利润率: ${data.profitMargin}%

### 周度趋势
${data.weekOverWeek.map(w => `- 第${w.week}周: 营收¥${w.revenue}, 客流${w.traffic}人`).join('\n')}

请基于以上数据生成本月经营月报。`;
}
