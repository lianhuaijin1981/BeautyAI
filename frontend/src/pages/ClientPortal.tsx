import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
  Home,
  Calendar,
  User,
  Gift,
  Search,
  Users,
  CheckCircle,
  Star,
  ChevronRight,
  Bell,
  MapPin,
  Clock,
  FileText,
  MessageSquare,
  Tag,
  ShoppingBag,
  Check,
  Sparkles,
  Percent,
  Heart,
  Share2,
  Settings,
  Menu,
} from 'lucide-react';
import {
  services,
  beauticians,
  generateTimeSlots,
  appointments,
  coupons,
  userProfile,
  salonInfo,
  serviceCategories,
  surveyQuestions,
  orderHistory,
} from '@/data/clientData';
import type {
  ServiceItem,
  Beautician,
} from '@/data/clientData';

/* ─────────── easing presets ─────────── */
const easeOut = [0.16, 1, 0.3, 1] as [number, number, number, number];

/* ─────────── shared animation variants ─────────── */
const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const staggerItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: easeOut } },
};

/* ═══════════════════════════════════════════════
   Mobile App Simulator Component
   ═══════════════════════════════════════════════ */

type AppScreen = 'home' | 'booking' | 'profile' | 'activities';
type BookingStep = 'service' | 'beautician' | 'time' | 'confirm';

function StarRating({ rating, max = 5, size = 14, interactive = false, onRate }: {
  rating: number; max?: number; size?: number; interactive?: boolean; onRate?: (r: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => {
        const filled = interactive ? (hovered > 0 ? i < hovered : i < rating) : i < rating;
        return (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            onMouseEnter={() => interactive && setHovered(i + 1)}
            onMouseLeave={() => interactive && setHovered(0)}
            onClick={() => interactive && onRate?.(i + 1)}
            className={interactive ? 'cursor-pointer' : 'cursor-default'}
          >
            <Star
              size={size}
              className={filled ? 'text-[#FFB347] fill-[#FFB347]' : 'text-[#DDDDDD]'}
            />
          </button>
        );
      })}
    </div>
  );
}

