import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * AI 消息角色
 */
export type AiMessageRole = 'system' | 'user' | 'assistant';

/**
 * AI 消息
 */
export interface AiMessage {
  role: AiMessageRole;
  content: string;
}

/**
 * AI 完成选项
 */
export interface AiCompletionOptions {
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  model?: string;
}

/**
 * AI 完成响应
 */
export interface AiCompletionResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model?: string;
  finishReason?: string;
}

/**
 * AI Provider 抽象层
 * 支持多 provider 切换（通义千问、文心一言、智谱）
 * 支持模拟模式（无 API key 时返回高质量 mock 数据）
 *
 * 环境变量:
 *   AI_PROVIDER=tongyi|wenxin|zhipu|mock
 *   AI_API_KEY=your_api_key
 *   AI_API_ENDPOINT=custom_endpoint (可选)
 *   AI_MODEL=custom_model (可选)
 */
@Injectable()
export class AiProvider {
  private readonly logger = new Logger(AiProvider.name);
  private readonly provider: string;
  private readonly apiKey: string;
  private readonly apiEndpoint: string;
  private readonly defaultModel: string;
  private readonly isMock: boolean;

  constructor(private readonly configService: ConfigService) {
    this.provider = this.configService.get<string>('AI_PROVIDER') || 'mock';
    this.apiKey = this.configService.get<string>('AI_API_KEY') || '';
    this.apiEndpoint = this.configService.get<string>('AI_API_ENDPOINT') || '';
    this.defaultModel = this.configService.get<string>('AI_MODEL') || this.getDefaultModel();
    this.isMock = this.provider === 'mock' || !this.apiKey;

    if (this.isMock) {
      this.logger.warn('⚠️ AI Provider 运行在【模拟模式】，将返回 mock 数据');
    } else {
      this.logger.log(`AI Provider 使用: ${this.provider}, model: ${this.defaultModel}`);
    }
  }

  /**
   * 统一聊天完成接口
   * @param messages - 消息列表（包含 system prompt 和对话历史）
   * @param options - 可选参数（temperature, maxTokens 等）
   */
  async chatCompletion(
    messages: AiMessage[],
    options?: AiCompletionOptions,
  ): Promise<AiCompletionResponse> {
    if (this.isMock) {
      return this.mockCompletion(messages, options);
    }

    switch (this.provider) {
      case 'tongyi':
        return this.callTongyi(messages, options);
      case 'wenxin':
        return this.callWenxin(messages, options);
      case 'zhipu':
        return this.callZhipu(messages, options);
      default:
        return this.mockCompletion(messages, options);
    }
  }

  /**
   * 流式聊天完成
   * @param messages - 消息列表
   * @param options - 可选参数
   * @returns 异步生成器，逐字返回内容
   */
  async *streamCompletion(
    messages: AiMessage[],
    options?: AiCompletionOptions,
  ): AsyncGenerator<string, void, unknown> {
    if (this.isMock) {
      yield* this.mockStreamCompletion(messages, options);
      return;
    }

    // 流式调用由具体 provider 实现
    switch (this.provider) {
      case 'tongyi':
        yield* this.streamTongyi(messages, options);
        break;
      case 'wenxin':
        yield* this.streamWenxin(messages, options);
        break;
      case 'zhipu':
        yield* this.streamZhipu(messages, options);
        break;
      default:
        yield* this.mockStreamCompletion(messages, options);
    }
  }

  // ==================== 模拟模式 ====================

  private async mockCompletion(
    messages: AiMessage[],
    _options?: AiCompletionOptions,
  ): Promise<AiCompletionResponse> {
    // 模拟延迟
    await this.delay(500 + Math.random() * 1000);

    const lastMessage = messages[messages.length - 1];
    const content = lastMessage?.content || '';

    // 基于关键词生成高质量的 mock 响应
    const mockResponse = this.generateMockResponse(content, messages);

    return {
      content: mockResponse,
      usage: {
        promptTokens: JSON.stringify(messages).length,
        completionTokens: mockResponse.length,
        totalTokens: JSON.stringify(messages).length + mockResponse.length,
      },
      model: `mock-${this.provider}`,
      finishReason: 'stop',
    };
  }

