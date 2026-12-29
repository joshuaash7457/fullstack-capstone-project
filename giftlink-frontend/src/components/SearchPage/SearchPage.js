import React, { useEffect, useState } from 'react';
import GiftCard from '../GiftCard/GiftCard';
import { readJson, urlConfig } from '../../config';

const CATEGORIES = ['Living Room', 'Kitchen', 'Bedroom', 'Office'];
const CONDITIONS = ['New', 'Like New', 'Older'];
const MAX_AGE = 10;

export default function SearchPage() {
  const [filters, setFilters] = useState({ name: '', category: '', condition: '', age_years: MAX_AGE });
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const search = async (current) => {
    setError('');
    try {
      const response = await fetch(`${urlConfig.backendUrl}/api/search?${new URLSearchParams(current)}`);
      setResults(await readJson(response));
    } catch (err) {
      setError(err.message);
    }
  };

  // Show everything when the page first opens.
  useEffect(() => { search({}); }, []);

  const update = (event) => setFilters({ ...filters, [event.target.name]: event.target.value });

  return (
    <section>
      <h1>Search gifts</h1>
      <form className="filters" onSubmit={(event) => { event.preventDefault(); search(filters); }}>
        <label>Name
          <input name="name" value={filters.name} onChange={update} placeholder="Lamp, table…" />
        </label>
        <label>Category
          <select name="category" value={filters.category} onChange={update}>
            <option value="">All</option>
            {CATEGORIES.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label>Condition
          <select name="condition" value={filters.condition} onChange={update}>
            <option value="">All</option>
            {CONDITIONS.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label>Up to {filters.age_years} years old
          <input type="range" name="age_years" min="1" max={MAX_AGE} value={filters.age_years} onChange={update} />
        </label>
        <button type="submit" className="button">Search</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      {results && <p role="status">{results.length === 0 ? 'No gifts match. Try fewer filters.' : `${results.length} found`}</p>}
      <div className="grid">
        {results?.map((gift) => <GiftCard key={gift.id} gift={gift} />)}
      </div>
    </section>
  );
}
