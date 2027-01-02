import React from 'react';

export default function DeityIcon({ name, size = 32, color = "#E67E22" }) {
  const key = (name || '').toLowerCase();

  const iconMapping = {
    ganpati: '/img/deity/portraits/ganpati.jpg',
    ganesha: '/img/deity/portraits/ganpati.jpg',
    ram: '/img/deity/portraits/ram.jpg',
    shriram: '/img/deity/portraits/ram.jpg',
    rama: '/img/deity/portraits/ram.jpg',
    hanuman: '/img/deity/portraits/hanuman.jpg',
    maruti: '/img/deity/portraits/hanuman.jpg',
    shiv: '/img/deity/portraits/shiv.jpg',
    shiva: '/img/deity/portraits/shiv.jpg',
    shankar: '/img/deity/portraits/shiv.jpg',
    devi: '/img/deity/portraits/devi.jpg',
    durga: '/img/deity/portraits/devi.jpg',
    datt: '/img/deity/portraits/datta.jpg',
    datta: '/img/deity/portraits/datta.jpg',
    dattatreya: '/img/deity/portraits/datta.jpg',
    krushna: '/img/deity/portraits/krishna.png',
    krishna: '/img/deity/portraits/krishna.png',
    anant: '/img/deity/portraits/vishnu.jpg',
    lakshmi: '/img/deity/portraits/lakshmi.jpg',
    saraswati: '/img/deity/portraits/saraswati.jpg',
    vitthal: '/img/deity/portraits/vitthal.jpg',
    vishnu: '/img/deity/portraits/vishnu.jpg',
    shani: '/img/deity/portraits/shani.jpg',
    khandoba: '/img/deity/portraits/khandoba.jpg',
    'swami-samarth': '/img/deity/portraits/swami-samarth.jpg',
    bhairav: '/img/deity/portraits/bhairav.jpg',
    narasimha: '/img/deity/portraits/narasimha.jpg',
    annapurna: '/img/deity/portraits/annapurna.jpg',
    ganga: '/img/deity/portraits/ganga.jpg',
    brahma: '/img/deity/portraits/brahma.jpg',
    venkatesh: '/img/deity/portraits/venkatesh.jpg',
    ayyappa: '/img/deity/portraits/ayyappa.jpg',
    surya: '/img/deity/portraits/surya.jpg',
    sun: '/img/deity/portraits/surya.jpg'
  };

  const src = iconMapping[key];

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        style={{ borderRadius: '50%', objectFit: 'cover', display: 'inline-block', verticalAlign: 'middle' }}
      />
    );
  }

  return (
    <span style={{ fontSize: `${size}px`, display: 'inline-block', verticalAlign: 'middle' }}>🙏</span>
  );
}
