import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  GraduationCap,
  Mail,
  CreditCard,
  User,
  CheckCircle2,
  Send,
  Clock,
  Sparkles,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import type { UserProfile } from '../types';

interface VerifyCenterViewProps {
  profile: UserProfile;
  onCompleteVerification: (payload: {
    studentId: string;
    webmailId: string;
    method: 'webmail' | 'mobile_id';
    code: string;
  }) => Promise<void>;
  onNotify: (msg: string) => void;
}

export const VerifyCenterView: React.FC<VerifyCenterViewProps> = ({
  profile,
  onCompleteVerification,
  onNotify,
}) => {
  const [method, setMethod] = useState<'webmail' | 'mobile_id'>(
    profile.verificationMethod || 'webmail'
  );
  const [studentId, setStudentId] = useState(profile.studentId || '202401234');
  const [webmailId, setWebmailId] = useState(profile.webmailId || 'inha_tech24');
  const [code, setCode] = useState('582014');
  const [codeSent, setCodeSent] = useState(true);
  const [resendSeconds, setResendSeconds] = useState(45);
  const [expireSeconds, setExpireSeconds] = useState(168);
  const [showHelp, setShowHelp] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!codeSent) return;
    const timer = setInterval(() => {
      setResendSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      setExpireSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [codeSent]);

  const formatMmSs = (total: number) => {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSendCode = () => {
    if (!webmailId.trim()) {
      onNotify('학교 웹메일 아이디를 입력해 주세요.');
      return;
    }
    setCodeSent(true);
    setResendSeconds(45);
    setExpireSeconds(180);
    onNotify(`${webmailId}@itc.ac.kr로 6자리 인증번호를 발송했습니다.`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onCompleteVerification({
        studentId,
        webmailId,
        method,
        code,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const idValid = studentId.trim().length >= 7;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      {/* 상단 인증센터 안내 바 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-extrabold tracking-tight">
            ITC
          </span>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
            인하공전 재학생 인증센터
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowHelp((v) => !v)}
          aria-label="인증 안내 도움말"
          className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {showHelp && (
        <div className="p-4 rounded-2xl bg-white border border-indigo-200 text-xs sm:text-sm text-slate-700 space-y-1.5">
          <p className="font-bold text-indigo-700">학우 인증 안내</p>
          <p>
            인하공업전문대학 포털 학번과 @itc.ac.kr 교내 웹메일(또는 모바일 학생증)을 통해
            재학생 여부를 검증합니다. 외부인은 거래 글 작성 및 채팅 참여가 제한됩니다.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 좌측: 커뮤니티 신뢰 히어로 & 지표 */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                <ShieldCheck className="w-4 h-4" />
                <span>검증된 학우 커뮤니티</span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 leading-snug">
                외부인 0%,
                <br />
                <span className="text-indigo-600">인하공전 학우 전용</span> 안심 마켓
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                @itc.ac.kr 웹메일 또는 모바일 학생증으로 30초 만에 인증하세요.
              </p>
            </div>

            <div className="relative w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <GraduationCap className="w-8 h-8" />
              <span className="absolute -bottom-1.5 px-2 py-0.5 rounded-full bg-[#FF5A1F] text-white text-[10px] font-bold whitespace-nowrap">
                인증필수
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
            <div className="p-2.5 rounded-xl bg-slate-50">
              <p className="text-[11px] text-slate-500">교내 재학생</p>
              <p className="text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">
                6,500+ 명
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50">
              <p className="text-[11px] text-slate-500">안전거래율</p>
              <p className="text-sm font-extrabold text-indigo-600 tabular-nums mt-0.5">
                100.0%
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50">
              <p className="text-[11px] text-slate-500">평균 직거래</p>
              <p className="text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">
                10분 소요
              </p>
            </div>
          </div>
        </div>

        {/* 우측: 인증 폼 */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-5"
        >
          {/* 인증 방식 탭 */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setMethod('webmail')}
              className={`min-h-[42px] px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                method === 'webmail'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span className="truncate">웹메일 인증 (@itc.ac.kr)</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod('mobile_id')}
              className={`min-h-[42px] px-3 rounded-lg text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                method === 'mobile_id'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              <span className="truncate">모바일 학생증 포털</span>
            </button>
          </div>

          {/* 학번 입력 */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              인하공전 학번
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full h-12 pl-10 pr-20 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 font-mono tabular-nums focus:outline-none focus:border-indigo-500"
              />
              {idValid && (
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                  확인
                </span>
              )}
            </div>
          </div>

          {method === 'webmail' ? (
            <>
              {/* 학교 웹메일 아이디 */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  학교 웹메일 아이디
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                      @
                    </span>
                    <input
                      type="text"
                      value={webmailId}
                      onChange={(e) => setWebmailId(e.target.value)}
                      className="w-full h-12 pl-8 pr-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="h-12 px-4 rounded-xl bg-slate-100 border border-slate-200 flex items-center text-sm font-semibold text-slate-600 shrink-0">
                    @itc.ac.kr
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSendCode}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer transition tabular-nums"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {codeSent && resendSeconds > 0
                        ? `인증번호 받기 완료 (재전송 ${resendSeconds}초)`
                        : '인증번호 받기'}
                    </span>
                  </button>
                </div>
              </div>

              {/* 인증번호 6자리 입력 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    인증번호 6자리 입력
                  </label>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5A1F] tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    남은시간 {formatMmSs(expireSeconds)}
                  </span>
                </div>

                <input
                  type="text"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6자리 숫자"
                  className="w-full h-12 px-4 text-center tracking-[0.5em] font-mono text-lg font-extrabold text-slate-900 bg-white border-2 border-indigo-500 rounded-xl focus:outline-none tabular-nums"
                />
                <p className="text-[11px] text-slate-500">
                  교내 웹메일 수신함에서 인증번호를 확인해 주세요.
                </p>
              </div>
            </>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-xs sm:text-sm font-bold text-slate-800">
                인하공전 모바일 학생증 포털 연동
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                학번 입력 후 아래 완료 버튼을 누르면 2026-1학기 재학 상태가 즉시 동기화됩니다.
              </p>
            </div>
          )}

          {/* 혜택 안내 */}
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200/80">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-700 leading-relaxed">
              인증 완료 즉시{' '}
              <span className="font-bold text-slate-900">기본 매너학점 4.0점 지급</span> 및{' '}
              <span className="font-bold text-slate-900">
                전공서적·실습자재 거래 권한
              </span>
              이 즉시 활성화됩니다!
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-13 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 cursor-pointer transition"
          >
            <span>
              {submitting ? '재학생 인증 처리 중...' : '인하공전 재학생 인증 완료하기'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-center text-[11px] text-slate-400">
            인증 시 교내 운영수칙 및 이용약관에 동의하게 됩니다.
          </p>
        </form>
      </div>
    </div>
  );
};
