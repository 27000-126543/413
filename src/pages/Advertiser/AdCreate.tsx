import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Target,
  Palette,
  Eye,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  DollarSign,
  Banknote,
  User,
  MapPin,
  Tag,
  Type,
  AlignLeft,
  Upload,
  Link,
  ArrowRight,
  Sparkles,
  Smartphone,
  X,
  Plus,
  AlertCircle,
} from 'lucide-react';
import { CHANNELS } from '@/utils/constants';
import { useAdStore } from '@/store/useAdStore';
import { formatMoney, formatDate } from '@/utils/format';
import { cn } from '@/lib/utils';

type Step = 1 | 2 | 3 | 4;

interface FormData {
  name: string;
  startDate: string;
  endDate: string;
  totalBudget: string;
  dailyBudget: string;
  ageRange: [number, number];
  gender: 'male' | 'female' | 'all';
  regions: string[];
  interests: string[];
  channels: string[];
  title: string;
  description: string;
  imageUrl: string;
  ctaText: string;
  landingUrl: string;
}

const REGION_OPTIONS = [
  '北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安',
  '南京', '重庆', '苏州', '天津', '长沙', '郑州', '青岛', '厦门',
  '华东', '华南', '华北', '西南', '华中', '全国',
];

const INTEREST_OPTIONS = [
  '科技数码', '智能穿戴', '健身运动', '音乐', '数码产品', '潮流好物',
  '学习', '考研', '职业教育', '编程', '游戏', '主机', '电竞', '二次元',
  '家居', '家电', '装修', '生活品质', '旅行', '美食', '影视', '时尚美妆',
];

const CTA_OPTIONS = ['立即购买', '了解详情', '免费试听', '立即预约', '马上抢购', '点击进入', '查看更多'];

const steps = [
  { step: 1, title: '基本信息', icon: FileText, desc: '计划名称与预算' },
  { step: 2, title: '人群定向', icon: Target, desc: '精准触达目标用户' },
  { step: 3, title: '广告创意', icon: Palette, desc: '素材与落地页' },
  { step: 4, title: '预览确认', icon: Eye, desc: '核对配置并提交' },
];

