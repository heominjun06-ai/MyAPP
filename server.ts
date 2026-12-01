import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT || 3000);
const DB_PATH = '/tmp/inhatc-market-db.json';

interface DatabaseState {
  listings: any[];
  drafts: any[];
  chats: any[];
  profile: any;
  notifications: any[];
}

function createInitialState(): DatabaseState {
  return {
    profile: {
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
      reviews: [
        {
          id: 'rev-1',
          reviewerDept: '항공기계과 24학번',
          rating: 5,
          comment: '책에 시험 팁까지 정리해주셔서 A+ 받았습니다! 시간도 딱 맞춰 나와주셨어요.',
          meta: '3일 전 · 유체역학 전공서 거래',
        },
        {
          id: 'rev-2',
          reviewerDept: '실내건축과 23학번',
          rating: 5,
          comment: '7호관 앞에서 1분 만에 쿨거래했습니다. 친절하시고 실습자재도 깨끗해요. 감사합니다!',
          meta: '1주 전 · 제도용 스케일 자 거래',
        },
      ],
    },
    listings: [
      {
        id: 'lst-1',
        title: '인하공전 컴정보 롱돕바 L사이즈 (실착 3회, 세탁완료)',
        priceKrw: 55000,
        isFree: false,
        category: '과잠/인하굿즈',
        subCategory: '의류/과잠 > 인하굿즈',
        sellerName: '컴공마스터',
        sellerDepartment: '컴퓨터정보과',
        sellerYear: '22학번',
        sellerMannerScore: 4.42,
        sellerResponseRate: '응답률 98% (5분 이내)',
        sellerVerified: true,
        campusZone: '7호관(종합관) 1층 무인발급기 앞',
        preferredZones: ['7호관(종합관) 1층 무인발급기 앞', '인하공전 도서관 입구 로비'],
        urgencyBadge: '상태최상',
        description:
          '실착 3번밖에 안 해서 자수 뜯김 전혀 없습니다. 졸업하게 되어 급처합니다. 공강 시간에 교내에서 안전하게 직거래 희망해요!',
        hashtags: ['#컴퓨터정보과', '#과잠', '#상태최상', '#급처'],
        targetDepartments: ['컴퓨터정보과', '컴퓨터시스템과'],
        imageKey: 'puffer',
        likesCount: 12,
        chatCount: 5,
        viewerCount: 4,
        likedByMe: true,
        status: '판매중',
        createdAtLabel: '방금 전',
        createdAt: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
      },
      {
        id: 'lst-2',
        title: '기계공작법 (3판) + 중간/기말 족보 요약본 제본 포함',
        priceKrw: 22000,
        isFree: false,
        category: '전공서적/족보',
        subCategory: '전공서적/족보 > 기계공학',
        sellerName: '기계장인',
        sellerDepartment: '기계과',
        sellerYear: '21학번',
        sellerMannerScore: 4.5,
        sellerResponseRate: '응답률 99% (3분 이내)',
        sellerVerified: true,
        campusZone: '7호관 로비',
        preferredZones: ['7호관 로비', '도서관 앞'],
        urgencyBadge: '족보포함',
        description:
          '중간·기말 대비 핵심 정리 노트와 연습문제 풀이집 함께 드립니다. 필기 흔적이 깔끔해 시험 직전 요약용으로 좋습니다.',
        hashtags: ['#기계과', '#기계공작법', '#족보포함', '#전공책'],
        targetDepartments: ['기계과', '항공기계과', '기계설계과'],
        imageKey: 'textbook',
        likesCount: 8,
        chatCount: 4,
        viewerCount: 3,
        likedByMe: false,
        status: '판매중',
        createdAtLabel: '12분 전',
        createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
      },
      {
        id: 'lst-3',
        title: '아두이노 센서 키트 및 브레드보드 풀세트 (캡스톤용)',
        priceKrw: 35000,
        isFree: false,
        category: '실습기자재/노트북',
        subCategory: '실습기자재/노트북 > 전자/임베디드',
        sellerName: '임베디드랩',
        sellerDepartment: '컴정보',
        sellerYear: '23학번',
        sellerMannerScore: 4.38,
        sellerResponseRate: '응답률 96% (10분 이내)',
        sellerVerified: true,
        campusZone: '도서관 잔디광장',
        preferredZones: ['도서관 잔디광장', '학생회관'],
        urgencyBadge: '실습기기',
        description:
          'Arduino Uno 보드, 브레드보드 2종, 초음파 센서, 점퍼선 케이블까지 모두 정상 작동 확인된 풀세트입니다. 보관함 포함.',
        hashtags: ['#컴퓨터정보과', '#아두이노', '#실습키트', '#캡스톤'],
        targetDepartments: ['컴퓨터정보과', '메카트로닉스과', '정보통신과'],
        imageKey: 'arduino',
        likesCount: 15,
        chatCount: 7,
        viewerCount: 2,
        likedByMe: false,
        status: '판매중',
        createdAtLabel: '1시간 전',
        createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'lst-4',
        title: '항공서비스 실습 유니폼 세트 (자켓 + 블라우스 + 스카프)',
        priceKrw: 40000,
        isFree: false,
        category: '과잠/인하굿즈',
        subCategory: '의류/과잠 > 실습유니폼',
        sellerName: '인지요정',
        sellerDepartment: '항공운항',
        sellerYear: '23학번',
        sellerMannerScore: 4.5,
        sellerResponseRate: '응답률 100% (3분 이내)',
        sellerVerified: true,
        campusZone: '도서관 앞',
        preferredZones: ['도서관 앞', '인하공전 도서관 1층 로비 (CCTV존)'],
        urgencyBadge: '예약중',
        description:
          '항공객실서비스 실습 수업용 공식 유니폼 세트입니다. 드라이클리닝 완료 후 보관 중이며 실물 상태 매우 깔끔합니다.',
        hashtags: ['#항공운항과', '#실습유니폼', '#면접복장'],
        targetDepartments: ['항공운항과', '항공경영과'],
        imageKey: 'uniform',
        likesCount: 19,
        chatCount: 6,
        viewerCount: 5,
        likedByMe: true,
        status: '예약중',
        createdAtLabel: '2시간 전',
        createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
      },
    ],
    drafts: [
      {
        id: 'drf-1',
        title: '기계요소설계 (개정 5판) - 연습문제 풀이 수록',
        category: '전공서적/족보',
        priceKrw: '18000',
        isFree: false,
        description:
          '김정호 교수님 2학기 수업용입니다. 연습문제 풀이 수첩 별도 제본 포함해서 드려요. 밑줄 조금 있으나 깨끗합니다!',
        targetDepartments: ['항공기계과', '기계설계과'],
        preferredZones: ['7호관 로비', '도서관 앞'],
        urgencyBadge: '족보포함',
        savedAtLabel: '어제 18:20',
      },
      {
        id: 'drf-2',
        title: '공학용 계산기 카시오 fx-570ES PLUS',
        category: '실습기자재/노트북',
        priceKrw: '14000',
        isFree: false,
        description: '건전지 새것으로 교체해두었습니다. 7호관 앞 직거래 선호해요.',
        targetDepartments: ['항공기계과', '건축과'],
        preferredZones: ['7호관 로비'],
        urgencyBadge: '상태최상',
        savedAtLabel: '2일 전',
      },
    ],
    chats: [
      {
        id: 'chat-1',
        listingId: 'lst-4',
        listingTitle: '항공서비스 실습 유니폼 세트',
        listingPrice: 40000,
        listingImageKey: 'uniform',
        listingStatus: '예약중',
        partnerName: '인지요정',
        partnerShort: '요정',
        partnerDepartment: '항공운항 23',
        partnerMannerScore: 4.5,
        partnerResponseTime: '응답 3분',
        commonFreePeriod: '3교시 (12:00 ~ 13:00)',
        matchRate: 100,
        suggestedMeetupTime: '12:30',
        suggestedMeetupZone: '도서관 앞',
        meetupCard: {
          dateLabel: '11월 25일(화) 12:30 (3교시 공강)',
          timeLabel: '12:30',
          zoneLabel: '인하공전 도서관 1층 로비 (CCTV존)',
          status: 'confirmed',
        },
        messages: [
          {
            id: 'msg-1',
            sender: 'partner',
            text: '안녕하세요 학우님! 화요일 2교시 수업이 7호관에서 끝나는데, 12시 30분에 도서관 앞에서 뵐 수 있을까요?',
            time: '12:05',
            read: true,
          },
          {
            id: 'msg-2',
            sender: 'me',
            text: '네 좋아요! 저도 3교시 공강이라 바로 나갈 수 있습니다.',
            time: '12:06',
            read: true,
          },
        ],
      },
      {
        id: 'chat-2',
        listingId: 'lst-1',
        listingTitle: '인하공전 컴정보 롱돕바 L사이즈 (실착 3회, 세탁완료)',
        listingPrice: 55000,
        listingImageKey: 'puffer',
        listingStatus: '판매중',
        partnerName: '컴공마스터',
        partnerShort: '컴공',
        partnerDepartment: '컴퓨터정보 22',
        partnerMannerScore: 4.42,
        partnerResponseTime: '응답 5분',
        commonFreePeriod: '5교시 (14:00 ~ 15:00)',
        matchRate: 95,
        suggestedMeetupTime: '14:15',
        suggestedMeetupZone: '7호관(종합관) 1층 무인발급기 앞',
        meetupCard: {
          dateLabel: '11월 26일(수) 14:15 (5교시 공강)',
          timeLabel: '14:15',
          zoneLabel: '7호관(종합관) 1층 무인발급기 앞',
          status: 'pending',
        },
        messages: [
          {
            id: 'msg-3',
            sender: 'partner',
            text: '안녕하세요! 실착 3회라 상태 정말 좋습니다. 7호관 1층 무인발급기 앞 직거래 가능하실까요?',
            time: '11:20',
            read: true,
          },
        ],
      },
    ],
    notifications: [
      {
        id: 'noti-1',
        title: '공강 직거래 약속 체결 완료',
        body: '인지요정님과 화요일 12:30 도서관 1층 로비 직거래 약속이 확정되었습니다.',
        timeLabel: '10분 전',
        read: false,
        targetTab: 'chat',
      },
      {
        id: 'noti-2',
        title: '관심 학과 신규 매물 알림',
        body: '기계과 21학번 학우가 "기계공작법 (3판) + 족보"를 등록했습니다.',
        timeLabel: '12분 전',
        read: false,
        targetTab: 'detail',
        targetListingId: 'lst-2',
      },
    ],
  };
}

