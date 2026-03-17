import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import BusinessCard from '../components/BusinessCard';
import MapComponent from '../components/MapComponent';
import {
  Search, Map, UtensilsCrossed, Coffee, ShoppingBag, Dumbbell,
  Building2, Pill, Hotel, Landmark, GraduationCap, Clapperboard,
  Apple, Scissors, Wrench, MapPinned
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const CATEGORIES = [
  { name: 'Restaurant', Icon: UtensilsCrossed },
  { name: 'Cafe', Icon: Coffee },
  { name: 'Shopping', Icon: ShoppingBag },
  { name: 'Gym', Icon: Dumbbell },
  { name: 'Hospital', Icon: Building2 },
  { name: 'Pharmacy', Icon: Pill },
  { name: 'Hotel', Icon: Hotel },
  { name: 'Bank', Icon: Landmark },
  { name: 'Education', Icon: GraduationCap },
  { name: 'Entertainment', Icon: Clapperboard },
  { name: 'Grocery', Icon: Apple },
  { name: 'Salon', Icon: Scissors },
  { name: 'Repair', Icon: Wrench },
  { name: 'Other', Icon: MapPinned },
];

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await axios.get(`${API_URL}/businesses?sort=rating&limit=6`);
        setFeatured(res.data.businesses);
      } catch (err) {
        console.error('Failed to fetch businesses:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/map?search=${encodeURIComponent(search)}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero" id="hero-section">
        <div className="hero-content container">
          <h1>
            Discover the <span className="gradient-text">Heart</span> of Your City
          </h1>
          <p>
            Find the best local businesses near you — restaurants, cafes, shops, gyms,
            and more. Explore on an interactive map and discover hidden gems.
          </p>
          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="text"
              className="form-control"
              placeholder="Search for restaurants, cafes, gyms..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="hero-search-input"
            />
            <button type="submit" className="btn btn-primary btn-lg" id="hero-search-btn">
              <Search size={18} /> Search
            </button>
          </form>
          <div style={{ marginTop: '20px' }}>
            <Link to="/map" className="btn btn-secondary" id="explore-map-btn">
              <Map size={16} /> Explore Map
            </Link>
          </div>
        </div>
      </section>

      {/* Map Preview */}
      <section className="container" style={{ marginTop: '-40px', position: 'relative', zIndex: 1 }}>
        <div style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)' }}>
          <MapComponent
            businesses={featured}
            center={[51.5074, -0.1278]}
            zoom={12}
            style={{ height: '350px' }}
            onMarkerClick={(biz) => navigate(`/business/${biz._id}`)}
          />
        </div>
      </section>

      {/* Categories */}
      <section className="categories-section container" id="categories-section">
        <h2>Browse by <span className="gradient-text">Category</span></h2>
        <div className="categories-grid">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/map?category=${cat.name}`}
              style={{ textDecoration: 'none' }}
            >
              <div className="category-card" id={`category-${cat.name.toLowerCase()}`}>
                <div className="cat-icon">
                  <cat.Icon size={24} />
                </div>
                <span className="name">{cat.name}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Businesses */}
      <section className="featured-section container" id="featured-section">
        <h2>Top Rated <span className="gradient-text">Businesses</span></h2>
        <p className="subtitle">Discover the highest-rated businesses in your area</p>
        {loading ? (
          <div className="spinner" />
        ) : (
          <div className="featured-grid">
            {featured.map((biz) => (
              <BusinessCard key={biz._id} business={biz} />
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>&copy; 2024 LocalBiz Finder. Built with React, Node.js, Express & MongoDB.</p>
        <p>
          Using MongoDB Geospatial Queries | Powered by Leaflet & OpenStreetMap
        </p>
      </footer>
    </div>
  );
};

export default Home;
