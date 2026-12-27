import React from 'react';
import Layout from '@theme-original/Layout';
import BottomNav from '@site/src/components/BottomNav';
import AutoScrollControl from '@site/src/components/AutoScrollControl';
import FestivalBanner from '@site/src/components/FestivalBanner';

export default function LayoutWrapper(props) {
  return (
    <>
      <Layout {...props} />
      <FestivalBanner />
      <BottomNav />
      <AutoScrollControl />
    </>
  );
}
