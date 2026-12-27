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
  if (remainingDays === 0) return 'आज आहे';
  if (remainingDays === 1) return '१ दिवसांनंतर';
  if (remainingDays === 2) return '२ दिवसांनंतर';

  const devanagari = new Intl.NumberFormat('mr-IN', { useGrouping: false }).format(remainingDays);
  return `${devanagari} दिवसांनंतर`;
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
  const bannerFamily = (banner) => {
    const title = banner.title?.mr || '';
    if (title.includes('चतुर्थी')) return 'चतुर्थी';
    if (title.includes('एकादशी')) return 'एकादशी';
    if (title.includes('पौर्णिमा')) return 'पौर्णिमा';
    if (title.includes('अमावस्या')) return 'अमावस्या';
    if (title.includes('प्रदोष')) return 'प्रदोष';
    if (title.includes('संक्रांति')) return 'संक्रांति';
    return banner.id;
  };
  const active = activeCandidates
    .sort((left, right) => left.startDate.localeCompare(right.startDate))
    .filter((banner, index, banners) => {
      const family = bannerFamily(banner);
      const familyBanners = banners.filter((candidate) => bannerFamily(candidate) === family);
      const todayFamilyBanner = familyBanners.find((candidate) => candidate.startDate === todayKey);
      if (todayFamilyBanner) return banner.key === todayFamilyBanner.key;

      const futureFamilyBanners = familyBanners.filter((candidate) => candidate.startDate >= todayKey);
      const nearest = futureFamilyBanners[0];
      return nearest ? banner.key === nearest.key : false;
    });

  if (active.length === 0) return null;

  const dismiss = (key) => {
    const updated = [...new Set([...dismissals, key])];
    setDismissals(updated);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  return (
    <div className={styles.bannerStack} role="region" aria-label="शास्त्रार्थ सूचना">
      {active.map((banner) => {
        const startDate = new Intl.DateTimeFormat('mr-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          timeZone: 'Asia/Kolkata',
        }).format(new Date(`${banner.startDate}T12:00:00+05:30`));
        const today = new Date(`${todayKey}T00:00:00Z`);
        const start = new Date(`${banner.startDate}T00:00:00Z`);
        const remainingDays = Math.round((start - today) / 86400000);
        const countdown = translateCountdown(remainingDays);

        return (
          <aside key={banner.key} className={styles.banner} aria-labelledby={`festival-banner-title-${banner.key}`}>
            <div className={styles.copy}>
              <strong id={`festival-banner-title-${banner.key}`}>{banner.title.mr}</strong>
              <span>{banner.message.mr} · {countdown} · {startDate}</span>
            </div>
            <div className={styles.actions}>
              <Link className={styles.link} to={banner.href}>
                {banner.linkLabel.mr} <span aria-hidden="true">→</span>
              </Link>
              <button type="button" className={styles.dismiss} onClick={() => dismiss(banner.key)} aria-label="बंद करा">
                ×
              </button>
            </div>
          </aside>
        );
      })}
    </div>
  );
}
