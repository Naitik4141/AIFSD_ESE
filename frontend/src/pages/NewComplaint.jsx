import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Bot, CheckCircle } from 'lucide-react';

const NewComplaint = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Others',
    location: '',
  });
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Assuming user details are sent securely or extracted from token in backend, 
  // but to match requirement strictly, we will append name/email from local storage
  const user = JSON.parse(localStorage.getItem('user'));

  const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

  const analyzeWithAI = async () => {
    if (!formData.title || !formData.description) return alert("Please enter title and description first.");
    setLoadingAI(true);
    try {
      const res = await api.post('/ai/analyze', { title: formData.title, description: formData.description });
      setAiAnalysis(res.data);
      // Auto-update category based on AI
      if (res.data.department) {
        setFormData(prev => ({ ...prev, category: res.data.department }));
      }
    } catch (err) {
      console.error(err);
      alert('AI analysis failed.');
    } finally {
      setLoadingAI(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/complaints', {
        ...formData,
        name: user.name,
        email: user.email,
        aiAnalysis: aiAnalysis || undefined
      });
      navigate('/');
    } catch (err) {
      console.error(err);
      alert('Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <div className="glass-panel">
        <h2>Register a New Complaint</h2>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label>Complaint Title</label>
            <input type="text" name="title" value={formData.title} onChange={onChange} required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={formData.description} onChange={onChange} rows="4" required></textarea>
          </div>
          
          <div className="flex justify-between items-center mb-4">
            <button type="button" className="btn btn-outline flex items-center gap-2" onClick={analyzeWithAI} disabled={loadingAI}>
              <Bot size={18} /> {loadingAI ? 'Analyzing...' : 'Analyze with AI'}
            </button>
          </div>

          {aiAnalysis && (
            <div className="ai-box mb-4">
              <h3><Bot size={20} /> AI Analysis Complete</h3>
              <p><strong>Urgency:</strong> {aiAnalysis.urgency}</p>
              <p><strong>Suggested Dept:</strong> {aiAnalysis.department}</p>
              <p><strong>Summary:</strong> {aiAnalysis.summary}</p>
              <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                <em>" {aiAnalysis.autoResponse} "</em>
              </div>
            </div>
          )}

          <div className="flex gap-4">
            <div className="form-group" style={{ flex: 1 }}>
              <label>Location</label>
              <input type="text" name="location" value={formData.location} onChange={onChange} required />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Category</label>
              <select name="category" value={formData.category} onChange={onChange}>
                <option value="Water Supply">Water Supply</option>
                <option value="Electricity">Electricity</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Road & Transport">Road & Transport</option>
                <option value="Others">Others</option>
              </select>
            </div>
          </div>
          
          <button type="submit" className="btn flex items-center justify-center gap-2" style={{ width: '100%' }} disabled={submitting}>
            <CheckCircle size={18} /> {submitting ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NewComplaint;