  private async *mockStreamCompletion(
    messages: AiMessage[],
    _options?: AiCompletionOptions,
  ): AsyncGenerator<string, void, unknown> {
    const lastMessage = messages[messages.length - 1];
    const content = lastMessage?.content || '';
    const mockResponse = this.generateMockResponse(content, messages);

    // 逐字输出，模拟流式效果
    const chars = mockResponse.split('');
    for (const char of chars) {
      await this.delay(20 + Math.random() * 30);
      yield char;
    }
  }

  private generateMockResponse(content: string, messages: AiMessage[]): string {
    // 提取系统 prompt 中的上下文信息
    const systemMessage = messages.find(m => m.role === 'system');
    const systemPrompt = systemMessage?.content || '';

    // 根据内容类型返回不同的 mock 响应
    if (systemPrompt.includes('经营简报') || systemPrompt.includes('经营分析')) {
      return this.generateMockBusinessBriefing(content);
    }

    if (systemPrompt.includes('流失分析') || systemPrompt.includes('流失风险')) {
      return this.generateMockChurnAnalysis(content);
    }

    if (systemPrompt.includes('行业对标') || systemPrompt.includes('benchmark')) {
      return this.generateMockBenchmark(content);
    }

    // 通用智能问答（结论→原因→3条落地动作）
    return this.generateMockChatResponse(content);
  }

  private generateMockBusinessBriefing(_content: string): string {
    return JSON.stringify({
      summary: '本周门店整体经营良好，业绩环比增长12%，客流量稳定增长。',
      highlights: [
        '业绩指标：本周营收¥58,600，环比增长12%，超额完成周目标',
        '客流分析：服务客户186人次，新客占比35%，老客复购率62%',
        '项目表现：深层清洁项目最受欢迎，占营收35%；抗衰项目客单价最高',
      ],
      problems: [
        '周一至周三下午时段（14:00-17:00）预约率仅45%，存在产能浪费',
        '客户满意度评分4.2分，低于上月4.5分，主要投诉集中在等待时间过长',
        '小程序预约转化率从25%下降至18%',
      ],
      churnWarnings: [
        { clientName: '张女士', riskLevel: '高', reason: '45天未到店，历史月均3次', action: '发送专属优惠券+电话关怀' },
        { clientName: '李女士', riskLevel: '中', reason: '连续两次取消预约', action: '微信推送新品体验邀请' },
      ],
      growthPoints: [
        '推出「下午茶时段特惠套餐」，填补14:00-17:00空闲时段',
        '针对沉睡客户（30天未到店）启动召回活动，预期召回率15%',
        '联合周边健身房推出「运动后修复」联名卡，拓展新客群',
      ],
      suggestions: [
        '优化预约排班：将热门项目美容师集中在高峰时段，增加15:00-17:00的限时秒杀活动',
        '客户体验升级：增设等待区茶饮服务，将平均等待时间控制在10分钟内',
        '数字化营销：在小程序增加「一键预约+自动提醒」功能，提升转化率至25%以上',
      ],
    }, null, 2);
  }

