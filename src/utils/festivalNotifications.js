import festivalBannerDates from '../data/festivalBannerDates.json';

export const FESTIVAL_NOTIFICATION_STORAGE_KEY = 'festival-banner-dismissals';
export const FESTIVAL_NOTIFICATION_CHANGE_EVENT = 'festival-notifications-change';

export function getFestivalToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function getActiveFestivalNotifications(now = new Date()) {
  return festivalBannerDates
    .filter((notification) => (
      Date.parse(`${notification.showFromDate}T00:01:00+05:30`) <= now.getTime()
      && Date.parse(`${notification.endDate}T23:59:59.999+05:30`) >= now.getTime()
    ))
    .sort((left, right) => (
      left.startDate.localeCompare(right.startDate)
      || left.title.mr.localeCompare(right.title.mr, 'mr')
    ));
}

export function readFestivalNotificationReadKeys() {
  if (typeof window === 'undefined') return [];

  try {
    const saved = JSON.parse(window.localStorage.getItem(FESTIVAL_NOTIFICATION_STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter((key) => typeof key === 'string') : [];
  } catch (error) {
    console.error('Could not read festival notification state:', error);
    return [];
  }
}

export function writeFestivalNotificationReadKeys(keys) {
  const uniqueKeys = [...new Set(keys.filter((key) => typeof key === 'string'))];
  window.localStorage.setItem(FESTIVAL_NOTIFICATION_STORAGE_KEY, JSON.stringify(uniqueKeys));
  window.dispatchEvent(new Event(FESTIVAL_NOTIFICATION_CHANGE_EVENT));
  return uniqueKeys;
}

export function getUnexpiredFestivalNotificationReadKeys(keys, now = new Date()) {
  const activeKeys = new Set(festivalBannerDates
    .filter((notification) => (
      Date.parse(`${notification.endDate}T23:59:59.999+05:30`) >= now.getTime()
    ))
    .map((notification) => notification.key));

  return [...new Set(keys.filter((key) => activeKeys.has(key)))];
}
