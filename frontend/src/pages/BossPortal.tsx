import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, useInView } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
  Sparkles,
  ArrowUp,
  ArrowDown,
  Bell,
  BarChart3,
  Brain,
  Target,
  User,
  Mic,
  Send,
  Download,
  ChevronRight,
  Star,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { cn } from '@/lib/utils';
import {
  metricCards,
  trafficTrendData,
  revenueStructureData,
  beauticianEfficiencyData,
  warnings,
  briefings,
  churnCustomers,
  benchmarks,
  competitorActivities,
  competitiveStrategy,
  presetQuestions,
  chatHistory,
  decisions,
  chartAISummary,
  bottomNavItems,
} from '@/data/bossData';
import type {
  MetricCard as MetricCardType,
  Warning,
  ChurnCustomer,
  ChatMessage,
} from '@/data/bossData';

/* ─────────────────── animation variants ─────────────────── */

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (d: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: d, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
};

const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: (d: number = 0) => ({
    opacity: 1,
    transition: { duration: 0.6, delay: d },
  }),
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: (d: number = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.8, delay: d, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
};

const slideInRight: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: (d: number = 0) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, delay: d, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
};

const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const staggerChild: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

/* ─────────────────── hooks ─────────────────── */

function useAnimatedNumber(target: number, duration = 1500, startOnView = true) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const hasAnimated = useRef(false);

  useEffect(() => {
    if ((startOnView && !isInView) || hasAnimated.current) return;
    hasAnimated.current = true;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(eased * target);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, target, duration, startOnView]);

  return { ref, value };
}

function useTypewriter(text: string, speed = 30, startDelay = 0, startOnView = true) {
  const [displayed, setDisplayed] = useState('');
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  useEffect(() => {
    if ((startOnView && !isInView) || started) return;
    setStarted(true);
    const timer = setTimeout(() => {
      let i = 0;
      const interval = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) clearInterval(interval);
      }, speed);
      return () => clearInterval(interval);
    }, startDelay);
    return () => clearTimeout(timer);
  }, [isInView, text, speed, startDelay, started]);

  return { ref, displayed };
}

/* ─────────────────── sub-components ─────────────────── */

/** Section pill tag */
function SectionPill({ label, delay = 0 }: { label: string; delay?: number }) {
  return (
    <motion.span
      variants={fadeIn}
      custom={delay}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="inline-flex items-center rounded-full px-4 py-1.5 text-xs font-mono uppercase tracking-[0.05em] border"
      style={{ color: '#AAE8FF', borderColor: '#3E3B53' }}
    >
      {label}
    </motion.span>
  );
}

