import React from 'react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <section className="hero">
      <div>
        <h1>GiftLink</h1>
        <p className="tagline">Share gifts and joy!</p>
        <p>
          Give household items you no longer need to someone who can use them,
          or find something free instead of buying new.
        </p>
        <Link to="/app" className="button">Get Started</Link>
      </div>
      <div className="hero-art" aria-hidden="true">
        <img src="/images/sofa.svg" alt="" />
        <img src="/images/reading-lamp.svg" alt="" />
        <img src="/images/kettle.svg" alt="" />
        <img src="/images/bookshelf.svg" alt="" />
      </div>
    </section>
  );
}
