import { useEffect, useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router'
import {
  Sparkles, BarChart3, TrendingUp, Users, Clock,
  CheckCircle, AlertTriangle, Bell, Mic,
  DollarSign, Star, Brain, Check, User
} from 'lucide-react'

/* ─── Animation Helpers ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (delay: number = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
}

const fadeIn = {
  hidden: { opacity: 0 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    transition: { duration: 0.6, delay, ease: 'easeOut' as const },
  }),
}

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
}

const staggerItem = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
}

/* ─── Animated Counter ─── */
function AnimatedCounter({ target, suffix = '', prefix = '', duration = 1.5 }: {
  target: number; suffix?: string; prefix?: string; duration?: number
}) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    let start: number | null = null
    const step = (timestamp: number) => {
      if (!start) start = timestamp
      const progress = Math.min((timestamp - start) / (duration * 1000), 1)
      setCount(Math.floor(progress * target))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [inView, target, duration])

  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>
}

/* ═════════════════════════════════════
   HERO SECTION
   ═════════════════════════════════════ */
function HeroSection() {
  return (
    <section
      id="hero"
      className="relative flex min-h-[100dvh] items-center overflow-hidden"
      style={{
        backgroundImage: 'url(/gradient-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-white/20" />

      {/* Diffuse Glows */}
      <img
        src="/diffuse-glow-1.png"
        alt=""
        className="absolute top-0 right-0 animate-drift pointer-events-none"
        style={{ width: 600, height: 600, opacity: 0.3, transform: 'scale(1.2)' }}
      />
      <img
        src="/diffuse-glow-2.png"
        alt=""
        className="absolute bottom-0 left-0 animate-drift pointer-events-none"
        style={{
          width: 600, height: 600, opacity: 0.2, transform: 'scale(0.8)',
          animationDirection: 'reverse',
        }}
      />

      {/* Content */}
      <div className="relative z-10 mx-auto px-6 w-full" style={{ maxWidth: 1200 }}>
        <div className="flex flex-col lg:flex-row items-center gap-12">
          {/* Left Text */}
          <motion.div
            className="flex-1 max-w-xl"
            initial="hidden"
            animate="visible"
          >
            {/* Pill Label */}
            <motion.div
              custom={0.2}
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              className="section-pill mb-6"
            >
              AI 赋能的美容院管理系统
            </motion.div>

            {/* Title Line 1 */}
            <motion.h1
              custom={0.3}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="font-display font-light gradient-text"
              style={{ fontSize: 80, letterSpacing: '-0.03em', lineHeight: 1.1 }}
            >
              BeautyAI
            </motion.h1>

            {/* Title Line 2 */}
            <motion.h1
              custom={0.5}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="font-display font-light text-[#111111] mt-1"
              style={{ fontSize: 48, letterSpacing: '-0.02em', lineHeight: 1.1 }}
            >
              智能美容院管理
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              custom={0.7}
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              className="mt-6 text-xl font-body text-[#555555]"
              style={{ maxWidth: 480, lineHeight: 1.6 }}
            >
              客户预约 &middot; 日常经营 &middot; AI 辅助决策 — 一站式解决方案，让美容院经营更轻松、更智能。
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              custom={0.9}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="mt-8 flex flex-wrap gap-4"
            >
              <Link
                to="/client"
                className="inline-flex items-center justify-center rounded-full text-base font-body transition-all duration-300 bg-brand text-white hover:opacity-90"
                style={{ height: 52, padding: '0 32px' }}
              >
                预约演示
              </Link>
              <a
                href="#features"
                className="pill-btn"
                style={{ height: 52, padding: '0 32px' }}
              >
                查看功能
              </a>
            </motion.div>
          </motion.div>

          {/* Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 1, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
            className="flex-1 flex justify-center lg:justify-end"
          >
            <motion.div
              animate={{ y: [-8, 8, -8] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <img
                src="/dashboard-preview.png"
                alt="BeautyAI Dashboard"
                className="rounded-xl"
                style={{
                  boxShadow: '0 24px 48px rgba(0,0,0,0.15)',
                  transform: 'scale(0.85)',
                  maxWidth: '100%',
                }}
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ═════════════════════════════════════
   REAL-TIME DASHBOARD SECTION
   ═════════════════════════════════════ */
function RealtimeDashboardSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20%' })

  const features = [
    { icon: Clock, text: '实时预约追踪' },
    { icon: DollarSign, text: '收入分析' },
    { icon: Star, text: '客户满意度监控' },
    { icon: Users, text: '员工绩效管理' },
  ]

  return (
    <section id="solutions" ref={ref} className="relative w-full bg-white" style={{ padding: '120px 0' }}>
      <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
        <div className="flex flex-col lg:flex-row gap-16 items-start">
          {/* Left Panel */}
          <motion.div
            className="lg:w-[40%] lg:sticky lg:top-[100px]"
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            variants={staggerContainer}
          >
            <motion.div variants={staggerItem} className="section-pill mb-4">
              BeautyAI 仪表盘
            </motion.div>
            <motion.h2
              variants={staggerItem}
              className="font-display text-5xl font-light text-[#111111]"
              style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}
            >
              数据驱动的决策
            </motion.h2>
            <motion.p
              variants={staggerItem}
              className="mt-4 text-base font-body text-[#555555]"
              style={{ maxWidth: 380, lineHeight: 1.6 }}
            >
              实时了解您的沙龙业绩。追踪预约、收入、客户满意度以及美容师效率，全部在一个统一的视图中呈现。
            </motion.p>

            {/* Feature list */}
            <motion.ul variants={staggerContainer} className="mt-8 space-y-4">
              {features.map((f) => (
                <motion.li key={f.text} variants={staggerItem} className="flex items-center gap-3">
                  <f.icon size={20} className="text-brand" />
                  <span className="text-sm font-body text-[#111111]">{f.text}</span>
                </motion.li>
              ))}
            </motion.ul>

            <motion.div variants={staggerItem} className="mt-8">
              <Link to="/admin" className="pill-btn">
                查看实时演示
              </Link>
            </motion.div>
          </motion.div>

          {/* Right Panel - Images */}
          <motion.div
            className="lg:w-[60%] flex flex-col gap-8"
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            variants={staggerContainer}
          >
            <motion.div
              variants={staggerItem}
              className="rounded-xl overflow-hidden card-shadow"
            >
              <img src="/dashboard-preview.png" alt="Dashboard" className="w-full" />
            </motion.div>
            <div className="grid grid-cols-2 gap-6">
              <motion.div
                variants={staggerItem}
                className="rounded-xl overflow-hidden card-shadow"
                style={{ transform: 'rotate(-2deg)' }}
              >
                <img src="/scheduling-calendar.png" alt="Calendar" className="w-full" />
              </motion.div>
              <motion.div
                variants={staggerItem}
                className="rounded-xl overflow-hidden card-shadow"
                style={{ transform: 'rotate(2deg)' }}
              >
                <img src="/customer-form.png" alt="Customer Form" className="w-full" />
              </motion.div>
            </div>
            <motion.div
              variants={staggerItem}
              className="rounded-xl overflow-hidden card-shadow"
            >
              <img src="/revenue-chart.png" alt="Revenue Chart" className="w-full" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ═════════════════════════════════════
   AI EMPOWERMENT SECTION
   ═════════════════════════════════════ */
function AIEmpowermentSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-30%' })

  const cards = [
    {
      icon: Sparkles,
      title: '趋势分析',
      desc: 'AI 识别客户偏好的变化，帮助您调整服务供应。',
    },
    {
      icon: BarChart3,
      title: '预测调度',
      desc: '智能排班基于历史数据，在高峰时段匹配美容师。',
    },
    {
      icon: AlertTriangle,
      title: '流失预测',
      desc: '在客户离开之前识别有流失风险的客户，触发主动挽回。',
    },
  ]

  return (
    <section
      id="ai-decision"
      ref={ref}
      className="relative w-full overflow-hidden flex items-center"
      style={{
        minHeight: '80vh',
        backgroundColor: '#1E1B2E',
        backgroundImage: 'radial-gradient(ellipse at 50% 40%, rgba(184,132,255,0.4) 0%, rgba(122,139,255,0.2) 50%, transparent 80%)',
      }}
    >
      <img
        src="/diffuse-glow-1.png"
        alt=""
        className="absolute inset-0 m-auto pointer-events-none animate-pulse-glow"
        style={{ width: 600, height: 600, opacity: 0.15, transform: 'scale(2)' }}
      />

      <div className="relative z-10 mx-auto px-6 text-center" style={{ maxWidth: 1200 }}>
        <motion.div
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          <motion.div
            variants={staggerItem}
            className="section-pill mb-6 inline-flex"
            style={{ borderColor: '#3E3B53', color: '#AAE8FF' }}
          >
            AI 智能决策
          </motion.div>
          <motion.h2
            variants={staggerItem}
            className="font-display text-5xl font-light text-white"
            style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}
          >
            从数据到洞察
          </motion.h2>
          <motion.p
            variants={staggerItem}
            className="mt-4 text-base font-body mx-auto"
            style={{ color: 'rgba(255,255,255,0.6)', maxWidth: 560, lineHeight: 1.6 }}
          >
            我们的 AI 引擎分析您的沙龙数据，发现趋势，预测客户需求，并推荐优化运营的可操作步骤。
          </motion.p>
        </motion.div>

        {/* Cards */}
        <motion.div
          className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6"
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          {cards.map((c) => (
            <motion.div
              key={c.title}
              variants={staggerItem}
              className="rounded-xl p-6 text-left"
              style={{
                backgroundColor: '#3E3B53',
                boxShadow: '0 4px 24px rgba(0,0,0,0.2)',
              }}
              whileHover={{ y: -4, boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}
              transition={{ duration: 0.3 }}
            >
              <c.icon size={28} className="text-[#7A8BFF] mb-4" />
              <h3 className="font-display text-xl font-light text-white mb-2">{c.title}</h3>
              <p className="text-sm font-body" style={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>
                {c.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          variants={staggerItem}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="mt-10"
        >
          <Link to="/boss" className="pill-btn-ai">
            探索 AI 能力
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

/* ═════════════════════════════════════
   BOOKING FLOW SECTION
   ═════════════════════════════════════ */
function BookingFlowSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20%' })

  const features = [
    '实时可用性', '美容师选择', '服务定制',
    '自动提醒', '安全的客户档案', '智能排班',
  ]

  return (
    <section ref={ref} className="w-full bg-white" style={{ padding: '120px 0' }}>
      <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
        <div className="flex flex-col lg:flex-row items-center gap-16">
          {/* Left Content */}
          <motion.div
            className="lg:w-1/2"
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          >
            <div className="section-pill mb-4">客户预约</div>
            <h2
              className="font-display text-5xl font-light text-[#111111]"
              style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}
            >
              预约全流程线上化
            </h2>
            <p className="mt-4 text-base font-body text-[#555555]" style={{ lineHeight: 1.6 }}>
              客户可轻松浏览服务、查看可用性、选择偏好的美容师，并在几秒钟内完成预约——无需电话沟通。
            </p>

            {/* Feature Grid */}
            <motion.div
              className="mt-8 grid grid-cols-2 gap-3"
              variants={staggerContainer}
              initial="hidden"
              animate={inView ? 'visible' : 'hidden'}
            >
              {features.map((f) => (
                <motion.div key={f} variants={staggerItem} className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-brand flex-shrink-0" />
                  <span className="text-sm font-body text-[#111111]">{f}</span>
                </motion.div>
              ))}
            </motion.div>

            <div className="mt-8">
              <Link to="/client" className="pill-btn">
                查看客户视图
              </Link>
            </div>
          </motion.div>

          {/* Right - Phone Mockup */}
          <motion.div
            className="lg:w-1/2 flex justify-center"
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          >
            <div className="relative">
              {/* Phone Frame */}
              <div
                className="rounded-[40px] overflow-hidden bg-[#111] p-3"
                style={{
                  boxShadow: '0 24px 48px rgba(0,0,0,0.2)',
                  width: 320,
                  maxWidth: '100%',
                }}
              >
                <img
                  src="/booking-flow.png"
                  alt="Booking Flow"
                  className="w-full rounded-[32px]"
                />
              </div>

              {/* Floating Notification */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="absolute -right-4 top-8 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-body"
                style={{
                  backgroundColor: '#22C55E',
                  color: 'white',
                  boxShadow: '0 4px 16px rgba(34,197,94,0.3)',
                }}
              >
                <CheckCircle size={14} />
                预约已确认
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={inView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="absolute -left-4 bottom-20 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-body"
                style={{
                  backgroundColor: '#e04496',
                  color: 'white',
                  boxShadow: '0 4px 16px rgba(224,68,150,0.3)',
                }}
              >
                <TrendingUp size={14} />
                新客户加入
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ═════════════════════════════════════
   DATA INSIGHTS SECTION
   ═════════════════════════════════════ */
function DataInsightsSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20%' })

  const cards = [
    {
      img: '/revenue-chart.png',
      title: '收入追踪',
      desc: '实时监控现金流、服务收入和零售销售。识别趋势和增长机会。',
    },
    {
      icon: Users,
      title: '客户分析',
      desc: '360° 客户视图，包含消费历史、偏好、频率和终身价值计算。',
    },
    {
      img: '/beautician-dashboard.png',
      title: '员工绩效',
      desc: '追踪每位美容师的服务量、客户评分、收入贡献和排班效率。',
    },
  ]

  return (
    <section ref={ref} className="w-full bg-white" style={{ padding: '120px 0' }}>
      <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
        <motion.div
          className="text-center mb-12"
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          <motion.div variants={staggerItem} className="section-pill mb-4 mx-auto">
            数据洞察
          </motion.div>
          <motion.h2
            variants={staggerItem}
            className="font-display text-5xl font-light text-[#111111]"
            style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}
          >
            可视化一切
          </motion.h2>
          <motion.p variants={staggerItem} className="mt-4 text-base font-body text-[#555555]">
            通过结构化的数据视图掌控您的沙龙——专为清晰和速度而设计。
          </motion.p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          {cards.map((c) => (
            <motion.div
              key={c.title}
              variants={staggerItem}
              className="rounded-xl p-6 bg-white transition-all duration-300 hover:-translate-y-1"
              style={{
                boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
              }}
              whileHover={{ y: -4, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
            >
              {'img' in c && c.img ? (
                <img src={c.img} alt={c.title} className="w-full h-32 object-cover rounded-lg mb-4" />
              ) : 'icon' in c && c.icon ? (
                <div className="h-16 w-16 rounded-lg flex items-center justify-center mb-4" style={{
                  background: 'linear-gradient(to right, #e04496, #FDD7FF)',
                }}>
                  <c.icon size={28} className="text-white" />
                </div>
              ) : null}
              <h3 className="font-display text-2xl font-light text-[#111111] mb-2">{c.title}</h3>
              <p className="text-sm font-body text-[#555555]" style={{ lineHeight: 1.6 }}>
                {c.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

/* ═════════════════════════════════════
   FEATURE TABS SECTION
   ═════════════════════════════════════ */
function FeatureTabsSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20%' })
  const [activeTab, setActiveTab] = useState(0)

  const tabs = [
    {
      label: '客户管理',
      img: '/customer-form.png',
      features: [
        '完整的客户资料，包含消费历史',
        '可自定义的标签和分组',
        '偏好和过敏追踪',
        '自动化的客户分层',
        '流失风险预测',
        '满意度监控',
        '智能提醒和跟进',
      ],
    },
    {
      label: '美容师管理',
      img: '/beautician-dashboard.png',
      features: [
        '排班管理与时间追踪',
        '服务业绩统计',
        '客户评分汇总',
        '技能标签管理',
        '薪资提成计算',
        '请假与调休申请',
      ],
    },
    {
      label: '预约管理',
      img: '/scheduling-calendar.png',
      features: [
        '智能预约排程',
        '多渠道预约接入',
        '自动提醒通知',
        '预约变更管理',
        '房间/床位占用优化',
        '等位排队机制',
      ],
    },
    {
      label: '运营分析',
      img: '/dashboard-preview.png',
      features: [
        '营收报表自动生成',
        '客流趋势分析',
        '项目利润率分析',
        '库存周转监控',
        '会员活跃度追踪',
        '多维度数据导出',
      ],
    },
    {
      label: 'AI 智能决策',
      img: '/ai-insight.png',
      features: [
        '经营异常自动预警',
        '客户流失预测',
        '智能排班建议',
        '库存补货预测',
        '营销效果预测',
        '语音交互问答',
      ],
    },
  ]

  return (
    <section id="features" ref={ref} className="w-full" style={{ padding: '120px 0', backgroundColor: '#FAFAFA' }}>
      <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
        <motion.div
          className="text-center mb-12"
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          <motion.div variants={staggerItem} className="section-pill mb-4 mx-auto">
            功能模块
          </motion.div>
          <motion.h2
            variants={staggerItem}
            className="font-display text-5xl font-light text-[#111111]"
            style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}
          >
            全方位美容行业智能管理平台
          </motion.h2>
        </motion.div>

        {/* Tabs */}
        <motion.div
          variants={staggerItem}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="flex flex-wrap justify-center gap-2 mb-10"
        >
          {tabs.map((tab, i) => (
            <button
              key={tab.label}
              onClick={() => setActiveTab(i)}
              className="pill-btn transition-all duration-300"
              style={{
                backgroundColor: activeTab === i ? '#e04496' : 'transparent',
                color: activeTab === i ? 'white' : '#111111',
                borderColor: activeTab === i ? '#e04496' : '#DDDDDD',
              }}
            >
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col lg:flex-row gap-10 items-center"
          >
            <div className="lg:w-1/2">
              <img
                src={tabs[activeTab].img}
                alt={tabs[activeTab].label}
                className="w-full rounded-xl"
                style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}
              />
            </div>
            <div className="lg:w-1/2">
              <h3 className="font-display text-2xl font-light text-[#111111] mb-6">
                {tabs[activeTab].label}
              </h3>
              <motion.ul
                className="space-y-3"
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
              >
                {tabs[activeTab].features.map((f) => (
                  <motion.li key={f} variants={staggerItem} className="flex items-center gap-3">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-brand/10 flex items-center justify-center">
                      <Check size={12} className="text-brand" />
                    </div>
                    <span className="text-sm font-body text-[#111111]">{f}</span>
                  </motion.li>
                ))}
              </motion.ul>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}

/* ═════════════════════════════════════
   AI DECISION DASHBOARD SECTION (HIGHLIGHT)
   ═════════════════════════════════════ */
function AIDecisionSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20%' })

  const metrics = [
    { label: '营收', value: 128500, prefix: '¥', change: '+12.3%', positive: true },
    { label: '到店客流', value: 186, suffix: '人', change: '+8.5%', positive: true },
    { label: '新客数', value: 24, suffix: '人', change: '+15.2%', positive: true },
    { label: '复购率', value: 68, suffix: '%', change: '+3.1%', positive: true },
    { label: '人力成本占比', value: 32, suffix: '%', change: '-2.1%', positive: true },
    { label: '客户满意度', value: 4.8, suffix: '分', change: '+0.2', positive: true, isFloat: true },
  ]

  const warnings = [
    {
      type: 'danger' as const,
      title: '业绩下滑预警',
      content: '本周业绩较上周下降 8.3%，主要原因是周末预约量减少',
      reasons: ['周末营销活动结束', '两位核心美容师休假', '竞品新店开业分流'],
    },
    {
      type: 'warning' as const,
      title: '人手不足提醒',
      content: '热门项目人手不足，周末高峰时段 3 位客户等待超过 30 分钟',
      reasons: ['护肤师周末排班不足', '新增两项热门服务', '临时请假未补位'],
    },
  ]

  const navTabs = [
    { icon: BarChart3, label: '经营总览', active: true },
    { icon: Brain, label: 'AI 智能分析', active: false },
    { icon: TrendingUp, label: '行业对标', active: false },
    { icon: User, label: '我的', active: false },
  ]

  return (
    <section
      ref={ref}
      className="relative w-full overflow-hidden"
      style={{
        minHeight: '100vh',
        backgroundColor: '#222842',
        backgroundImage: 'radial-gradient(ellipse at 50% 40%, rgba(184,132,255,0.4) 0%, rgba(122,139,255,0.2) 50%, transparent 80%)',
      }}
    >
      <div className="relative z-10 mx-auto px-6" style={{ maxWidth: 1200, padding: '120px 0' }}>
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          <motion.div
            variants={staggerItem}
            className="section-pill mb-4 mx-auto"
            style={{ borderColor: '#3E3B53', color: '#AAE8FF' }}
          >
            AI 决策仪表盘
          </motion.div>
          <motion.h2
            variants={staggerItem}
            className="font-display text-5xl font-light text-white"
            style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}
          >
            AI 辅助经营决策
          </motion.h2>
          <motion.p
            variants={staggerItem}
            className="mt-4 text-base font-body mx-auto"
            style={{ color: 'rgba(255,255,255,0.6)', maxWidth: 560, lineHeight: 1.6 }}
          >
            依托大模型与行业专业数据库，实现经营数据智能分析、风险预警、决策建议推送，无需繁琐操作，快速掌握美容院经营核心。
          </motion.p>
        </motion.div>

        {/* Dashboard Mock */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="rounded-xl p-6 md:p-8"
          style={{
            backgroundColor: '#1E1B2E',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          }}
        >
          {/* Dashboard Header */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-brand to-brand-light" />
              <span className="font-display text-lg font-light text-white">花漾美容院</span>
            </div>
            <div className="flex items-center gap-2">
              {['今日', '本周', '本月', '自定义'].map((p, i) => (
                <button
                  key={p}
                  className="px-3 py-1.5 text-xs font-body rounded-full transition-all duration-300"
                  style={{
                    backgroundColor: i === 2 ? '#3E3B53' : 'transparent',
                    color: i === 2 ? '#7A8BFF' : 'rgba(255,255,255,0.5)',
                    border: `1px solid ${i === 2 ? '#7A8BFF' : '#3E3B53'}`,
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-body"
              style={{ backgroundColor: '#3E3B53', color: 'white' }}
            >
              <Mic size={14} />
              语音问答
            </button>
          </div>

          {/* 6 Metric Cards */}
          <motion.div
            className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6"
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            variants={staggerContainer}
          >
            {metrics.map((m) => (
              <motion.div
                key={m.label}
                variants={staggerItem}
                className="rounded-xl p-5"
                style={{ backgroundColor: '#3E3B53' }}
              >
                <p className="text-xs font-body" style={{ color: 'rgba(255,255,255,0.5)' }}>{m.label}</p>
                <p className="text-[28px] font-mono font-bold text-white mt-1">
                  {m.isFloat ? (
                    <span>{m.prefix}{m.value}{m.suffix}</span>
                  ) : (
                    <AnimatedCounter target={m.value} prefix={m.prefix} suffix={m.suffix} />
                  )}
                </p>
                <p className={`text-sm font-mono mt-1 ${m.positive ? 'text-green-400' : 'text-red-400'}`}>
                  {m.change}
                </p>
                <p className="text-xs font-mono mt-1 flex items-center gap-1" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  行业均值: {m.prefix}{(m.value * 0.9).toFixed(m.isFloat ? 1 : 0)}{m.suffix}
                  <TrendingUp size={10} className="text-green-400" />
                </p>
                <p className="text-xs font-body mt-2 flex items-center gap-1" style={{ color: '#7A8BFF' }}>
                  <Sparkles size={10} />
                  AI: 表现优于 78% 同行
                </p>
              </motion.div>
            ))}
          </motion.div>

          {/* AI Warnings */}
          <div className="mb-6">
            <h4 className="text-base font-body font-medium text-white mb-4 flex items-center gap-2">
              <Bell size={16} className="text-ai-primary" />
              AI 智能预警
            </h4>
            <motion.div
              className="space-y-4"
              initial="hidden"
              animate={inView ? 'visible' : 'hidden'}
              variants={staggerContainer}
            >
              {warnings.map((w) => (
                <motion.div
                  key={w.title}
                  variants={staggerItem}
                  className="rounded-xl p-4"
                  style={{
                    backgroundColor: w.type === 'danger' ? 'rgba(255,59,92,0.1)' : 'rgba(255,179,71,0.1)',
                    borderLeft: `3px solid ${w.type === 'danger' ? '#FF3B5C' : '#FFB347'}`,
                  }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle
                      size={14}
                      className={w.type === 'danger' ? 'text-[#FF3B5C]' : 'text-[#FFB347]'}
                    />
                    <span
                      className="text-sm font-body font-semibold"
                      style={{ color: w.type === 'danger' ? '#FF3B5C' : '#FFB347' }}
                    >
                      {w.title}
                    </span>
                  </div>
                  <p className="text-sm font-body mb-3" style={{ color: 'rgba(255,255,255,0.7)' }}>
                    {w.content}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {w.reasons.map((r, i) => (
                      <span
                        key={r}
                        className="text-xs font-mono px-2 py-1 rounded-md"
                        style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }}
                      >
                        {i + 1}. {r}
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Charts Area */}
          <div className="rounded-xl p-4 mb-6" style={{ backgroundColor: '#3E3B53' }}>
            <h4 className="text-base font-body font-medium text-white mb-4">
              客流趋势 & 营收结构
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-40 flex items-end gap-2">
                {[40, 55, 45, 70, 60, 85, 75, 90, 65, 80, 95, 88].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t-sm" style={{
                    height: `${h}%`,
                    background: 'linear-gradient(to top, #7A8BFF, #4ECDC4)',
                    opacity: 0.7 + (i * 0.025),
                  }} />
                ))}
              </div>
              <div className="h-40 flex items-center justify-center gap-4">
                {[
                  { label: '护肤', value: 42, color: '#7A8BFF' },
                  { label: '美甲', value: 28, color: '#4ECDC4' },
                  { label: '美睫', value: 18, color: '#F72585' },
                  { label: '其他', value: 12, color: '#B76CFD' },
                ].map((s) => (
                  <div key={s.label} className="flex flex-col items-center gap-1">
                    <div
                      className="rounded-full"
                      style={{
                        width: 60 + s.value * 1.5,
                        height: 60 + s.value * 1.5,
                        backgroundColor: s.color,
                        opacity: 0.8,
                      }}
                    />
                    <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.6)' }}>
                      {s.label} {s.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs font-body mt-4 flex items-center gap-1" style={{ color: '#7A8BFF' }}>
              <Sparkles size={12} />
              本月护肤项目贡献了 42% 的营收，环比增长 15%，建议增加热门时段的护肤师排班
            </p>
          </div>

          {/* Bottom Nav Mock */}
          <div className="flex items-center justify-center gap-8 pt-4" style={{ borderTop: '1px solid #3E3B53' }}>
            {navTabs.map((t) => (
              <button key={t.label} className="flex flex-col items-center gap-1">
                <t.icon size={20} style={{ color: t.active ? '#7A8BFF' : 'rgba(255,255,255,0.4)' }} />
                <span className="text-xs font-body" style={{ color: t.active ? '#7A8BFF' : 'rgba(255,255,255,0.4)' }}>
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ═════════════════════════════════════
   INTEGRATION SECTION
   ═════════════════════════════════════ */
function IntegrationSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-20%' })

  const logos = [
    '微信支付', '支付宝', '企业微信', '钉钉', '用友', '金蝶',
  ]

  return (
    <section id="integration" ref={ref} className="w-full bg-white" style={{ padding: '120px 0' }}>
      <div className="mx-auto px-6 text-center" style={{ maxWidth: 800 }}>
        <motion.div
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          <motion.div variants={staggerItem} className="section-pill mb-4 mx-auto">
            开放集成
          </motion.div>
          <motion.h2
            variants={staggerItem}
            className="font-display text-5xl font-light text-[#111111]"
            style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}
          >
            与您使用的工具连接
          </motion.h2>
          <motion.p variants={staggerItem} className="mt-4 text-base font-body text-[#555555]">
            BeautyAI 与您喜爱的平台无缝集成——支付、营销、会计等。
          </motion.p>
        </motion.div>

        <motion.div
          variants={staggerItem}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="mt-10"
        >
          <img
            src="/integration-diagram.png"
            alt="Integration Architecture"
            className="w-full rounded-xl"
            style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}
          />
        </motion.div>

        <motion.div
          className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-4"
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          {logos.map((logo) => (
            <motion.div
              key={logo}
              variants={staggerItem}
              className="flex items-center justify-center h-16 rounded-xl bg-[#FAFAFA] text-sm font-body text-[#555555] grayscale hover:grayscale-0 transition-all duration-300 hover:shadow-card"
            >
              {logo}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

/* ═════════════════════════════════════
   CTA SECTION
   ═════════════════════════════════════ */
function CTASection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-30%' })

  return (
    <section
      id="pricing"
      ref={ref}
      className="relative w-full flex items-center justify-center overflow-hidden"
      style={{
        minHeight: '60vh',
        backgroundImage: 'url(/gradient-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <img
        src="/diffuse-glow-1.png"
        alt=""
        className="absolute left-[20%] bottom-[10%] pointer-events-none animate-pulse-glow"
        style={{ width: 400, height: 400, opacity: 0.2 }}
      />
      <img
        src="/diffuse-glow-2.png"
        alt=""
        className="absolute right-[20%] top-[10%] pointer-events-none animate-pulse-glow"
        style={{ width: 400, height: 400, opacity: 0.15, animationDirection: 'reverse' }}
      />

      <div className="relative z-10 mx-auto px-6 text-center" style={{ maxWidth: 800 }}>
        <motion.div
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          <motion.h2
            variants={staggerItem}
            className="font-display text-5xl font-light text-white"
            style={{ letterSpacing: '-0.02em', lineHeight: 1.1, textShadow: '0 2px 20px rgba(0,0,0,0.1)' }}
          >
            准备好转型您的沙龙了吗？
          </motion.h2>
          <motion.p
            variants={staggerItem}
            className="mt-4 text-lg font-body"
            style={{ color: 'rgba(255,255,255,0.8)' }}
          >
            加入数百家使用 BeautyAI 更智能运营的沙龙。
          </motion.p>
          <motion.div variants={staggerItem} className="mt-10">
            <Link
              to="/client"
              className="inline-flex items-center justify-center rounded-full text-lg font-body font-medium transition-all duration-300 bg-white hover:opacity-90"
              style={{
                height: 56,
                padding: '0 40px',
                color: '#e04496',
              }}
            >
              立即开始
            </Link>
          </motion.div>
          <motion.p variants={staggerItem} className="mt-4">
            <a href="/" className="text-sm font-body text-white underline" style={{ opacity: 0.8 }}>
              联系销售团队
            </a>
          </motion.p>
        </motion.div>
      </div>
    </section>
  )
}

/* ═════════════════════════════════════
   MAIN HOME PAGE
   ═════════════════════════════════════ */
export default function Home() {
  return (
    <>
      <HeroSection />
      <RealtimeDashboardSection />
      <AIEmpowermentSection />
      <BookingFlowSection />
      <DataInsightsSection />
      <FeatureTabsSection />
      <AIDecisionSection />
      <IntegrationSection />
      <CTASection />
    </>
  )
}
