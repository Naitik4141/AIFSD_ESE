import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { ArrowLeft, Bot, Edit2 } from 'lucide-react';

const ComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [status, setStatus] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const res = await api.get('/complaints'); // For simplicity, find from all. Ideally, we should have a GET /complaints/:id endpoint
      const current = res.data.find(c => c._id === id);
      if (current) {
        setComplaint(current);
        setStatus(current.status);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async () => {
    setUpdating(true);
    try {
      await api.put(`/complaints/${id}`, { status });
      alert('Status updated successfully');
      fetchComplaint();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (!complaint) return <div className="container text-center">Loading...</div>;

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <button className="btn btn-secondary flex items-center gap-2 mb-4" onClick={() => navigate(-1)}>
        <ArrowLeft size={18} /> Back
      </button>

      <div className="glass-panel">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2>{complaint.title}</h2>
            <p>Reported by <strong>{complaint.name}</strong> ({complaint.email}) on {new Date(complaint.createdAt).toLocaleDateString()}</p>
          </div>
          <span className={`badge ${
            complaint.status === 'Pending' ? 'badge-pending' : 
            complaint.status === 'Resolved' ? 'badge-resolved' : 'badge-progress'
          }`} style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
            {complaint.status}
          </span>
        </div>

        <div className="mb-4">
          <h4>Description</h4>
          <p style={{ color: 'var(--text-main)', marginTop: '0.5rem' }}>{complaint.description}</p>
        </div>

        <div className="flex gap-4 mb-4" style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Location:</span> <strong>{complaint.location}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Category:</span> <strong>{complaint.category}</strong>
          </div>
        </div>

        {complaint.aiAnalysis && complaint.aiAnalysis.urgency && (
          <div className="ai-box mb-4">
            <h3><Bot size={20} /> AI Insights</h3>
            <div className="flex gap-4 mt-2">
              <div><strong>Urgency:</strong> {complaint.aiAnalysis.urgency}</div>
              <div><strong>Dept:</strong> {complaint.aiAnalysis.department}</div>
            </div>
            <div className="mt-2">
              <strong>Summary:</strong> {complaint.aiAnalysis.summary}
            </div>
            <div className="mt-2" style={{ fontStyle: 'italic', color: '#a78bfa' }}>
              " {complaint.aiAnalysis.autoResponse} "
            </div>
          </div>
        )}

        <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '2rem 0' }} />

        <div className="flex items-center gap-4">
          <label style={{ fontWeight: 'bold' }}>Update Status:</label>
          <select value={status} onChange={e => setStatus(e.target.value)} style={{ width: '200px' }}>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Rejected">Rejected</option>
          </select>
          <button className="btn flex items-center gap-2" onClick={updateStatus} disabled={updating || status === complaint.status}>
            <Edit2 size={18} /> {updating ? 'Updating...' : 'Update'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default ComplaintDetail;