export default function AdCreate() {
  const navigate = useNavigate();
  const { createCampaign } = useAdStore();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    startDate: '',
    endDate: '',
    totalBudget: '',
    dailyBudget: '',
    ageRange: [18, 45],
    gender: 'all',
    regions: [],
    interests: [],
    channels: [],
    title: '',
    description: '',
    imageUrl: 'https://picsum.photos/seed/ad-preview/640/360',
    ctaText: '立即购买',
    landingUrl: '',
  });

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleArrayItem = (field: 'regions' | 'interests' | 'channels', item: string) => {
    setFormData((prev) => {
      const arr = prev[field] as string[];
      const next = arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
      return { ...prev, [field]: next } as FormData;
    });
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep((s) => (s + 1) as Step);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep((s) => (s - 1) as Step);
  };

  const handleSubmit = () => {
    const newCampaign = createCampaign({
      name: formData.name,
      budget: parseFloat(formData.totalBudget) || 0,
      startDate: formData.startDate,
      endDate: formData.endDate,
      status: 'active',
      targeting: {
        ageRange: formData.ageRange,
        gender: formData.gender,
        regions: formData.regions,
        interests: formData.interests,
        channels: formData.channels,
        timeSlots: [[0, 23]],
      },
      creative: {
        title: formData.title,
        description: formData.description,
        imageUrl: formData.imageUrl,
        landingUrl: formData.landingUrl,
        ctaText: formData.ctaText,
      },
    });
    showToast(`投放计划「${newCampaign.name}」创建成功！`);
    setTimeout(() => {
      navigate('/advertiser/campaigns');
    }, 800);
  };

  const canProceed = (): boolean => {
    switch (currentStep) {
      case 1:
        return formData.name.trim() !== '' && formData.startDate !== '' && formData.endDate !== ''
          && formData.totalBudget !== '' && formData.dailyBudget !== '';
      case 2:
        return formData.regions.length > 0 && formData.channels.length > 0;
      case 3:
        return formData.title.trim() !== '' && formData.description.trim() !== ''
          && formData.ctaText !== '' && formData.landingUrl.trim() !== '';
      default:
        return true;
    }
  };

  const ChipGroup = ({
    items,
    selected,
    onToggle,
  }: {
    items: string[];
    selected: string[];
    onToggle: (item: string) => void;
  }) => (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => {
        const isSelected = selected.includes(item);
        return (
          <button
            key={item}
            onClick={() => onToggle(item)}
            className={cn(
              'inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-sm font-medium transition-all border',
              isSelected
                ? 'bg-accent-500/20 text-accent-400 border-accent-500/40 shadow-[0_0_20px_-8px_rgba(6,182,212,0.6)]'
                : 'bg-slate-800/50 text-slate-400 border-slate-700/50 hover:text-white hover:border-slate-600 hover:bg-slate-700/50'
            )}
          >
            {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
            {item}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title flex items-center gap-2">
          <Sparkles className="h-7 w-7 text-accent-400" />
          创建投放计划
        </h1>
        <p className="page-subtitle">按步骤配置广告投放，精准触达目标人群</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="glass-card p-5 sm:p-6"
      >
        <div className="flex items-start justify-between relative">
          {steps.map((s, idx) => {
            const isActive = currentStep === s.step;
            const isDone = currentStep > s.step;
            return (
              <div key={s.step} className="step-item relative">
                <div className="relative z-10 flex flex-col items-center">
                  <motion.div
                    animate={{
                      scale: isActive ? 1.05 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className={cn(
                      'step-circle',
                      isActive && 'step-active',
                      isDone && 'step-done',
                      !isActive && !isDone && 'step-pending'
                    )}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <s.icon className="h-4 w-4" />
                    )}
                  </motion.div>
                  <div className="mt-2 text-center">
                    <p
                      className={cn(
                        'text-sm font-medium transition-colors',
                        isActive ? 'text-white' : isDone ? 'text-emerald-400' : 'text-slate-500'
                      )}
                    >
                      {s.title}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5 hidden sm:block">{s.desc}</p>
                  </div>
                </div>
                {idx < steps.length - 1 && (
                  <div className="absolute left-1/2 top-5 w-full h-0.5 -z-0">
                    <div
                      className={cn(
                        'h-full transition-all duration-500',
                        isDone ? 'bg-emerald-500/60' : 'bg-slate-700'
                      )}
                      style={{ width: isDone ? 'calc(100% - 40px)' : '0%', marginLeft: '20px' }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>

      <div className="relative min-h-[520px]">
        <AnimatePresence mode="wait">
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="glass-card p-5 sm:p-6"
            >
              <h2 className="section-title flex items-center gap-2">
                <FileText className="h-5 w-5 text-brand-400" />
                基本信息配置
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 animate-stagger">
                <div className="sm:col-span-2">
                  <label className="label-base flex items-center gap-1.5">
                    <Type className="h-3.5 w-3.5" />
                    计划名称 <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="请输入投放计划名称，便于后续管理"
                    value={formData.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    className="input-base"
                    maxLength={50}
                  />
                  <p className="text-xs text-slate-600 mt-1 text-right">
                    {formData.name.length}/50
                  </p>
                </div>

                <div>
                  <label className="label-base flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" />
                    开始日期 <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => updateField('startDate', e.target.value)}
                    className="input-base"
                  />
                </div>

                <div>
                  <label className="label-base flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" />
                    结束日期 <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => updateField('endDate', e.target.value)}
                    className="input-base"
                  />
                </div>

                <div>
                  <label className="label-base flex items-center gap-1.5">
                    <DollarSign className="h-3.5 w-3.5" />
                    总预算 (元) <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      type="number"
                      placeholder="请输入总预算金额"
                      value={formData.totalBudget}
                      onChange={(e) => updateField('totalBudget', e.target.value)}
                      className="input-base pl-9"
                      min="100"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[1000, 5000, 10000, 50000, 100000].map((v) => (
                      <button
                        key={v}
                        onClick={() => updateField('totalBudget', String(v))}
                        className={cn(
                          'px-2.5 py-1 rounded-lg text-xs font-medium transition-all border',
                          formData.totalBudget === String(v)
                            ? 'bg-brand-500/20 text-brand-400 border-brand-500/40'
                            : 'bg-slate-800/40 text-slate-500 border-slate-700/50 hover:text-slate-300'
                        )}
                      >
                        ¥{v >= 10000 ? `${v / 10000}万` : v.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label-base flex items-center gap-1.5">
                    <DollarSign className="h-3.5 w-3.5" />
                    日预算 (元) <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      type="number"
                      placeholder="请输入每日预算金额"
                      value={formData.dailyBudget}
                      onChange={(e) => updateField('dailyBudget', e.target.value)}
                      className="input-base pl-9"
                      min="10"
                    />
                  </div>
                  {formData.totalBudget && formData.startDate && formData.endDate && (
                    <p className="text-xs text-slate-600 mt-1">
                      建议日预算不低于{' '}
                      <span className="text-accent-400">
                        ¥{Math.max(100, Math.ceil(
                          parseFloat(formData.totalBudget) /
                          Math.max(1, Math.ceil(
                            (new Date(formData.endDate).getTime() - new Date(formData.startDate).getTime()) / 86400000
                          ))
                        )).toLocaleString()}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="glass-card p-5 sm:p-6 space-y-6"
            >
              <h2 className="section-title flex items-center gap-2">
                <Target className="h-5 w-5 text-accent-400" />
                人群定向配置
              </h2>

              <div className="animate-stagger space-y-6">
                <div>
                  <label className="label-base flex items-center gap-1.5 mb-3">
                    <User className="h-3.5 w-3.5" />
                    年龄范围
                  </label>
                  <div className="px-4 py-5 rounded-xl bg-slate-900/50 border border-slate-700/50">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-2xl font-display font-bold text-white">
                          {formData.ageRange[0]}
                          <span className="text-slate-500 mx-2">~</span>
                          {formData.ageRange[1]}
                          <span className="text-sm font-normal text-slate-500 ml-2">岁</span>
                        </p>
                      </div>
                      <span className="badge badge-accent">
                        覆盖约 {Math.round((formData.ageRange[1] - formData.ageRange[0]) / 0.5)}% 目标用户
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 w-8">最小</span>
                        <input
                          type="range"
                          min={12}
                          max={65}
                          value={formData.ageRange[0]}
                          onChange={(e) => {
                            const v = Math.min(parseInt(e.target.value), formData.ageRange[1] - 1);
                            updateField('ageRange', [v, formData.ageRange[1]]);
                          }}
                          className="flex-1 accent-accent-400"
                        />
                        <span className="text-xs font-medium text-slate-400 w-8">{formData.ageRange[0]}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 w-8">最大</span>
                        <input
                          type="range"
                          min={13}
                          max={65}
                          value={formData.ageRange[1]}
                          onChange={(e) => {
                            const v = Math.max(parseInt(e.target.value), formData.ageRange[0] + 1);
                            updateField('ageRange', [formData.ageRange[0], v]);
                          }}
                          className="flex-1 accent-brand-400"
                        />
                        <span className="text-xs font-medium text-slate-400 w-8">{formData.ageRange[1]}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="label-base flex items-center gap-1.5 mb-3">
                    <User className="h-3.5 w-3.5" />
                    性别
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {([
                      { key: 'all' as const, label: '不限', icon: '👥' },
                      { key: 'male' as const, label: '男性', icon: '👨' },
                      { key: 'female' as const, label: '女性', icon: '👩' },
                    ]).map((opt) => (
                      <button
                        key={opt.key}
                        onClick={() => updateField('gender', opt.key)}
                        className={cn(
                          'p-4 rounded-xl border text-center transition-all',
                          formData.gender === opt.key
                            ? 'bg-gradient-brand text-white border-transparent shadow-glow-brand'
                            : 'bg-slate-800/50 text-slate-400 border-slate-700/50 hover:text-white hover:border-slate-600'
                        )}
                      >
                        <div className="text-2xl mb-1">{opt.icon}</div>
                        <p className="font-medium text-sm">{opt.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label-base flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    投放地区 <span className="text-red-400">*</span>
                    <span className="text-slate-600 ml-1">
                      (已选 {formData.regions.length})
                    </span>
                  </label>
                  <ChipGroup
                    items={REGION_OPTIONS}
                    selected={formData.regions}
                    onToggle={(item) => toggleArrayItem('regions', item)}
                  />
                </div>

                <div>
                  <label className="label-base flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5" />
                    兴趣标签
                    <span className="text-slate-600 ml-1">
                      (已选 {formData.interests.length})
                    </span>
                  </label>
                  <ChipGroup
                    items={INTEREST_OPTIONS}
                    selected={formData.interests}
                    onToggle={(item) => toggleArrayItem('interests', item)}
                  />
                </div>

                <div>
                  <label className="label-base flex items-center gap-1.5">
                    <Target className="h-3.5 w-3.5" />
                    投放频道 <span className="text-red-400">*</span>
                    <span className="text-slate-600 ml-1">
                      (已选 {formData.channels.length})
                    </span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CHANNELS.map((ch) => {
                      const isSelected = formData.channels.includes(ch.id);
                      return (
                        <button
                          key={ch.id}
                          onClick={() => toggleArrayItem('channels', ch.id)}
                          className={cn(
                            'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all border',
                            isSelected
                              ? 'text-white border-transparent shadow-[0_0_25px_-8px_rgba(59,130,246,0.6)]'
                              : 'bg-slate-800/50 text-slate-400 border-slate-700/50 hover:text-white hover:border-slate-600'
                          )}
                          style={
                            isSelected
                              ? { backgroundColor: `${ch.color}25`, borderColor: `${ch.color}60` }
                              : undefined
                          }
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: ch.color }}
                          />
                          {ch.name}
                          {isSelected && <CheckCircle2 className="h-3.5 w-3.5 ml-1" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="glass-card p-5 sm:p-6"
            >
              <h2 className="section-title flex items-center gap-2">
                <Palette className="h-5 w-5 text-violet-400" />
                广告创意配置
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-5 animate-stagger">
                  <div>
                    <label className="label-base flex items-center gap-1.5">
                      <Type className="h-3.5 w-3.5" />
                      广告标题 <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="请输入广告标题，突出核心卖点"
                      value={formData.title}
                      onChange={(e) => updateField('title', e.target.value)}
                      className="input-base"
                      maxLength={30}
                    />
                    <p className="text-xs text-slate-600 mt-1 text-right">
                      {formData.title.length}/30
                    </p>
                  </div>

                  <div>
                    <label className="label-base flex items-center gap-1.5">
                      <AlignLeft className="h-3.5 w-3.5" />
                      广告描述 <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      rows={3}
                      placeholder="请输入广告描述，补充产品亮点和活动信息"
                      value={formData.description}
                      onChange={(e) => updateField('description', e.target.value)}
                      className="input-base resize-none"
                      maxLength={80}
                    />
                    <p className="text-xs text-slate-600 mt-1 text-right">
                      {formData.description.length}/80
                    </p>
                  </div>

                  <div>
                    <label className="label-base flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5" />
                      CTA按钮文案 <span className="text-red-400">*</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {CTA_OPTIONS.map((cta) => (
                        <button
                          key={cta}
                          onClick={() => updateField('ctaText', cta)}
                          className={cn(
                            'px-3.5 py-2 rounded-xl text-sm font-medium transition-all border',
                            formData.ctaText === cta
                              ? 'bg-gradient-brand text-white border-transparent shadow-glow-brand'
                              : 'bg-slate-800/50 text-slate-400 border-slate-700/50 hover:text-white hover:border-slate-600'
                          )}
                        >
                          {cta}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="label-base flex items-center gap-1.5">
                      <Link className="h-3.5 w-3.5" />
                      落地页URL <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://example.com/landing-page"
                      value={formData.landingUrl}
                      onChange={(e) => updateField('landingUrl', e.target.value)}
                      className="input-base"
                    />
                  </div>
                </div>

                <div className="animate-stagger">
                  <label className="label-base flex items-center gap-1.5">
                    <Upload className="h-3.5 w-3.5" />
                    广告图片
                  </label>
                  <div className="relative rounded-xl border-2 border-dashed border-slate-700 bg-slate-900/40 overflow-hidden group">
                    <img
                      src={formData.imageUrl}
                      alt="广告预览"
                      className="w-full aspect-video object-cover"
                    />
                    <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button className="btn-primary">
                        <Upload className="h-4 w-4" />
                        更换图片
                      </button>
                    </div>
                    <button className="absolute top-2 right-2 h-7 w-7 rounded-lg bg-slate-950/70 border border-slate-700/50 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 p-3 rounded-xl bg-slate-900/40 border border-slate-700/30">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-slate-600">推荐尺寸</p>
                        <p className="text-slate-300 mt-0.5">640 × 360 px (16:9)</p>
                      </div>
                      <div>
                        <p className="text-slate-600">大小限制</p>
                        <p className="text-slate-300 mt-0.5">≤ 2MB</p>
                      </div>
                      <div>
                        <p className="text-slate-600">格式支持</p>
                        <p className="text-slate-300 mt-0.5">JPG / PNG / WEBP</p>
                      </div>
                      <div>
                        <p className="text-slate-600">当前尺寸</p>
                        <p className="text-accent-400 mt-0.5">640 × 360 px ✓</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="glass-card p-5 sm:p-6"
            >
              <h2 className="section-title flex items-center gap-2">
                <Eye className="h-5 w-5 text-emerald-400" />
                投放预览与确认
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2 animate-stagger">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-medium text-slate-300 flex items-center gap-1.5">
                      <Smartphone className="h-4 w-4 text-accent-400" />
                      广告位模拟预览
                    </p>
                  </div>
                  <div className="mx-auto w-full max-w-[300px]">
                    <div className="relative rounded-3xl border-8 border-slate-950 bg-slate-900 shadow-2xl overflow-hidden">
                      <div className="h-6 bg-slate-950 flex items-center justify-center">
                        <div className="h-1.5 w-20 rounded-full bg-slate-800" />
                      </div>
                      <div className="bg-gradient-to-b from-slate-800 to-slate-900 p-3 space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-gradient-brand" />
                          <div>
                            <p className="text-xs font-medium text-white truncate">视频平台官方</p>
                            <p className="text-[10px] text-slate-500">推广 · 刚刚</p>
                          </div>
                          <div className="flex-1" />
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent-500/20 text-accent-400">AD</span>
                        </div>
                        <p className="text-xs font-medium text-white leading-snug">
                          {formData.title || '[请输入广告标题]'}
                        </p>
                        <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-800">
                          <img
                            src={formData.imageUrl}
                            alt="ad"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                          <div className="absolute bottom-2 left-2 right-2">
                            <p className="text-[10px] text-white/90 line-clamp-2">
                              {formData.description || '[请输入广告描述]'}
                            </p>
                          </div>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full py-2 rounded-xl bg-gradient-brand text-white text-xs font-semibold shadow-glow-brand flex items-center justify-center gap-1"
                        >
                          {formData.ctaText || '立即购买'}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </motion.button>
                      </div>
                      <div className="h-8 bg-slate-950 flex items-center justify-center gap-2">
                        <div className="h-1 w-10 rounded-full bg-slate-700" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-3 animate-stagger space-y-4">
                  <p className="text-sm font-medium text-slate-300 flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-brand-400" />
                    配置清单
                  </p>
                  <div className="space-y-3">
                    {[
                      { label: '计划名称', value: formData.name || '-' },
                      { label: '投放周期', value: formData.startDate && formData.endDate ? `${formatDate(formData.startDate)} ~ ${formatDate(formData.endDate)}` : '-' },
                      { label: '总预算', value: formData.totalBudget ? formatMoney(parseFloat(formData.totalBudget)) : '-' },
                      { label: '日预算', value: formData.dailyBudget ? formatMoney(parseFloat(formData.dailyBudget)) : '-' },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between py-2.5 px-4 rounded-xl bg-slate-900/50 border border-slate-700/30">
                        <span className="text-sm text-slate-400">{item.label}</span>
                        <span className="text-sm font-medium text-white">{item.value}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 pt-2">
                    {[
                      { label: '年龄范围', value: `${formData.ageRange[0]} ~ ${formData.ageRange[1]} 岁` },
                      { label: '性别', value: formData.gender === 'all' ? '不限' : formData.gender === 'male' ? '男性' : '女性' },
                      { label: '投放地区', value: formData.regions.length > 0 ? `${formData.regions.length} 个地区` : '未选择' },
                      { label: '兴趣标签', value: formData.interests.length > 0 ? `${formData.interests.length} 个标签` : '不限' },
                      { label: '投放频道', value: formData.channels.length > 0 ? `${formData.channels.length} 个频道` : '未选择' },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between py-2.5 px-4 rounded-xl bg-slate-900/50 border border-slate-700/30">
                        <span className="text-sm text-slate-400">{item.label}</span>
                        <span className="text-sm font-medium text-white">{item.value}</span>
                      </div>
                    ))}
                    {formData.regions.length > 0 && (
                      <div className="flex flex-wrap gap-1 px-2">
                        {formData.regions.slice(0, 8).map((r) => (
                          <span key={r} className="text-[10px] px-2 py-0.5 rounded-md bg-accent-500/15 text-accent-400 border border-accent-500/20">
                            {r}
                          </span>
                        ))}
                        {formData.regions.length > 8 && (
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-700/50 text-slate-400">
                            +{formData.regions.length - 8}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 pt-2">
                    {[
                      { label: 'CTA文案', value: formData.ctaText },
                      { label: '落地页URL', value: formData.landingUrl || '-' },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between py-2.5 px-4 rounded-xl bg-slate-900/50 border border-slate-700/30">
                        <span className="text-sm text-slate-400">{item.label}</span>
                        <span className="text-sm font-medium text-white truncate max-w-[200px]">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="glass-card p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div className="text-sm text-slate-500 flex items-center gap-2">
          <CheckCircle2 className={cn(
            'h-4 w-4',
            canProceed() ? 'text-emerald-400' : 'text-slate-600'
          )} />
          步骤 {currentStep}/4 - {canProceed() ? '配置完成，可以继续' : '请完成必填项配置'}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className="btn-secondary disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            上一步
          </button>
          {currentStep < 4 ? (
            <button
              onClick={nextStep}
              disabled={!canProceed()}
              className="btn-primary disabled:opacity-40"
            >
              下一步
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canProceed()}
              className="btn-success disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              提交投放计划
            </button>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className={cn(
              'fixed bottom-8 left-1/2 -translate-x-1/2 z-50',
              'px-5 py-3 rounded-xl shadow-xl backdrop-blur-xl border',
              'flex items-center gap-2 font-medium text-sm',
              toast.type === 'success'
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                : 'bg-red-500/20 border-red-500/40 text-red-300'
            )}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