  private generateMockChurnAnalysis(_content: string): string {
    return JSON.stringify({
      riskLevel: '高',
      riskScore: 82,
      analysis: '该客户45天未到店，远超平均到店间隔（14天）。历史消费数据显示其消费频次持续下降，从月均3次降至近两个月0次。最后一次服务满意度评分为3.5分（低于平均4.2分），存在服务质量投诉记录。',
      recoveryStrategy: {
        coupon: {
          type: '专享体验券',
          value: '面部深层护理5折券（原价¥398，现价¥199）',
          validityDays: 14,
          channel: '微信+短信双通道推送',
        },
        service: {
          recommendedProject: '面部深层清洁+水光补水组合',
          beautician: '安排资深美容师（5年以上经验）一对一服务',
          specialArrangement: '提供VIP包间，赠送肩颈放松15分钟',
        },
        script: {
          opening: '张姐您好，我是BeautyAI的美顾问小美。好久没看到您了，特别想念！最近换季皮肤容易干燥，我们专门为您准备了一份面部护理专享福利。',
          painPoint: '了解到您上次提到时间安排比较紧张，这次我们特别为您预留了周末的灵活时段，全程90分钟，效果特别好。',
          closing: '您看这周方便过来吗？我帮您预留最好的时段。这次由我们的金牌美容师王姐亲自为您服务，保证让您满意！',
          followUp: '3天后未回复再次电话跟进；到店后7天内回访服务满意度',
        },
        timeline: [
          { day: 1, action: '微信推送专享券+关怀消息' },
          { day: 3, action: '电话回访，了解未到店原因' },
          { day: 7, action: '短信提醒优惠券即将到期' },
          { day: 14, action: '最后提醒+升级优惠（叠加赠品）' },
        ],
      },
    }, null, 2);
  }

  private generateMockBenchmark(_content: string): string {
    return JSON.stringify({
      overallScore: 68,
      percentile: '行业中上水平（超过65%同行门店）',
      comparison: [
        { metric: '月均营收', store: '¥186,000', industry: '¥150,000', top10: '¥380,000', percentile: 72 },
        { metric: '客单价', store: '¥298', industry: '¥260', top10: '¥520', percentile: 65 },
        { metric: '客户满意度', store: '4.6分', industry: '4.2分', top10: '4.9分', percentile: 80 },
        { metric: '复购率', store: '58%', industry: '42%', top10: '75%', percentile: 70 },
        { metric: '员工人效', store: '¥12,400/人', industry: '¥15,000/人', top10: '¥28,000/人', percentile: 35 },
      ],
      strengths: [
        '客户满意度4.6分，显著高于行业均值4.2分，服务品质具有竞争优势',
        '复购率58%远超行业42%，客户粘性和忠诚度表现优秀',
      ],
      weaknesses: [
        '员工人效¥12,400低于行业均值¥15,000，存在产能提升空间',
        '客单价¥298与行业均值差距不大，高端项目推广有待加强',
      ],
      actionPlan: [
        '提升人效：优化排班制度，引入高峰时段弹性工作制，目标人效提升至¥15,000+',
        '提升客单价：推出高价值项目套餐（抗衰/定制护理），目标客单价提升至¥350+',
        '保持优势：将高满意度转化为口碑传播，启动老带新激励计划',
      ],
    }, null, 2);
  }

