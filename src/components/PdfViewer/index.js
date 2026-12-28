import React, { useEffect, useRef, useState } from 'react';
import styles from './styles.module.css';

const PDF_CACHE_NAME = 'sangrah-offline-pdfs-v1';

function getCacheKey(cacheId) {
  return new URL(
    `/__sangrah_offline_pdfs/${encodeURIComponent(cacheId)}.pdf`,
    window.location.origin,
  ).toString();
}

export default function PdfViewer({ cacheId, title, url }) {
  const [cacheSupported, setCacheSupported] = useState(false);
  const [isCached, setIsCached] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [cachedPdfUrl, setCachedPdfUrl] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const cachedPdfUrlRef = useRef('');

  useEffect(() => {
    let cancelled = false;

    const loadSavedPdf = async () => {
      setIsOnline(window.navigator.onLine);
      setCacheSupported('caches' in window);

      if (!('caches' in window)) {
        setIsLoading(false);
        return;
      }

      try {
        const cacheNames = await window.caches.keys();
        if (!cacheNames.includes(PDF_CACHE_NAME)) return;

        const cache = await window.caches.open(PDF_CACHE_NAME);
        const savedResponse = await cache.match(getCacheKey(cacheId));
        if (!savedResponse) return;

        const blob = await savedResponse.blob();
        if (cancelled) return;
        const objectUrl = URL.createObjectURL(blob);
        cachedPdfUrlRef.current = objectUrl;
        setCachedPdfUrl(objectUrl);
        setIsCached(true);
      } catch (loadError) {
        console.error('Could not load the saved PDF:', loadError);
        if (!cancelled) setError('जतन केलेली PDF उघडता आली नाही.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadSavedPdf();

    const updateOnlineStatus = () => setIsOnline(window.navigator.onLine);
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    return () => {
      cancelled = true;
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, [cacheId]);

  useEffect(() => () => {
    if (cachedPdfUrlRef.current) {
      URL.revokeObjectURL(cachedPdfUrlRef.current);
    }
  }, []);

  const saveForOffline = async () => {
    setIsSaving(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
      if (!response.ok) {
        throw new Error(`PDF request failed with status ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/pdf')) {
        throw new Error('The requested resource is not a PDF');
      }

      const blob = await response.clone().blob();
      const cache = await window.caches.open(PDF_CACHE_NAME);
      await cache.put(getCacheKey(cacheId), response);
      const nextObjectUrl = URL.createObjectURL(blob);
      if (cachedPdfUrlRef.current) URL.revokeObjectURL(cachedPdfUrlRef.current);
      cachedPdfUrlRef.current = nextObjectUrl;
      setCachedPdfUrl(nextObjectUrl);
      setIsCached(true);
      setMessage('PDF ऑफलाइन वाचनासाठी जतन केली.');
    } catch (saveError) {
      console.error('Could not save the PDF for offline reading:', saveError);
      setError('PDF जतन करता आली नाही. इंटरनेट जोडणी तपासून पुन्हा प्रयत्न करा.');
    } finally {
      setIsSaving(false);
    }
  };

  const removeSavedPdf = async () => {
    setError('');
    setMessage('');

    try {
      const cacheNames = await window.caches.keys();
      if (cacheNames.includes(PDF_CACHE_NAME)) {
        const cache = await window.caches.open(PDF_CACHE_NAME);
        await cache.delete(getCacheKey(cacheId));
      }
      if (cachedPdfUrlRef.current) {
        URL.revokeObjectURL(cachedPdfUrlRef.current);
        cachedPdfUrlRef.current = '';
        setCachedPdfUrl('');
      }
      setIsCached(false);
      setMessage('PDF ऑफलाइन संग्रहातून काढली.');
    } catch (removeError) {
      console.error('Could not remove the saved PDF:', removeError);
      setError('PDF ऑफलाइन संग्रहातून काढता आली नाही.');
    }
  };

  const viewerUrl = cachedPdfUrl || (isOnline ? url : '');

  return (
    <section className={styles.pdfViewer} aria-label={`${title} PDF`}>
      <div className={styles.pdfControls}>
        <p className={styles.pdfStatus}>
          {isCached
            ? '✅ ऑफलाइन वाचनासाठी जतन केली आहे.'
            : cacheSupported
              ? 'ही PDF आपोआप जतन होत नाही.'
              : 'या ब्राउझरमध्ये PDF ऑफलाइन जतन करण्याची सुविधा उपलब्ध नाही.'}
        </p>
        {isCached ? (
          <button
            type="button"
            className={styles.cacheButton}
            onClick={removeSavedPdf}
            disabled={isLoading || isSaving}
          >
            ऑफलाइन संग्रहातून काढा
          </button>
        ) : (
          <button
            type="button"
            className={styles.cacheButton}
            onClick={saveForOffline}
            disabled={!cacheSupported || !isOnline || isLoading || isSaving}
          >
            {isSaving ? 'जतन होत आहे...' : 'ऑफलाइन वाचनासाठी जतन करा'}
          </button>
        )}
      </div>

      {message && <p className={styles.feedback} role="status">{message}</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}

      {isLoading ? (
        <p className={styles.viewerMessage}>PDF लोड होत आहे...</p>
      ) : viewerUrl ? (
        <iframe
          className={styles.frame}
          src={viewerUrl}
          title={title}
          loading="lazy"
        />
      ) : (
        <p className={styles.viewerMessage} role="status">
          ही PDF ऑफलाइन वाचण्यासाठी आधी इंटरनेट जोडणी असताना जतन करा.
        </p>
      )}
    </section>
  );
}
