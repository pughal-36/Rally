export type Student = {
  id: string;
  rollNo: string;
  fullName: string;
  email: string;
  department: string;
  year: number;
  college: string | null;
  role: 'student' | 'admin';
};

export type RegisterInput = {
  fullName: string;
  rollNo: string;
  email: string;
  password: string;
  department: string;
  year: number;
  college?: string;
};

export type EventItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  startsAt: string;
  registrationDeadline: string;
  registrationUrl: string;
  bannerUrl: string | null;
};

export type Offer = {
  id: string;
  eventId: string;
  title: string;
  description: string;
  partnerName: string;
  discountText: string;
  validUntil: string;
};

export type Coupon = {
  id: string;
  code: string;
  status: 'issued' | 'redeemed' | 'expired';
  issuedAt: string;
  redeemedAt: string | null;
  offer: Offer;
  eventTitle: string;
};

export type RedeemResult = {
  code: string;
  studentName: string;
  rollNo: string;
  offerTitle: string;
  partnerName: string;
};

export type Slot = 'morning' | 'afternoon' | 'evening' | 'night';

export type NotificationPrefs = {
  enabled: boolean;
  slots: Slot[];
};

export type WinnerInput = {
  rollNo: string;
  position: number;
};

export type DeclareWinnersResult = {
  issued: number;
  unknownRollNos: string[];
};

export type ListEventsOptions = {
  category?: string;
  query?: string;
};

export type ProfilePatch = Partial<
  Pick<Student, 'fullName' | 'department' | 'year' | 'college'>
>;
