import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Pencil, Trash2, Star, Settings } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const CATEGORIES = [
  'Restaurant', 'Cafe', 'Shopping', 'Gym', 'Hospital',
  'Pharmacy', 'Hotel', 'Bank', 'Education', 'Entertainment',
  'Grocery', 'Salon', 'Repair', 'Other',
];

const emptyForm = {
  name: '', description: '', category: 'Restaurant', address: '',
  phone: '', email: '', website: '', image: '', rating: 3,
  latitude: '', longitude: '', openingHours: '9:00 AM - 9:00 PM',
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchBusinesses();
  }, [user, navigate]);

  const fetchBusinesses = async () => {
    try {
      const res = await axios.get(`${API_URL}/businesses?limit=100`);
      setBusinesses(res.data.businesses);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError('');
    setShowModal(true);
  };

  const openEditModal = (biz) => {
    setForm({
      name: biz.name,
      description: biz.description,
      category: biz.category,
      address: biz.address,
      phone: biz.phone,
      email: biz.email || '',
      website: biz.website || '',
      image: biz.image || '',
      rating: biz.rating,
      latitude: biz.location.coordinates[1],
      longitude: biz.location.coordinates[0],
      openingHours: biz.openingHours || '',
    });
    setEditingId(biz._id);
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingId) {
        await axios.put(`${API_URL}/businesses/${editingId}`, form);
        setSuccess('Business updated successfully!');
      } else {
        await axios.post(`${API_URL}/businesses`, form);
        setSuccess('Business created successfully!');
      }
      setShowModal(false);
      fetchBusinesses();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this business?')) return;
    try {
      await axios.delete(`${API_URL}/businesses/${id}`);
      setSuccess('Business deleted successfully!');
      fetchBusinesses();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="admin-page" id="admin-dashboard">
      <div className="admin-header">
        <h1><Settings size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />
          Admin <span className="gradient-text">Dashboard</span>
        </h1>
        <button className="btn btn-primary" onClick={openAddModal} id="add-business-btn">
          <Plus size={16} /> Add Business
        </button>
      </div>

      {success && <div className="alert alert-success">{success}</div>}

      {/* Stats */}
      <div className="admin-stats" id="admin-stats">
        <div className="stat-card">
          <div className="number">{businesses.length}</div>
          <div className="label">Total Businesses</div>
        </div>
        <div className="stat-card">
          <div className="number">
            {[...new Set(businesses.map((b) => b.category))].length}
          </div>
          <div className="label">Categories</div>
        </div>
        <div className="stat-card">
          <div className="number">
            {businesses.length > 0
              ? (businesses.reduce((sum, b) => sum + b.rating, 0) / businesses.length).toFixed(1)
              : 0}
          </div>
          <div className="label">Avg Rating</div>
        </div>
      </div>

      {/* Table */}
      <div className="admin-table-wrapper">
        {loading ? (
          <div className="spinner" />
        ) : (
          <table className="admin-table" id="businesses-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Address</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {businesses.map((biz) => (
                <tr key={biz._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img
                        src={biz.image}
                        alt={biz.name}
                        style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/40x40?text=B'; }}
                      />
                      <span style={{ fontWeight: '600' }}>{biz.name}</span>
                    </div>
                  </td>
                  <td><span className="badge badge-primary">{biz.category}</span></td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {biz.address}
                  </td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Star size={14} fill="#f59e0b" color="#f59e0b" /> {biz.rating}
                    </span>
                  </td>
                  <td>
                    <div className="admin-actions">
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => openEditModal(biz)}
                        id={`edit-btn-${biz._id}`}
                      >
                        <Pencil size={13} /> Edit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(biz._id)}
                        id={`delete-btn-${biz._id}`}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} id="business-modal">
            <h2>{editingId ? <><Pencil size={18} /> Edit Business</> : <><Plus size={18} /> Add New Business</>}</h2>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Business Name</label>
                  <input type="text" name="name" className="form-control" value={form.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select name="category" className="form-control" value={form.category} onChange={handleChange}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea name="description" className="form-control" value={form.description} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label>Address</label>
                <input type="text" name="address" className="form-control" value={form.address} onChange={handleChange} required />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Phone</label>
                  <input type="text" name="phone" className="form-control" value={form.phone} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Website</label>
                  <input type="text" name="website" className="form-control" value={form.website} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input type="text" name="image" className="form-control" value={form.image} onChange={handleChange} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label>Latitude</label>
                  <input type="number" step="any" name="latitude" className="form-control" value={form.latitude} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Longitude</label>
                  <input type="number" step="any" name="longitude" className="form-control" value={form.longitude} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Rating (1-5)</label>
                  <input type="number" min="1" max="5" step="0.1" name="rating" className="form-control" value={form.rating} onChange={handleChange} />
                </div>
              </div>

              <div className="form-group">
                <label>Opening Hours</label>
                <input type="text" name="openingHours" className="form-control" value={form.openingHours} onChange={handleChange} />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" id="modal-submit-btn">
                  {editingId ? 'Update Business' : 'Create Business'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
