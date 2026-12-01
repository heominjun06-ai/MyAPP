import React, { useState, useRef } from 'react';
import {
  Camera,
  X,
  Lightbulb,
  Zap,
  Plane,
  Settings,
  Plus,
  Check,
  ArrowRight,
  Bookmark,
  Trash2,
} from 'lucide-react';
import type { ListingDraft } from '../types';

interface PostListingViewProps {
  drafts: ListingDraft[];
  onClose: () => void;
  onSubmitListing: (payload: {
    title: string;
    category: string;
    priceKrw: number;
    isFree: boolean;
    description: string;
    targetDepartments: string[];
    preferredZones: string[];
    urgencyBadge: string;
    customImages: string[];
  }) => Promise<void>;
  onSaveDraft: (draft: Omit<ListingDraft, 'id' | 'savedAtLabel'>) => Promise<void>;
  onDeleteDraft: (id: string) => Promise<void>;
  onNotify: (msg: string) => void;
}

const CATEGORIES = ['전공서적/족보', '실습기자재/노트북', '과잠/인하굿즈'];
const ALL_DEPARTMENTS = [
  '항공기계과',
  '기계설계과',
  '컴퓨터정보과',
  '항공운항과',
  '실내건축과',
  '메카트로닉스과',
  '정보통신과',
];
const CAMPUS_ZONES = ['7호관 로비', '도서관 앞', '학생회관', '정문/후문'];
const BADGE_OPTIONS = ['', '족보포함', '상태최상', '급처', '실습기기'];

const QUICK_BOOK_PRESETS = [
  {
    title: '기계요소설계 (개정 5판) - 연습문제 풀이 수록',
    category: '전공서적/족보',
    priceKrw: '18000',
    description:
      '김정호 교수님 2학기 수업용입니다. 연습문제 풀이 수첩 별도 제본 포함해서 드려요. 밑줄 조금 있으나 깨끗합니다!',
    targetDepartments: ['항공기계과', '기계설계과'],
    urgencyBadge: '족보포함',
  },
  {
    title: '공학용 계산기 카시오 fx-570ES PLUS (케이스 포함)',
    category: '실습기자재/노트북',
    priceKrw: '15000',
    description:
      '기계/항공 전공 필수 공학용 계산기입니다. 정상 작동하며 건전지 새것으로 교체했습니다.',
    targetDepartments: ['항공기계과', '메카트로닉스과'],
    urgencyBadge: '상태최상',
  },
];

