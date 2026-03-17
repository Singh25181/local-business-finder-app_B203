import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import MapComponent from '../components/MapComponent';
import { Star, MapPin, Phone, Mail, Globe, Clock, ArrowLeft } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const BusinessDetails = () => {
  const { id } = useParams();
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBusiness = async () => {
      try {
        const res = await axios.get(`${API_URL}/businesses/${id}`);
        setBusiness(res.data);
      } catch (err) {
        setError('Business not found');
      } finally {
        setLoading(false);
      }
    };
    fetchBusiness();
  }, [id]);

  if (loading) return <div className="spinner" style={{ minHeight: '60vh' }} />;
  if (error) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 24px' }}>
        <h2>{error}</h2>
        <Link to="/map" className="btn btn-primary" style={{ marginTop: '20px' }}>
          Back to Map
        </Link>
      </div>
    );
  }

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          size={16}
          fill={i <= Math.floor(rating) ? '#f59e0b' : 'none'}
          color={i <= Math.floor(rating) ? '#f59e0b' : '#d1d5db'}
          strokeWidth={1.5}
        />
      );
    }
    return stars;
  };

  return (
    <div className="business-detail" id="business-detail-page">
      {/* Hero Image */}
      <div className="detail-header">
        <img
          src={business.image}
          alt={business.name}
          className="detail-hero-img"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/900x350?text=Business';
          }}
        />
        <div className="detail-hero-overlay">
          <span className="badge badge-primary" style={{ marginBottom: '10px' }}>
            {business.category}
          </span>
          <h1>{business.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
            <span style={{ display: 'flex', gap: '2px' }}>{renderStars(business.rating)}</span>
            <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>{business.rating} / 5</span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="detail-body">
        {/* Main Content */}
        <div className="detail-info">
          <h2>About</h2>
          <p>{business.description}</p>

          <h2>Location</h2>
          <div className="detail-mini-map" style={{ marginBottom: '24px' }}>
            <MapComponent
              businesses={[business]}
              center={[
                business.location.coordinates[1],
                business.location.coordinates[0],
              ]}
              zoom={15}
              style={{ height: '200px', borderRadius: 'var(--radius-md)' }}
            />
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="detail-sidebar">
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '20px' }}>
              Business Information
            </h3>
            <div className="detail-meta">
              <div className="detail-meta-item">
                <span className="icon"><MapPin size={18} /></span>
                <div>
                  <div className="label">Address</div>
                  <div className="value">{business.address}</div>
                </div>
              </div>
              <div className="detail-meta-item">
                <span className="icon"><Phone size={18} /></span>
                <div>
                  <div className="label">Phone</div>
                  <div className="value">{business.phone}</div>
                </div>
              </div>
              {business.email && (
                <div className="detail-meta-item">
                  <span className="icon"><Mail size={18} /></span>
                  <div>
                    <div className="label">Email</div>
                    <div className="value">{business.email}</div>
                  </div>
                </div>
              )}
              {business.website && (
                <div className="detail-meta-item">
                  <span className="icon"><Globe size={18} /></span>
                  <div>
                    <div className="label">Website</div>
                    <div className="value">
                      <a href={business.website} target="_blank" rel="noreferrer">
                        {business.website}
                      </a>
                    </div>
                  </div>
                </div>
              )}
              <div className="detail-meta-item">
                <span className="icon"><Clock size={18} /></span>
                <div>
                  <div className="label">Opening Hours</div>
                  <div className="value">{business.openingHours}</div>
                </div>
              </div>
            </div>
          </div>

          <Link to="/map" className="btn btn-secondary" style={{ width: '100%' }} id="back-to-map-btn">
            <ArrowLeft size={16} /> Back to Map
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BusinessDetails;
