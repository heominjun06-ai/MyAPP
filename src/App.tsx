import React, { useState, useEffect, useCallback } from 'react';
import {
  Home,
  Layers,
  PlusSquare,
  MessageCircle,
  User,
  Bell,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { HomeFeedView } from './components/HomeFeedView';
import { CategoryView } from './components/CategoryView';
import { ListingDetailView } from './components/ListingDetailView';
import { PostListingView } from './components/PostListingView';
import { ChatView } from './components/ChatView';
import { ProfileView } from './components/ProfileView';
import { VerifyCenterView } from './components/VerifyCenterView';
import type {
  TabType,
  Listing,
  ListingDraft,
  ChatThread,
  UserProfile,
  NotificationItem,
} from './types';

const DEFAULT_PROFILE: UserProfile = {
  nickname: '인하비행기',
  department: '항공기계과',
  studentYear: '22학번',
  studentId: '202401234',
  webmailId: 'inha_tech24',
  verified: true,
  verificationMethod: 'webmail',
  validTerm: '2026-1학기',
  mannerScore: 4.45,
  gradeLabel: 'A+ 학점',
  percentileLabel: '상위 1% 모범 거래 학생',
  onTimeRate: 100,
  onTimeCount: 24,
  accuracyRate: 99,
  avgResponse: '5분 이내',
  badges: ['칼약속 달인', '서적 구원투수', '클린 캠퍼서'],
  salesCount: 5,
  purchasesCount: 14,
  reviews: [],
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [listings, setListings] = useState<Listing[]>([]);
  const [drafts, setDrafts] = useState<ListingDraft[]>([]);
  const [chats, setChats] = useState<ChatThread[]>([]);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedZone, setSelectedZone] = useState('인하공전 캠퍼스');
  const [selectedDepartment, setSelectedDepartment] = useState('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'price_asc' | 'popular'>('latest');

  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNotiPanel, setShowNotiPanel] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const loadAll = useCallback(async () => {
    try {
      const [listingsRes, chatsRes, profileRes, draftsRes] = await Promise.all([
        fetch('/api/listings'),
        fetch('/api/chats'),
        fetch('/api/profile'),
        fetch('/api/drafts'),
      ]);

      if (listingsRes.ok) {
        const data = await listingsRes.json();
        setListings(data.listings || []);
      }
      if (chatsRes.ok) {
        const data = await chatsRes.json();
        setChats(data.chats || []);
      }
      if (profileRes.ok) {
        const data = await profileRes.json();
        if (data.profile) setProfile(data.profile);
        if (data.notifications) setNotifications(data.notifications);
      }
      if (draftsRes.ok) {
        const data = await draftsRes.json();
        setDrafts(data.drafts || []);
      }
    } catch (err) {
      console.error('초기 데이터 로딩 오류:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filteredListings = React.useMemo(() => {
    return listings.filter((item) => {
      const matchCat =
        selectedCategory === '전체' || item.category === selectedCategory;
      const matchZone =
        selectedZone === '인하공전 캠퍼스' ||
        item.campusZone.includes(selectedZone) ||
        item.preferredZones?.some((z) => z.includes(selectedZone));
      const matchDept =
        selectedDepartment === '전체' ||
        item.sellerDepartment.includes(selectedDepartment) ||
        item.targetDepartments?.some((d) => d.includes(selectedDepartment));
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.campusZone.toLowerCase().includes(q) ||
        item.sellerDepartment.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchCat && matchZone && matchDept && matchQuery;
    });
  }, [listings, selectedCategory, selectedZone, selectedDepartment, searchQuery]);

  const selectedListing =
    listings.find((l) => l.id === selectedListingId) || listings[0] || null;

  const handleToggleLike = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setListings((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              likedByMe: !item.likedByMe,
              likesCount: Math.max(0, item.likesCount + (!item.likedByMe ? 1 : -1)),
            }
          : item
      )
    );
    try {
      const res = await fetch(`/api/listings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toggleLike: true }),
      });
      if (res.ok) {
        const data = await res.json();
        setListings((prev) =>
          prev.map((item) => (item.id === id ? data.listing : item))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateListing = async (payload: {
    title: string;
    category: string;
    priceKrw: number;
    isFree: boolean;
    description: string;
    targetDepartments: string[];
    preferredZones: string[];
    urgencyBadge: string;
    customImages: string[];
  }) => {
    const res = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      notify(err.error || '물품 등록에 실패했습니다.');
      return;
    }
    const data = await res.json();
    setListings((prev) => [data.listing, ...prev]);
    setSelectedCategory('전체');
    setSelectedZone('인하공전 캠퍼스');
    setSelectedDepartment('전체');
    setActiveTab('home');
    notify('새 물품이 캠퍼스 피드에 등록되었습니다.');
  };

  const handleSaveDraft = async (
    draftPayload: Omit<ListingDraft, 'id' | 'savedAtLabel'>
  ) => {
    const res = await fetch('/api/drafts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draftPayload),
    });
    if (res.ok) {
      const data = await res.json();
      setDrafts(data.drafts || []);
      notify('작성 중인 글이 임시저장되었습니다.');
    }
  };

  const handleDeleteDraft = async (id: string) => {
    const res = await fetch(`/api/drafts/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      setDrafts(data.drafts || []);
    }
  };

  const handleStartChat = async (
    listing: Listing,
    zone: string,
    reserve: boolean
  ) => {
    const res = await fetch('/api/chats/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        listingId: listing.id,
        selectedZone: zone,
        reserve,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.listing) {
        setListings((prev) =>
          prev.map((item) => (item.id === data.listing.id ? data.listing : item))
        );
      }
      if (data.chat) {
        setChats((prev) => {
          const exists = prev.some((c) => c.id === data.chat.id);
          return exists
            ? prev.map((c) => (c.id === data.chat.id ? data.chat : c))
            : [data.chat, ...prev];
        });
        setActiveChatId(data.chat.id);
      }
      setActiveTab('chat');
      if (reserve) {
        notify(`${zone} 안전거래 예약 및 채팅방이 생성되었습니다.`);
      }
    }
  };

  const handleSendMessage = async (chatId: string, text: string) => {
    const res = await fetch(`/api/chats/${chatId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    if (res.ok) {
      const data = await res.json();
      setChats((prev) => prev.map((c) => (c.id === chatId ? data.chat : c)));
    }
  };

  const handleUpdateMeetup = async (
    chatId: string,
    payload: { zoneLabel?: string; dateLabel?: string; status?: 'pending' | 'confirmed' }
  ) => {
    const res = await fetch(`/api/chats/${chatId}/meetup`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setChats((prev) => prev.map((c) => (c.id === chatId ? data.chat : c)));
      if (payload.status === 'confirmed') {
        notify('공강 직거래 약속이 체결되었습니다.');
      } else if (payload.zoneLabel) {
        notify(`직거래 장소가 '${payload.zoneLabel}'(으)로 변경되었습니다.`);
      }
    }
  };

  const handleVerify = async (payload: {
    studentId: string;
    webmailId: string;
    method: 'webmail' | 'mobile_id';
    code: string;
  }) => {
    const res = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      notify(data.error || '인증 처리 중 오류가 발생했습니다.');
      return;
    }
    if (data.profile) setProfile(data.profile);
    notify('인하공전 재학생 인증이 완료되었습니다!');
    setActiveTab('profile');
  };

  const handleMarkNotificationsRead = async () => {
    setShowNotiPanel((v) => !v);
    if (notifications.some((n) => !n.read)) {
      const res = await fetch('/api/notifications/read', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    }
  };

  const unreadNotiCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 상단 내비게이션 바 (데스크톱 3-zone 계약 + 모바일 컴팩트 바) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 lg:h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: 브랜드 워드마크 */}
          <button
            type="button"
            onClick={() => {
              setSelectedDepartment('전체');
              setActiveTab('home');
            }}
            className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            인하공전 마켓
          </button>

          {/* Zone 2: 데스크톱 내비게이션 링크 */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'home' || activeTab === 'detail'
                  ? 'text-indigo-600'
                  : 'hover:text-slate-900'
              }`}
            >
              캠퍼스 피드
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'categories'
                  ? 'text-indigo-600'
                  : 'hover:text-slate-900'
              }`}
            >
              학과·카테고리
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'chat' ? 'text-indigo-600' : 'hover:text-slate-900'
              }`}
            >
              1:1 채팅
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'profile'
                  ? 'text-indigo-600'
                  : 'hover:text-slate-900'
              }`}
            >
              신뢰 성적표
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('verify')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeTab === 'verify'
                  ? 'text-indigo-600'
                  : 'hover:text-slate-900'
              }`}
            >
              학우 인증센터
            </button>
          </nav>

          {/* Zone 3: 주요 액션 (데스크톱: 물품 등록 CTA / 모바일: 알림 & 인증) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleMarkNotificationsRead}
              aria-label="알림 보기"
              className="lg:hidden relative min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadNotiCount > 0 && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#FF5A1F]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('verify')}
              className="lg:hidden min-h-[36px] px-3 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              인증센터
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('post')}
              className="hidden lg:inline-flex items-center justify-center px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold whitespace-nowrap shrink-0 transition cursor-pointer"
            >
              물품 등록하기
            </button>
          </div>
        </div>
      </header>

      {/* 알림 드롭다운 패널 */}
      {showNotiPanel && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-2">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-lg space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">캠퍼스 알림</span>
              <button
                type="button"
                onClick={() => setShowNotiPanel(false)}
                className="text-xs text-slate-500 cursor-pointer"
              >
                닫기
              </button>
            </div>
            {notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  setShowNotiPanel(false);
                  if (n.targetListingId) {
                    setSelectedListingId(n.targetListingId);
                  }
                  setActiveTab(n.targetTab);
                }}
                className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-indigo-50/60 transition cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{n.title}</span>
                  <span className="text-[11px] text-slate-400">{n.timeLabel}</span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{n.body}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 메인 콘텐츠 */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 pb-24 lg:pb-10">
        {selectedDepartment !== '전체' && activeTab === 'home' && (
          <div className="mb-4 flex items-center justify-between px-4 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-semibold text-indigo-800">
            <span>선택된 학과 필터: {selectedDepartment}</span>
            <button
              type="button"
              onClick={() => setSelectedDepartment('전체')}
              className="underline cursor-pointer"
            >
              전체 학과 보기
            </button>
          </div>
        )}

        {activeTab === 'home' && (
          <HomeFeedView
            listings={filteredListings}
            loading={loading}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedZone={selectedZone}
            onSelectZone={setSelectedZone}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onOpenDetail={(item) => {
              setSelectedListingId(item.id);
              setActiveTab('detail');
            }}
            onToggleLike={handleToggleLike}
            onNavigate={setActiveTab}
            verified={profile.verified}
          />
        )}

        {activeTab === 'categories' && (
          <CategoryView
            listings={listings}
            onFilterAndGoHome={({ category, department, zone }) => {
              if (category) setSelectedCategory(category);
              if (department) setSelectedDepartment(department);
              if (zone) setSelectedZone(zone);
              setActiveTab('home');
            }}
          />
        )}

        {activeTab === 'detail' && selectedListing && (
          <ListingDetailView
            listing={selectedListing}
            onBack={() => setActiveTab('home')}
            onToggleLike={(id) => handleToggleLike(id)}
            onStartChat={handleStartChat}
            onNotify={notify}
          />
        )}

        {activeTab === 'post' && (
          <PostListingView
            drafts={drafts}
            onClose={() => setActiveTab('home')}
            onSubmitListing={handleCreateListing}
            onSaveDraft={handleSaveDraft}
            onDeleteDraft={handleDeleteDraft}
            onNotify={notify}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            chats={chats}
            activeChatId={activeChatId}
            onSelectChat={setActiveChatId}
            onSendMessage={handleSendMessage}
            onUpdateMeetup={handleUpdateMeetup}
            onOpenListingById={(id) => {
              setSelectedListingId(id);
              setActiveTab('detail');
            }}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            listings={listings}
            onOpenDetail={(item) => {
              setSelectedListingId(item.id);
              setActiveTab('detail');
            }}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'verify' && (
          <VerifyCenterView
            profile={profile}
            onCompleteVerification={handleVerify}
            onNotify={notify}
          />
        )}
      </main>

      {/* 모바일 하단 5탭 내비게이션 (상세 화면에서는 전용 예약 바가 표시되므로 숨김) */}
      {activeTab !== 'detail' && (
        <nav
          aria-label="모바일 하단 내비게이션"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 h-[60px]"
        >
          {(
            [
              { id: 'home', label: '홈', icon: Home },
              { id: 'categories', label: '카테고리', icon: Layers },
              { id: 'post', label: '등록', icon: PlusSquare },
              { id: 'chat', label: '채팅', icon: MessageCircle },
              { id: 'profile', label: '프로필', icon: User },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition ${
                  active ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : ''}`} />
                <span className="text-[11px] font-semibold tracking-tight">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* 데스크톱 푸터 */}
      <footer className="hidden lg:block border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between text-xs text-slate-500">
          <span>인하공전 마켓 · 인하공업전문대학 재학생 전용 직거래</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('verify')}
              className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>@itc.ac.kr 인증센터</span>
            </button>
          </div>
        </div>
      </footer>

      {/* 비차단 토스트 메시지 */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2 whitespace-nowrap">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
