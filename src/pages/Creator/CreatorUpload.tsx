import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Upload,
  X,
  FileVideo,
  Clock,
  HardDrive,
  Image as ImageIcon,
  Crop,
  Tag,
  Calendar,
  Shield,
  CheckCircle2,
  Save,
  ArrowRight,
  VideoIcon,
  AlertCircle,
  Sparkles,
  Clock3,
  Zap,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useVideoStore } from '@/store/useVideoStore';
import { CHANNELS, DEFAULT_SYSTEM_CONFIG } from '@/utils/constants';
import { cn } from '@/lib/utils';
import { formatStorage } from '@/utils/format';
import { useNavigate } from 'react-router-dom';

interface UploadedFile {
  name: string;
  size: number;
  type: string;
  progress: number;
  estimatedTime: number;
  uploadSpeed: number;
}

interface TagChip {
  id: string;
  label: string;
}

export default function CreatorUpload() {
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { addVideo } = useVideoStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const uploadIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [channelId, setChannelId] = useState(CHANNELS[0].id);
  const [tags, setTags] = useState<TagChip[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [contentGrade, setContentGrade] = useState(DEFAULT_SYSTEM_CONFIG.contentGrades[0].grade);
  const [isOriginal, setIsOriginal] = useState(true);
  const [publishType, setPublishType] = useState<'immediate' | 'scheduled'>('immediate');
  const [scheduledDate, setScheduledDate] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileSizeMB = useMemo(() => (uploadedFile ? uploadedFile.size / (1024 * 1024) : 0), [uploadedFile]);

  useEffect(() => {
    return () => {
      if (uploadIntervalRef.current) {
        clearInterval(uploadIntervalRef.current);
      }
    };
  }, []);

  const startUploadSimulation = (file: File) => {
    const fileSize = file.size;
    setUploadedFile({
      name: file.name,
      size: fileSize,
      type: file.type,
      progress: 0,
      estimatedTime: Math.ceil(fileSize / (1024 * 1024 * 3)),
      uploadSpeed: 0,
    });

    let progress = 0;
    const fileSizeMB = fileSize / (1024 * 1024);
    uploadIntervalRef.current = setInterval(() => {
      const increment = Math.random() * 4 + 1.5;
      progress = Math.min(100, progress + increment);
      const speedMBps = (fileSizeMB * (progress / 100)) / Math.max(1, progress / 3);
      const remainingMB = fileSizeMB * (1 - progress / 100);
      const eta = speedMBps > 0 ? Math.ceil(remainingMB / speedMBps) : 0;

      setUploadedFile((prev) =>
        prev
          ? {
              ...prev,
              progress: Math.round(progress),
              estimatedTime: eta,
              uploadSpeed: Math.round(speedMBps * 10) / 10,
            }
          : prev
      );

      if (progress >= 100 && uploadIntervalRef.current) {
        clearInterval(uploadIntervalRef.current);
      }
    }, 300);
  };

  const handleFileSelect = (file: File | null | undefined) => {
    if (!file) return;
    if (uploadIntervalRef.current) clearInterval(uploadIntervalRef.current);
    startUploadSimulation(file);
    const baseName = file.name.replace(/\.[^/.]+$/, '');
    setTitle((t) => t || baseName);
    if (!coverPreview) {
      setCoverPreview(`https://picsum.photos/seed/${encodeURIComponent(file.name)}/640/360`);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('video/')) {
      handleFileSelect(file);
    }
  };

  const handleRemoveFile = () => {
    if (uploadIntervalRef.current) clearInterval(uploadIntervalRef.current);
    setUploadedFile(null);
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    if (tags.length >= 10) return;
    if (tags.some((t) => t.label === trimmed)) {
      setTagInput('');
      return;
    }
    setTags([...tags, { id: `tag-${Date.now()}`, label: trimmed }]);
    setTagInput('');
  };

  const handleRemoveTag = (id: string) => {
    setTags(tags.filter((t) => t.id !== id));
  };

  const canSubmit = useMemo(() => {
    return (
      uploadedFile?.progress === 100 &&
      title.trim().length > 0 &&
      title.trim().length <= 100 &&
      channelId
    );
  }, [uploadedFile, title, channelId]);

  const handleSaveDraft = () => {
    const video = addVideo({
      title: title.trim() || '未命名草稿',
      description,
      coverUrl: coverPreview ?? undefined,
      duration: 0,
      creatorId: currentUser?.id,
      creatorName: currentUser?.username,
      channelId,
      channelName: CHANNELS.find((c) => c.id === channelId)?.name,
      tags: tags.map((t) => t.label),
      status: 'uploading',
    });
    navigate('/creator/videos');
  };

  const handleSubmit = async () => {
    if (!canSubmit || !currentUser) return;
    setIsSubmitting(true);

    await new Promise((resolve) => setTimeout(resolve, 1500));

    addVideo({
      title: title.trim(),
      description,
      coverUrl: coverPreview ?? `https://picsum.photos/seed/${Date.now()}/640/360`,
      duration: Math.floor(Math.random() * 600) + 120,
      creatorId: currentUser.id,
      creatorName: currentUser.username,
      channelId,
      channelName: CHANNELS.find((c) => c.id === channelId)?.name,
      tags: tags.map((t) => t.label),
      status: 'auditing',
    });

    setIsSubmitting(false);
    navigate('/creator/videos');
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title">上传视频</h1>
        <p className="page-subtitle">上传您的精彩内容，完善元数据信息，让更多观众看到</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="lg:col-span-2 space-y-5"
        >
          <div className="glass-card p-6">
            <h3 className="section-title flex items-center gap-2">
              <VideoIcon className="h-5 w-5 text-accent-400" />
              视频上传
            </h3>

            {!uploadedFile ? (
              <motion.div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                animate={isDragging ? { scale: 1.01 } : { scale: 1 }}
                className={cn(
                  'relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 cursor-pointer',
                  'transition-all duration-200 text-center',
                  isDragging
                    ? 'border-accent-400 bg-accent-400/10 shadow-[0_0_40px_-10px_rgba(6,182,212,0.4)]'
                    : 'border-slate-600/50 bg-slate-800/30 hover:border-slate-500/60 hover:bg-slate-800/50'
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                />
                <motion.div
                  animate={isDragging ? { y: -4, scale: 1.05 } : { y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="relative mb-5"
                >
                  <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-brand-500/30 to-accent-500/30 blur-2xl" />
                  <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-slate-600/50 bg-gradient-to-br from-slate-800 to-slate-900">
                    <Upload className="h-10 w-10 text-accent-400" />
                  </div>
                </motion.div>
                <p className="mb-1 text-lg font-semibold text-white">拖拽视频到这里上传</p>
                <p className="mb-4 text-sm text-slate-400">或者点击下方按钮选择文件</p>
                <div className="flex items-center gap-2 rounded-xl bg-slate-900/60 border border-slate-700 px-4 py-2 text-xs text-slate-500">
                  <AlertCircle className="h-3.5 w-3.5" />
                  支持 MP4 / MOV / AVI 格式，单文件最大 2GB
                </div>
                <button type="button" className="mt-5 btn-secondary">
                  <FileVideo className="h-4 w-4" />
                  选择视频文件
                </button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative rounded-2xl border border-slate-700/50 bg-slate-900/40 overflow-hidden"
              >
                <div className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="relative flex-shrink-0 overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-800 to-slate-900" style={{ width: 140, aspectRatio: '16 / 9' }}>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <FileVideo className="h-10 w-10 text-slate-500" />
                      </div>
                      <div className="absolute bottom-1 right-1 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
                        {formatStorage(fileSizeMB * 1024 * 1024 / 1024 / 1024 > 1 ? fileSizeMB : fileSizeMB * 1024).replace('GB', '').replace('MB', '')}
                        <span className="ml-0.5">{fileSizeMB * 1024 > 1024 ? 'GB' : 'MB'}</span>
                      </div>
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="truncate text-sm font-semibold text-white">{uploadedFile.name}</h4>
                          <p className="mt-0.5 text-xs text-slate-500">{uploadedFile.type || '视频文件'}</p>
                        </div>
                        <button
                          onClick={handleRemoveFile}
                          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-red-500/15 hover:text-red-400 transition-all"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-4 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">上传进度</span>
                          <span className={cn(
                            'font-semibold',
                            uploadedFile.progress === 100 ? 'text-emerald-400' : 'text-accent-400'
                          )}>
                            {uploadedFile.progress}%
                          </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${uploadedFile.progress}%` }}
                            transition={{ duration: 0.3 }}
                            className={cn(
                              'h-full rounded-full',
                              uploadedFile.progress === 100
                                ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                                : 'bg-gradient-to-r from-accent-400 to-brand-500'
                            )}
                          />
                        </div>
                        <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1">
                              <HardDrive className="h-3 w-3 text-slate-600" />
                              <span>{formatStorage(uploadedFile.size * (uploadedFile.progress / 100))} / {formatStorage(uploadedFile.size)}</span>
                            </div>
                            {uploadedFile.progress < 100 && (
                              <>
                                <div className="flex items-center gap-1">
                                  <Zap className="h-3 w-3 text-slate-600" />
                                  <span>{uploadedFile.uploadSpeed} MB/s</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3 text-slate-600" />
                                  <span>约 {uploadedFile.estimatedTime}s</span>
                                </div>
                              </>
                            )}
                          </div>
                          {uploadedFile.progress === 100 && (
                            <div className="flex items-center gap-1 text-emerald-400 font-medium">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              上传完成
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="glass-card p-5"
          >
            <h3 className="section-title flex items-center gap-2">
              <ImageIcon className="h-5 w-5 text-brand-400" />
              视频封面
            </h3>
            <div className="space-y-4">
              <div
                onClick={() => coverInputRef.current?.click()}
                className="group relative cursor-pointer overflow-hidden rounded-xl border border-dashed border-slate-600/50 bg-slate-900/30 aspect-video hover:border-slate-500/60 transition-all"
              >
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const reader = new FileReader();
                      reader.onload = (ev) => setCoverPreview(ev.target?.result as string);
                      reader.readAsDataURL(f);
                    }
                  }}
                />
                {coverPreview ? (
                  <img src={coverPreview} alt="封面预览" className="h-full w-full object-cover" />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
                    <ImageIcon className="mb-2 h-10 w-10 text-slate-600" />
                    <p className="text-sm">点击上传封面图</p>
                    <p className="text-xs text-slate-600 mt-1">建议比例 16:9，清晰度高效果更佳</p>
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-sm font-medium text-white">更换封面</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => coverInputRef.current?.click()}
                  className="flex-1 btn-secondary text-xs py-2"
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  本地上传
                </button>
                <button className="flex-1 btn-secondary text-xs py-2">
                  <Crop className="h-3.5 w-3.5" />
                  重新截取
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-3 space-y-5"
        >
          <div className="glass-card p-6">
            <h3 className="section-title flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent-400" />
              基本信息
            </h3>

            <div className="space-y-5 animate-stagger">
              <div>
                <label className="label-base flex items-center justify-between">
                  <span>视频标题 <span className="text-red-400">*</span></span>
                  <span className={cn(
                    'text-xs font-normal',
                    title.length > 90 ? 'text-red-400' : title.length > 0 ? 'text-slate-500' : 'text-slate-600'
                  )}>
                    {title.length}/100
                  </span>
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value.slice(0, 100))}
                  placeholder="请输入一个吸引人的视频标题..."
                  className="input-base"
                />
              </div>

              <div>
                <label className="label-base flex items-center justify-between">
                  <span>视频描述</span>
                  <span className="text-xs font-normal text-slate-500">{description.length}/2000</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value.slice(0, 2000))}
                  rows={5}
                  placeholder="介绍一下您的视频内容，帮助观众更好地了解...（支持换行）"
                  className="input-base resize-none"
                />
              </div>

              <div>
                <label className="label-base">所属频道 <span className="text-red-400">*</span></label>
                <select
                  value={channelId}
                  onChange={(e) => setChannelId(e.target.value)}
                  className="input-base appearance-none bg-slate-900/60 cursor-pointer"
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch.id} value={ch.id}>{ch.name} - {ch.description}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-base flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5 text-slate-500" />
                    视频标签
                  </span>
                  <span className="text-xs font-normal text-slate-500">{tags.length}/10</span>
                </label>
                <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-slate-900/60 border border-slate-700/50 min-h-[52px]">
                  {tags.map((tag) => (
                    <motion.span
                      key={tag.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500/15 border border-brand-500/30 px-2.5 py-1 text-xs text-brand-300"
                    >
                      #{tag.label}
                      <button
                        onClick={() => handleRemoveTag(tag.id)}
                        className="text-brand-400/70 hover:text-brand-300 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </motion.span>
                  ))}
                  <div className="flex-1 flex items-center gap-1.5 min-w-[140px]">
                    {tags.length < 10 && (
                      <>
                        <span className="text-slate-600">#</span>
                        <input
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddTag();
                            } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
                              handleRemoveTag(tags[tags.length - 1].id);
                            }
                          }}
                          placeholder={tags.length === 0 ? '添加标签，回车确认' : ''}
                          className="flex-1 bg-transparent outline-none text-sm text-slate-200 placeholder:text-slate-600"
                        />
                      </>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">
                  输入标签后按回车确认，标签有助于视频被更多精准观众发现
                </p>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="section-title flex items-center gap-2">
              <Shield className="h-5 w-5 text-brand-400" />
              高级设置
            </h3>

            <div className="space-y-5 animate-stagger">
              <div>
                <label className="label-base">内容分级</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {DEFAULT_SYSTEM_CONFIG.contentGrades.map((grade) => (
                    <motion.button
                      key={grade.grade}
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setContentGrade(grade.grade)}
                      className={cn(
                        'relative p-3 rounded-xl border text-left transition-all',
                        contentGrade === grade.grade
                          ? 'bg-gradient-brand border-transparent text-white shadow-glow-brand'
                          : 'bg-slate-800/40 border-slate-700/50 hover:border-slate-600/60'
                      )}
                    >
                      <div className={cn(
                        'text-lg font-bold mb-0.5',
                        contentGrade === grade.grade ? 'text-white' : 'text-slate-300'
                      )}>
                        {grade.grade}
                      </div>
                      <div className={cn(
                        'text-[11px]',
                        contentGrade === grade.grade ? 'text-white/80' : 'text-slate-500'
                      )}>
                        {grade.label}
                      </div>
                      <div className={cn(
                        'text-[10px] mt-1',
                        contentGrade === grade.grade ? 'text-white/60' : 'text-slate-600'
                      )}>
                        {grade.minAge === 0 ? '全年龄适宜' : `${grade.minAge}岁以上`}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/40 border border-slate-700/50">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex-shrink-0">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">原创声明</h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      确认此视频为您原创，享有完整版权。声明原创可获得更高推荐权重
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOriginal((v) => !v)}
                  className={cn(
                    'relative h-7 w-12 flex-shrink-0 rounded-full transition-colors duration-200',
                    isOriginal ? 'bg-gradient-brand' : 'bg-slate-700'
                  )}
                >
                  <motion.span
                    animate={{ x: isOriginal ? 22 : 3 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="absolute top-1 left-0 h-5 w-5 rounded-full bg-white shadow-md"
                  />
                </button>
              </div>

              <div>
                <label className="label-base flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-500" />
                  发布设置
                </label>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setPublishType('immediate')}
                      className={cn(
                        'flex items-center justify-center gap-2 p-3.5 rounded-xl border transition-all',
                        publishType === 'immediate'
                          ? 'bg-gradient-brand border-transparent text-white shadow-glow-brand'
                          : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:border-slate-600/60'
                      )}
                    >
                      <Zap className="h-4 w-4" />
                      <span className="text-sm font-medium">立即发布</span>
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setPublishType('scheduled')}
                      className={cn(
                        'flex items-center justify-center gap-2 p-3.5 rounded-xl border transition-all',
                        publishType === 'scheduled'
                          ? 'bg-gradient-brand border-transparent text-white shadow-glow-brand'
                          : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:border-slate-600/60'
                      )}
                    >
                      <Clock3 className="h-4 w-4" />
                      <span className="text-sm font-medium">定时发布</span>
                    </motion.button>
                  </div>
                  {publishType === 'scheduled' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <input
                        type="datetime-local"
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        min={new Date().toISOString().slice(0, 16)}
                        className="input-base"
                      />
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="glass-card p-5 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="text-xs text-slate-400">
              {canSubmit ? (
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  信息已完善，可以提交审核
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-amber-400">
                  <AlertCircle className="h-4 w-4" />
                  {!uploadedFile ? '请先上传视频文件' : uploadedFile.progress < 100 ? '等待视频上传完成' : !title.trim() ? '请填写视频标题' : '请完善必填信息'}
                </span>
              )}
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button
                onClick={handleSaveDraft}
                className="flex-1 sm:flex-none btn-secondary"
              >
                <Save className="h-4 w-4" />
                保存草稿
              </button>
              <button
                onClick={handleSubmit}
                disabled={!canSubmit || isSubmitting}
                className="flex-1 sm:flex-none btn-primary"
              >
                {isSubmitting ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
                    />
                    提交中...
                  </>
                ) : (
                  <>
                    提交审核
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
