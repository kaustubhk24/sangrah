import React, { useEffect, useState } from 'react';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import festivalBannerDates from '../../data/festivalBannerDates.json';
import searchIndex from '../../data/searchIndex.json';
import styles from './styles.module.css';

const STORAGE_KEY = 'festival-banner-dismissals';

function getIndiaToday() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function translateCountdown(remainingDays) {
  if (remainingDays < 0) return 'सध्या सुरू';
  if (remainingDays === 0) return 'आज आहे';
  if (remainingDays === 1) return '१ दिवसात';
  if (remainingDays === 2) return '२ दिवसांत';

  const devanagari = new Intl.NumberFormat('mr-IN', { useGrouping: false }).format(remainingDays);
  return `${devanagari} दिवसांत`;
}

export default function FestivalBanner() {
  const location = useLocation();
  const [now, setNow] = useState(() => new Date());
  const [dismissals, setDismissals] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
      setDismissals(Array.isArray(saved) ? saved : []);
    } catch {
      setDismissals([]);
    }
    setLoaded(true);

    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const valid = [...new Set(dismissals.filter((key) => {
      const banner = festivalBannerDates.find((item) => item.key === key);
      return banner && Date.parse(`${banner.endDate}T23:59:59.999+05:30`) >= now.getTime();
    }))];
    if (JSON.stringify(valid) !== JSON.stringify(dismissals)) {
      setDismissals(valid);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(valid));
    }
  }, [dismissals, loaded, now]);

  const pathname = decodeURIComponent(location.pathname || '/');
  const isShastrarthPage = pathname === '/category/शास्त्रार्थ'
    || pathname === '/category/एकादशी-व्रते-व-संबंधित-उत्सव'
    || pathname === '/category/चतुर्थी-व्रते'
    || searchIndex.some((item) => item.category === 'shastrarth' && item.slug === pathname);

  if (!loaded || (pathname !== '/' && !isShastrarthPage)) return null;

  const todayKey = getIndiaToday();
  const activeCandidates = festivalBannerDates.filter((banner) => {
    const startsAt = Date.parse(`${banner.showFromDate}T00:01:00+05:30`);
    const endsAt = Date.parse(`${banner.endDate}T23:59:59.999+05:30`);
    return !dismissals.includes(banner.key) && startsAt <= now.getTime() && now.getTime() <= endsAt;
  });
  if (activeCandidates.length === 0) return null;

  const todayCandidates = activeCandidates.filter((banner) => banner.startDate === todayKey);
  const eligibleCandidates = todayCandidates.length > 0 ? todayCandidates : activeCandidates;
  const nearestDate = eligibleCandidates.reduce(
    (nearest, banner) => (banner.startDate < nearest ? banner.startDate : nearest),
    eligibleCandidates[0].startDate,
  );
  const sameDayCandidates = eligibleCandidates
    .filter((banner) => banner.startDate === nearestDate)
    .sort((left, right) => left.title.mr.localeCompare(right.title.mr, 'mr'));
  const activeBanner = sameDayCandidates[0];
  const sameDayCount = sameDayCandidates.length;

  const dismiss = (key) => {
    const sameDateKeys = activeCandidates
      .filter((banner) => banner.startDate === activeBanner.startDate)
      .map((banner) => banner.key);
    const updated = [...new Set([...dismissals, ...sameDateKeys, key])];
    setDismissals(updated);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  return (
    <div className={styles.bannerStack} role="region" aria-label="आगामी उत्सव सूचना" aria-live="polite">
      <aside className={styles.banner} aria-labelledby={`festival-banner-title-${activeBanner.key}`}>
        <div className={styles.copy}>
          <strong id={`festival-banner-title-${activeBanner.key}`}>{activeBanner.title.mr}</strong>
          <span>
            {activeBanner.message.mr} · {translateCountdown(
              Math.round((new Date(`${activeBanner.startDate}T00:00:00Z`) - new Date(`${todayKey}T00:00:00Z`)) / 86400000),
            )} · {new Intl.DateTimeFormat('mr-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              timeZone: 'Asia/Kolkata',
            }).format(new Date(`${activeBanner.startDate}T12:00:00+05:30`))}
          </span>
          {sameDayCount > 1 && (
            <Link className={styles.moreEvents} to="/category/शास्त्रार्थ">
              या दिवशीचे आणखी {new Intl.NumberFormat('mr-IN').format(sameDayCount - 1)} उत्सव
            </Link>
          )}
        </div>
        <div className={styles.actions}>
          <Link className={styles.link} to={activeBanner.href}>
            {activeBanner.linkLabel.mr} <span aria-hidden="true">→</span>
          </Link>
          <button type="button" className={styles.dismiss} onClick={() => dismiss(activeBanner.key)} aria-label="उत्सव सूचना बंद करा">
            ×
          </button>
        </div>
      </aside>
    </div>
  );
}
