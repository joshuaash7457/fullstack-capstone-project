import React, { useEffect, useState } from 'react';
import GiftCard from '../GiftCard/GiftCard';
import { readJson, urlConfig } from '../../config';

export default function MainPage() {
  const [gifts, setGifts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${urlConfig.backendUrl}/api/gifts`)
      .then(readJson)
      .then(setGifts)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <section>
      <h1>Free gifts near you</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {!gifts && !error && <p>Loading gifts…</p>}
      {gifts?.length === 0 && <p>No gifts have been listed yet.</p>}
      <div className="grid">
        {gifts?.map((gift) => <GiftCard key={gift.id} gift={gift} />)}
      </div>
    </section>
  );
}
