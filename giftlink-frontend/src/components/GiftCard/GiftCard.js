import React from 'react';
import { Link } from 'react-router-dom';

export default function GiftCard({ gift }) {
  return (
    <Link to={`/app/product/${gift.id}`} className="card">
      <img src={gift.image} alt="" />
      <div>
        <h2>{gift.name}</h2>
        <p>{gift.category} · {gift.condition}</p>
        <p className="muted">Added {new Date(gift.date_added * 1000).toLocaleDateString()}</p>
      </div>
    </Link>
  );
}
