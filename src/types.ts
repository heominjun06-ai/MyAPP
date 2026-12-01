export type TabType =
  | 'home'
  | 'categories'
  | 'detail'
  | 'post'
  | 'chat'
  | 'profile'
  | 'verify';

export type ListingStatus = '판매중' | '예약중' | '거래완료';

export type ImageAssetKey =
  | 'textbook'
  | 'arduino'
  | 'puffer'
  | 'uniform'
  | 'calculator'
  | 'drafting'
  | 'custom';

export interface Listing {
  id: string;
  title: string;
  priceKrw: number;
  isFree: boolean;
  category: string;
  subCategory: string;
  sellerName: string;
  sellerDepartment: string;
  sellerYear: string;
  sellerMannerScore: number;
  sellerResponseRate: string;
  sellerVerified: boolean;
  campusZone: string;
  preferredZones: string[];
  urgencyBadge: string | null;
  description: string;
  hashtags: string[];
  targetDepartments: string[];
  imageKey: ImageAssetKey;
  customImages?: string[];
  likesCount: number;
  chatCount: number;
  viewerCount: number;
  likedByMe: boolean;
  status: ListingStatus;
  createdAtLabel: string;
  createdAt: string;
}

export interface ListingDraft {
  id: string;
  title: string;
  category: string;
  priceKrw: string;
  isFree: boolean;
  description: string;
  targetDepartments: string[];
  preferredZones: string[];
  urgencyBadge: string;
  savedAtLabel: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'partner';
  text: string;
  time: string;
  read: boolean;
}

export interface MeetupCard {
  dateLabel: string;
  timeLabel: string;
  zoneLabel: string;
  status: 'pending' | 'confirmed';
}

export interface ChatThread {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPrice: number;
  listingImageKey: ImageAssetKey;
  listingStatus: ListingStatus;
  partnerName: string;
  partnerShort: string;
  partnerDepartment: string;
  partnerMannerScore: number;
  partnerResponseTime: string;
  commonFreePeriod: string;
  matchRate: number;
  suggestedMeetupTime: string;
  suggestedMeetupZone: string;
  meetupCard: MeetupCard;
  messages: ChatMessage[];
}

export interface TradeReview {
  id: string;
  reviewerDept: string;
  rating: number;
  comment: string;
  meta: string;
}

export interface UserProfile {
  nickname: string;
  department: string;
  studentYear: string;
  studentId: string;
  webmailId: string;
  verified: boolean;
  verificationMethod: 'webmail' | 'mobile_id';
  validTerm: string;
  mannerScore: number;
  gradeLabel: string;
  percentileLabel: string;
  onTimeRate: number;
  onTimeCount: number;
  accuracyRate: number;
  avgResponse: string;
  badges: string[];
  salesCount: number;
  purchasesCount: number;
  reviews: TradeReview[];
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  read: boolean;
  targetTab: TabType;
  targetListingId?: string;
}