  private generateMockChatResponse(content: string): string {
    const q = content.toLowerCase();

    if (q.includes('业绩') || q.includes('收入') || q.includes('营收')) {
      return '【结论】建议重点优化高价值项目占比并激活沉睡客户，预计可提升业绩15-20%。\n\n【原因】业绩分析显示，当前客单价和复购率存在提升空间。20%的高价值客户贡献了60%的营收，而沉睡客户占比偏高。\n\n【3条落地动作】\n1. 推出「高价值项目套餐」：将3-5个热门项目打包，设置阶梯价格，提升客单价20%以上\n2. 启动「沉睡客户唤醒计划」：对30天未到店客户发送专属优惠券，目标召回率15%\n3. 优化美容师业绩提成结构：将高价值项目提成比例提高5%，激励推介';
    }

    if (q.includes('客户') || q.includes('流失') || q.includes('复购')) {
      return '【结论】建议构建分层会员体系并强化服务后跟进，预计可降低流失率30%以上。\n\n【原因】客户流失分析显示，主要流失原因是服务后缺乏持续跟进和会员权益感知不足。流失高风险客户中，70%表示「很久没收到门店消息」。\n\n【3条落地动作】\n1. 建立「服务后48小时跟进机制」：自动发送关怀消息，收集反馈并推送下次预约建议\n2. 推出「会员等级权益体系」：设置银/金/钻三级会员，每级享受差异化折扣和专属服务\n3. 实施「客户生命周期管理」：对新客、活跃客、沉睡客分别制定差异化的维护策略';
    }

    if (q.includes('员工') || q.includes('美容师') || q.includes('绩效')) {
      return '【结论】建议优化绩效考核体系并增加技能培训和非物质激励，预计可提升人效25%。\n\n【原因】员工效能分析显示，美容师之间业绩差距较大，主要原因是高价值项目推介能力不足和缺乏系统的技能提升机制。\n\n【3条落地动作】\n1. 设立「技能认证+项目专项奖励」：完成高价值项目培训并通过考核的美容师，每单额外奖励10%\n2. 实施「师徒制」：将Top3美容师与新入职员工配对，带教成功给予师傅月度奖金\n3. 建立「月度之星」评选机制：设置服务之星、销售之星、进步之星，给予公开表彰和小额奖金';
    }

    if (q.includes('营销') || q.includes('活动') || q.includes('推广')) {
      return '【结论】建议采用「老客转介绍+社区社群运营+短视频内容」组合策略，预计可降低获客成本40%。\n\n【原因】当前营销分析显示，依赖传统渠道获客成本较高，而老客转介绍率和社交传播潜力尚未充分挖掘。\n\n【3条落地动作】\n1. 启动「老带新双向奖励计划」：老客推荐新客成功消费，双方各获100元券包\n2. 建立「门店微信社群」：按客户肤质/需求建群，每周分享护肤知识+限时秒杀，提升粘性\n3. 制作「短视频内容矩阵」：拍摄服务过程前后对比、护肤小知识等内容，发布至抖音/小红书引流';
    }

    if (q.includes('成本') || q.includes('利润')) {
      return '【结论】建议优化人员排班和耗材管理，并引入预约预付机制，预计可提升利润率5-8个百分点。\n\n【原因】成本分析显示，人力成本和耗材损耗是主要成本项。非高峰时段人员冗余，且耗材管理缺乏精细化追踪。\n\n【3条落地动作】\n1. 实施「智能排班系统」：根据预约数据预测客流高峰，动态调整美容师排班，减少非高峰人力浪费\n2. 建立「耗材精细化管理」：按项目定额耗材，月度盘点，异常损耗追责到人\n3. 推广「预约预付制」：线上预约需预付20%定金，降低爽约率同时改善现金流';
    }

    return '【结论】建议以「客户体验优化」为核心，从服务品质、会员运营、员工激励三方面系统提升。\n\n【原因】综合分析显示，美容行业的核心竞争力在于服务体验和客户关系。当前市场环境下，提升客户满意度和忠诚度是可持续增长的根本。\n\n【3条落地动作】\n1. 建立「服务标准化SOP+mystery customer」机制，确保每位客户的服务体验一致性\n2. 搭建「客户数据中台」，实现客户画像、消费偏好、生命周期阶段的精准管理\n3. 定期组织「客户满意度复盘会」，基于数据反馈持续优化服务流程和项目设置';
  }

  // ==================== 通义千问 ====================

