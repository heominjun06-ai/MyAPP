import React, { useState } from 'react';
import {
  Send,
  GraduationCap,
  ShieldCheck,
  Award,
  Star,
  Clock,
  BookOpen,
  Shield,
  ChevronRight,
} from 'lucide-react';
import { ProductVisual } from './ProductVisual';
import type { Listing, UserProfile, TabType } from '../types';

interface ProfileViewProps {
  profile: UserProfile;
  listings: Listing[];
  onOpenDetail: (listing: Listing) => void;
  onNavigate: (tab: TabType) => void;
}

type ProfileSubTab = 'sales' | 'purchases' | 'likes' | 'reviews';

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  listings,
  onOpenDetail,
  onNavigate,
}) => {
  const [subTab, setSubTab] = useState<ProfileSubTab>('reviews');

  const myListings = listings.filter((l) => l.sellerName === profile.nickname);
  const likedListings = listings.filter((l) => l.likedByMe);

  const gpaRatio = Math.min(1, Math.max(0, profile.mannerScore / 4.5));
  const ringRadius = 34;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - gpaRatio);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 좌측: 학우 프로필 카드 & 신뢰 성적표 */}
        <div className="lg:col-span-5 space-y-5">
          {/* 학우 프로필 요약 카드 */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Send className="w-6 h-6" />
                <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-400 text-slate-900 border-2 border-white flex items-center justify-center">
                  <GraduationCap className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                    {profile.nickname}
                  </h2>
                  <span className="text-xs font-medium text-slate-500">
                    {profile.department} {profile.studentYear}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('verify')}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    {profile.verified
                      ? `모바일 학생증 인증 완료 · 유효: ${profile.validTerm}`
                      : '재학생 인증이 필요합니다'}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 캠퍼스 신뢰 성적표 */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-indigo-600">
                  INHATC MANNER TRANSCRIPT
                </p>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                  캠퍼스 신뢰 성적표
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FF5A1F] text-white text-xs font-bold shrink-0">
                <Award className="w-3.5 h-3.5" />
                {profile.gradeLabel}
              </span>
            </div>

            {/* 평점 링 + 요약 */}
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                  <circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="7"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r={ringRadius}
                    fill="none"
                    stroke="#4F46E5"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-base font-extrabold text-indigo-600 tabular-nums leading-none">
                    {profile.mannerScore.toFixed(2)}
                  </span>
                  <span className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                    / 4.50
                  </span>
                </div>
              </div>

              <div className="min-w-0">
                <p className="text-sm font-extrabold text-slate-900">
                  {profile.percentileLabel}
                </p>
                <p className="text-xs text-slate-500 leading-relaxed mt-1">
                  시간 약속과 신뢰 거래로 인하공전 학우들의 두터운 신뢰를 받고 있어요.
                </p>
              </div>
            </div>

            {/* 3대 핵심 지표 */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                <p className="text-[11px] text-slate-500">시간 약속</p>
                <p className="text-sm sm:text-base font-extrabold text-indigo-600 tabular-nums mt-0.5">
                  {profile.onTimeRate}%
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                  {profile.onTimeCount}회 무지각
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                <p className="text-[11px] text-slate-500">상태 일치</p>
                <p className="text-sm sm:text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {profile.accuracyRate}%
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">설명 정확</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
                <p className="text-[11px] text-slate-500">평균 응답</p>
                <p className="text-sm sm:text-base font-extrabold text-[#FF5A1F] tabular-nums mt-0.5">
                  {profile.avgResponse}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">칼답 학우</p>
              </div>
            </div>

            {/* 획득한 캠퍼스 뱃지 */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold text-slate-600">획득한 캠퍼스 활동 인증</p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-800 font-bold">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{profile.badges[0]}</span>
                </div>
                <div className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-indigo-50 border border-indigo-200/70 text-indigo-700 font-bold">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{profile.badges[1]}</span>
                </div>
                <div className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-700 font-bold">
                  <Shield className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{profile.badges[2]}</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* 우측: 거래 내역 & 관심 목록 & 거래 후기 탭 */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-4 border-b border-slate-200 text-xs sm:text-sm font-bold">
            {(
              [
                { id: 'sales', label: `판매내역 ${myListings.length || profile.salesCount}` },
                { id: 'purchases', label: `구매내역 ${profile.purchasesCount}` },
                { id: 'likes', label: `관심목록 ${likedListings.length}` },
                { id: 'reviews', label: `거래후기 ${profile.reviews.length}` },
              ] as const
            ).map((tab) => {
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubTab(tab.id)}
                  className={`py-3.5 px-2 text-center border-b-2 transition cursor-pointer whitespace-nowrap truncate ${
                    active
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-5 space-y-3">
            {subTab === 'reviews' &&
              profile.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-bold text-slate-900">
                      {rev.reviewerDept}
                    </span>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  <p className="text-[11px] text-slate-400">{rev.meta}</p>
                </div>
              ))}

            {subTab === 'likes' && (
              <>
                {likedListings.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-8">
                    아직 찜한 캠퍼스 매물이 없습니다.
                  </p>
                ) : (
                  likedListings.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenDetail(item)}
                      className="w-full flex items-center gap-3.5 p-3 rounded-xl border border-slate-200 hover:border-indigo-300 text-left transition cursor-pointer"
                    >
                      <ProductVisual
                        imageKey={item.imageKey}
                        customImages={item.customImages}
                        title={item.title}
                        compact
                        className="w-16 h-16 rounded-xl shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.campusZone} · {item.sellerDepartment}
                        </p>
                        <p className="text-sm font-extrabold text-slate-900 tabular-nums mt-1">
                          {item.isFree ? '무료나눔' : `${item.priceKrw.toLocaleString()}원`}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </>
            )}

            {subTab === 'sales' && (
              <>
                {myListings.length === 0 ? (
                  <div className="text-center py-8 space-y-3">
                    <p className="text-sm text-slate-600">
                      직접 등록한 활성 매물이 아직 없습니다.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('post')}
                      className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                    >
                      첫 물품 등록하기
                    </button>
                  </div>
                ) : (
                  myListings.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenDetail(item)}
                      className="w-full flex items-center gap-3.5 p-3 rounded-xl border border-slate-200 hover:border-indigo-300 text-left transition cursor-pointer"
                    >
                      <ProductVisual
                        imageKey={item.imageKey}
                        customImages={item.customImages}
                        title={item.title}
                        compact
                        className="w-16 h-16 rounded-xl shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.status} · {item.campusZone}
                        </p>
                        <p className="text-sm font-extrabold text-slate-900 tabular-nums mt-1">
                          {item.isFree ? '무료나눔' : `${item.priceKrw.toLocaleString()}원`}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </>
            )}

            {subTab === 'purchases' && (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      유체역학 전공서 (시험 팁 요약본 포함)
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      항공기계과 24학번 · 7호관 로비 직거래 완료
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                    18,000원
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      제도용 스케일 자 및 삼각자 세트
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      실내건축과 23학번 · 7호관 앞 직거래 완료
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                    9,000원
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