function loadDb(): DatabaseState {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(raw) as DatabaseState;
    }
  } catch (err) {
    console.error('Failed to read DB file, resetting initial state:', err);
  }
  const initial = createInitialState();
  fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
  return initial;
}

function saveDb(db: DatabaseState) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error('Failed to write DB file:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  const db = loadDb();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/listings', (req, res) => {
    const { category, q, zone, department } = req.query;
    let items = [...db.listings];

    if (typeof category === 'string' && category !== '전체') {
      items = items.filter((item) => item.category === category);
    }
    if (typeof zone === 'string' && zone !== '전체 구역' && zone !== '인하공전 캠퍼스') {
      items = items.filter(
        (item) =>
          item.campusZone.includes(zone) ||
          (Array.isArray(item.preferredZones) &&
            item.preferredZones.some((z: string) => z.includes(zone)))
      );
    }
    if (typeof department === 'string' && department !== '전체') {
      items = items.filter(
        (item) =>
          item.sellerDepartment.includes(department) ||
          (Array.isArray(item.targetDepartments) &&
            item.targetDepartments.some((d: string) => d.includes(department)))
      );
    }
    if (typeof q === 'string' && q.trim().length > 0) {
      const term = q.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(term) ||
          item.campusZone.toLowerCase().includes(term) ||
          item.sellerDepartment.toLowerCase().includes(term) ||
          item.category.toLowerCase().includes(term) ||
          item.description.toLowerCase().includes(term)
      );
    }

    res.json({ listings: items });
  });

  app.post('/api/listings', (req, res) => {
    const {
      title,
      priceKrw,
      isFree,
      category,
      description,
      targetDepartments,
      preferredZones,
      urgencyBadge,
      customImages,
      imageKey,
    } = req.body ?? {};

    if (typeof title !== 'string' || !title.trim()) {
      res.status(400).json({ error: '물품 제목을 입력해 주세요.' });
      return;
    }

    const numericPrice = isFree ? 0 : Math.max(0, Number(priceKrw) || 0);
    const zones =
      Array.isArray(preferredZones) && preferredZones.length > 0
        ? preferredZones.map(String)
        : ['7호관 로비'];
    const depts =
      Array.isArray(targetDepartments) && targetDepartments.length > 0
        ? targetDepartments.map(String)
        : [db.profile.department];

    let resolvedImageKey = imageKey || 'textbook';
    if (!imageKey) {
      if (category === '실습기자재/노트북') resolvedImageKey = 'arduino';
      else if (category === '과잠/인하굿즈') resolvedImageKey = 'puffer';
      else resolvedImageKey = 'textbook';
    }

    const created = {
      id: `lst-${Date.now()}`,
      title: title.trim(),
      priceKrw: numericPrice,
      isFree: Boolean(isFree),
      category: typeof category === 'string' && category ? category : '전공서적/족보',
      subCategory: `${category || '전공서적/족보'} > 교내 직거래`,
      sellerName: db.profile.nickname,
      sellerDepartment: db.profile.department,
      sellerYear: db.profile.studentYear,
      sellerMannerScore: db.profile.mannerScore,
      sellerResponseRate: `응답률 99% (${db.profile.avgResponse})`,
      sellerVerified: db.profile.verified,
      campusZone: zones[0],
      preferredZones: zones,
      urgencyBadge: typeof urgencyBadge === 'string' && urgencyBadge.trim() ? urgencyBadge.trim() : null,
      description:
        typeof description === 'string' && description.trim()
          ? description.trim()
          : '인하공전 캠퍼스 공강 시간 안전직거래 희망합니다.',
      hashtags: [
        ...depts.slice(0, 2).map((d) => `#${d}`),
        '#인하공전직거래',
        ...(urgencyBadge ? [`#${String(urgencyBadge).replace(/\s+/g, '')}`] : []),
      ],
      targetDepartments: depts,
      imageKey: Array.isArray(customImages) && customImages.length > 0 ? 'custom' : resolvedImageKey,
      customImages: Array.isArray(customImages) ? customImages.slice(0, 5) : undefined,
      likesCount: 1,
      chatCount: 0,
      viewerCount: 1,
      likedByMe: false,
      status: '판매중',
      createdAtLabel: '방금 전',
      createdAt: new Date().toISOString(),
    };

    db.listings.unshift(created);
    db.profile.salesCount += 1;
    saveDb(db);

    res.status(201).json({ listing: created });
  });

  app.patch('/api/listings/:id', (req, res) => {
    const idx = db.listings.findIndex((item) => item.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: '매물을 찾을 수 없습니다.' });
      return;
    }

    const current = db.listings[idx];
    const { toggleLike, status, campusZone } = req.body ?? {};

    if (toggleLike) {
      current.likedByMe = !current.likedByMe;
      current.likesCount = Math.max(0, current.likesCount + (current.likedByMe ? 1 : -1));
    }
    if (status === '판매중' || status === '예약중' || status === '거래완료') {
      current.status = status;
    }
    if (typeof campusZone === 'string' && campusZone.trim()) {
      current.campusZone = campusZone.trim();
    }

    db.listings[idx] = current;
    saveDb(db);
    res.json({ listing: current });
  });

  app.get('/api/drafts', (_req, res) => {
    res.json({ drafts: db.drafts });
  });

  app.post('/api/drafts', (req, res) => {
    const body = req.body ?? {};
    const draft = {
      id: `drf-${Date.now()}`,
      title: String(body.title || '제목 없는 임시저장 글'),
      category: String(body.category || '전공서적/족보'),
      priceKrw: String(body.priceKrw || ''),
      isFree: Boolean(body.isFree),
      description: String(body.description || ''),
      targetDepartments: Array.isArray(body.targetDepartments) ? body.targetDepartments : ['항공기계과'],
      preferredZones: Array.isArray(body.preferredZones) ? body.preferredZones : ['7호관 로비'],
      urgencyBadge: String(body.urgencyBadge || ''),
      savedAtLabel: '방금 전 저장',
    };
    db.drafts.unshift(draft);
    saveDb(db);
    res.status(201).json({ draft, drafts: db.drafts });
  });

  app.delete('/api/drafts/:id', (req, res) => {
    db.drafts = db.drafts.filter((d) => d.id !== req.params.id);
    saveDb(db);
    res.json({ drafts: db.drafts });
  });

  app.get('/api/chats', (_req, res) => {
    res.json({ chats: db.chats });
  });

  app.post('/api/chats/start', (req, res) => {
    const { listingId, selectedZone, reserve } = req.body ?? {};
    const listing = db.listings.find((l) => l.id === listingId);
    if (!listing) {
      res.status(404).json({ error: '매물을 찾을 수 없습니다.' });
      return;
    }

    if (reserve && listing.status === '판매중') {
      listing.status = '예약중';
    }

    let thread = db.chats.find((c) => c.listingId === listing.id);
    const chosenZone = selectedZone || listing.campusZone || '7호관(종합관) 1층 무인발급기 앞';

    if (!thread) {
      thread = {
        id: `chat-${Date.now()}`,
        listingId: listing.id,
        listingTitle: listing.title,
        listingPrice: listing.priceKrw,
        listingImageKey: listing.imageKey,
        listingStatus: listing.status,
        partnerName: listing.sellerName,
        partnerShort: listing.sellerName.slice(0, 2),
        partnerDepartment: `${listing.sellerDepartment} ${listing.sellerYear}`,
        partnerMannerScore: listing.sellerMannerScore,
        partnerResponseTime: '응답 5분',
        commonFreePeriod: '3교시 (12:00 ~ 13:00)',
        matchRate: 100,
        suggestedMeetupTime: '12:30',
        suggestedMeetupZone: chosenZone,
        meetupCard: {
          dateLabel: '화요일 12:30 (3교시 공강)',
          timeLabel: '12:30',
          zoneLabel: chosenZone,
          status: reserve ? 'confirmed' : 'pending',
        },
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'me',
            text: reserve
              ? `안녕하세요! '${listing.title}' 안전거래 예약 신청했습니다. ${chosenZone}에서 공강 시간 직거래 가능할까요?`
              : `안녕하세요! '${listing.title}' 구매 문의드립니다. ${chosenZone} 직거래 가능하신가요?`,
            time: new Date().toTimeString().slice(0, 5),
            read: true,
          },
        ],
      };
      listing.chatCount += 1;
      db.chats.unshift(thread);
    } else if (reserve) {
      thread.listingStatus = '예약중';
      thread.meetupCard.zoneLabel = chosenZone;
      thread.meetupCard.status = 'confirmed';
    }

    saveDb(db);
    res.json({ chat: thread, listing });
  });

  app.post('/api/chats/:chatId/messages', (req, res) => {
    const thread = db.chats.find((c) => c.id === req.params.chatId);
    if (!thread) {
      res.status(404).json({ error: '채팅방을 찾을 수 없습니다.' });
      return;
    }

    const { text } = req.body ?? {};
    if (typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: '메시지를 입력해 주세요.' });
      return;
    }

    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newMsg = {
      id: `msg-${Date.now()}`,
      sender: 'me',
      text: text.trim(),
      time: hhmm,
      read: true,
    };

    thread.messages.push(newMsg);
    saveDb(db);
    res.status(201).json({ chat: thread });
  });

  app.patch('/api/chats/:chatId/meetup', (req, res) => {
    const thread = db.chats.find((c) => c.id === req.params.chatId);
    if (!thread) {
      res.status(404).json({ error: '채팅방을 찾을 수 없습니다.' });
      return;
    }

    const { zoneLabel, dateLabel, status } = req.body ?? {};
    if (typeof zoneLabel === 'string' && zoneLabel.trim()) {
      thread.meetupCard.zoneLabel = zoneLabel.trim();
      thread.suggestedMeetupZone = zoneLabel.trim();
    }
    if (typeof dateLabel === 'string' && dateLabel.trim()) {
      thread.meetupCard.dateLabel = dateLabel.trim();
    }
    if (status === 'pending' || status === 'confirmed') {
      thread.meetupCard.status = status;
      if (status === 'confirmed') {
        thread.listingStatus = '예약중';
        const listing = db.listings.find((l) => l.id === thread.listingId);
        if (listing && listing.status === '판매중') {
          listing.status = '예약중';
        }
      }
    }

    saveDb(db);
    res.json({ chat: thread });
  });

  app.get('/api/profile', (_req, res) => {
    res.json({ profile: db.profile, notifications: db.notifications });
  });

  app.post('/api/notifications/read', (_req, res) => {
    db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
    saveDb(db);
    res.json({ notifications: db.notifications });
  });

  app.post('/api/verify', (req, res) => {
    const { studentId, webmailId, method, code } = req.body ?? {};
    if (typeof studentId !== 'string' || studentId.trim().length < 7) {
      res.status(400).json({ error: '올바른 인하공전 학번(7자리 이상)을 입력해 주세요.' });
      return;
    }
    if (method === 'webmail') {
      if (typeof webmailId !== 'string' || !webmailId.trim()) {
        res.status(400).json({ error: '학교 웹메일 아이디를 입력해 주세요.' });
        return;
      }
      if (typeof code !== 'string' || code.trim().length !== 6) {
        res.status(400).json({ error: '인증번호 6자리를 입력해 주세요.' });
        return;
      }
    }

    db.profile.studentId = studentId.trim();
    if (webmailId) db.profile.webmailId = webmailId.trim();
    db.profile.verificationMethod = method === 'mobile_id' ? 'mobile_id' : 'webmail';
    db.profile.verified = true;
    db.profile.validTerm = '2026-1학기';
    saveDb(db);

    res.json({ profile: db.profile });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Inha Technical College Market server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