export const PostListingView: React.FC<PostListingViewProps> = ({
  drafts,
  onClose,
  onSubmitListing,
  onSaveDraft,
  onDeleteDraft,
  onNotify,
}) => {
  const [title, setTitle] = useState('기계요소설계 (개정 5판) - 연습문제 풀이 수록');
  const [category, setCategory] = useState('전공서적/족보');
  const [targetDepartments, setTargetDepartments] = useState<string[]>([
    '항공기계과',
    '기계설계과',
  ]);
  const [priceKrw, setPriceKrw] = useState('18000');
  const [isFree, setIsFree] = useState(false);
  const [description, setDescription] = useState(
    '김정호 교수님 2학기 수업용입니다. 연습문제 풀이 수첩 별도 제본 포함해서 드려요. 밑줄 조금 있으나 깨끗합니다!'
  );
  const [preferredZones, setPreferredZones] = useState<string[]>([
    '7호관 로비',
    '도서관 앞',
  ]);
  const [urgencyBadge, setUrgencyBadge] = useState('족보포함');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [showDeptPicker, setShowDeptPicker] = useState(false);
  const [showDraftsModal, setShowDraftsModal] = useState(false);
  const [showPresetBar, setShowPresetBar] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files)
      .slice(0, 10 - uploadedImages.length)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setUploadedImages((prev) => [...prev.slice(0, 9), reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const toggleDepartment = (dept: string) => {
    setTargetDepartments((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept]
    );
  };

  const toggleZone = (zone: string) => {
    setPreferredZones((prev) => {
      if (prev.includes(zone)) {
        return prev.length > 1 ? prev.filter((z) => z !== zone) : prev;
      }
      return [...prev, zone];
    });
  };

  const handleLoadDraft = (draft: ListingDraft) => {
    setTitle(draft.title);
    setCategory(draft.category);
    setPriceKrw(draft.priceKrw);
    setIsFree(draft.isFree);
    setDescription(draft.description);
    setTargetDepartments(draft.targetDepartments);
    setPreferredZones(draft.preferredZones);
    setUrgencyBadge(draft.urgencyBadge);
    setShowDraftsModal(false);
    onNotify('임시저장된 글을 불러왔습니다.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onNotify('물품 제목을 입력해 주세요.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmitListing({
        title: title.trim(),
        category,
        priceKrw: isFree ? 0 : Number(priceKrw) || 0,
        isFree,
        description: description.trim(),
        targetDepartments,
        preferredZones,
        urgencyBadge,
        customImages: uploadedImages,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-10">
      {/* 상단 서브 헤더 */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-5">
        <button
          type="button"
          onClick={onClose}
          className="text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer min-h-[40px] px-2"
        >
          닫기
        </button>
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
          물품 등록하기
        </h2>
        <button
          type="button"
          onClick={() => setShowDraftsModal((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700 hover:text-indigo-600 cursor-pointer min-h-[40px] px-2"
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>임시저장</span>
          <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[11px] font-bold tabular-nums">
            {drafts.length}
          </span>
        </button>
      </div>

      {/* 임시저장 드로어 */}
      {showDraftsModal && (
        <div className="mb-5 bg-white border border-indigo-200 rounded-2xl p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">저장된 임시 글</h3>
            <button
              type="button"
              onClick={() => setShowDraftsModal(false)}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              접기
            </button>
          </div>
          {drafts.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">저장된 임시 글이 없습니다.</p>
          ) : (
            <div className="space-y-2">
              {drafts.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80"
                >
                  <button
                    type="button"
                    onClick={() => handleLoadDraft(d)}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                      {d.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {d.category} · {d.savedAtLabel}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDraft(d.id)}
                    aria-label="임시저장 삭제"
                    className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 인하공전 학우 인사이트 팁 배너 */}
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-indigo-50/80 border border-indigo-100">
          <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            망설이지 마세요!{' '}
            <span className="font-bold text-indigo-700">인하공전 학우의 88%</span>는
            필기 흔적이 있는 교재와 실습 후 남은 재료를 더 저렴해서 선호해요!{' '}
            <span className="text-slate-500">(평균 2.1일 내 거래 완료)</span>
          </p>
        </div>

        {/* 사진 등록 영역 */}
        <div className="space-y-3">
          <div className="flex items-center gap-3 overflow-x-auto pb-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 hover:bg-indigo-50 flex flex-col items-center justify-center gap-1 text-indigo-600 shrink-0 cursor-pointer transition"
            >
              <Camera className="w-5 h-5" />
              <span className="text-xs font-bold tabular-nums">
                {uploadedImages.length > 0 ? uploadedImages.length : 3}/10
              </span>
            </button>

            {uploadedImages.length > 0 ? (
              uploadedImages.map((src, idx) => (
                <div
                  key={idx}
                  className="relative w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 shrink-0"
                >
                  <img
                    src={src}
                    alt={`업로드 사진 ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-1 left-1 bg-indigo-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      대표
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setUploadedImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))
            ) : (
              <>
                <div className="relative w-20 h-20 rounded-2xl bg-[#19213A] text-white flex flex-col items-center justify-center p-2 shrink-0">
                  <span className="absolute top-1 left-1 bg-indigo-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                    대표
                  </span>
                  <span className="text-[10px] font-semibold text-slate-200 text-center mt-2">
                    교재 표지
                  </span>
                </div>
                <div className="w-20 h-20 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col items-center justify-center p-2 shrink-0">
                  <span className="text-[10px] font-semibold text-amber-800 text-center">
                    필기 페이지
                  </span>
                </div>
                <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center p-2 shrink-0">
                  <span className="text-[10px] font-semibold text-slate-600 text-center">
                    책등/모서리
                  </span>
                </div>
              </>
            )}
          </div>

          {/* 바코드/표지 빠른 입력 프리셋 버튼 */}
          <button
            type="button"
            onClick={() => setShowPresetBar((v) => !v)}
            className="w-full py-3 px-4 rounded-xl bg-amber-50 border border-amber-200/80 hover:border-amber-300 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-slate-800 cursor-pointer transition"
          >
            <Zap className="w-4 h-4 text-[#FF5A1F]" />
            <span>교재 표지/바코드 스캔 템플릿으로 제목·원가 자동입력</span>
            <span className="px-2 py-0.5 rounded bg-amber-200/80 text-amber-900 text-[11px] font-bold">
              스마트
            </span>
          </button>

          {showPresetBar && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-white border border-amber-200 rounded-xl">
              {QUICK_BOOK_PRESETS.map((preset) => (
                <button
                  key={preset.title}
                  type="button"
                  onClick={() => {
                    setTitle(preset.title);
                    setCategory(preset.category);
                    setPriceKrw(preset.priceKrw);
                    setIsFree(false);
                    setDescription(preset.description);
                    setTargetDepartments(preset.targetDepartments);
                    setUrgencyBadge(preset.urgencyBadge);
                    setShowPresetBar(false);
                    onNotify('전공 교재 정보가 자동 입력되었습니다.');
                  }}
                  className="p-2.5 rounded-lg bg-amber-50/60 hover:bg-amber-100/70 text-left transition cursor-pointer"
                >
                  <p className="text-xs font-bold text-slate-900 line-clamp-1">
                    {preset.title}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                    {preset.category} · {Number(preset.priceKrw).toLocaleString()}원
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 글 제목 & 카테고리 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              글 제목
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 기계요소설계 (개정 5판) - 연습문제 풀이 수록"
              className="w-full h-12 px-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              카테고리
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-12 px-4 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              강조 배지 (선택)
            </label>
            <select
              value={urgencyBadge}
              onChange={(e) => setUrgencyBadge(e.target.value)}
              className="w-full h-12 px-4 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              {BADGE_OPTIONS.map((b) => (
                <option key={b || 'none'} value={b}>
                  {b || '선택 안함'}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 학과 전용 타겟팅 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700">학과 전용 타겟팅</label>
            <button
              type="button"
              onClick={() => {
                setTargetDepartments(['항공기계과', '기계설계과']);
                onNotify('제목 기반으로 추천 학과가 자동 선택되었습니다.');
              }}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              추천 전공 자동완성
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {targetDepartments.map((dept, i) => (
              <button
                key={dept}
                type="button"
                onClick={() => toggleDepartment(dept)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700 cursor-pointer hover:bg-indigo-100"
              >
                {i === 0 ? (
                  <Plane className="w-3.5 h-3.5" />
                ) : (
                  <Settings className="w-3.5 h-3.5" />
                )}
                <span>{dept}</span>
                <X className="w-3 h-3 text-indigo-400" />
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowDeptPicker((v) => !v)}
              aria-label="학과 추가"
              className="w-9 h-9 rounded-xl border border-dashed border-slate-300 text-slate-500 hover:border-indigo-400 hover:text-indigo-600 flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {showDeptPicker && (
            <div className="flex flex-wrap gap-1.5 p-3 bg-white border border-slate-200 rounded-xl">
              {ALL_DEPARTMENTS.map((dept) => {
                const selected = targetDepartments.includes(dept);
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => toggleDepartment(dept)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                      selected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 판매 가격 + 무료나눔 */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            판매 가격
          </label>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                ₩
              </span>
              <input
                type="number"
                disabled={isFree}
                value={isFree ? '0' : priceKrw}
                onChange={(e) => setPriceKrw(e.target.value)}
                placeholder="18000"
                className="w-full h-12 pl-9 pr-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 tabular-nums disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer shrink-0 select-none">
              <input
                type="checkbox"
                checked={isFree}
                onChange={(e) => setIsFree(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>무료나눔</span>
            </label>
          </div>
        </div>

        {/* 자세한 설명 */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            자세한 설명
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="교재 상태, 필기 여부, 희망 직거래 시간을 적어주세요."
            className="w-full p-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
          />
        </div>

        {/* 선호 직거래 장소 */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">
            선호 직거래 장소 (CCTV 안전구역)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CAMPUS_ZONES.map((zone) => {
              const selected = preferredZones.includes(zone);
              return (
                <button
                  key={zone}
                  type="button"
                  onClick={() => toggleZone(zone)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {selected && <Check className="w-3.5 h-3.5" />}
                  <span>{zone}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 제출 & 임시저장 버튼 */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() =>
              onSaveDraft({
                title: title.trim() || '제목 없는 임시저장 글',
                category,
                priceKrw,
                isFree,
                description,
                targetDepartments,
                preferredZones,
                urgencyBadge,
              })
            }
            className="sm:w-40 h-13 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 font-bold text-sm text-slate-700 cursor-pointer transition"
          >
            임시저장하기
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="flex-1 h-13 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 cursor-pointer transition"
          >
            <span>
              {submitting ? '등록 중...' : '등록 완료하고 학우들에게 알리기'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};
