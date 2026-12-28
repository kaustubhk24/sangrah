import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from '@docusaurus/Link';
import { useTranslation } from '../../utils/translations';
import {
  FESTIVAL_NOTIFICATION_CHANGE_EVENT,
  getActiveFestivalNotifications,
  getUnexpiredFestivalNotificationReadKeys,
  readFestivalNotificationReadKeys,
  writeFestivalNotificationReadKeys,
} from '../../utils/festivalNotifications';
import styles from './styles.module.css';

function formatNotificationDate(date) {
  return new Intl.DateTimeFormat('mr-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(`${date}T12:00:00+05:30`));
}

export default function NotificationBell({ buttonClassName }) {
  const { t } = useTranslation();
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const [now, setNow] = useState(() => new Date());
  const [readKeys, setReadKeys] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [panelPosition, setPanelPosition] = useState(null);

  useEffect(() => {
    const syncReadKeys = () => {
      setReadKeys(getUnexpiredFestivalNotificationReadKeys(
        readFestivalNotificationReadKeys(),
        new Date(),
      ));
    };
    syncReadKeys();
    setLoaded(true);

    const timer = window.setInterval(() => setNow(new Date()), 30000);
    window.addEventListener(FESTIVAL_NOTIFICATION_CHANGE_EVENT, syncReadKeys);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(FESTIVAL_NOTIFICATION_CHANGE_EVENT, syncReadKeys);
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const validKeys = getUnexpiredFestivalNotificationReadKeys(readKeys, now);
    if (JSON.stringify(validKeys) !== JSON.stringify(readKeys)) {
      setReadKeys(writeFestivalNotificationReadKeys(validKeys));
    }
  }, [loaded, now, readKeys]);

  useEffect(() => {
    if (!open) return undefined;

    const updatePanelPosition = () => {
      const trigger = rootRef.current?.querySelector('button');
      if (!trigger) return;

      const bounds = trigger.getBoundingClientRect();
      const width = Math.min(360, window.innerWidth - 24);
      const left = Math.min(
        Math.max(12, bounds.right - width),
        window.innerWidth - width - 12,
      );
      setPanelPosition({ left, top: bounds.bottom + 8, width });
    };
    const closeOnOutsideClick = (event) => {
      if (
        !rootRef.current?.contains(event.target)
        && !panelRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    updatePanelPosition();
    window.addEventListener('resize', updatePanelPosition);
    window.addEventListener('scroll', updatePanelPosition, true);
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('resize', updatePanelPosition);
      window.removeEventListener('scroll', updatePanelPosition, true);
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const notifications = getActiveFestivalNotifications(now);
  const unreadCount = loaded
    ? notifications.filter((notification) => !readKeys.includes(notification.key)).length
    : 0;

  const togglePanel = () => {
    if (!open) {
      setReadKeys(getUnexpiredFestivalNotificationReadKeys(
        readFestivalNotificationReadKeys(),
        now,
      ));
    }
    setOpen((current) => !current);
  };

  const markAsRead = (key) => {
    setReadKeys(writeFestivalNotificationReadKeys([...readKeys, key]));
    setOpen(false);
  };

  const accessibleLabel = unreadCount > 0
    ? `${t('updatesTab')}, ${unreadCount} नवीन`
    : t('updatesTab');

  return (
    <div className={styles.notificationBell} ref={rootRef}>
      <button
        type="button"
        className={`${buttonClassName || ''} ${styles.bellButton}`}
        aria-label={accessibleLabel}
        title={accessibleLabel}
        aria-expanded={open}
        aria-controls="festival-notifications"
        onClick={togglePanel}
      >
        🔔
        {unreadCount > 0 && (
          <span className={styles.unreadCount} aria-hidden="true">
            {unreadCount > 99 ? '99+' : new Intl.NumberFormat('mr-IN').format(unreadCount)}
          </span>
        )}
      </button>
      {open && (
        createPortal(
          <section
            id="festival-notifications"
            ref={panelRef}
            className={styles.panel}
            style={panelPosition || undefined}
            role="dialog"
            aria-label="सूचना"
          >
            <header className={styles.panelHeader}>
              <h2>सूचना</h2>
              <span>
                {unreadCount > 0
                  ? `${new Intl.NumberFormat('mr-IN').format(unreadCount)} नवीन`
                  : 'सर्व वाचले'}
              </span>
            </header>
            {notifications.length === 0 ? (
              <p className={styles.emptyState}>सध्या नवीन सूचना नाहीत.</p>
            ) : (
              <ul className={styles.notificationList}>
                {notifications.map((notification) => {
                  const isUnread = !readKeys.includes(notification.key);
                  return (
                    <li key={notification.key}>
                      <Link
                        to={notification.href}
                        className={`${styles.notification} ${isUnread ? styles.unread : styles.read}`}
                        aria-label={`${notification.title.mr}, ${isUnread ? 'नवीन सूचना' : 'वाचलेली सूचना'}`}
                        onClick={() => markAsRead(notification.key)}
                      >
                        <span className={styles.notificationTitle}>{notification.title.mr}</span>
                        <span>{notification.message.mr}</span>
                        <span className={styles.notificationDate}>
                          {formatNotificationDate(notification.startDate)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            <Link to="/updates" className={styles.allUpdates}>
              {t('updatesHeader')} →
            </Link>
          </section>,
          document.body,
        )
      )}
    </div>
  );
}
