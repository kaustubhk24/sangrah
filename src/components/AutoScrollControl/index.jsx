import React, { useState, useEffect, useRef } from 'react';
import FontSizeControl from '../FontSizeControl';
import ThemeToggle from '../ThemeToggle';
import styles from './styles.module.css';

export default function AutoScrollControl() {
  const [isScrolling, setIsScrolling] = useState(false);
  const [speed, setSpeed] = useState(1.5);
  const [showControls, setShowControls] = useState(false);
  const scrollIntervalRef = useRef(null);
  const scrollAccRef = useRef(0);
  const containerRef = useRef(null);
  const toggleButtonRef = useRef(null);

  // Load preferences from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('autoScrollSpeed');
    if (saved) {
      if (saved === 'slow') {
        setSpeed(0.5);
      } else if (saved === 'medium') {
        setSpeed(1.5);
      } else if (saved === 'fast') {
        setSpeed(3.0);
      } else {
        const parsed = parseFloat(saved);
        if (!isNaN(parsed)) {
          setSpeed(parsed);
        }
      }
    }
  }, []);

  // Handle auto-scroll logic
  useEffect(() => {
    if (isScrolling) {
      scrollAccRef.current = 0;
      scrollIntervalRef.current = setInterval(() => {
        scrollAccRef.current += speed;
        const toScroll = Math.floor(scrollAccRef.current);
        if (toScroll > 0) {
          window.scrollBy(0, toScroll);
          scrollAccRef.current -= toScroll;
        }
      }, 50);
    } else {
      if (scrollIntervalRef.current) {
        clearInterval(scrollIntervalRef.current);
      }
    }
    return () => {
      if (scrollIntervalRef.current) {
        clearInterval(scrollIntervalRef.current);
      }
    };
  }, [isScrolling, speed]);

  useEffect(() => {
    if (!showControls) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!containerRef.current || !containerRef.current.contains(event.target)) {
        setShowControls(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setShowControls(false);
        toggleButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [showControls]);

  const handleSpeedChange = (e) => {
    const newSpeed = parseFloat(e.target.value);
    setSpeed(newSpeed);
    localStorage.setItem('autoScrollSpeed', newSpeed.toString());
  };

  const handleStop = () => {
    setIsScrolling(false);
  };

  return (
    <div className={styles.container} ref={containerRef} aria-label="वाचन साधने">
      {showControls && (
        <div className={styles.controlPanel} id="reading-tools-panel">
          <div className={styles.panelHeader}>वाचन साधने</div>
          <div className={styles.settingRow}>
            <span className={styles.settingLabel}>अक्षरांचा आकार</span>
            <FontSizeControl compact />
          </div>
          <div className={styles.settingRow}>
            <span className={styles.settingLabel}>रंगरूप</span>
            <ThemeToggle className={styles.themeButton} />
          </div>
          <div className={styles.speedControl}>
            <label htmlFor="scrollSpeed">वेग:</label>
            <input
              id="scrollSpeed"
              type="range"
              min="0.2"
              max="5"
              step="0.2"
              value={speed}
              onChange={handleSpeedChange}
              className={styles.slider}
              aria-label="स्क्रोलचा वेग"
            />
            <span className={styles.speedValue}>{speed.toFixed(1)}</span>
          </div>
          <div className={styles.buttonGroup}>
            <button
              type="button"
              className={styles.controlBtn}
              onClick={() => setIsScrolling((scrolling) => !scrolling)}
              aria-label={isScrolling ? 'स्क्रोल थांबवा' : 'स्वयंचलित स्क्रोल सुरू करा'}
            >
              {isScrolling ? '⏸ थांबवा' : '↓ स्क्रोल सुरू करा'}
            </button>
            {isScrolling && (
              <button
                type="button"
                className={styles.controlBtn}
                onClick={handleStop}
                aria-label="स्वयंचलित स्क्रोल बंद करा"
              >
                ✕ बंद करा
              </button>
            )}
          </div>
        </div>
      )}
      {isScrolling && !showControls && (
        <div className={styles.activeControls} aria-label="स्वयंचलित स्क्रोल नियंत्रणे">
          <button
            type="button"
            className={styles.activeControlBtn}
            onClick={() => setIsScrolling(false)}
            aria-label="स्क्रोल थांबवा"
          >
            ⏸
          </button>
          <button
            type="button"
            className={styles.activeControlBtn}
            onClick={handleStop}
            aria-label="स्वयंचलित स्क्रोल बंद करा"
          >
            ✕
          </button>
        </div>
      )}
      <button
        type="button"
        ref={toggleButtonRef}
        className={`${styles.mainBtn} ${isScrolling ? styles.active : ''}`}
        onClick={() => setShowControls((open) => !open)}
        aria-label={showControls ? 'वाचन साधने बंद करा' : 'वाचन साधने उघडा'}
        aria-expanded={showControls}
        aria-controls="reading-tools-panel"
        title="वाचन साधने"
      >
        Aa
      </button>
    </div>
  );
}
