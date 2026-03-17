import { Link } from 'react-router-dom';
import { Star, MapPin } from 'lucide-react';

const BusinessCard = ({ business }) => {
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          size={14}
          fill={i < fullStars ? '#f59e0b' : 'none'}
          color={i < fullStars ? '#f59e0b' : '#d1d5db'}
          strokeWidth={1.5}
        />
      );
    }
    return stars;
  };

  return (
    <Link to={`/business/${business._id}`} style={{ textDecoration: 'none' }}>
      <div className="card" id={`business-card-${business._id}`}>
        <img
          src={business.image}
          alt={business.name}
          className="card-img"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400x300?text=Business';
          }}
        />
        <div className="card-body">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
            <span className="badge badge-primary">{business.category}</span>
            <div className="rating">
              <span style={{ display: 'flex', gap: '1px' }}>{renderStars(business.rating)}</span>
              <span className="value">{business.rating}</span>
            </div>
          </div>
          <h3 className="card-title">{business.name}</h3>
          <p className="card-text">{business.description?.substring(0, 100)}...</p>
          <div style={{ marginTop: '12px', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <MapPin size={14} /> {business.address}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default BusinessCard;