/** Section title */
function SectionTitle({ title, subtitle, delay = 0 }: { title: string; subtitle?: string; delay?: number }) {
  return (
    <div className="flex flex-col items-center text-center gap-3 mb-12">
      <motion.h2
        variants={fadeInUp}
        custom={delay}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="font-display text-3xl md:text-5xl font-light text-white"
        style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p
          variants={fadeInUp}
          custom={delay + 0.15}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-base max-w-xl"
          style={{ color: 'rgba(255,255,255,0.6)' }}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}

/** AI gradient strip */
function AIGradientStrip() {
  return (
    <div
      className="h-[3px] w-full rounded-t-[3px]"
      style={{ background: 'linear-gradient(90deg, #F72585, #7A8BFF, #4ECDC4)' }}
    />
  );
}

/** AI one-liner comment */
function AIComment({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-1.5 mt-2">
      <Sparkles size={14} className="mt-0.5 shrink-0" style={{ color: '#7A8BFF' }} />
      <span className="text-xs font-medium" style={{ color: '#7A8BFF' }}>
        {text}
      </span>
    </div>
  );
}

/** Warning tag (red/yellow) */
function WarningTag({ level, label }: { level: 'red' | 'yellow'; label: string }) {
  const isRed = level === 'red';
  return (
    <span
      className="inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold"
      style={{
        background: isRed ? 'rgba(255,59,92,0.1)' : 'rgba(255,179,71,0.1)',
        border: `1px solid ${isRed ? '#FF3B5C' : '#FFB347'}`,
        color: isRed ? '#FF3B5C' : '#FFB347',
        borderLeft: `3px solid ${isRed ? '#FF3B5C' : '#FFB347'}`,
      }}
    >
      {label}
    </span>
  );
}

/** Churn customer tag */
function ChurnTag({ label, color }: { label: string; color: 'red' | 'yellow' | 'blue' }) {
  const colorMap = {
    red: { bg: 'rgba(255,59,92,0.1)', text: '#FF3B5C' },
    yellow: { bg: 'rgba(255,179,71,0.1)', text: '#FFB347' },
    blue: { bg: 'rgba(122,139,255,0.1)', text: '#7A8BFF' },
  };
  const c = colorMap[color];
  return (
    <span
      className="inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold"
      style={{ background: c.bg, color: c.text }}
    >
      {label}
    </span>
  );
}

/** Number format helper */
function formatNum(n: number): string {
  if (n >= 1000) return n.toLocaleString('zh-CN', { maximumFractionDigits: 0 });
  return n.toLocaleString('zh-CN', { maximumFractionDigits: 1 });
}

/** Metric card with animated number */
function MetricCardItem({ card }: { card: MetricCardType }) {
  const isPercentage = card.suffix === '%';
  const isDecimal = card.id === 'satisfaction';
  const target = card.numericValue;
  const { ref, value } = useAnimatedNumber(target, 1500);

  const displayValue = useMemo(() => {
    if (isDecimal) return value.toFixed(1);
    if (isPercentage) return Math.round(value).toString();
    return formatNum(value);
  }, [value, isDecimal, isPercentage]);

  return (
    <motion.div
      variants={staggerChild}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="rounded-xl p-5 transition-all duration-300 hover:-translate-y-1"
      style={{ background: '#2D2A3E' }}
    >
      <span className="text-xs font-mono uppercase tracking-wider" style={{ color: '#888888' }}>
        {card.label}
      </span>
      <div className="mt-2 flex items-baseline gap-1">
        <span ref={ref} className="text-2xl font-mono font-bold text-white">
          {card.prefix}{displayValue}{card.suffix}
        </span>
      </div>
      <div className="mt-1 flex items-center gap-2 text-xs">
        <span className={card.yoyPositive ? 'text-success' : 'text-danger'}>
          {card.yoyPositive ? <ArrowUp size={12} className="inline mr-0.5" /> : <ArrowDown size={12} className="inline mr-0.5" />}
          {card.yoy}
        </span>
      </div>
      <div className="mt-1 flex items-center gap-1 text-xs" style={{ color: '#888888' }}>
        <span className="font-mono">{card.benchmark}</span>
        {card.benchmarkBetter ? (
          <ArrowUp size={12} className="text-success" />
        ) : (
          <ArrowDown size={12} className="text-danger" />
        )}
      </div>
      <AIComment text={card.aiComment} />
    </motion.div>
  );
}

/** Warning card */
function WarningCard({ warning, index }: { warning: Warning; index: number }) {
  const { ref, displayed } = useTypewriter(warning.reason, 25, 600 + index * 200);
  void index;

  return (
    <motion.div
      variants={slideInRight}
      custom={0.8 + index * 0.15}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1"
      style={{ background: '#2D2A3E' }}
    >
      <AIGradientStrip />
      <div className="p-5">
        <WarningTag level={warning.level} label={warning.label} />
        <p className="mt-3 text-sm text-white font-medium">{warning.content}</p>
        <div ref={ref} className="mt-2">
          <span className="inline-block px-2 py-0.5 rounded text-xs font-mono mb-1" style={{ background: 'rgba(255,255,255,0.1)', color: '#888888' }}>
            AI 原因分析
          </span>
          <p className="text-xs" style={{ color: '#888888' }}>
            {displayed}
          </p>
        </div>
        <div className="mt-3 flex flex-col gap-1.5">
          {warning.actions.map((action, i) => (
            <div key={i} className="flex items-start gap-2">
              <span
                className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: '#7A8BFF', fontSize: 10 }}
              >
                {i + 1}
              </span>
              <span className="text-sm" style={{ color: '#CCCCCC' }}>{action}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/** Custom Tooltip for charts */
function ChartTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg px-3 py-2 text-xs" style={{ background: '#1E1B2E', border: '1px solid #3E3B53' }}>
        {label && <p className="mb-1 font-mono" style={{ color: '#888' }}>{label}</p>}
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color }} className="font-mono">
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

/** Churn customer item */
function ChurnCustomerItem({ customer, index }: { customer: ChurnCustomer; index: number }) {
  const { ref, displayed } = useTypewriter(customer.strategy, 20, 400 + index * 300);

  return (
    <motion.div
      variants={slideInRight}
      custom={0.3 + index * 0.15}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="rounded-xl p-5 transition-all duration-300 hover:-translate-y-1"
      style={{ background: '#2D2A3E' }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
          style={{ background: '#3E3B53' }}
        >
          {customer.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-white">{customer.name}</span>
            <ChurnTag label={customer.tag} color={customer.tagColor} />
          </div>
          <div className="flex items-center gap-4 mt-1 text-xs" style={{ color: '#888888' }}>
            <span>最近消费：{customer.lastVisit}</span>
            <span>频次：{customer.frequency}</span>
            <span className="flex items-center gap-0.5">
              <Star size={10} className="text-warning" />
              {customer.satisfaction}
            </span>
          </div>
        </div>
      </div>
      <div ref={ref} className="mt-3">
        <span className="inline-block px-2 py-0.5 rounded text-xs font-mono mb-1" style={{ background: 'rgba(122,139,255,0.15)', color: '#7A8BFF' }}>
          AI 挽回策略
        </span>
        <p className="text-xs leading-relaxed" style={{ color: '#BBBBBB' }}>
          {displayed}
        </p>
      </div>
      <button
        className="mt-3 inline-flex items-center justify-center rounded-full px-4 py-1.5 text-xs font-medium text-white transition-all duration-300 hover:opacity-90"
        style={{ background: '#7A8BFF' }}
      >
        指派跟进
      </button>
    </motion.div>
  );
}

/** AI Chat bubble */
function ChatBubble({ message, index }: { message: ChatMessage; index: number }) {
  const isUser = message.role === 'user';
  const typewriterText = message.conclusion ?? message.content ?? '';
  const { ref, displayed } = useTypewriter(
    typewriterText,
    25,
    isUser ? 0 : 600 + index * 200
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: isUser ? 30 : -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      {!isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full overflow-hidden" style={{ border: '2px solid #7A8BFF' }}>
          <img src="/ai-avatar.png" alt="AI" className="w-full h-full object-cover" />
        </div>
      )}
      <div
        className={cn(
          'max-w-[80%] rounded-xl px-4 py-3',
          isUser ? 'rounded-tr-sm' : 'rounded-tl-sm'
        )}
        style={{ background: isUser ? '#3E3B53' : '#2D2A3E' }}
      >
        {isUser ? (
          <p className="text-sm text-white">{message.content}</p>
        ) : (
          <div ref={ref}>
            {message.conclusion && (
              <p className="text-sm text-white font-bold mb-2">{message.conclusion}</p>
            )}
            {message.reason && message.conclusion && (
              <>
                <span className="inline-block px-2 py-0.5 rounded text-xs font-mono mb-1" style={{ background: 'rgba(255,255,255,0.1)', color: '#888888' }}>
                  原因分析
                </span>
                <p className="text-xs mb-3" style={{ color: '#BBBBBB' }}>
                  {displayed.length > message.conclusion.length
                    ? displayed.slice(message.conclusion.length)
                    : ''}
                </p>
              </>
            )}
            {message.actions && (
              <div className="flex flex-col gap-1.5">
                {message.actions.map((a, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span
                      className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white"
                      style={{ background: '#7A8BFF', fontSize: 10 }}
                    >
                      {i + 1}
                    </span>
                    <span className="text-sm" style={{ color: '#CCCCCC' }}>{a}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/** Decision progress bar */
function ProgressBar({ progress, color }: { progress: number; color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <div ref={ref} className="flex items-center gap-3">
      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: '#3E3B53' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: isInView ? `${progress}%` : 0 }}
          transition={{ duration: 1, delay: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        />
      </div>
      <span className="text-xs font-mono font-medium" style={{ color }}>
        {progress}%
      </span>
    </div>
  );
}

/** Bottom nav item */
function BottomNavItem({ label, active }: { label: string; active: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1 cursor-pointer">
      {label === '经营总览' && <BarChart3 size={20} style={{ color: active ? '#7A8BFF' : 'rgba(255,255,255,0.4)' }} />}
      {label === 'AI 智能分析' && <Brain size={20} style={{ color: active ? '#7A8BFF' : 'rgba(255,255,255,0.4)' }} />}
      {label === '行业对标' && <Target size={20} style={{ color: active ? '#7A8BFF' : 'rgba(255,255,255,0.4)' }} />}
      {label === '我的' && <User size={20} style={{ color: active ? '#7A8BFF' : 'rgba(255,255,255,0.4)' }} />}
      <span className="text-xs" style={{ color: active ? '#7A8BFF' : 'rgba(255,255,255,0.4)' }}>
        {label}
      </span>
    </div>
  );
}

/* ─────────────────── sections ─────────────────── */

function HeroSection() {
  return (
    <section
      className="relative w-full flex items-center justify-center overflow-hidden"
      style={{ minHeight: '40vh' }}
    >
      {/* Background gradient */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #222842, #1E1B2E)' }} />

      {/* Diffuse glow */}
      <motion.img
        src="/diffuse-glow-1.png"
        alt=""
        className="absolute pointer-events-none"
        style={{
          width: 600,
          height: 600,
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%) scale(2)',
          opacity: 0.2,
        }}
        animate={{ opacity: [0.15, 0.25, 0.15] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-6 py-24" style={{ maxWidth: 1200 }}>
        {/* Pill tag */}
        <motion.span
          variants={fadeIn}
          custom={0.2}
          initial="hidden"
          animate="visible"
          className="inline-flex items-center rounded-full px-4 py-1.5 text-xs font-mono uppercase tracking-[0.05em] border"
          style={{ color: '#AAE8FF', borderColor: '#3E3B53' }}
        >
          老板端 · AI 决策
        </motion.span>

        {/* Title */}
        <motion.h1
          variants={fadeInUp}
          custom={0.3}
          initial="hidden"
          animate="visible"
          className="mt-6 font-display text-4xl md:text-5xl font-light text-white"
          style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}
        >
          AI 辅助经营决策
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={fadeInUp}
          custom={0.5}
          initial="hidden"
          animate="visible"
          className="mt-4 text-lg max-w-lg"
          style={{ color: 'rgba(255,255,255,0.6)' }}
        >
          依托大模型与行业专业数据库，快速掌握美容院经营核心，优化成本与盈利结构。
        </motion.p>

        {/* AI Avatar */}
        <motion.div
          variants={scaleIn}
          custom={0.6}
          initial="hidden"
          animate="visible"
          className="mt-8"
        >
          <motion.div
            animate={{ y: [-10, 10, -10] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <div
              className="w-[120px] h-[120px] rounded-full overflow-hidden"
              style={{
                border: '3px solid transparent',
                background: 'linear-gradient(90deg, #F72585, #7A8BFF) border-box',
                WebkitMask: 'linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)',
                WebkitMaskComposite: 'xor',
                maskComposite: 'exclude',
                boxShadow: '0 0 30px rgba(122,139,255,0.3)',
              }}
            >
              <img src="/ai-avatar.png" alt="AI Avatar" className="w-full h-full object-cover rounded-full" />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function OverviewSection() {
  const [period, setPeriod] = useState('本月');
  const periods = ['今日', '本周', '本月', '自定义'];
  const { ref: summaryRef, displayed: summaryText } = useTypewriter(chartAISummary, 30, 1200);

  return (
    <section className="w-full py-24 md:py-32" style={{ background: '#1E1B2E' }}>
      <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
        <div className="flex flex-col items-center text-center mb-8">
          <SectionPill label="AI 经营总览" delay={0} />
          <motion.h2
            variants={fadeInUp}
            custom={0.3}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-4 font-display text-3xl md:text-5xl font-light text-white"
            style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}
          >
            核心数据，一眼掌握
          </motion.h2>
          <motion.p
            variants={fadeInUp}
            custom={0.4}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mt-3 text-base max-w-xl"
            style={{ color: 'rgba(255,255,255,0.6)' }}
          >
            每日/每周/每月自动生成经营简报，对比行业基准数据。
          </motion.p>
        </div>

        {/* Dashboard frame */}
        <motion.div
          variants={scaleIn}
          custom={0.4}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="rounded-2xl p-6 md:p-8"
          style={{ background: '#222842', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}
        >
          {/* Dashboard header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ background: '#3E3B53' }}>
                花
              </div>
              <span className="text-base font-medium text-white">花漾美容院</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {periods.map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-300',
                    period === p ? 'text-white' : 'text-white/60 hover:text-white'
                  )}
                  style={period === p ? { background: '#7A8BFF' } : { background: '#3E3B53' }}
                >
                  {p}
                </button>
              ))}
              <button
                className="flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium text-white/60 transition-all duration-300 hover:text-white"
                style={{ background: '#3E3B53' }}
              >
                <Mic size={14} />
                语音问答
              </button>
            </div>
          </div>

          {/* 6 Metric cards */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {metricCards.map((card) => (
              <MetricCardItem key={card.id} card={card} />
            ))}
          </motion.div>

          {/* AI Smart Warnings */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bell size={16} className="text-ai-primary" />
                <span className="text-base font-medium text-white">AI 智能预警</span>
              </div>
              <span className="text-xs cursor-pointer transition-colors duration-300 hover:opacity-80" style={{ color: '#7A8BFF' }}>
                查看全部 →
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {warnings.map((w, i) => (
                <WarningCard key={w.id} warning={w} index={i} />
              ))}
            </div>
          </div>

          {/* Charts */}
          <div className="mt-8">
            <h3 className="text-base font-medium text-white mb-4">客流趋势 & 营收结构</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Traffic trend line chart */}
              <div className="rounded-xl p-4" style={{ background: '#2D2A3E' }}>
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={trafficTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="trafficGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7A8BFF" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#7A8BFF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3E3B53" />
                    <XAxis dataKey="date" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#7A8BFF"
                      strokeWidth={2}
                      fill="url(#trafficGradient)"
                      dot={{ r: 3, fill: '#7A8BFF', stroke: '#222842', strokeWidth: 2 }}
                      activeDot={{ r: 5, fill: '#7A8BFF', stroke: '#FFFFFF', strokeWidth: 2 }}
                      animationDuration={1200}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Revenue structure pie chart */}
              <div className="rounded-xl p-4" style={{ background: '#2D2A3E' }}>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={revenueStructureData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      animationDuration={800}
                      animationBegin={200}
                    >
                      {revenueStructureData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                    <Legend
                      formatter={(value: string) => (
                        <span style={{ color: '#BBBBBB', fontSize: 12 }}>{value}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Beautician efficiency bar chart */}
              <div className="rounded-xl p-4 lg:col-span-2" style={{ background: '#2D2A3E' }}>
                <h4 className="text-sm font-medium text-white mb-3">美容师效率排名</h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={beauticianEfficiencyData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#3E3B53" horizontal={false} />
                    <XAxis type="number" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis dataKey="name" type="category" stroke="#BBBBBB" fontSize={12} tickLine={false} axisLine={false} width={50} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="revenue" name="营收(元)" fill="#7A8BFF" radius={[0, 4, 4, 0]} animationDuration={800} />
                    <Bar dataKey="orders" name="订单数" fill="#4ECDC4" radius={[0, 4, 4, 0]} animationDuration={800} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI Chart Summary */}
            <motion.div
              variants={fadeIn}
              custom={1.2}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              ref={summaryRef}
              className="mt-4 flex items-start gap-2 rounded-lg p-3"
              style={{ background: 'rgba(122,139,255,0.1)' }}
            >
              <Sparkles size={16} className="mt-0.5 shrink-0" style={{ color: '#7A8BFF' }} />
              <p className="text-sm" style={{ color: '#7A8BFF' }}>
                {summaryText}
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* Bottom nav mock */}
        <motion.div
          variants={fadeIn}
          custom={1.0}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-8 flex items-center justify-around rounded-xl py-3 px-6 mx-auto"
          style={{ background: '#222842', maxWidth: 480 }}
        >
          {bottomNavItems.map((item) => (
            <BottomNavItem key={item.label} label={item.label} active={item.active} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function BriefingSection() {
  return (
    <section className="w-full py-24 md:py-32" style={{ background: '#2D2A3E' }}>
      <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
        <SectionPill label="AI 经营简报" delay={0} />
        <SectionTitle
          title="自动生成经营白皮书"
          subtitle="每日/每周/每月自动生成，纯大白话总结经营要点。"
          delay={0.15}
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {briefings.map((briefing) => (
            <motion.div
              key={briefing.id}
              variants={staggerChild}
              className="rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1"
              style={{ background: '#222842' }}
            >
              <AIGradientStrip />
              <div className="p-6">
                <h3 className="text-lg font-medium text-white">{briefing.title}</h3>
                <p className="mt-1 text-sm" style={{ color: '#888888' }}>{briefing.date}</p>
                <ul className="mt-4 space-y-2">
                  {briefing.points.map((point, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm" style={{ color: '#BBBBBB' }}>
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-ai-primary shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
                <button className="mt-4 inline-flex items-center gap-1 text-sm font-medium transition-colors duration-300 hover:opacity-80" style={{ color: '#7A8BFF' }}>
                  {briefing.id === 'b3' && <Download size={14} />}
                  {briefing.linkText}
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function ChurnSection() {
  return (
    <section className="w-full py-24 md:py-32" style={{ background: '#1E1B2E' }}>
      <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
        <SectionPill label="流失预警" delay={0} />
        <SectionTitle
          title="提前挽留，防患未然"
          subtitle="AI 识别高流失风险客户，自动生成挽回策略。"
          delay={0.15}
        />

        <div className="flex flex-col gap-4">
          {churnCustomers.map((customer, i) => (
            <ChurnCustomerItem key={customer.id} customer={customer} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function BenchmarkSection() {
  const { ref, displayed } = useTypewriter(competitiveStrategy.reason, 25, 800);

  return (
    <section className="w-full py-24 md:py-32" style={{ background: '#2D2A3E' }}>
      <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
        <SectionPill label="行业对标" delay={0} />
        <SectionTitle title="知己知彼，领先一步" delay={0.15} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Benchmark table */}
          <motion.div
            variants={fadeInUp}
            custom={0.3}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="rounded-xl p-6"
            style={{ background: '#222842' }}
          >
            <h3 className="text-lg font-medium text-white mb-4">行业基准对标</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid #3E3B53' }}>
                    <th className="text-left text-xs font-mono uppercase tracking-wider py-3 pr-4" style={{ color: '#888888' }}>指标</th>
                    <th className="text-left text-xs font-mono uppercase tracking-wider py-3 pr-4" style={{ color: '#888888' }}>本店数据</th>
                    <th className="text-left text-xs font-mono uppercase tracking-wider py-3" style={{ color: '#888888' }}>同城同规模均值</th>
                  </tr>
                </thead>
                <motion.tbody
                  variants={staggerContainer}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                >
                  {benchmarks.map((b) => (
                    <motion.tr
                      key={b.metric}
                      variants={staggerChild}
                      style={{ borderBottom: '1px solid rgba(62,59,83,0.5)' }}
                    >
                      <td className="py-3 pr-4 text-sm text-white">{b.metric}</td>
                      <td className="py-3 pr-4 text-sm font-mono font-medium text-white">{b.storeValue}</td>
                      <td className="py-3 text-sm font-mono flex items-center gap-1.5" style={{ color: '#888888' }}>
                        {b.industryValue}
                        {b.better ? (
                          <ArrowUp size={14} className="text-success" />
                        ) : (
                          <ArrowDown size={14} className="text-danger" />
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </motion.tbody>
              </table>
            </div>
          </motion.div>

          {/* Competitor activities */}
          <motion.div
            variants={slideInRight}
            custom={0.4}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h3 className="text-lg font-medium text-white mb-4">竞品动态监测</h3>
            <div className="flex flex-col gap-3">
              {competitorActivities.map((comp, i) => (
                <motion.div
                  key={comp.id}
                  variants={slideInRight}
                  custom={0.4 + i * 0.12}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="rounded-lg p-4"
                  style={{ background: '#222842' }}
                >
                  <span className="text-xs font-semibold" style={{ color: '#7A8BFF' }}>{comp.competitor}</span>
                  <p className="mt-1 text-sm" style={{ color: '#BBBBBB' }}>{comp.content}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* AI Competitive Strategy */}
        <motion.div
          variants={fadeInUp}
          custom={0.5}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-8 rounded-xl overflow-hidden"
          style={{ background: '#222842' }}
        >
          <AIGradientStrip />
          <div className="p-6">
            <h3 className="text-lg font-medium text-white mb-4">AI 竞争策略推荐</h3>
            <p className="text-sm font-bold text-white mb-2">{competitiveStrategy.conclusion}</p>
            <div ref={ref} className="mb-4">
              <span className="inline-block px-2 py-0.5 rounded text-xs font-mono mb-1" style={{ background: 'rgba(255,255,255,0.1)', color: '#888888' }}>
                原因拆解
              </span>
              <p className="text-xs" style={{ color: '#BBBBBB' }}>{displayed}</p>
            </div>
            <div className="flex flex-col gap-2">
              {competitiveStrategy.actions.map((action, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span
                    className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: '#7A8BFF', fontSize: 10 }}
                  >
                    {i + 1}
                  </span>
                  <span className="text-sm" style={{ color: '#CCCCCC' }}>{action}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function ChatSection() {
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(chatHistory);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = useCallback(() => {
    if (!chatInput.trim()) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: chatInput,
    };
    const aiMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: 'ai',
      conclusion: '收到您的提问，AI 正在分析中...',
      reason: '基于您门店近 30 天的经营数据，我将为您提供详细分析和可落地的建议。',
      actions: [
        '建议您关注周末时段的客流变化趋势',
        '可以针对高价值客户推出个性化服务方案',
        '优化排班和库存管理以降低成本',
      ],
    };
    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setChatInput('');
  }, [chatInput]);

  const handleQuickQuestion = useCallback((q: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
    };
    const aiMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: 'ai',
      conclusion: '根据您的经营数据分析，问题出在周末时段的客户流失和竞品分流。',
      reason: '数据显示您的门店工作日表现良好，但周末预约量较上月下降 18%，主要原因是周边 2 家竞品推出限时活动分流了客户。同时，您的客户满意度保持在 4.8 分的高水平，说明服务质量不是主要问题。',
      actions: [
        '推出"会员专属周末体验"活动，提供限时增值服务',
        '优化社交媒体营销，提前一周发布周末预约提醒',
        '与周边互补业态合作，推出联合优惠套餐',
      ],
    };
    setMessages((prev) => [...prev, userMsg, aiMsg]);
  }, []);

  return (
    <section className="w-full py-24 md:py-32" style={{ background: '#1E1B2E' }}>
      <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
        <SectionPill label="AI 智能问答" delay={0} />
        <SectionTitle
          title="您的智能经营顾问"
          subtitle="支持文字输入和语音输入，自然语言交互，定制化咨询。"
          delay={0.15}
        />

        {/* Chat interface */}
        <motion.div
          variants={scaleIn}
          custom={0.3}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mx-auto rounded-2xl p-6"
          style={{ background: '#222842', maxWidth: 800 }}
        >
          {/* Messages */}
          <div className="flex flex-col gap-4 mb-6" style={{ maxHeight: 500, overflowY: 'auto' }}>
            {messages.map((msg, i) => (
              <ChatBubble key={msg.id} message={msg} index={i} />
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Input area */}
          <div
            className="flex items-center gap-3 rounded-xl px-4 py-3"
            style={{ background: '#3E3B53' }}
          >
            <Mic size={18} className="cursor-pointer transition-colors duration-300 hover:text-ai-primary" style={{ color: '#888888' }} />
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="输入您的问题..."
              className="flex-1 bg-transparent text-sm text-white placeholder-white/40 outline-none"
            />
            <button
              onClick={handleSend}
              className="transition-colors duration-300 hover:text-ai-primary"
              style={{ color: '#7A8BFF' }}
            >
              <Send size={18} />
            </button>
          </div>
        </motion.div>

        {/* Quick questions */}
        <motion.div
          variants={fadeInUp}
          custom={0.5}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-8 mx-auto"
          style={{ maxWidth: 800 }}
        >
          <p className="text-xs mb-3" style={{ color: '#888888' }}>常见问题</p>
          <div className="flex flex-wrap gap-2">
            {presetQuestions.map((q, i) => (
              <motion.button
                key={q}
                variants={fadeIn}
                custom={0.6 + i * 0.1}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                onClick={() => handleQuickQuestion(q)}
                className="rounded-full px-4 py-2 text-xs text-white transition-all duration-300 hover:brightness-125"
                style={{ background: '#2D2A3E', border: '1px solid #3E3B53' }}
              >
                {q}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function TrackingSection() {
  return (
    <section className="w-full py-24 md:py-32" style={{ background: '#2D2A3E' }}>
      <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
        <SectionPill label="决策跟踪" delay={0} />
        <SectionTitle
          title="从建议到落地，全程跟踪"
          subtitle="AI 决策建议一键推送至管理员落地执行，跟踪执行进度，复盘决策效果。"
          delay={0.15}
        />

        <div className="flex flex-col gap-6">
          {decisions.map((d, i) => (
            <motion.div
              key={d.id}
              variants={fadeInUp}
              custom={0.3 + i * 0.15}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1"
              style={{ background: '#222842' }}
            >
              <AIGradientStrip />
              <div className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                  <h3 className="text-lg font-medium text-white">{d.title}</h3>
                  <span className="text-xs" style={{ color: '#888888' }}>{d.source}</span>
                </div>

                {/* Steps */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {d.steps.map((step, j) => (
                    <div key={j} className="flex items-center gap-1">
                      {j > 0 && <ChevronRight size={12} style={{ color: '#888888' }} />}
                      <span
                        className={cn(
                          'text-xs',
                          j < d.completedSteps ? 'text-success' : 'text-white/40'
                        )}
                      >
                        {step}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Progress bar */}
                <ProgressBar progress={d.progress} color={d.progressColor} />

                {/* Effect */}
                <div className="mt-4 flex items-center justify-between">
                  <p
                    className="text-sm font-medium"
                    style={{ color: d.progress === 100 ? '#22C55E' : d.progressColor }}
                  >
                    {d.effectText}
                  </p>
                  <button
                    className={cn(
                      'inline-flex items-center justify-center rounded-full px-4 py-1.5 text-xs font-medium text-white transition-all duration-300 hover:opacity-90',
                      d.actionText === '催促审批' ? '' : ''
                    )}
                    style={{
                      background: d.actionText === '催促审批' ? '#FF3B5C' : 'transparent',
                      color: d.actionText === '催促审批' ? '#FFFFFF' : '#7A8BFF',
                      border: d.actionText === '催促审批' ? 'none' : '1px solid #7A8BFF',
                    }}
                  >
                    {d.actionText}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="relative w-full flex items-center justify-center overflow-hidden" style={{ minHeight: '40vh' }}>
      {/* Gradient background */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #222842, #1E1B2E)' }} />

      {/* Decorative glows */}
      <motion.img
        src="/diffuse-glow-1.png"
        alt=""
        className="absolute pointer-events-none"
        style={{
          width: 400,
          height: 400,
          top: '20%',
          left: '10%',
          opacity: 0.3,
        }}
        animate={{ x: [0, 20, 0], y: [0, -15, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.img
        src="/diffuse-glow-2.png"
        alt=""
        className="absolute pointer-events-none"
        style={{
          width: 400,
          height: 400,
          bottom: '10%',
          right: '10%',
          opacity: 0.25,
        }}
        animate={{ x: [0, -20, 0], y: [0, 15, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-6 py-24">
        <motion.h2
          variants={fadeInUp}
          custom={0.2}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="font-display text-3xl md:text-5xl font-light text-white"
          style={{ letterSpacing: '-0.02em', lineHeight: 1.1 }}
        >
          让 AI 成为您的经营智囊
        </motion.h2>
        <motion.p
          variants={fadeInUp}
          custom={0.4}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-4 text-lg max-w-lg"
          style={{ color: 'rgba(255,255,255,0.8)' }}
        >
          立即体验 BeautyAI 智能决策，开启数据驱动的经营新时代。
        </motion.p>
        <motion.button
          variants={scaleIn}
          custom={0.6}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          className="mt-8 rounded-full px-8 py-3 text-base font-medium text-white transition-all duration-300 hover:opacity-90"
          style={{ background: '#7A8BFF' }}
        >
          立即体验 AI 决策
        </motion.button>
      </div>
    </section>
  );
}

/* ─────────────────── main page ─────────────────── */

export default function BossPortal() {
  return (
    <div className="w-full" style={{ background: '#1E1B2E' }}>
      <HeroSection />
      <OverviewSection />
      <BriefingSection />
      <ChurnSection />
      <BenchmarkSection />
      <ChatSection />
      <TrackingSection />
      <CTASection />
    </div>
  );
}
