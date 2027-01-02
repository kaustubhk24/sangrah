import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import styles from './styles.module.css';

const PDF_CACHE_NAME = 'sangrah-offline-pdfs-v1';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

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
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [cachedPdfUrl, setCachedPdfUrl] = useState('');
  const [pdfDocument, setPdfDocument] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [pdfError, setPdfError] = useState('');
  const cachedPdfUrlRef = useRef('');
  const canvasRef = useRef(null);
  const canvasContainerRef = useRef(null);
  const [canvasWidth, setCanvasWidth] = useState(0);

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

  useEffect(() => {
    if (!viewerUrl || isLoading) return undefined;

    let cancelled = false;
    setIsPdfLoading(true);
    setPdfError('');
    setPdfDocument(null);
    setPageNumber(1);
    setPageCount(0);

    const loadingTask = pdfjsLib.getDocument({
      url: viewerUrl,
      withCredentials: false,
    });

    loadingTask.promise.then((document) => {
      if (cancelled) return;
      setPdfDocument(document);
      setPageCount(document.numPages);
      setIsPdfLoading(false);
    }).catch((loadError) => {
      if (cancelled) return;
      console.error('Could not open the PDF:', loadError);
      setPdfError('PDF उघडता आली नाही. कृपया पुन्हा प्रयत्न करा.');
      setIsPdfLoading(false);
    });

    return () => {
      cancelled = true;
      loadingTask.destroy().catch((destroyError) => {
        console.error('Could not stop PDF loading:', destroyError);
      });
    };
  }, [isLoading, viewerUrl]);

  useEffect(() => {
    if (!canvasContainerRef.current) return undefined;

    const updateWidth = () => {
      setCanvasWidth(canvasContainerRef.current?.clientWidth || 0);
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    if (!pdfDocument || !canvasRef.current || !canvasWidth) return undefined;

    let cancelled = false;
    let renderTask;

    const renderPage = async () => {
      try {
        const page = await pdfDocument.getPage(pageNumber);
        if (cancelled) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min(1.5, (canvasWidth - 32) / baseViewport.width);
        const viewport = page.getViewport({ scale: Math.max(scale, 0.1) });
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        const pixelRatio = window.devicePixelRatio || 1;

        canvas.width = Math.floor(viewport.width * pixelRatio);
        canvas.height = Math.floor(viewport.height * pixelRatio);
        canvas.style.width = `${viewport.width}px`;
        canvas.style.height = `${viewport.height}px`;
        renderTask = page.render({
          canvasContext: context,
          viewport,
          transform: pixelRatio === 1 ? null : [pixelRatio, 0, 0, pixelRatio, 0, 0],
        });
        await renderTask.promise;
      } catch (renderError) {
        if (!cancelled && renderError.name !== 'RenderingCancelledException') {
          console.error('Could not render the PDF page:', renderError);
          setPdfError('PDF पान दाखवता आले नाही.');
        }
      }
    };

    renderPage();
    return () => {
      cancelled = true;
      if (renderTask) renderTask.cancel();
    };
  }, [canvasWidth, pageNumber, pdfDocument]);

  const changePage = (amount) => {
    setPageNumber((currentPage) => Math.min(
      pageCount,
      Math.max(1, currentPage + amount),
    ));
  };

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

      {isLoading || isPdfLoading ? (
        <p className={styles.viewerMessage}>PDF लोड होत आहे...</p>
      ) : pdfError ? (
        <p className={styles.error} role="alert">{pdfError}</p>
      ) : pdfDocument ? (
        <>
          <div className={styles.pageControls} aria-label="PDF पान नियंत्रण">
            <button
              type="button"
              className={styles.pageButton}
              onClick={() => changePage(-1)}
              disabled={pageNumber <= 1}
              aria-label="मागील पान"
            >
              ← मागील
            </button>
            <span className={styles.pageCount} aria-live="polite">
              पान {pageNumber} / {pageCount}
            </span>
            <button
              type="button"
              className={styles.pageButton}
              onClick={() => changePage(1)}
              disabled={pageNumber >= pageCount}
              aria-label="पुढील पान"
            >
              पुढील →
            </button>
          </div>
          <div className={styles.canvasContainer} ref={canvasContainerRef}>
            <canvas ref={canvasRef} className={styles.canvas} aria-label={`${title}, पान ${pageNumber}`} />
          </div>
        </>
      ) : viewerUrl ? (
        <p className={styles.viewerMessage}>PDF लोड होत आहे...</p>
      ) : (
        <p className={styles.viewerMessage} role="status">
          ही PDF ऑफलाइन वाचण्यासाठी आधी इंटरनेट जोडणी असताना जतन करा.
        </p>
      )}
    </section>
  );
}
