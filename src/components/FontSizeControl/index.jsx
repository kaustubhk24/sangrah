import React, { useState, useEffect } from 'react';
import styles from './styles.module.css';

const fontSizes = ['small', 'medium', 'large', 'xlarge'];
const fontSizePixels = {
  small: 12,
  medium: 16,
  large: 18,
  xlarge: 30,
};

export default function FontSizeControl({ compact = false }) {
  const [fontSize, setFontSize] = useState('medium');

  useEffect(() => {
    const saved = window.localStorage.getItem('site-font-size');
    const initialSize = fontSizes.includes(saved) ? saved : 'medium';
    setFontSize(initialSize);
    document.documentElement.setAttribute('data-font-size', initialSize);
  }, []);

  const changeFontSize = (direction) => {
    const currentIndex = fontSizes.indexOf(fontSize);
    const nextSize = fontSizes[currentIndex + direction];
    if (!nextSize) return;

    setFontSize(nextSize);
    window.localStorage.setItem('site-font-size', nextSize);
    document.documentElement.setAttribute('data-font-size', nextSize);
  };

  const fontSizeIndex = fontSizes.indexOf(fontSize);

  return (
    <div className={`${styles.container} ${compact ? styles.compact : ''}`} aria-label="अक्षरांचा आकार">
      <button
        type="button"
        className={styles.btn}
        onClick={() => changeFontSize(-1)}
        disabled={fontSizeIndex === 0}
        aria-label="अक्षरांचा आकार लहान करा"
        title="अक्षरांचा आकार लहान करा"
      >
        A−
      </button>
      <div className={styles.label} aria-live="polite">{fontSizePixels[fontSize]}px</div>
      <button
        type="button"
        className={styles.btn}
        onClick={() => changeFontSize(1)}
        disabled={fontSizeIndex === fontSizes.length - 1}
        aria-label="अक्षरांचा आकार मोठा करा"
        title="अक्षरांचा आकार मोठा करा"
      >
        A+
      </button>
    </div>
  );
}
