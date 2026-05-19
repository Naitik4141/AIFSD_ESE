import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Search, Filter } from 'lucide-react';

const Dashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearch = async () => {
    if (!search) return fetchComplaints();
    try {
      const res = await api.get(`/complaints/search?location=${search}`);
      setComplaints(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredComplaints = filter 
    ? complaints.filter(c => c.category.toLowerCase() === filter.toLowerCase()) 
    : complaints;

  const getStatusBadgeClass = (status) => {
    switch(status) {
      case 'Pending': return 'badge-pending';
      case 'In Progress': return 'badge-progress';
      case 'Resolved': return 'badge-resolved';
      default: return 'badge-rejected';
    }
  };

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-4">
        <h2>Complaints Dashboard</h2>
        <div className="flex gap-4">
          <div className="flex gap-2 items-center">
            <Search size={18} />
            <input 
              type="text" 
              placeholder="Search by location..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onBlur={handleSearch}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              style={{ width: 'auto' }}
            />
          </div>
          <div className="flex gap-2 items-center">
            <Filter size={18} />
            <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ width: 'auto' }}>
              <option value="">All Categories</option>
              <option value="Water Supply">Water Supply</option>
              <option value="Electricity">Electricity</option>
              <option value="Sanitation">Sanitation</option>
              <option value="Road & Transport">Road & Transport</option>
              <option value="Others">Others</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card-grid">
        {filteredComplaints.length === 0 ? (
          <p>No complaints found.</p>
        ) : (
          filteredComplaints.map(complaint => (
            <Link to={`/complaint/${complaint._id}`} key={complaint._id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="glass-panel complaint-card">
                <div className="flex justify-between items-center mb-4">
                  <span className={`badge ${getStatusBadgeClass(complaint.status)}`}>{complaint.status}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(complaint.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3>{complaint.title}</h3>
                <p style={{ marginBottom: '1rem' }}>{complaint.description.substring(0, 100)}...</p>
                <div className="flex justify-between items-center" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  <span><strong>Loc:</strong> {complaint.location}</span>
                  <span><strong>Cat:</strong> {complaint.category}</span>
                </div>
                {complaint.aiAnalysis?.urgency && (
                  <div className="mt-4" style={{ fontSize: '0.8rem', color: '#c4b5fd' }}>
                    <strong>AI Urgency:</strong> {complaint.aiAnalysis.urgency}
                  </div>
                )}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;
