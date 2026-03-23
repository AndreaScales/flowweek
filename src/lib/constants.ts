export const CATEGORIES = ['school', 'work', 'business', 'motherhood'] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_COLORS: Record<Category, string> = {
  school: '#3B82F6',
  work: '#22C55E',
  business: '#A855F7',
  motherhood: '#F43F5E',
};

export const CATEGORY_LABELS: Record<Category, string> = {
  school: 'School',
  work: 'Work',
  business: 'Business',
  motherhood: 'Motherhood',
};

export const TIME_ESTIMATES = ['quick', 'medium', 'deep'] as const;
export type TimeEstimate = (typeof TIME_ESTIMATES)[number];

export const TIME_ESTIMATE_LABELS: Record<TimeEstimate, string> = {
  quick: 'Quick (under 30 min)',
  medium: 'Medium (1-2 hours)',
  deep: 'Deep Work (half day)',
};

export const TIME_ESTIMATE_MINUTES: Record<TimeEstimate, number> = {
  quick: 30,
  medium: 90,
  deep: 240,
};

export const DAYS_OF_WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export const DAY_LABELS: Record<DayOfWeek, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

export const DAY_SHORT_LABELS: Record<DayOfWeek, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

export const ACCENT_COLORS = [
  '#3B82F6', // blue
  '#22C55E', // green
  '#A855F7', // purple
  '#F43F5E', // rose
  '#F97316', // orange
  '#06B6D4', // cyan
  '#EAB308', // yellow
  '#EC4899', // pink
] as const;

export const POMODORO_WORK_MINUTES = 25;
export const POMODORO_SHORT_BREAK_MINUTES = 5;
export const POMODORO_LONG_BREAK_MINUTES = 15;
export const POMODORO_LONG_BREAK_INTERVAL = 4;
