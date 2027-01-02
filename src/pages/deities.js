import React, { useEffect, useMemo, useRef, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import DeityIcon from '../components/DeityIcon';
import searchIndex from '../data/searchIndex.json';
import { useTranslation } from '../utils/translations';
import styles from './deities.module.css';

const deities = [
  { id: 'ganpati', name: 'श्री गणपती', icon: 'ganpati', aliases: ['गणपती', 'गणेश', 'गणपति', 'ganpati', 'ganapati', 'ganesha'] },
  { id: 'ram', name: 'श्रीराम', icon: 'ram', aliases: ['श्रीराम', 'सीताराम', 'रामायण', 'रामचंद्र', 'राम', 'shriram', 'shri ram', 'sitaram', 'sita ram', 'rama', 'ramayan', 'ram'] },
  { id: 'hanuman', name: 'श्री हनुमान', icon: 'hanuman', aliases: ['हनुमान', 'मारुती', 'आंजनेय', 'बजरंग', 'hanuman', 'maruti', 'anjaneya', 'bajrang'] },
  { id: 'shiv', name: 'शिवशंकर', icon: 'shiv', aliases: ['महादेव', 'शिवशंकर', 'शिव', 'शंकर', 'रुद्र', 'shiv', 'shiva', 'shankar', 'mahadev', 'rudra'] },
  { id: 'devi', name: 'देवी', icon: 'devi', aliases: ['देवी', 'दुर्गा', 'भवानी', 'काली', 'चंडी', 'अंबा', 'devi', 'durga', 'bhavani', 'kali', 'chandi', 'amba'] },
  { id: 'lakshmi', name: 'महालक्ष्मी', icon: 'lakshmi', aliases: ['लक्ष्मी', 'महालक्ष्मी', 'श्रीलक्ष्मी', 'lakshmi', 'mahalakshmi'] },
  { id: 'saraswati', name: 'सरस्वती', icon: 'saraswati', aliases: ['सरस्वती', 'शारदा', 'saraswati', 'sharada', 'sharda'] },
  { id: 'krishna', name: 'श्रीकृष्ण', icon: 'krishna', aliases: ['श्रीकृष्ण', 'कृष्ण', 'कान्हा', 'गोविंद', 'गोपाल', 'मुरलीधर', 'krishna', 'krushna', 'kanha', 'govind', 'gopal', 'muralidhar'] },
  { id: 'vitthal', name: 'विठ्ठल', icon: 'vitthal', aliases: ['विठ्ठल', 'विठोबा', 'पांडुरंग', 'vitthal', 'vithoba', 'pandurang'] },
  { id: 'datta', name: 'श्री दत्त', icon: 'datt', aliases: ['दत्तात्रेय', 'दत्तगुरु', 'दत्त', 'datta', 'dattatreya'] },
  { id: 'vishnu', name: 'श्रीविष्णू', icon: 'vishnu', aliases: ['विष्णू', 'विष्णु', 'नारायण', 'vishnu', 'narayan'] },
  { id: 'surya', name: 'सूर्यनारायण', icon: 'surya', aliases: ['सूर्यनारायण', 'सूर्यदेव', 'सूर्य', 'surya', 'suryanarayan', 'suryadev'] },
  { id: 'shani', name: 'शनिदेव', icon: 'shani', aliases: ['शनिदेव', 'शनी', 'शनि', 'shani', 'shanidev'] },
  { id: 'khandoba', name: 'खंडोबा', icon: 'khandoba', aliases: ['खंडोबा', 'मल्हारी', 'khandoba', 'malhari'] },
  { id: 'swami-samarth', name: 'स्वामी समर्थ', icon: 'swami-samarth', aliases: ['स्वामी समर्थ', 'अक्कलकोट', 'swami samarth', 'akkalkot'] },
  { id: 'bhairav', name: 'भैरवनाथ', icon: 'bhairav', aliases: ['भैरवनाथ', 'भैरव', 'bhairavnath', 'bhairav'] },
  { id: 'narasimha', name: 'नृसिंह', icon: 'narasimha', aliases: ['नृसिंह', 'नरसिंह', 'narasimha', 'nrusimha'] },
  { id: 'annapurna', name: 'अन्नपूर्णा', icon: 'annapurna', aliases: ['अन्नपूर्णा', 'annapurna'] },
  { id: 'anant', name: 'अनंत', icon: 'anant', aliases: ['अनंत', 'anant'] },
  { id: 'ganga', name: 'गंगा', icon: 'ganga', aliases: ['गंगामाता', 'गंगा', 'ganga'] },
  { id: 'brahma', name: 'ब्रह्मदेव', icon: 'brahma', aliases: ['ब्रह्मदेव', 'ब्रह्मा', 'brahma'] },
  { id: 'venkatesh', name: 'व्यंकटेश', icon: 'venkatesh', aliases: ['व्यंकटेश', 'वेंकटेश', 'बालाजी', 'venkatesh', 'balaji'] },
  { id: 'ayyappa', name: 'अय्यप्पा', icon: 'ayyappa', aliases: ['अय्यप्पा', 'ayyappa'] },
];

const categories = [
  { key: 'aarati', label: 'आरत्या', icon: '🪔' },
  { key: 'stotras-shlok', label: 'स्तोत्रे / श्लोक', icon: '📿' },
  { key: 'pothi', label: 'पोथी', icon: '📖' },
  { key: 'chalisa', label: 'चालीसा', icon: '📜' },
  { key: 'ashtak', label: 'अष्टके', icon: '🕉️' },
  { key: 'sukt', label: 'सूक्त', icon: '📜' },
  { key: 'mantras', label: 'मंत्र', icon: '🔔' },
  { key: 'namavali', label: 'नामावली', icon: '📿' },
  { key: 'katha', label: 'कथा / कहाणी', icon: '📚' },
  { key: 'abhang', label: 'अभंग', icon: '🎼' },
  { key: 'managalastak', label: 'मंगलाष्टके', icon: '🌸' },
  { key: 'palana', label: 'पाळणे', icon: '👶' },
  { key: 'kavacham', label: 'कवच', icon: '🛡️' },
  { key: 'pooja', label: 'पूजा / व्रत', icon: '🙏' },
  { key: 'shastrarth', label: 'शास्त्रार्थ', icon: '📚' },
  { key: 'audio bhajan', label: 'ऑडिओ भजने', icon: '🎵' },
];

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]+/g, ' ')
    .trim();
}

