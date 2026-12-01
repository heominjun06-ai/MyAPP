import React from 'react';
import { BookOpen, Cpu, Shirt, Building2, ShieldCheck, ArrowRight } from 'lucide-react';
import type { Listing } from '../types';

interface CategoryViewProps {
  listings: Listing[];
  onFilterAndGoHome: (opts: { category?: string; department?: string; zone?: string }) => void;
}

const DEPARTMENTS = [
  { name: '항공기계과', countHint: '전공서적 · 실습공구' },
  { name: '컴퓨터정보과', countHint: '노트북 · 아두이노 · 과잠' },
  { name: '항공운항과', countHint: '실습유니폼 · 스카프 · 교재' },
  { name: '기계설계과', countHint: 'CAD 교재 · 제도용구' },
  { name: '실내건축과', countHint: '스케일 자 · 모형 자재' },
  { name: '메카트로닉스과', countHint: '센서 키트 · 계측기' },
];

const SAFE_ZONES = [
  { name: '7호관(종합관)', desc: '1층 무인발급기 앞 · CCTV 24시간 운영' },
  { name: '도서관', desc: '1층 입구 로비 및 잔디광장 앞' },
  { name: '학생회관', desc: '1층 학생식당 입구 벤치 구역' },
  { name: '후문', desc: '정문/후문 경비실 인근 안전 구역' },
];

export const CategoryView: React.FC<CategoryViewProps> = ({
  listings,
  onFilterAndGoHome,
}) => {
  const categoryStats = [
    {
      name: '전공서적/족보',
      desc: '필기노트·요약집 포함 교재',
      icon: BookOpen,
      count: listings.filter((l) => l.category === '전공서적/족보').length,
    },
    {
      name: '실습기자재/노트북',
      desc: '아두이노·공학계산기·측정기',
      icon: Cpu,
      count: listings.filter((l) => l.category === '실습기자재/노트북').length,
    },
    {
      name: '과잠/인하굿즈',
      desc: '학과 점퍼·유니폼·실습복',
      icon: Shirt,
      count: listings.filter((l) => l.category === '과잠/인하굿즈').length,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
          학과 및 카테고리 탐색
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          전공별 맞춤 교재와 교내 CCTV 안전거래 구역을 한눈에 확인하세요.
        </p>
      </div>

      {/* 주요 물품 카테고리 */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800">품목별 빠른 찾기</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {categoryStats.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => onFilterAndGoHome({ category: cat.name })}
                className="flex items-center justify-between p-4 bg-white border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{cat.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{cat.desc}</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-indigo-600 tabular-nums shrink-0">
                  {cat.count}건
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 학과별 전용 타겟 매물 */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800">인기 학과별 매물</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept.name}
              type="button"
              onClick={() => onFilterAndGoHome({ department: dept.name })}
              className="flex items-center justify-between p-4 bg-white border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition cursor-pointer"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{dept.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{dept.countHint}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>
          ))}
        </div>
      </section>

      {/* 교내 CCTV 안전거래 구역 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">캠퍼스 공식 안전거래 구역</h3>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="w-4 h-4" />
            CCTV 24시간 완비
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SAFE_ZONES.map((zone) => (
            <button
              key={zone.name}
              type="button"
              onClick={() => onFilterAndGoHome({ zone: zone.name.split('(')[0] })}
              className="flex items-start gap-3 p-4 bg-white border border-slate-200 hover:border-indigo-300 rounded-2xl text-left transition cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{zone.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{zone.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
