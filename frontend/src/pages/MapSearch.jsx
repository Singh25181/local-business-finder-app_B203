import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import MapComponent from '../components/MapComponent';
import Filters from '../components/Filters';
import { Search, MapPin, Star, ArrowRight } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const MapSearch = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [businesses, setBusinesses] = useState([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [distance, setDistance] = useState(5000);
  const [center, setCenter] = useState([51.5074, -0.1278]);
  const [selectedBiz, setSelectedBiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [useNearby, setUseNearby] = useState(false);

  const fetchBusinesses = async () => {
    setLoading(true);
    try {
      let res;
      if (useNearby) {
        const params = new URLSearchParams({
          lat: center[0],
          lng: center[1],
          distance: distance,
          ...(search && { search }),
          ...(category !== 'All' && { category }),
        });
        res = await axios.get(`${API_URL}/businesses/nearby?${params}`);
      } else {
        const params = new URLSearchParams({
          ...(search && { search }),
          ...(category !== 'All' && { category }),
          limit: '200',
        });
        res = await axios.get(`${API_URL}/businesses?${params}`);
      }
      setBusinesses(res.data.businesses);
    } catch (err) {
      console.error('Failed to fetch:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, []);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCenter([pos.coords.latitude, pos.coords.longitude]);
          setUseNearby(true);
        },
        () => {
          console.log('Geolocation denied, using default location');
        }
      );
    }
  }, []);

  const handleSearch = () => {
    fetchBusinesses();
  };

  const handleMarkerClick = (biz) => {
    setSelectedBiz(biz);
  };

  const handleCardClick = (biz) => {
    setSelectedBiz(biz);
    setCenter([biz.location.coordinates[1], biz.location.coordinates[0]]);
  };

  return (
    <div className="map-page" id="map-page">
      {/* Sidebar */}
      <div className="map-sidebar" id="map-sidebar">
        <div className="sidebar-header">
          <h2><Search size={18} /> Search Businesses</h2>
          <Filters
            search={search}
            setSearch={setSearch}
            category={category}
            setCategory={setCategory}
            distance={distance}
            setDistance={setDistance}
            onSearch={handleSearch}
          />
          <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={useNearby}
                onChange={(e) => setUseNearby(e.target.checked)}
                style={{ accentColor: 'var(--primary)' }}
                id="nearby-toggle"
              />
              <MapPin size={14} /> Nearby search (geospatial)
            </label>
          </div>
          <div style={{ marginTop: '8px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {businesses.length} business{businesses.length !== 1 ? 'es' : ''} found
          </div>
        </div>

        <div className="sidebar-list" id="sidebar-list">
          {loading ? (
            <div className="spinner" />
          ) : businesses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <Search size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
              <p>No businesses found. Try adjusting your filters.</p>
            </div>
          ) : (
            businesses.map((biz) => (
              <div
                key={biz._id}
                className={`sidebar-card ${selectedBiz?._id === biz._id ? 'active' : ''}`}
                onClick={() => handleCardClick(biz)}
                id={`sidebar-card-${biz._id}`}
              >
                <img
                  src={biz.image}
                  alt={biz.name}
                  className="sidebar-card-img"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/80x80?text=Biz';
                  }}
                />
                <div className="sidebar-card-info">
                  <h4>{biz.name}</h4>
                  <p>{biz.description?.substring(0, 80)}...</p>
                  <div className="sidebar-card-meta">
                    <span className="badge badge-primary" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                      {biz.category}
                    </span>
                    <span style={{ color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '2px' }}>
                      <Star size={12} fill="#f59e0b" /> {biz.rating}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {selectedBiz && (
          <div style={{
            padding: '16px 20px',
            borderTop: '1px solid var(--border)',
            background: 'var(--bg-secondary)',
          }}>
            <button
              className="btn btn-primary btn-sm"
              style={{ width: '100%' }}
              onClick={() => navigate(`/business/${selectedBiz._id}`)}
              id="view-details-btn"
            >
              View Details <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Map */}
      <div className="map-container" id="map-container">
        <MapComponent
          businesses={businesses}
          center={center}
          zoom={13}
          onMarkerClick={handleMarkerClick}
          selectedId={selectedBiz?._id}
        />
      </div>
    </div>
  );
};

export default MapSearch;