function MobileSimulator() {
  const [activeTab, setActiveTab] = useState<AppScreen>('home');
  const [bookingStep, setBookingStep] = useState<BookingStep>('service');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedBeautician, setSelectedBeautician] = useState<Beautician | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('2024-12-25');
  const [notes, setNotes] = useState('');
  const [surveyRatings, setSurveyRatings] = useState<Record<string, number>>({});
  const [surveyText, setSurveyText] = useState('');
  const [surveySubmitted, setSurveySubmitted] = useState(false);
  const [claimedCoupons, setClaimedCoupons] = useState<Set<string>>(new Set(['c2', 'c4']));
  const [activeCategory, setActiveCategory] = useState('全部');
  const [bookingComplete, setBookingComplete] = useState(false);

  const tabs = [
    { id: 'home' as AppScreen, label: '首页', Icon: Home },
    { id: 'booking' as AppScreen, label: '预约', Icon: Calendar },
    { id: 'profile' as AppScreen, label: '我的', Icon: User },
    { id: 'activities' as AppScreen, label: '活动', Icon: Gift },
  ];

  const filteredServices = activeCategory === '全部'
    ? services
    : services.filter((s) => s.category === activeCategory);

  const timeSlots = useMemo(() => generateTimeSlots(selectedDate), [selectedDate]);

  const resetBooking = () => {
    setBookingStep('service');
    setSelectedService(null);
    setSelectedBeautician(null);
    setSelectedTime('');
    setNotes('');
    setBookingComplete(false);
  };

  const handleClaimCoupon = (id: string) => {
    setClaimedCoupons((prev) => new Set([...prev, id]));
  };

  const renderHomeScreen = () => (
    <div className="flex-1 overflow-y-auto bg-[#FAFAFA]">
      {/* Promo Banner */}
      <div className="relative mx-3 mt-3 rounded-2xl overflow-hidden bg-gradient-to-r from-[#e04496] to-[#FDD7FF] p-4 text-white">
        <div className="relative z-10">
          <p className="text-xs font-mono uppercase tracking-wider opacity-80">限时优惠</p>
          <p className="text-lg font-semibold mt-1">年末狂欢 全场8折</p>
          <p className="text-xs mt-1 opacity-80">即日起至12月31日</p>
        </div>
        <div className="absolute right-2 top-2 w-16 h-16 rounded-full bg-white/10" />
        <div className="absolute right-8 bottom-1 w-10 h-10 rounded-full bg-white/10" />
      </div>

      {/* Salon Intro */}
      <div className="mx-3 mt-3 rounded-xl bg-white p-4 shadow-card">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#e04496] to-[#FDD7FF] flex items-center justify-center text-white text-lg font-semibold">
            B
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-[#111111]">{salonInfo.name}</h3>
            <div className="flex items-center gap-1 mt-0.5">
              <StarRating rating={5} size={10} />
              <span className="text-xs text-[#555555]">{salonInfo.rating}</span>
            </div>
          </div>
          <ChevronRight size={16} className="text-[#999]" />
        </div>
      </div>

      {/* Hot Projects */}
      <div className="px-3 mt-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-[#111111]">热门项目</h3>
          <span className="text-xs text-[#e04496]">查看全部</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 snap-x">
          {services.slice(0, 4).map((s) => (
            <button
              key={s.id}
              onClick={() => { setActiveTab('booking'); setBookingStep('service'); }}
              className="snap-start flex-shrink-0 w-32 rounded-xl bg-white p-2.5 shadow-card text-left"
            >
              <div className="w-full h-16 rounded-lg bg-gradient-to-br from-[#FDD7FF] to-[#e04496]/20 flex items-center justify-center mb-1.5">
                <Sparkles size={20} className="text-[#e04496]" />
              </div>
              <p className="text-xs font-medium text-[#111111] truncate">{s.name}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-xs font-semibold text-[#e04496]">¥{s.price}</span>
                {s.originalPrice && (
                  <span className="text-[10px] text-[#999] line-through">¥{s.originalPrice}</span>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Booking Entry */}
      <div className="mx-3 mt-3 rounded-xl bg-gradient-to-r from-[#222842] to-[#3E3B53] p-4 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs opacity-60">一键预约</p>
            <p className="text-sm font-semibold mt-0.5">选择您心仪的服务</p>
          </div>
          <button
            onClick={() => { setActiveTab('booking'); setBookingStep('service'); }}
            className="px-4 py-1.5 rounded-full bg-[#e04496] text-xs font-medium"
          >
            去预约
          </button>
        </div>
      </div>

      {/* Coupon Entrance */}
      <div className="mx-3 mt-3 mb-4 rounded-xl bg-white p-4 shadow-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#FFF0F5] flex items-center justify-center">
              <Percent size={16} className="text-[#e04496]" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#111111]">优惠券</p>
              <p className="text-xs text-[#555555]">{claimedCoupons.size}张可用</p>
            </div>
          </div>
          <button onClick={() => setActiveTab('activities')} className="text-xs text-[#e04496] font-medium">
            去查看
          </button>
        </div>
      </div>
    </div>
  );

  const renderBookingFlow = () => {
    if (bookingComplete) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#FAFAFA] p-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="w-16 h-16 rounded-full bg-[#22C55E]/10 flex items-center justify-center mb-4"
          >
            <CheckCircle size={32} className="text-[#22C55E]" />
          </motion.div>
          <h3 className="text-base font-semibold text-[#111111]">预约成功！</h3>
          <p className="text-xs text-[#555555] mt-1 text-center">
            {selectedService?.name} · {selectedBeautician?.name} · {selectedDate} {selectedTime}
          </p>
          <button
            onClick={() => { resetBooking(); setActiveTab('home'); }}
            className="mt-6 px-6 py-2 rounded-full bg-[#e04496] text-white text-sm"
          >
            返回首页
          </button>
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col bg-[#FAFAFA] overflow-hidden">
        {/* Step Indicator */}
        <div className="bg-white px-3 py-3 border-b border-[#EEEEEE]">
          <div className="flex items-center justify-between">
            {[
              { key: 'service' as BookingStep, label: '项目', num: 1 },
              { key: 'beautician' as BookingStep, label: '美容师', num: 2 },
              { key: 'time' as BookingStep, label: '时间', num: 3 },
              { key: 'confirm' as BookingStep, label: '确认', num: 4 },
            ].map((step, idx) => {
              const isActive = bookingStep === step.key;
              const isDone =
                (step.key === 'service' && selectedService) ||
                (step.key === 'beautician' && selectedBeautician) ||
                (step.key === 'time' && selectedTime) ||
                (step.key === 'confirm' && bookingComplete);
              return (
                <div key={step.key} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold transition-colors ${
                        isActive || isDone
                          ? 'bg-[#e04496] text-white'
                          : 'bg-[#EEEEEE] text-[#999]'
                      }`}
                    >
                      {isDone && !isActive ? <Check size={12} /> : step.num}
                    </div>
                    <span
                      className={`text-[10px] mt-0.5 ${isActive ? 'text-[#e04496] font-medium' : 'text-[#999]'}`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {idx < 3 && (
                    <div className={`w-6 h-[2px] mx-0.5 ${isDone ? 'bg-[#e04496]' : 'bg-[#EEEEEE]'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto p-3">
          <AnimatePresence mode="wait">
            {bookingStep === 'service' && (
              <motion.div
                key="service"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                {/* Category Filter */}
                <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2">
                  {serviceCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                        activeCategory === cat
                          ? 'bg-[#e04496] text-white'
                          : 'bg-white text-[#555555] border border-[#EEEEEE]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                {/* Service List */}
                <div className="space-y-2">
                  {filteredServices.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => { setSelectedService(s); setBookingStep('beautician'); }}
                      className="w-full rounded-xl bg-white p-3 shadow-card text-left flex gap-3"
                    >
                      <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-[#FDD7FF] to-[#e04496]/20 flex items-center justify-center flex-shrink-0">
                        <Sparkles size={20} className="text-[#e04496]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-[#111111]">{s.name}</h4>
                        <p className="text-[10px] text-[#555555] mt-0.5 line-clamp-1">{s.description}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star size={10} className="text-[#FFB347] fill-[#FFB347]" />
                          <span className="text-[10px] text-[#555555]">{s.rating}</span>
                          <span className="text-[10px] text-[#999]">({s.reviewCount}条)</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-semibold text-[#e04496]">¥{s.price}</span>
                          {s.originalPrice && (
                            <span className="text-xs text-[#999] line-through">¥{s.originalPrice}</span>
                          )}
                          <span className="text-[10px] text-[#999]">{s.duration}</span>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-[#CCC] self-center flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {bookingStep === 'beautician' && (
              <motion.div
                key="beautician"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <p className="text-xs text-[#555555] mb-2">已选项目：{selectedService?.name}</p>
                <div className="space-y-2">
                  {beauticians.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => { setSelectedBeautician(b); setBookingStep('time'); }}
                      className="w-full rounded-xl bg-white p-3 shadow-card text-left flex gap-3"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FDD7FF] to-[#e04496]/30 flex items-center justify-center flex-shrink-0 text-[#e04496] font-semibold">
                        {b.name[0]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-sm font-medium text-[#111111]">{b.name}</h4>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#FFF0F5] text-[#e04496]">
                            {b.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <StarRating rating={Math.floor(b.rating)} size={10} />
                          <span className="text-[10px] text-[#555555]">{b.rating}</span>
                        </div>
                        <p className="text-[10px] text-[#555555] mt-0.5">{b.bio}</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {b.specialties.map((sp) => (
                            <span key={sp} className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F5F5F5] text-[#555555]">
                              {sp}
                            </span>
                          ))}
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-[#CCC] self-center flex-shrink-0" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {bookingStep === 'time' && (
              <motion.div
                key="time"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <p className="text-xs text-[#555555] mb-2">
                  {selectedService?.name} · {selectedBeautician?.name}
                </p>
                {/* Date selector */}
                <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2">
                  {['2024-12-23', '2024-12-24', '2024-12-25', '2024-12-26', '2024-12-27'].map((d) => (
                    <button
                      key={d}
                      onClick={() => setSelectedDate(d)}
                      className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-center transition-colors ${
                        selectedDate === d
                          ? 'bg-[#e04496] text-white'
                          : 'bg-white text-[#555555] border border-[#EEEEEE]'
                      }`}
                    >
                      <p className="text-[10px]">{d.slice(5)}</p>
                    </button>
                  ))}
                </div>
                {/* Time slots */}
                <div className="grid grid-cols-3 gap-2">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot.id}
                      disabled={!slot.available}
                      onClick={() => { setSelectedTime(slot.time); setBookingStep('confirm'); }}
                      className={`py-2 rounded-xl text-xs font-medium transition-colors ${
                        selectedTime === slot.time
                          ? 'bg-[#e04496] text-white'
                          : slot.available
                            ? 'bg-white text-[#111111] border border-[#EEEEEE]'
                            : 'bg-[#F5F5F5] text-[#CCCCCC] cursor-not-allowed'
                      }`}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3 mt-3 text-[10px] text-[#555555]">
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#e04496]" />可选</div>
                  <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-[#CCCCCC]" />已满</div>
                </div>
              </motion.div>
            )}

            {bookingStep === 'confirm' && (
              <motion.div
                key="confirm"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <div className="rounded-xl bg-white p-4 shadow-card space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#555555]">服务项目</span>
                    <span className="text-sm font-medium text-[#111111]">{selectedService?.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#555555]">美容师</span>
                    <span className="text-sm font-medium text-[#111111]">{selectedBeautician?.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#555555]">预约时间</span>
                    <span className="text-sm font-medium text-[#111111]">{selectedDate} {selectedTime}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#555555]">服务时长</span>
                    <span className="text-sm font-medium text-[#111111]">{selectedService?.duration}</span>
                  </div>
                  <div className="h-px bg-[#EEEEEE]" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#555555]">费用</span>
                    <span className="text-lg font-semibold text-[#e04496]">¥{selectedService?.price}</span>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-white p-4 shadow-card">
                  <label className="text-xs text-[#555555] block mb-1.5">备注信息</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="请输入肤质、偏好、禁忌等备注..."
                    className="w-full h-20 rounded-lg border border-[#EEEEEE] p-2.5 text-xs text-[#111111] placeholder:text-[#CCC] resize-none focus:outline-none focus:border-[#e04496]"
                  />
                </div>

                <button
                  onClick={() => setBookingComplete(true)}
                  className="w-full mt-3 py-3 rounded-full bg-[#e04496] text-white text-sm font-semibold"
                >
                  确认预约
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Back Button (for booking steps) */}
        {bookingStep !== 'service' && !bookingComplete && (
          <div className="bg-white border-t border-[#EEEEEE] px-3 py-2">
            <button
              onClick={() => {
                if (bookingStep === 'beautician') { setBookingStep('service'); setSelectedService(null); }
                else if (bookingStep === 'time') { setBookingStep('beautician'); setSelectedBeautician(null); }
                else if (bookingStep === 'confirm') { setBookingStep('time'); setSelectedTime(''); }
              }}
              className="text-xs text-[#555555] flex items-center gap-1"
            >
              <ChevronRight size={12} className="rotate-180" /> 上一步
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderAppointmentList = () => {
    const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
      pending: { color: 'text-[#FFB347]', bg: 'bg-[#FFB347]/10', label: '待确认' },
      verified: { color: 'text-[#22C55E]', bg: 'bg-[#22C55E]/10', label: '已确认' },
      cancelled: { color: 'text-[#FF3B5C]', bg: 'bg-[#FF3B5C]/10', label: '已取消' },
      expired: { color: 'text-[#999]', bg: 'bg-[#F5F5F5]', label: '已过期' },
    };

    return (
      <div className="flex-1 overflow-y-auto bg-[#FAFAFA] p-3 space-y-2">
        <h3 className="text-sm font-semibold text-[#111111] mb-2">我的预约</h3>
        {appointments.map((appt) => {
          const st = statusConfig[appt.status];
          return (
            <div key={appt.id} className="rounded-xl bg-white p-3 shadow-card">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-[#111111]">{appt.serviceName}</h4>
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${st.bg} ${st.color}`}>{st.label}</span>
              </div>
              <p className="text-xs text-[#555555] mt-1">{appt.beauticianName} · {appt.duration}</p>
              <div className="flex items-center gap-1 mt-1 text-xs text-[#555555]">
                <Calendar size={10} /> {appt.date} <Clock size={10} className="ml-1" /> {appt.time}
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm font-semibold text-[#e04496]">¥{appt.price}</span>
                {appt.status === 'pending' && (
                  <div className="flex gap-1.5">
                    <button className="px-2.5 py-1 rounded-full border border-[#EEEEEE] text-[10px] text-[#555555]">
                      取消
                    </button>
                    <button className="px-2.5 py-1 rounded-full bg-[#e04496] text-[10px] text-white">
                      修改
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderProfileScreen = () => (
    <div className="flex-1 overflow-y-auto bg-[#FAFAFA]">
      {/* User Header */}
      <div className="bg-gradient-to-r from-[#e04496] to-[#FDD7FF] p-4 text-white">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-xl font-semibold">
            {userProfile.name[0]}
          </div>
          <div className="flex-1">
            <h3 className="text-base font-semibold">{userProfile.name}</h3>
            <p className="text-xs opacity-80">{userProfile.phone}</p>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">{userProfile.memberLevel}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">{userProfile.skinType}</span>
            </div>
          </div>
          <Settings size={18} className="opacity-60" />
        </div>
        <div className="flex justify-around mt-4">
          <div className="text-center">
            <p className="text-lg font-semibold">{userProfile.points}</p>
            <p className="text-[10px] opacity-70">积分</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold">{userProfile.couponCount}</p>
            <p className="text-[10px] opacity-70">优惠券</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold">{userProfile.appointmentCount}</p>
            <p className="text-[10px] opacity-70">预约次数</p>
          </div>
        </div>
      </div>

      {/* Menu Grid */}
      <div className="p-3 grid grid-cols-3 gap-2">
        {[
          { icon: ShoppingBag, label: '订单记录', color: '#e04496' },
          { icon: Tag, label: '优惠券', color: '#7A8BFF' },
          { icon: MessageSquare, label: '消息中心', color: '#4ECDC4', badge: 2 },
          { icon: FileText, label: '满意度反馈', color: '#F72585' },
          { icon: MapPin, label: '门店信息', color: '#FF9FDF' },
          { icon: Heart, label: '我的收藏', color: '#FF5E99' },
        ].map((item) => (
          <button key={item.label} className="rounded-xl bg-white p-3 shadow-card flex flex-col items-center gap-1.5">
            <div className="relative">
              <item.icon size={20} style={{ color: item.color }} />
              {'badge' in item && item.badge && (
                <span className="absolute -right-2 -top-1 w-3.5 h-3.5 rounded-full bg-[#FF3B5C] text-white text-[8px] flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </div>
            <span className="text-[11px] text-[#555555]">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Survey Section */}
      <div className="mx-3 mb-3 rounded-xl bg-white p-4 shadow-card">
        <h4 className="text-sm font-medium text-[#111111] mb-2">满意度调研</h4>
        {surveySubmitted ? (
          <div className="text-center py-3">
            <CheckCircle size={24} className="text-[#22C55E] mx-auto mb-1" />
            <p className="text-xs text-[#555555]">感谢您的反馈！</p>
          </div>
        ) : (
          <>
            {surveyQuestions.map((q) => (
              <div key={q.id} className="flex items-center justify-between py-1.5">
                <span className="text-xs text-[#555555]">{q.question}</span>
                <StarRating
                  rating={surveyRatings[q.id] || 0}
                  size={14}
                  interactive
                  onRate={(r) => setSurveyRatings((prev) => ({ ...prev, [q.id]: r }))}
                />
              </div>
            ))}
            <textarea
              value={surveyText}
              onChange={(e) => setSurveyText(e.target.value)}
              placeholder="其他建议或意见..."
              className="w-full h-16 rounded-lg border border-[#EEEEEE] p-2 text-xs text-[#111111] placeholder:text-[#CCC] resize-none focus:outline-none focus:border-[#e04496] mt-2"
            />
            <button
              onClick={() => setSurveySubmitted(true)}
              className="w-full mt-2 py-2 rounded-full bg-[#e04496] text-white text-xs font-medium"
            >
              提交评价
            </button>
          </>
        )}
      </div>

      {/* Order History Preview */}
      <div className="mx-3 mb-4 rounded-xl bg-white p-4 shadow-card">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-medium text-[#111111]">最近订单</h4>
          <span className="text-[10px] text-[#e04496]">查看全部</span>
        </div>
        {orderHistory.slice(0, 2).map((order) => (
          <div key={order.id} className="flex items-center justify-between py-1.5 border-b border-[#F5F5F5] last:border-0">
            <div>
              <p className="text-xs text-[#111111]">{order.serviceName}</p>
              <p className="text-[10px] text-[#999]">{order.date}</p>
            </div>
            <span className="text-xs font-medium text-[#e04496]">¥{order.price}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const renderActivitiesScreen = () => (
    <div className="flex-1 overflow-y-auto bg-[#FAFAFA] p-3">
      <h3 className="text-sm font-semibold text-[#111111] mb-2">优惠活动</h3>
      {coupons.map((coupon) => {
        const isClaimed = claimedCoupons.has(coupon.id);
        return (
          <motion.div
            key={coupon.id}
            layout
            className="rounded-xl bg-white shadow-card overflow-hidden mb-2"
          >
            <div className={`h-1.5 bg-gradient-to-r ${coupon.color}`} />
            <div className="p-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-[#111111]">{coupon.title}</h4>
                <span className="text-lg font-semibold text-[#e04496]">{coupon.discount}</span>
              </div>
              <p className="text-xs text-[#555555] mt-0.5">{coupon.description}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-[#999]">有效期至 {coupon.validUntil}</span>
                <button
                  onClick={() => !isClaimed && handleClaimCoupon(coupon.id)}
                  disabled={isClaimed}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    isClaimed
                      ? 'bg-[#F5F5F5] text-[#999]'
                      : 'bg-[#e04496] text-white'
                  }`}
                >
                  {isClaimed ? '已领取' : '领取'}
                </button>
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Share Banner */}
      <div className="mt-3 rounded-xl bg-gradient-to-r from-[#222842] to-[#3E3B53] p-4 text-white text-center">
        <Share2 size={20} className="mx-auto mb-1 opacity-60" />
        <p className="text-sm font-medium">分享给好友</p>
        <p className="text-xs opacity-60 mt-0.5">邀请好友双方各得50元优惠券</p>
        <button className="mt-2 px-4 py-1.5 rounded-full bg-[#e04496] text-xs">
          立即分享
        </button>
      </div>
    </div>
  );

  const renderScreen = () => {
    switch (activeTab) {
      case 'home': return renderHomeScreen();
      case 'booking': return bookingStep === 'service' && !selectedService ? renderBookingFlow() : renderAppointmentList();
      case 'profile': return renderProfileScreen();
      case 'activities': return renderActivitiesScreen();
      default: return renderHomeScreen();
    }
  };

  return (
    <div className="w-full max-w-[340px] mx-auto">
      {/* Phone Frame */}
      <div className="relative rounded-[32px] bg-[#111] p-2 shadow-dashboard">
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-5 rounded-full bg-[#222] z-10" />
        <div className="relative rounded-[24px] bg-white overflow-hidden" style={{ height: 580 }}>
          {/* App Header */}
          <div className="bg-white px-4 pt-6 pb-2 border-b border-[#F0F0F0] flex items-center justify-between z-10 relative">
            <h2 className="text-base font-semibold text-[#111111]">
              {activeTab === 'home' && 'BeautyAI'}
              {activeTab === 'booking' && '预约管理'}
              {activeTab === 'profile' && '个人中心'}
              {activeTab === 'activities' && '优惠活动'}
            </h2>
            <div className="flex items-center gap-2">
              <button className="relative">
                <Bell size={18} className="text-[#555555]" />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#FF3B5C]" />
              </button>
            </div>
          </div>

          {/* Screen Content */}
          <div className="flex flex-col" style={{ height: 'calc(580px - 56px)' }}>
            {renderScreen()}
          </div>

          {/* Bottom Tab Bar */}
          <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-[#F0F0F0] px-2 pb-2 pt-1 flex items-center justify-around z-10">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); if (tab.id === 'booking') resetBooking(); }}
                  className="flex flex-col items-center gap-0.5 px-2 py-0.5"
                >
                  <tab.Icon
                    size={18}
                    className={isActive ? 'text-[#e04496]' : 'text-[#999]'}
                  />
                  <span
                    className={`text-[10px] ${isActive ? 'text-[#e04496] font-medium' : 'text-[#999]'}`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Main ClientPortal Page
   ═══════════════════════════════════════════════ */

export default function ClientPortal() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-[100dvh] pt-[72px]">
      {/* ─────────── Hero Section ─────────── */}
      <section className="relative flex items-center justify-center overflow-hidden bg-[#FAFAFA]" style={{ height: '40vh', minHeight: 280 }}>
        <div className="absolute top-4 right-8 w-32 h-32 rounded-full opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(184,132,255,0.5) 0%, transparent 70%)' }} />
        <div className="text-center px-6 relative z-10">
          <motion.span
            initial={{ opacity: 0 }}
            animate={mounted ? { opacity: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="section-pill inline-flex items-center mb-4"
          >
            客户端体验
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={mounted ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.3, ease: easeOut }}
            className="font-display text-3xl md:text-5xl font-light text-[#111111] tracking-tight"
          >
            客户的预约之旅
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={mounted ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-4 text-base text-[#555555] max-w-xl mx-auto"
          >
            从浏览到预约确认，体验无缝衔接的客户旅程。
          </motion.p>
        </div>
      </section>

      {/* ─────────── Home Showcase Section ─────────── */}
      <section className="w-full bg-white" style={{ padding: '80px 0' }}>
        <div className="mx-auto px-6 flex flex-col md:flex-row items-center gap-12" style={{ maxWidth: 1200 }}>
          {/* Mobile Simulator */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, delay: 0.3, ease: easeOut }}
            className="flex-shrink-0"
          >
            <MobileSimulator />
          </motion.div>

          {/* Feature Description */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, delay: 0.4, ease: easeOut }}
            className="flex-1"
          >
            <span className="section-pill">首页</span>
            <h2 className="font-display text-3xl md:text-4xl font-light text-[#111111] mt-4 tracking-tight">
              发现与探索
            </h2>
            <p className="text-base text-[#555555] mt-3 leading-relaxed">
              客户打开小程序即可看到热门项目推荐、优惠活动和个人专属推荐。
            </p>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mt-6 space-y-3"
            >
              {[
                { icon: Sparkles, text: '热门项目轮播展示' },
                { icon: Percent, text: '活动海报与优惠券入口' },
                { icon: MapPin, text: '美容院简介与预约快捷入口' },
                { icon: Menu, text: '底部导航（首页/预约/我的）' },
              ].map((item) => (
                <motion.div key={item.text} variants={staggerItem} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#FFF0F5] flex items-center justify-center flex-shrink-0">
                    <item.icon size={16} className="text-[#e04496]" />
                  </div>
                  <span className="text-sm text-[#555555]">{item.text}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ─────────── Booking Flow Section ─────────── */}
      <section className="w-full bg-[#FAFAFA]" style={{ padding: '80px 0' }}>
        <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
          <div className="text-center mb-12">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="section-pill inline-flex items-center mb-4"
            >
              预约流程
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1, ease: easeOut }}
              className="font-display text-3xl md:text-5xl font-light text-[#111111] tracking-tight"
            >
              四步完成预约
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-3 text-base text-[#555555] max-w-2xl mx-auto"
            >
              客户可轻松浏览服务、查看可用性、选择偏好的美容师，并在几秒钟内完成预约。
            </motion.p>
          </div>

          {/* Step Cards */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {[
              {
                num: '01', title: '选择项目', desc: '按类别浏览护肤、养生、美甲、美睫等项目，查看详情、价格和时长。',
                icon: Search, color: '#e04496', bg: '#FFF0F5',
              },
              {
                num: '02', title: '选择美容师', desc: '查看美容师头像、擅长项目、评分和可预约时段，支持按专长筛选。',
                icon: Users, color: '#7A8BFF', bg: '#F0F2FF',
              },
              {
                num: '03', title: '选择时间', desc: '按日期和时段筛选可预约时间，已预约时段灰色不可选，支持多项目连续预约。',
                icon: Calendar, color: '#4ECDC4', bg: '#EFFFFD',
              },
              {
                num: '04', title: '确认预约', desc: '填写肤质、偏好、禁忌等备注，确认信息后提交，自动生成预约订单。',
                icon: CheckCircle, color: '#22C55E', bg: '#F0FFF4',
              },
            ].map((step) => (
              <motion.div
                key={step.num}
                variants={staggerItem}
                whileHover={{ y: -4, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
                className="rounded-xl bg-white p-6 shadow-card transition-shadow relative"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: step.bg }}
                  >
                    <step.icon size={20} style={{ color: step.color }} />
                  </div>
                  <span className="font-display text-3xl font-light" style={{ color: step.color }}>
                    {step.num}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-[#111111] mb-2">{step.title}</h3>
                <p className="text-sm text-[#555555] leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─────────── My Profile Section ─────────── */}
      <section className="w-full bg-white" style={{ padding: '80px 0' }}>
        <div className="mx-auto px-6 flex flex-col md:flex-row-reverse items-center gap-12" style={{ maxWidth: 1200 }}>
          {/* Mobile Simulator - Profile View */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, delay: 0.3, ease: easeOut }}
            className="flex-shrink-0"
          >
            <div className="w-full max-w-[340px] mx-auto">
              <div className="relative rounded-[32px] bg-[#111] p-2 shadow-dashboard">
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-5 rounded-full bg-[#222] z-10" />
                <div className="relative rounded-[24px] bg-[#FAFAFA] overflow-hidden" style={{ height: 580 }}>
                  {/* Profile Header */}
                  <div className="bg-gradient-to-r from-[#e04496] to-[#FDD7FF] p-4 text-white">
                    <div className="flex items-center gap-3 pt-4">
                      <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-xl font-semibold">
                        {userProfile.name[0]}
                      </div>
                      <div>
                        <h3 className="text-base font-semibold">{userProfile.name}</h3>
                        <p className="text-xs opacity-80">{userProfile.phone}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">{userProfile.memberLevel}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">{userProfile.skinType}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-around mt-4">
                      <div className="text-center">
                        <p className="text-lg font-semibold">{userProfile.points}</p>
                        <p className="text-[10px] opacity-70">积分</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-semibold">{userProfile.couponCount}</p>
                        <p className="text-[10px] opacity-70">优惠券</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-semibold">{userProfile.appointmentCount}</p>
                        <p className="text-[10px] opacity-70">预约次数</p>
                      </div>
                    </div>
                  </div>
                  {/* Menu Grid */}
                  <div className="p-3 grid grid-cols-3 gap-2">
                    {[
                      { icon: ShoppingBag, label: '订单记录', color: '#e04496' },
                      { icon: Tag, label: '优惠券', color: '#7A8BFF' },
                      { icon: MessageSquare, label: '消息中心', color: '#4ECDC4', badge: 3 },
                      { icon: FileText, label: '满意度反馈', color: '#F72585' },
                      { icon: MapPin, label: '门店信息', color: '#FF9FDF' },
                      { icon: Heart, label: '我的收藏', color: '#FF5E99' },
                    ].map((item) => (
                      <div key={item.label} className="rounded-xl bg-white p-3 shadow-card flex flex-col items-center gap-1.5">
                        <div className="relative">
                          <item.icon size={20} style={{ color: item.color }} />
                          {'badge' in item && item.badge && (
                            <span className="absolute -right-2 -top-1 w-3.5 h-3.5 rounded-full bg-[#FF3B5C] text-white text-[8px] flex items-center justify-center">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#555555]">{item.label}</span>
                      </div>
                    ))}
                  </div>
                  {/* Notification Preview */}
                  <div className="mx-3 mb-3 rounded-xl bg-white p-3 shadow-card">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#FFF0F5] flex items-center justify-center flex-shrink-0">
                        <Bell size={14} className="text-[#e04496]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-[#111111] font-medium truncate">预约提醒</p>
                        <p className="text-[10px] text-[#555555] truncate">明天14:00有预约</p>
                      </div>
                      <span className="w-2 h-2 rounded-full bg-[#FF3B5C] flex-shrink-0" />
                    </div>
                  </div>
                  {/* Bottom Tab */}
                  <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-[#F0F0F0] px-2 pb-2 pt-1 flex items-center justify-around z-10">
                    {[Home, Calendar, User, Gift].map((Icon, i) => (
                      <div key={i} className="flex flex-col items-center gap-0.5 px-2 py-0.5">
                        <Icon size={18} className={i === 2 ? 'text-[#e04496]' : 'text-[#999]'} />
                        <span className={`text-[10px] ${i === 2 ? 'text-[#e04496] font-medium' : 'text-[#999]'}`}>
                          {['首页', '预约', '我的', '活动'][i]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Feature Description */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6, delay: 0.4, ease: easeOut }}
            className="flex-1"
          >
            <span className="section-pill">我的</span>
            <h2 className="font-display text-3xl md:text-4xl font-light text-[#111111] mt-4 tracking-tight">
              个人中心
            </h2>
            <p className="text-base text-[#555555] mt-3 leading-relaxed">
              一站式管理个人信息、订单记录、优惠券和满意度反馈。
            </p>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {[
                { icon: User, title: '个人信息', desc: '编辑姓名、手机号、肤质、服务偏好，绑定会员' },
                { icon: ShoppingBag, title: '订单记录', desc: '查看所有预约订单详情、核销状态，评价美容师' },
                { icon: Tag, title: '优惠券', desc: '已领取、未使用、已过期，支持使用和分享' },
                { icon: MessageSquare, title: '消息中心', desc: '预约提醒、活动通知、服务反馈回复' },
                { icon: MapPin, title: '美容院信息', desc: '地址、营业时间、联系方式、导航' },
                { icon: FileText, title: '满意度反馈', desc: '填写调研问卷，查看历史反馈及回复' },
              ].map((item) => (
                <motion.div key={item.title} variants={staggerItem} className="flex items-start gap-3 p-3 rounded-xl bg-[#FAFAFA]">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FDD7FF] to-[#e04496]/20 flex items-center justify-center flex-shrink-0">
                    <item.icon size={16} className="text-[#e04496]" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[#111111]">{item.title}</h4>
                    <p className="text-xs text-[#555555] mt-0.5">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ─────────── Satisfaction Management Section ─────────── */}
      <section className="w-full bg-[#FAFAFA]" style={{ padding: '80px 0' }}>
        <div className="mx-auto px-6" style={{ maxWidth: 800 }}>
          <div className="text-center mb-10">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="section-pill inline-flex items-center mb-4"
            >
              满意度管理
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1, ease: easeOut }}
              className="font-display text-3xl md:text-5xl font-light text-[#111111] tracking-tight"
            >
              倾听客户声音
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-3 text-base text-[#555555]"
            >
              服务后自动推送满意度调研，星级评分 + 文字反馈，帮助美容院持续优化服务质量。
            </motion.p>
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              {
                icon: Star,
                title: '满意度评分',
                desc: '5星评分系统，客户对服务进行综合打分，当前平均4.8分',
                metric: '4.8',
                metricLabel: '平均评分',
              },
              {
                icon: FileText,
                title: '调研问卷',
                desc: '多维度评价体系，涵盖服务态度、环境卫生、服务效果、性价比',
                metric: '4',
                metricLabel: '评价维度',
              },
              {
                icon: MessageSquare,
                title: '反馈闭环',
                desc: '查看历史反馈及美容院回复，建立客户与服务方的沟通桥梁',
                metric: '100%',
                metricLabel: '回复率',
              },
            ].map((card) => (
              <motion.div
                key={card.title}
                variants={staggerItem}
                whileHover={{ y: -4, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
                className="rounded-xl bg-white p-6 shadow-card text-center"
              >
                <div className="w-12 h-12 rounded-full bg-[#FFF0F5] flex items-center justify-center mx-auto mb-3">
                  <card.icon size={24} className="text-[#e04496]" />
                </div>
                <h3 className="text-base font-semibold text-[#111111] mb-2">{card.title}</h3>
                <p className="text-sm text-[#555555] mb-4">{card.desc}</p>
                <div className="pt-3 border-t border-[#F5F5F5]">
                  <p className="text-2xl font-semibold text-[#e04496]">{card.metric}</p>
                  <p className="text-xs text-[#999] mt-0.5">{card.metricLabel}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─────────── Activities & Coupons Section ─────────── */}
      <section className="w-full bg-white" style={{ padding: '80px 0' }}>
        <div className="mx-auto px-6" style={{ maxWidth: 1200 }}>
          <div className="text-center mb-10">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="section-pill inline-flex items-center mb-4"
            >
              营销活动
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1, ease: easeOut }}
              className="font-display text-3xl md:text-5xl font-light text-[#111111] tracking-tight"
            >
              优惠活动与客户运营
            </motion.h2>
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {coupons.map((coupon) => {
              const isClaimed = coupon.id === 'c2' || coupon.id === 'c4';
              return (
                <motion.div
                  key={coupon.id}
                  variants={staggerItem}
                  whileHover={{ y: -4, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}
                  className="rounded-xl bg-white shadow-card overflow-hidden"
                >
                  <motion.div
                    className={`h-1 bg-gradient-to-r ${coupon.color}`}
                    whileHover={{ height: 4 }}
                    transition={{ duration: 0.3 }}
                  />
                  <div className="p-5">
                    <h3 className="text-base font-semibold text-[#111111]">{coupon.title}</h3>
                    <p className="text-2xl font-semibold text-[#e04496] mt-1">{coupon.discount}</p>
                    <p className="text-sm text-[#555555] mt-1">{coupon.description}</p>
                    <p className="text-xs text-[#999] mt-2">有效期至 {coupon.validUntil}</p>
                    <button
                      disabled={isClaimed}
                      className={`w-full mt-4 py-2 rounded-full text-sm font-medium transition-colors ${
                        isClaimed
                          ? 'bg-[#F5F5F5] text-[#999] cursor-not-allowed'
                          : 'bg-[#e04496] text-white hover:opacity-90'
                      }`}
                    >
                      {isClaimed ? '已领取' : '领取'}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ─────────── CTA Section ─────────── */}
      <section
        className="relative flex items-center justify-center overflow-hidden"
        style={{
          background: 'linear-gradient(to right, #e04496, #FDD7FF)',
          height: '40vh',
          minHeight: 280,
        }}
      >
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-white/20 blur-3xl" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: easeOut }}
          className="text-center relative z-10 px-6"
        >
          <h2 className="font-display text-3xl md:text-5xl font-light text-white tracking-tight">
            体验 BeautyAI 客户端
          </h2>
          <p className="mt-3 text-base text-white/80 max-w-xl mx-auto">
            让您的客户享受 seamless 的预约体验，从浏览到确认，只需几步。
          </p>
        </motion.div>
      </section>
    </div>
  );
}
