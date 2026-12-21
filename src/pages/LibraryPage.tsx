import React, { useEffect, useState } from 'react';
import { BUSINESS } from '../config/business';
import { InfoPage } from './InfoPage';

interface LibraryItem {
  id: string;
  title: string;
  url: string;
}

/**
 * Opened from the link in the receipt email: /library?order=...&token=...
 * The server checks the token, then returns download links that expire after an hour.
 */
export const LibraryPage = () => {
  const [items, setItems] = useState<LibraryItem[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const order = params.get('order');
    const token = params.get('token');
    if (!order || !token) {
      setError('This link is incomplete. Open the library link from your receipt email.');
      return;
    }
    fetch(`/api/library?order=${encodeURIComponent(order)}&token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not load your library.');
        setItems(data.items as LibraryItem[]);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <InfoPage title="Your library">
      {error && (
        <p>
          {error} If you need help, email <a href={`mailto:${BUSINESS.supportEmail}`}>{BUSINESS.supportEmail}</a>.
        </p>
      )}
      {!error && !items && <p>Loading your books…</p>}
      {items && (
        <>
          <p>Download links work for one hour. Open this page again from your email to get fresh links.</p>
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <a href={item.url} rel="noopener">
                  Download {item.title} (PDF)
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </InfoPage>
  );
};