  private async callTongyi(
    messages: AiMessage[],
    options?: AiCompletionOptions,
  ): Promise<AiCompletionResponse> {
    const endpoint = this.apiEndpoint || 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation';
    const model = options?.model || this.defaultModel || 'qwen-max';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        input: {
          messages: messages.map(m => ({ role: m.role, content: m.content })),
        },
        parameters: {
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 2048,
          top_p: options?.topP ?? 0.9,
          result_format: 'message',
        },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`通义千问 API 错误: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const output = data.output;

    return {
      content: output?.choices?.[0]?.message?.content || output?.text || '',
      usage: {
        promptTokens: data.usage?.input_tokens || 0,
        completionTokens: data.usage?.output_tokens || 0,
        totalTokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
      },
      model,
    };
  }

  private async *streamTongyi(
    messages: AiMessage[],
    options?: AiCompletionOptions,
  ): AsyncGenerator<string, void, unknown> {
    const endpoint = this.apiEndpoint || 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation';
    const model = options?.model || this.defaultModel || 'qwen-max';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        input: {
          messages: messages.map(m => ({ role: m.role, content: m.content })),
        },
        parameters: {
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 2048,
          top_p: options?.topP ?? 0.9,
          result_format: 'message',
          incremental_output: true,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`通义千问流式 API 错误: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) return;

    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter(line => line.trim());

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const json = JSON.parse(line.slice(6));
            const content = json.output?.choices?.[0]?.message?.content || json.output?.text;
            if (content) yield content;
          } catch {
            // 忽略解析错误
          }
        }
      }
    }
  }

  // ==================== 文心一言 ====================

  private async callWenxin(
    messages: AiMessage[],
    options?: AiCompletionOptions,
  ): Promise<AiCompletionResponse> {
    const endpoint = this.apiEndpoint || 'https://qianfan.baidubce.com/v2/chat/completions';
    const model = options?.model || this.defaultModel || 'ernie-4.0-turbo-8k';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2048,
        top_p: options?.topP ?? 0.9,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`文心一言 API 错误: ${response.status} - ${error}`);
    }

    const data = await response.json();

    return {
      content: data.choices?.[0]?.message?.content || '',
      usage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
        totalTokens: data.usage?.total_tokens || 0,
      },
      model,
    };
  }

  private async *streamWenxin(
    messages: AiMessage[],
    options?: AiCompletionOptions,
  ): AsyncGenerator<string, void, unknown> {
    const endpoint = this.apiEndpoint || 'https://qianfan.baidubce.com/v2/chat/completions';
    const model = options?.model || this.defaultModel || 'ernie-4.0-turbo-8k';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2048,
        stream: true,
      }),
    });

    if (!response.ok || !response.body) {
      throw new Error(`文心一言流式 API 错误: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter(line => line.trim());

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const json = JSON.parse(line.slice(6));
            const content = json.choices?.[0]?.delta?.content;
            if (content) yield content;
          } catch {
            // 忽略解析错误
          }
        }
      }
    }
  }

  // ==================== 智谱 GLM ====================

  private async callZhipu(
    messages: AiMessage[],
    options?: AiCompletionOptions,
  ): Promise<AiCompletionResponse> {
    const endpoint = this.apiEndpoint || 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
    const model = options?.model || this.defaultModel || 'glm-4-flash';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2048,
        top_p: options?.topP ?? 0.9,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`智谱 API 错误: ${response.status} - ${error}`);
    }

    const data = await response.json();

    return {
      content: data.choices?.[0]?.message?.content || '',
      usage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
        totalTokens: data.usage?.total_tokens || 0,
      },
      model,
    };
  }

  private async *streamZhipu(
    messages: AiMessage[],
    options?: AiCompletionOptions,
  ): AsyncGenerator<string, void, unknown> {
    const endpoint = this.apiEndpoint || 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
    const model = options?.model || this.defaultModel || 'glm-4-flash';

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: messages.map(m => ({ role: m.role, content: m.content })),
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2048,
        stream: true,
      }),
    });

    if (!response.ok || !response.body) {
      throw new Error(`智谱流式 API 错误: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter(line => line.trim());

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const json = JSON.parse(line.slice(6));
            const content = json.choices?.[0]?.delta?.content;
            if (content) yield content;
          } catch {
            // 忽略解析错误
          }
        }
      }
    }
  }

  // ==================== 工具方法 ====================

  private getDefaultModel(): string {
    switch (this.provider) {
      case 'tongyi':
        return 'qwen-max';
      case 'wenxin':
        return 'ernie-4.0-turbo-8k';
      case 'zhipu':
        return 'glm-4-flash';
      default:
        return 'mock';
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
