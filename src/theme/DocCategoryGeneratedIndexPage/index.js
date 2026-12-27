import React, { useMemo, useState } from 'react';
import { PageMetadata } from '@docusaurus/theme-common';
import { useCurrentSidebarCategory } from '@docusaurus/plugin-content-docs/client';
import useBaseUrl from '@docusaurus/useBaseUrl';
import DocVersionBanner from '@theme/DocVersionBanner';
import DocVersionBadge from '@theme/DocVersionBadge';
import DocBreadcrumbs from '@theme/DocBreadcrumbs';
import DocPaginator from '@theme/DocPaginator';
import Heading from '@theme/Heading';
import CompactDocList from '@site/src/components/CompactDocList';
import styles from './styles.module.css';

const shastrarthFilters = [
  { id: 'all', label: 'सर्व' },
  { id: 'ekadashi', label: 'एकादशी' },
  { id: 'chaturthi', label: 'चतुर्थी' },
  { id: 'jayanti', label: 'जयंती' },
  { id: 'vrata', label: 'व्रते' },
  { id: 'other', label: 'इतर उत्सव' },
];

function getShastrarthGroup(item) {
  const label = (item.label || '').toLocaleLowerCase();
  if (label.includes('एकादशी')) return 'ekadashi';
  if (label.includes('चतुर्थी')) return 'chaturthi';
  if (label.includes('जयंती') || label.includes('जयन्ती')) return 'jayanti';
  if (label.includes('व्रत')) return 'vrata';
  return 'other';
}

function CategoryMetadata({ categoryGeneratedIndex }) {
  return (
    <PageMetadata
      title={categoryGeneratedIndex.title}
      description={categoryGeneratedIndex.description}
      keywords={categoryGeneratedIndex.keywords}
      image={useBaseUrl(categoryGeneratedIndex.image)}
    />
  );
}

export default function DocCategoryGeneratedIndexPage({ categoryGeneratedIndex }) {
  const category = useCurrentSidebarCategory();
  const items = category.items || [];
  const isShastrarth = categoryGeneratedIndex.title === 'शास्त्रार्थ';
  const [activeFilter, setActiveFilter] = useState('all');
  const groupCounts = useMemo(() => items.reduce((counts, item) => {
    const group = getShastrarthGroup(item);
    counts[group] = (counts[group] || 0) + 1;
    return counts;
  }, {}), [items]);
  const filteredItems = isShastrarth && activeFilter !== 'all'
    ? items.filter((item) => getShastrarthGroup(item) === activeFilter)
    : items;

  return (
    <>
      <CategoryMetadata categoryGeneratedIndex={categoryGeneratedIndex} />
      <div className={styles.generatedIndexPage}>
        <DocVersionBanner />
        <DocBreadcrumbs />
        <DocVersionBadge />
        <article className="margin-top--lg">
          {isShastrarth && (
            <div className={styles.filterSection}>
              <p id="shastrarth-filter-label">विषयानुसार पाहा</p>
              <div className={styles.filters} role="group" aria-labelledby="shastrarth-filter-label">
                {shastrarthFilters.map((filter) => {
                  const count = filter.id === 'all' ? items.length : groupCounts[filter.id] || 0;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      className={styles.filterButton}
                      aria-pressed={activeFilter === filter.id}
                      disabled={filter.id !== 'all' && count === 0}
                      onClick={() => setActiveFilter(filter.id)}
                    >
                      {filter.label} <span>{new Intl.NumberFormat('mr-IN').format(count)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <CompactDocList
            items={filteredItems}
            header={(
              <header>
                <Heading as="h1" className={styles.title}>
                  {categoryGeneratedIndex.title}
                </Heading>
                {categoryGeneratedIndex.description && <p>{categoryGeneratedIndex.description}</p>}
              </header>
            )}
          />
        </article>
        <footer className="margin-top--md">
          <DocPaginator
            previous={categoryGeneratedIndex.navigation.previous}
            next={categoryGeneratedIndex.navigation.next}
          />
        </footer>
      </div>
    </>
  );
}
