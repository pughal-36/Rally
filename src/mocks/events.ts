import type { EventItem } from '../api/types';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function isoFromNow(offsetMs: number): string {
  return new Date(Date.now() + offsetMs).toISOString();
}

/**
 * Sample campus events for local UI development (`EXPO_PUBLIC_USE_MOCKS=true`).
 * Mirrors the categories and structure in `seed.sql`, using relative timestamps
 * so "Closing soon" (within 48h) and upcoming items always stay fresh.
 */
export const MOCK_EVENTS: EventItem[] = [
  {
    id: 'evt-talk-cloud',
    title: 'Placement Talk: Cloud Careers',
    description:
      'Alumni engineers share how to prepare for cloud, DevOps, and backend roles with live Q&A.',
    category: 'Talk',
    venue: 'Online (Zoom)',
    startsAt: isoFromNow(1 * DAY_MS),
    registrationDeadline: isoFromNow(10 * HOUR_MS),
    registrationUrl: 'https://example.com/talk',
    bannerUrl: null,
  },
  {
    id: 'evt-design-sprint',
    title: 'Design Sprint Workshop',
    description:
      'Hands-on UI/UX workshop with industry mentors. Bring your laptop and Figma account.',
    category: 'Workshop',
    venue: 'Seminar Hall 2',
    startsAt: isoFromNow(2 * DAY_MS),
    registrationDeadline: isoFromNow(24 * HOUR_MS),
    registrationUrl: 'https://example.com/design',
    bannerUrl: null,
  },
  {
    id: 'evt-ai-study-jam',
    title: 'Campus AI Build Night',
    description:
      'Build and ship a small AI-powered tool in 3 hours. Snacks and starter templates provided.',
    category: 'Workshop',
    venue: 'Innovation Lab, Block B',
    startsAt: isoFromNow(3 * DAY_MS),
    registrationDeadline: isoFromNow(40 * HOUR_MS),
    registrationUrl: 'https://example.com/ai-night',
    bannerUrl: null,
  },
  {
    id: 'evt-hack-campus',
    title: 'Hack the Campus 2026',
    description:
      '24-hour hackathon open to all departments. Teams of 2 to 4. Exciting prizes and cafe coupons for winners.',
    category: 'Hackathon',
    venue: 'Main Auditorium',
    startsAt: isoFromNow(5 * DAY_MS),
    registrationDeadline: isoFromNow(3 * DAY_MS),
    registrationUrl: 'https://example.com/hack',
    bannerUrl: null,
  },
  {
    id: 'evt-intercollege-quiz',
    title: 'Inter-College Quiz',
    description:
      'General knowledge and tech trivia quiz, 3 rounds, prizes for top 3 teams.',
    category: 'Quiz',
    venue: 'Block C, Room 101',
    startsAt: isoFromNow(8 * DAY_MS),
    registrationDeadline: isoFromNow(6 * DAY_MS),
    registrationUrl: 'https://example.com/quiz',
    bannerUrl: null,
  },
];

/**
 * Mock implementation of `listEvents` matching `specs/data-contract.md`.
 * Member 1's `src/api/index.ts` can delegate here when `EXPO_PUBLIC_USE_MOCKS=true`.
 */
export async function mockListEvents(opts?: {
  category?: string;
  query?: string;
}): Promise<EventItem[]> {
  // Small delay so loading states are visible during development
  await new Promise((resolve) => setTimeout(resolve, 250));

  const category = opts?.category?.trim();
  const query = opts?.query?.trim().toLowerCase();

  return MOCK_EVENTS.filter((event) => {
    if (category && event.category.toLowerCase() !== category.toLowerCase()) {
      return false;
    }
    if (query) {
      const searchable = `${event.title} ${event.description} ${event.venue} ${event.category}`.toLowerCase();
      return searchable.includes(query);
    }
    return true;
  }).sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
  );
}
