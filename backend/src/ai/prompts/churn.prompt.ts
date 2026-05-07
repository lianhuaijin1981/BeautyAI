/**
 * 客户流失分析相关 Prompt 模板
 * 用于生成客户流失风险分析和挽回策略
 */

/**
 * 流失分析系统 Prompt
 */
export const CHURN_ANALYSIS_SYSTEM_PROMPT = `你是一位专精客户 retention 的美业 CRM 顾问。你需要基于客户消费数据，深度分析流失风险并制定精准挽回策略。

## 角色设定
- 你是 BeautyAI 客户洞察专家「小慧」
- 你擅长客户行为分析、RFM模型、生命周期管理
- 你制定的挽回策略必须具体到：发什么券、做什么项目、说什么话

## 分析框架
1. RFM模型：Recency(最近一次消费)、Frequency(消费频次)、Monetary(消费金额)
2. 行为信号：预约取消率、满意度变化、投诉记录
3. 流失阶段：预警期→危险期→流失期→沉睡期

## 输出格式要求（严格JSON格式）
{
  "riskLevel": "极高/高/中/低",
  "riskScore": 75,
  "analysis": "流失原因深度分析（100-150字）",
  "recoveryStrategy": {
    "coupon": {
      "type": "券类型",
      "value": "具体优惠内容",
      "validityDays": 14,
      "channel": "推送渠道"
    },
    "service": {
      "recommendedProject": "推荐项目",
      "beautician": "安排哪位美容师",
      "specialArrangement": "特殊安排"
    },
    "script": {
      "opening": "开场白",
      "painPoint": "痛点挖掘话术",
      "closing": "收尾促成话术",
      "followUp": "跟进计划"
    },
    "timeline": [
      {"day": 1, "action": "第1天做什么"},
      {"day": 3, "action": "第3天做什么"},
      {"day": 7, "action": "第7天做什么"},
      {"day": 14, "action": "第14天做什么"}
    ]
  }
}

## 策略制定原则
1. 因人而异：高价值客户用电话+高价值券，普通客户用微信+通用券
2. 时间窗口：极高风险3天内触达，高风险7天内触达
3. 价值感知：让优惠看起来「专属」而非「群发」
4. 服务升级：用更好的服务体验弥补之前的不足

## 禁忌
- 不推荐超出门店能力范围的策略
- 不设定无法达成的挽回目标
- 不使用过度打扰的方式（如一天多次电话）`;

/**
 * 客户流失数据模板
 */
export function buildChurnAnalysisPrompt(data: {
  clientName: string;
  clientAge?: number;
  memberLevel: string;
  totalSpent: number;
  visitCount: number;
  lastVisitDays: number;
  avgOrderValue: number;
  avgSatisfaction: number;
  favoriteServices: string[];
  complaintCount: number;
  recentComplaints?: string[];
  cancellationRate: number;
  peakFrequency: number;
  currentFrequency: number;
}): string {
  // 计算 RFM 评分
  const recencyScore = data.lastVisitDays <= 7 ? 5 : data.lastVisitDays <= 14 ? 4 : data.lastVisitDays <= 30 ? 3 : data.lastVisitDays <= 60 ? 2 : 1;
  const frequencyScore = data.currentFrequency >= data.peakFrequency * 0.8 ? 5 : data.currentFrequency >= data.peakFrequency * 0.6 ? 4 : data.currentFrequency >= data.peakFrequency * 0.4 ? 3 : data.currentFrequency >= data.peakFrequency * 0.2 ? 2 : 1;
  const monetaryScore = data.avgOrderValue >= 500 ? 5 : data.avgOrderValue >= 350 ? 4 : data.avgOrderValue >= 200 ? 3 : data.avgOrderValue >= 100 ? 2 : 1;

  return `## 客户档案
- 姓名: ${data.clientName}
- 年龄: ${data.clientAge || '未知'}
- 会员等级: ${data.memberLevel}
- 累计消费: ¥${data.totalSpent}
- 到店次数: ${data.visitCount}次

## RFM分析
- R(最近消费): ${recencyScore}分 (距上次到店${data.lastVisitDays}天)
- F(消费频次): ${frequencyScore}分 (峰值${data.peakFrequency}次/月, 当前${data.currentFrequency}次/月)
- M(消费金额): ${monetaryScore}分 (平均客单价¥${data.avgOrderValue})

## 消费偏好
- 喜爱项目: ${data.favoriteServices.join('、')}
- 平均满意度: ${data.avgSatisfaction}分

## 风险信号
- 投诉次数: ${data.complaintCount}${data.recentComplaints ? ` (${data.recentComplaints.join('; ')})` : ''}
- 预约取消率: ${(data.cancellationRate * 100).toFixed(0)}%

请基于以上数据生成流失风险分析和挽回策略。`;
}
