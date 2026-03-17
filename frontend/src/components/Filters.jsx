import { Search } from 'lucide-react';

const CATEGORIES = [
  'All',
  'Restaurant',
  'Cafe',
  'Shopping',
  'Gym',
  'Hospital',
  'Pharmacy',
  'Hotel',
  'Bank',
  'Education',
  'Entertainment',
  'Grocery',
  'Salon',
  'Repair',
  'Other',
];

const Filters = ({ search, setSearch, category, setCategory, distance, setDistance, onSearch }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch && onSearch();
  };

  return (
    <form onSubmit={handleSubmit} className="sidebar-filters" id="filters-form">
      <input
        type="text"
        className="form-control"
        placeholder="Search businesses..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        id="search-input"
      />
      <select
        className="form-control"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        id="category-filter"
      >
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
      {setDistance && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '160px' }}>
          <input
            type="range"
            min="500"
            max="20000"
            step="500"
            value={distance}
            onChange={(e) => setDistance(parseInt(e.target.value))}
            style={{ flex: 1, accentColor: 'var(--primary)' }}
            id="distance-slider"
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
            {(distance / 1000).toFixed(1)} km
          </span>
        </div>
      )}
      <button type="submit" className="btn btn-primary btn-sm" id="search-btn">
        <Search size={14} /> Search
      </button>
    </form>
  );
};

export default Filters;
