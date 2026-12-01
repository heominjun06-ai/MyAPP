import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Clock,
  ShieldAlert,
  MapPin,
  Calendar,
  Plus,
  Send,
  CheckCircle2,
  ListChecks,
} from 'lucide-react';
import { ProductVisual } from './ProductVisual';
import type { ChatThread } from '../types';

interface ChatViewProps {
  chats: ChatThread[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onSendMessage: (chatId: string, text: string) => Promise<void>;
  onUpdateMeetup: (
    chatId: string,
    payload: { zoneLabel?: string; dateLabel?: string; status?: 'pending' | 'confirmed' }
  ) => Promise<void>;
  onOpenListingById: (listingId: string) => void;
}

const MEETUP_ZONES = [
  '인하공전 도서관 1층 로비 (CCTV존)',
  '7호관(종합관) 1층 무인발급기 앞',
  '학생회관 1층 로비',
  '정문 경비실 앞 안전구역',
];

export const ChatView: React.FC<ChatViewProps> = ({
  chats,
  activeChatId,
  onSelectChat,
  onSendMessage,
  onUpdateMeetup,
  onOpenListingById,
}) => {
  const [messageText, setMessageText] = useState('');
  const [showZoneSelector, setShowZoneSelector] = useState(false);
  const [mobileShowThread, setMobileShowThread] = useState(Boolean(activeChatId));
  const [sending, setSending] = useState(false);

  const activeChat =
    chats.find((c) => c.id === activeChatId) ?? chats[0] ?? null;

  useEffect(() => {
    if (activeChatId) {
      setMobileShowThread(true);
    }
  }, [activeChatId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !messageText.trim() || sending) return;
    setSending(true);
    try {
      await onSendMessage(activeChat.id, messageText.trim());
      setMessageText('');
    } finally {
      setSending(false);
    }
  };

  if (chats.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
        <p className="text-sm font-bold text-slate-800">진행 중인 1:1 채팅이 없습니다.</p>
        <p className="text-xs text-slate-500">
          관심 있는 물품 상세 페이지에서 &apos;1:1 채팅&apos;을 눌러 학우와 대화를 시작해 보세요.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* 좌측: 채팅 목록 (데스크톱 항상 표시 / 모바일 조건부) */}
      <aside
        className={`lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden ${
          mobileShowThread ? 'hidden lg:block' : 'block'
        }`}
      >
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900">1:1 캠퍼스 채팅</h2>
          <span className="text-xs font-semibold text-indigo-600 tabular-nums">
            {chats.length}개의 대화
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {chats.map((thread) => {
            const selected = activeChat?.id === thread.id;
            const lastMsg = thread.messages[thread.messages.length - 1];
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => {
                  onSelectChat(thread.id);
                  setMobileShowThread(true);
                }}
                className={`w-full p-3.5 flex items-center gap-3 text-left transition cursor-pointer ${
                  selected ? 'bg-indigo-50/60' : 'hover:bg-slate-50'
                }`}
              >
                <div className="w-11 h-11 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center shrink-0">
                  {thread.partnerShort}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 truncate">
                      {thread.partnerName}{' '}
                      <span className="text-xs font-medium text-indigo-600">
                        {thread.partnerDepartment}
                      </span>
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                      {lastMsg?.time || ''}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 truncate mt-0.5">
                    {lastMsg?.text || thread.listingTitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* 우측: 활성 채팅방 */}
      {activeChat && (
        <section
          className={`lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col min-h-[600px] ${
            mobileShowThread ? 'block' : 'hidden lg:flex'
          }`}
        >
          {/* 채팅방 헤더 */}
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileShowThread(false)}
                aria-label="채팅 목록으로"
                className="lg:hidden w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center shrink-0">
                {activeChat.partnerShort}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-slate-900 truncate">
                    {activeChat.partnerName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[11px] font-semibold">
                    {activeChat.partnerDepartment}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  매너학점{' '}
                  <span className="font-bold text-indigo-600">
                    {activeChat.partnerMannerScore.toFixed(2)}
                  </span>{' '}
                  · {activeChat.partnerResponseTime}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileShowThread(false)}
              className="lg:hidden text-xs font-semibold text-slate-500 px-2 py-1"
            >
              목록
            </button>
          </div>

          {/* 상단 고정 거래 물품 바 */}
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <ProductVisual
                imageKey={activeChat.listingImageKey}
                title={activeChat.listingTitle}
                compact
                className="w-11 h-11 rounded-xl shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">
                  <span className="text-amber-700 mr-1.5">
                    {activeChat.listingStatus}
                  </span>
                  {activeChat.listingTitle}
                </p>
                <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                  {activeChat.listingPrice.toLocaleString()}원
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenListingById(activeChat.listingId)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              상품/상세
            </button>
          </div>

          {/* 대화 본문 */}
          <div className="flex-1 p-4 space-y-4 overflow-y-auto bg-slate-50/40">
            {/* 공강 시간표 스마트 매칭 결과 카드 */}
            <div className="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-indigo-700">
                  <Clock className="w-4 h-4" />
                  <span>공강 시간표 스마트 매칭 결과</span>
                </div>
                <span className="text-xs font-bold text-emerald-700 tabular-nums">
                  시간 일치 {activeChat.matchRate}%
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-700">
                두 학우의 화요일 공통 공강:{' '}
                <span className="font-bold text-indigo-700">
                  {activeChat.commonFreePeriod}
                </span>
              </p>

              <button
                type="button"
                onClick={() =>
                  onUpdateMeetup(activeChat.id, {
                    dateLabel: `화요일 ${activeChat.suggestedMeetupTime} (${activeChat.commonFreePeriod})`,
                    zoneLabel: activeChat.suggestedMeetupZone,
                    status: 'confirmed',
                  })
                }
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>
                  {activeChat.suggestedMeetupTime} {activeChat.suggestedMeetupZone} 직거래 약속 잡기
                </span>
              </button>
            </div>

            {/* 안전 가이드 */}
            <div className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-slate-100 text-[11px] font-medium text-slate-600 max-w-md mx-auto">
              <ShieldAlert className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>안전 가이드: 교내 CCTV 구역을 이용하세요. 계좌번호 요구 시 주의</span>
            </div>

            {/* 메시지 목록 */}
            <div className="space-y-3">
              {activeChat.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'me' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="flex items-end gap-2 max-w-[85%] sm:max-w-[75%]">
                    {msg.sender === 'partner' && (
                      <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                        {activeChat.partnerShort}
                      </div>
                    )}
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'me'
                          ? 'bg-indigo-600 text-white rounded-br-sm'
                          : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 px-1 text-[11px] text-slate-400 tabular-nums">
                    {msg.sender === 'me' && msg.read && (
                      <span className="text-indigo-600 font-semibold">읽음</span>
                    )}
                    <span>{msg.time}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* 직거래 약속 확인 카드 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900">
                  <ListChecks className="w-4 h-4 text-slate-700" />
                  <span>직거래 약속 확인 카드</span>
                </div>
                <span
                  className={`text-xs font-bold ${
                    activeChat.meetupCard.status === 'confirmed'
                      ? 'text-[#FF5A1F]'
                      : 'text-amber-600'
                  }`}
                >
                  {activeChat.meetupCard.status === 'confirmed'
                    ? '체결 완료'
                    : '조율 중'}
                </span>
              </div>

              <div className="space-y-1.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">일시</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {activeChat.meetupCard.dateLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">장소</span>
                  <span className="font-bold text-indigo-600 inline-flex items-center gap-1 text-right">
                    <MapPin className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
                    {activeChat.meetupCard.zoneLabel}
                  </span>
                </div>
              </div>

              {showZoneSelector && (
                <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {MEETUP_ZONES.map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onClick={async () => {
                        await onUpdateMeetup(activeChat.id, { zoneLabel: zone });
                        setShowZoneSelector(false);
                      }}
                      className={`px-3 py-2 rounded-lg text-xs font-semibold text-left border cursor-pointer ${
                        activeChat.meetupCard.zoneLabel === zone
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {zone}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowZoneSelector((v) => !v)}
                  className="h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  장소 변경
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateMeetup(activeChat.id, {
                      status:
                        activeChat.meetupCard.status === 'confirmed'
                          ? 'pending'
                          : 'confirmed',
                    })
                  }
                  className={`h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                    activeChat.meetupCard.status === 'confirmed'
                      ? 'bg-[#FF5A1F] hover:bg-[#e54d17] text-white'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {activeChat.meetupCard.status === 'confirmed'
                      ? '약속 수락됨 (체결)'
                      : '약속 확정하기'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* 메시지 입력창 */}
          <form
            onSubmit={handleSend}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() =>
                setMessageText((prev) =>
                  prev
                    ? prev
                    : `${activeChat.meetupCard.zoneLabel}에서 ${activeChat.suggestedMeetupTime}에 뵙겠습니다!`
                )
              }
              aria-label="약속 메시지 자동 완성"
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowZoneSelector((v) => !v)}
              aria-label="직거래 장소 선택"
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-indigo-600 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="메시지를 입력하세요..."
              className="flex-1 h-10 px-4 rounded-full bg-slate-100 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="submit"
              disabled={!messageText.trim() || sending}
              aria-label="메시지 전송"
              className="w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white flex items-center justify-center shrink-0 cursor-pointer transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
};
