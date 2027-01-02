import React from 'react';
import Layout from '@theme/Layout';
import imageCredits from '../data/deityImageCredits.json';

export default function DeityImageCreditsPage() {
  return (
    <Layout title="प्रतिमा स्रोत आणि परवाना">
      <main className="container margin-vert--lg">
        <h1>प्रतिमा स्रोत आणि परवाना</h1>
        <p>अनंतासाठी विष्णूचे रूप दर्शवणारी प्रतिमा वापरली आहे.</p>
        <p>गोलाकार प्रतिमांमध्ये चित्रे स्क्रीनवर आवश्यकतेनुसार crop होतात.</p>
        <ul>
          {imageCredits.images.map((image) => (
            <li key={image.file}>
              <strong>{image.deity}</strong>:{' '}
              <a href={image.source} target="_blank" rel="noreferrer">{image.file}</a>
              {' — '}
              {image.creator}, {image.license}
              {image.licenseUrl && (
                <>
                  {' ('}
                  <a href={image.licenseUrl} target="_blank" rel="noreferrer">परवाना</a>
                  {')'}
                </>
              )}
            </li>
          ))}
        </ul>
      </main>
    </Layout>
  );
}
