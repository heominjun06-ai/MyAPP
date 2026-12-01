import React from 'react';
import {
  Search,
  SlidersHorizontal,
  Heart,
  MessageCircle,
  MapPin,
  Flame,
  Megaphone,
  ChevronRight,
  Plus,
  CheckCircle2,
  Star,
} from 'lucide-react';
import { ProductVisual } from './ProductVisual';
import type { Listing, TabType } from '../types';

interface HomeFeedViewProps {
  listings: Listing[];
  loading: boolean;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedZone: string;
  onSelectZone: (zone: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: 'latest' | 'price_asc' | 'popular';
  onSortChange: (sort: 'latest' | 'price_asc' | 'popular') => void;
  onOpenDetail: (listing: Listing) => void;
  onToggleLike: (id: string, e: React.MouseEvent) => void;
  onNavigate: (tab: TabType) => void;
  verified: boolean;
}

const CATEGORIES = ['전체', '전공서적/족보', '실습기자재/노트북', '과잠/인하굿즈'];
const ZONES = ['인하공전 캠퍼스', '7호관', '도서관', '학생회관', '후문'];

export const HomeFeedView: React.FC<HomeFeedViewProps> = ({
  listings,
  loading,
  selectedCategory,
  onSelectCategory,
  selectedZone,
  onSelectZone,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  onOpenDetail,
  onToggleLike,
  onNavigate,
  verified,
}) => {
  const [showFilters, setShowFilters] = React.useState(false);

  const sortedListings = React.useMemo(() => {
    const arr = [...listings];
    if (sortBy === 'price_asc') {
      return arr.sort((a, b) => a.priceKrw - b.priceKrw);
    }
    if (sortBy === 'popular') {
      return arr.sort((a, b) => b.likesCount - a.likesCount);
    }
    return arr;
  }, [listings, sortBy]);

  return (
    <div className="space-y-5">
      {/* 캠퍼스 위치 선택 & 인증 상태 바 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900 pr-2 shrink-0">
            <MapPin className="w-4 h-4 text-[#FF5A1F]" />
            <span>캠퍼스 구역</span>
          </div>
          {ZONES.map((zone) => {
            const active = selectedZone === zone;
            return (
              <button
                key={zone}
                type="button"
                onClick={() => onSelectZone(zone)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-slate-900'
                }`}
              >
                {zone}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('verify')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>{verified ? '인하공전 재학생 인증 완료' : '학우 인증하러 가기'}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 검색바 + 정렬 필터 토글 */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="기계과 실습복, 컴정보 전공책, 공학계산기 검색"
              className="w-full h-11 pl-10 pr-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-label="정렬 옵션 열기"
            className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-semibold transition cursor-pointer shrink-0 ${
              showFilters
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline whitespace-nowrap">정렬</span>
          </button>
        </div>

        {showFilters && (
          <div className="flex items-center justify-between gap-2 p-2.5 bg-white border border-slate-200 rounded-xl">
            <span className="text-xs font-medium text-slate-500 pl-1">정렬 기준</span>
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'latest', label: '최신순' },
                  { id: 'popular', label: '인기순' },
                  { id: 'price_asc', label: '낮은 가격순' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSortChange(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition ${
                    sortBy === opt.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 실시간 거래 소식 배너 */}
      <button
        type="button"
        onClick={() => {
          const uniformItem = listings.find((l) => l.imageKey === 'uniform');
          if (uniformItem) onOpenDetail(uniformItem);
        }}
        className="w-full text-left flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-orange-50/90 border border-orange-200/80 hover:border-orange-300 transition cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Flame className="w-4 h-4 text-[#FF5A1F] shrink-0" />
          <p className="text-xs sm:text-sm text-slate-800 truncate">
            <span className="font-bold text-[#FF5A1F] mr-1.5">실시간</span>
            항공운항과 학우가 &apos;항공서비스 실습 유니폼&apos; 거래를 예약했습니다.
          </p>
        </div>
        <ChevronRight className="w-4 h-4 text-orange-400 shrink-0" />
      </button>

      {/* 카테고리 필터 탭 */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
        <span className="hidden md:inline text-xs font-medium text-slate-500 tabular-nums shrink-0">
          총 {sortedListings.length}건의 매물
        </span>
      </div>

      {/* 매물 카드 리스트 / 그리드 */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-36 bg-white border border-slate-200 rounded-2xl p-4 flex gap-4 animate-pulse"
            >
              <div className="w-28 h-28 bg-slate-200 rounded-xl shrink-0" />
              <div className="flex-1 space-y-3 py-1">
                <div className="h-3 bg-slate-200 rounded w-1/3" />
                <div className="h-4 bg-slate-200 rounded w-5/6" />
                <div className="h-5 bg-slate-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : sortedListings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700">
            조건에 맞는 캠퍼스 매물이 없습니다.
          </p>
          <p className="text-xs text-slate-500">
            검색어를 바꾸거나 첫 번째로 학우들에게 물품을 공유해 보세요.
          </p>
          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onSelectCategory('전체');
                onSelectZone('인하공전 캠퍼스');
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              필터 초기화
            </button>
            <button
              type="button"
              onClick={() => onNavigate('post')}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              물품 등록하기
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sortedListings.map((item) => (
            <article
              key={item.id}
              onClick={() => onOpenDetail(item)}
              className="group bg-white border border-slate-200/90 hover:border-indigo-300 rounded-2xl p-3.5 sm:p-4 flex gap-3.5 transition-all hover:shadow-md cursor-pointer"
            >
              <ProductVisual
                imageKey={item.imageKey}
                customImages={item.customImages}
                title={item.title}
                badge={item.urgencyBadge}
                status={item.status}
                compact
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl shrink-0"
              />

              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
                    <span className="font-semibold text-indigo-700 shrink-0">
                      {item.sellerDepartment} {item.sellerYear}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-0.5 text-emerald-700 font-semibold tabular-nums shrink-0">
                      <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                      {item.sellerMannerScore.toFixed(1)}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug line-clamp-2">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
                    <span className="truncate">{item.campusZone} 직거래</span>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2">
                  <span className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                    {item.isFree ? '무료나눔' : `${item.priceKrw.toLocaleString()}원`}
                  </span>

                  <div className="flex items-center gap-2.5 text-xs text-slate-400 tabular-nums shrink-0">
                    <button
                      type="button"
                      onClick={(e) => onToggleLike(item.id, e)}
                      aria-label="관심 목록 토글"
                      className={`inline-flex items-center gap-1 px-1.5 py-1 rounded-md transition cursor-pointer ${
                        item.likedByMe
                          ? 'text-[#FF5A1F] font-semibold'
                          : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${item.likedByMe ? 'fill-[#FF5A1F]' : ''}`}
                      />
                      <span>{item.likesCount}</span>
                    </button>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" />
                      {item.chatCount}
                    </span>
                    <span className="hidden sm:inline">{item.createdAtLabel}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 캠퍼스 공지 / 실습기자재 안내 배너 */}
      <button
        type="button"
        onClick={() => onSelectCategory('실습기자재/노트북')}
        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl bg-indigo-50 border border-indigo-100 hover:border-indigo-200 transition cursor-pointer text-left"
      >
        <div className="flex items-center gap-2.5">
          <Megaphone className="w-4 h-4 text-indigo-600 shrink-0" />
          <span className="text-xs sm:text-sm font-bold text-indigo-800">
            실습기자재 렌탈 / 공동구매 카테고리 모아보기
          </span>
        </div>
        <ChevronRight className="w-4 h-4 text-indigo-500 shrink-0" />
      </button>

      {/* 모바일 플로팅 글쓰기 버튼 */}
      <button
        type="button"
        onClick={() => onNavigate('post')}
        className="lg:hidden fixed bottom-20 right-4 z-30 inline-flex items-center gap-1.5 bg-[#FF5A1F] hover:bg-[#e54d17] active:scale-[0.97] text-white font-bold text-sm px-4 py-3 rounded-full shadow-lg shadow-orange-500/25 transition cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span>글쓰기</span>
      </button>
    </div>
  );
};
