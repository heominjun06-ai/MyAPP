import React, { useState } from 'react';
import {
  ArrowLeft,
  Share2,
  Heart,
  ShieldCheck,
  Building2,
  BookOpen,
  Users,
  MessageCircle,
  Check,
  BarChart2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { ProductVisual } from './ProductVisual';
import { resolveListingImage } from '../lib/listingImages';
import type { Listing } from '../types';

interface ListingDetailViewProps {
  listing: Listing;
  onBack: () => void;
  onToggleLike: (id: string) => void;
  onStartChat: (listing: Listing, selectedZone: string, reserve: boolean) => void;
  onNotify: (msg: string) => void;
}

const CAMPUS_NODES = [
  { id: '7호관', label: '7호관(종합관)', icon: Building2 },
  { id: '도서관', label: '도서관', icon: BookOpen },
  { id: '학생회관', label: '학생회관', icon: Users },
];

export const ListingDetailView: React.FC<ListingDetailViewProps> = ({
  listing,
  onBack,
  onToggleLike,
  onStartChat,
  onNotify,
}) => {
  const zoneOptions = React.useMemo(() => {
    const base =
      listing.preferredZones && listing.preferredZones.length > 0
        ? listing.preferredZones
        : [listing.campusZone];
    const extras = [
      '7호관(종합관) 1층 무인발급기 앞',
      '인하공전 도서관 입구 로비',
    ];
    return Array.from(new Set([...base, ...extras])).slice(0, 3);
  }, [listing]);

  const [selectedZone, setSelectedZone] = useState<string>(zoneOptions[0]);
  const [activeNode, setActiveNode] = useState<string>('7호관');
  const [slideIndex, setSlideIndex] = useState<number>(0);

  const imageSrc = resolveListingImage(listing.imageKey, listing.customImages);
  const totalSlides = listing.customImages && listing.customImages.length > 0
    ? listing.customImages.length
    : 4;

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
      }
      onNotify('매물 링크가 클립보드에 복사되었습니다.');
    } catch {
      onNotify('공유 링크가 준비되었습니다.');
    }
  };

  return (
    <div className="pb-24 lg:pb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 왼쪽 컬럼: 상품 이미지 & 안전거래 구역 선택 */}
        <div className="lg:col-span-7 space-y-5">
          {/* 상품 비주얼 갤러리 */}
          <div className="relative rounded-3xl overflow-hidden bg-[#10162F] aspect-[4/3] sm:aspect-[16/11] border border-slate-200/80">
            {imageSrc && slideIndex === 0 ? (
              <img
                src={imageSrc}
                alt={listing.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : listing.customImages && listing.customImages[slideIndex] ? (
              <img
                src={listing.customImages[slideIndex]}
                alt={`${listing.title} ${slideIndex + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <ProductVisual
                imageKey={listing.imageKey}
                title={listing.title}
                className="w-full h-full"
              />
            )}

            {/* 상단 오버레이 컨트롤 */}
            <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
              <button
                type="button"
                onClick={onBack}
                aria-label="목록으로 돌아가기"
                className="w-10 h-10 rounded-full bg-slate-950/60 backdrop-blur-md text-white flex items-center justify-center hover:bg-slate-950/80 transition cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="공유하기"
                  className="w-10 h-10 rounded-full bg-slate-950/60 backdrop-blur-md text-white flex items-center justify-center hover:bg-slate-950/80 transition cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLike(listing.id)}
                  aria-label="관심 매물 찜하기"
                  className="w-10 h-10 rounded-full bg-slate-950/60 backdrop-blur-md text-white flex items-center justify-center hover:bg-slate-950/80 transition cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      listing.likedByMe ? 'fill-[#FF5A1F] text-[#FF5A1F]' : 'text-white'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* 좌우 슬라이드 버튼 & 페이지 카운터 */}
            <div className="absolute inset-y-0 left-2 flex items-center">
              <button
                type="button"
                onClick={() => setSlideIndex((i) => (i - 1 + totalSlides) % totalSlides)}
                aria-label="이전 사진"
                className="w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
            <div className="absolute inset-y-0 right-2 flex items-center">
              <button
                type="button"
                onClick={() => setSlideIndex((i) => (i + 1) % totalSlides)}
                aria-label="다음 사진"
                className="w-8 h-8 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <span className="absolute bottom-3.5 right-3.5 px-2.5 py-1 rounded-full bg-slate-950/75 text-white text-xs font-semibold tabular-nums">
              {slideIndex + 1} / {totalSlides}
            </span>
          </div>

          {/* 실시간 관심 학우 배너 */}
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-orange-50 border border-orange-200/80 text-xs sm:text-sm text-slate-700">
            <BarChart2 className="w-4 h-4 text-[#FF5A1F] shrink-0" />
            <p>
              <span className="font-bold text-[#FF5A1F]">
                지금 같은 과 학우 {listing.viewerCount}명이
              </span>{' '}
              이 상품을 함께 보고 있어요!{' '}
              <span className="text-slate-500 tabular-nums">
                (최근 1시간 찜 {listing.likesCount}건)
              </span>
            </p>
          </div>

          {/* 캠퍼스 공식 안전거래 구역 선택 위젯 */}
          <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                캠퍼스 공식 안전거래 구역 선택
              </h3>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="w-4 h-4" />
                CCTV 24시간 완비
              </span>
            </div>

            {/* 캠퍼스 건물 동선 도식 */}
            <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4">
              <div className="flex items-center justify-between max-w-md mx-auto relative">
                <div className="absolute left-8 right-8 top-5 border-t-2 border-dashed border-indigo-300 pointer-events-none" />
                {CAMPUS_NODES.map((node) => {
                  const Icon = node.icon;
                  const isActive = activeNode === node.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => {
                        setActiveNode(node.id);
                        const match = zoneOptions.find((z) => z.includes(node.id));
                        if (match) setSelectedZone(match);
                      }}
                      className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer group"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'bg-white border border-slate-200 text-slate-500 group-hover:border-indigo-300'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`text-[11px] font-bold whitespace-nowrap ${
                          isActive ? 'text-indigo-700' : 'text-slate-600'
                        }`}
                      >
                        {node.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 라디오 선택 옵션 */}
            <div className="space-y-2">
              {zoneOptions.map((zone, idx) => {
                const selected = selectedZone === zone;
                return (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setSelectedZone(zone)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left transition cursor-pointer ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/40'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selected ? 'border-indigo-600' : 'border-slate-300'
                        }`}
                      >
                        {selected && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                        {zone}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-indigo-600 shrink-0">
                      {idx === 0 ? '추천' : '도보 2분'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* 오른쪽 컬럼: 판매자 정보 & 상품 설명 & CTA */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
          {/* 판매자 프로필 카드 */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                {listing.sellerDepartment.slice(0, 2)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <span className="truncate">{listing.sellerName}</span>
                  <span className="text-xs font-semibold text-indigo-600 shrink-0">
                    · 스마트인증 {listing.sellerYear}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  인천 미추홀구 · {listing.sellerResponseRate}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="text-[11px] text-slate-400">매너학점</p>
              <p className="text-sm font-extrabold text-indigo-600 tabular-nums">
                {listing.sellerMannerScore.toFixed(2)}{' '}
                <span className="text-slate-400 font-semibold">/ 4.50</span>
              </p>
              <p className="text-[11px] font-bold text-amber-700 mt-0.5">
                A+ 최고우수학우
              </p>
            </div>
          </div>

          {/* 상품 상세 본문 */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-500">
                {listing.subCategory} · {listing.createdAtLabel}
              </p>
              <h1 className="text-xl font-extrabold text-slate-900 leading-snug">
                {listing.title}
              </h1>
              <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs font-semibold text-indigo-600 pt-0.5">
                {listing.hashtags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">판매 희망가</p>
                <p className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  {listing.isFree ? '무료나눔' : `${listing.priceKrw.toLocaleString()}원`}
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                <Check className="w-4 h-4" />
                {listing.status}
              </span>
            </div>

            {/* 데스크톱 액션 버튼 */}
            <div className="hidden lg:grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onStartChat(listing, selectedZone, false)}
                className="h-12 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-bold text-sm text-slate-800 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>1:1 채팅</span>
              </button>
              <button
                type="button"
                onClick={() => onStartChat(listing, selectedZone, true)}
                className="h-12 rounded-xl bg-[#FF5A1F] hover:bg-[#e54d17] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>안전거래 예약하기</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 모바일 하단 고정 CTA 바 */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
          <div className="shrink-0">
            <p className="text-[11px] text-slate-500">판매 희망가</p>
            <p className="text-lg font-extrabold text-slate-900 tabular-nums">
              {listing.isFree ? '무료나눔' : `${listing.priceKrw.toLocaleString()}원`}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-1 justify-end">
            <button
              type="button"
              onClick={() => onStartChat(listing, selectedZone, false)}
              className="min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white font-bold text-xs sm:text-sm text-slate-800 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>1:1 채팅</span>
            </button>
            <button
              type="button"
              onClick={() => onStartChat(listing, selectedZone, true)}
              className="min-h-[44px] px-4 rounded-xl bg-[#FF5A1F] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap shadow-sm cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>안전거래 예약하기</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
