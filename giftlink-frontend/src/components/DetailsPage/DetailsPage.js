import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { readJson, urlConfig } from '../../config';
import { useAuth } from '../../context/AuthContext';

export default function DetailsPage() {
  const { productId } = useParams();
  const { token, isLoggedIn, logOut } = useAuth();
  const [gift, setGift] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const giftUrl = `${urlConfig.backendUrl}/api/gifts/${encodeURIComponent(productId)}`;

  useEffect(() => {
    fetch(giftUrl).then(readJson).then(setGift).catch((err) => setError(err.message));
  }, [giftUrl]);

  const addComment = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const comment = await readJson(await fetch(`${giftUrl}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ text }),
      }));
      setGift((current) => ({ ...current, comments: [...(current.comments || []), comment] }));
      setText('');
    } catch (err) {
      if (err.status === 401) logOut();
      setError(err.message);
    }
  };

  const alert = error && <p className="error" role="alert">{error}</p>;
  if (!gift) return <section>{alert || <p>Loading…</p>}</section>;

  const comments = gift.comments || [];
  return (
    <section>
      <Link to="/app">← All gifts</Link>
      <article className="details">
        <img src={gift.image} alt={gift.name} />
        <div>
          <h1>{gift.name}</h1>
          <p>{gift.description}</p>
          <dl>
            <dt>Category</dt><dd>{gift.category}</dd>
            <dt>Condition</dt><dd>{gift.condition}</dd>
            <dt>Age</dt><dd>{gift.age_years} years</dd>
            <dt>Posted by</dt><dd>{gift.posted_by}</dd>
            <dt>ZIP code</dt><dd>{gift.zipcode}</dd>
          </dl>
        </div>
      </article>
      <h2>Comments</h2>
      {comments.length === 0 && <p>No comments yet.</p>}
      <ul className="comments">
        {comments.map((comment) => (
          <li key={`${comment.createdAt}-${comment.author}`}>
            <strong>{comment.author}</strong>
            {comment.sentiment && <span className={`tag ${comment.sentiment}`}>{comment.sentiment}</span>}
            <p>{comment.text}</p>
          </li>
        ))}
      </ul>
      {alert}
      {isLoggedIn ? (
        <form className="form" onSubmit={addComment}>
          <label>Add a comment
            <textarea value={text} onChange={(event) => setText(event.target.value)} maxLength={500} required />
          </label>
          <button type="submit" className="button">Post comment</button>
        </form>
      ) : <p><Link to="/app/login">Log in</Link> to comment.</p>}
    </section>
  );
}