function matchesAlias(searchText, alias) {
  const normalizedAlias = normalizeSearchText(alias);
  if (/^[a-z0-9 ]+$/.test(normalizedAlias)) {
    return ` ${searchText} `.includes(` ${normalizedAlias} `);
  }
  return searchText.includes(normalizedAlias);
}

function getDocumentCategory(document) {
  return String(document.category || '').split('/')[0].trim().toLowerCase();
}

function getDocumentSearchText(document) {
  return normalizeSearchText([
    document.title,
    document.slug,
    document.filename,
    document.keywords,
    document.fmKeywords,
    document.headings,
    ...(document.sections || []).map((section) => section.title),
  ].join(' '));
}

export default function DeitiesPage() {
  const { translateNumbers } = useTranslation();
  const [selectedDeityId, setSelectedDeityId] = useState(null);
  const resultsRef = useRef(null);

  useEffect(() => {
    if (selectedDeityId) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selectedDeityId]);

  const indexedDocuments = useMemo(
    () => searchIndex.map((document) => ({
      ...document,
      searchText: getDocumentSearchText(document),
      rootCategory: getDocumentCategory(document),
    })),
    [],
  );

  const deityDocuments = useMemo(
    () => Object.fromEntries(deities.map((deity) => [
      deity.id,
      indexedDocuments.filter((document) =>
        deity.aliases.some((alias) => matchesAlias(document.searchText, alias)),
      ),
    ])),
    [indexedDocuments],
  );

  const selectedDeity = deities.find((deity) => deity.id === selectedDeityId);
  const selectedDocuments = selectedDeity ? deityDocuments[selectedDeity.id] : [];
  const categoryGroups = selectedDeity
    ? categories
      .map((category) => ({
        ...category,
        documents: selectedDocuments
          .filter((document) => document.rootCategory === category.key)
          .sort((first, second) => first.title.localeCompare(second.title, 'mr')),
      }))
      .filter((category) => category.documents.length > 0)
    : [];

  return (
    <Layout title="देवानुसार वाचा" description="देवतेनुसार आरत्या, स्तोत्रे आणि इतर वाचन">
      <main className={styles.page}>
        <header className={styles.header}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>देवानुसार वाचा</h1>
            <span className={styles.betaBadge}>बीटा</span>
          </div>
          <p className={styles.intro}>देवता निवडा आणि त्या देवतेशी संबंधित आरत्या, स्तोत्रे व इतर साहित्य पाहा.</p>
        </header>

        <section className={styles.deityGrid} aria-label="देवता निवडा">
          {deities.map((deity) => {
            const isSelected = selectedDeityId === deity.id;
            const count = deityDocuments[deity.id].length;

            return (
              <button
                key={deity.id}
                type="button"
                className={styles.deityCard}
                aria-pressed={isSelected}
                onClick={() => setSelectedDeityId(isSelected ? null : deity.id)}
              >
                <span className={styles.deityIcon} aria-hidden="true">
                  <DeityIcon name={deity.icon} size={112} />
                </span>
                <span className={styles.deityName}>{deity.name}</span>
                <span className={styles.deityCount}>{translateNumbers(count)} ग्रंथ</span>
              </button>
            );
          })}
        </section>

        <p className={styles.imageCredits}>
          <Link to="/deity-image-credits">प्रतिमा स्रोत आणि परवाना</Link>
        </p>

        {selectedDeity && (
          <section ref={resultsRef} className={styles.results} aria-live="polite">
            <div className={styles.resultsHeader}>
              <h2>{selectedDeity.name}</h2>
              <span>{translateNumbers(selectedDocuments.length)} ग्रंथ</span>
            </div>

            {categoryGroups.length > 0 ? (
              categoryGroups.map((group) => (
                <section className={styles.categoryGroup} key={group.key}>
                  <h3 className={styles.categoryTitle}>
                    <span aria-hidden="true">{group.icon}</span>
                    {group.label}
                    <span className={styles.categoryCount}>
                      {translateNumbers(group.documents.length)}
                    </span>
                  </h3>
                  <ul className={styles.documentList}>
                    {group.documents.map((document) => (
                      <li key={document.slug}>
                        <Link className={styles.documentLink} to={document.slug}>
                          {document.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))
            ) : (
              <p className={styles.emptyState}>या देवतेसाठी अद्याप साहित्य आढळले नाही.</p>
            )}
          </section>
        )}
      </main>
    </Layout>
  );
}
