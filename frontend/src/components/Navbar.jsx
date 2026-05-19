import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ShieldAlert, LogOut, PlusCircle } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass-nav">
      <div className="flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2" style={{ textDecoration: 'none', color: 'white' }}>
          <ShieldAlert size={28} color="#3b82f6" />
          <h2>SmartComplaints</h2>
        </Link>
      </div>
      <div>
        {user ? (
          <div className="flex items-center gap-4">
            <span>Welcome, {user.name}</span>
            <Link to="/new-complaint" className="btn btn-outline flex items-center gap-2" style={{ padding: '0.5rem 1rem' }}>
              <PlusCircle size={18} /> New
            </Link>
            <button onClick={handleLogout} className="btn btn-secondary flex items-center gap-2" style={{ padding: '0.5rem 1rem' }}>
              <LogOut size={18} /> Logout
            </button>
          </div>
        ) : (
          <div className="flex gap-4">
            <Link to="/login" className="btn btn-secondary">Login</Link>
            <Link to="/register" className="btn">Register</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
