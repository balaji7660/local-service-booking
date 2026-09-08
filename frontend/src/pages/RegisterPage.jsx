import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Phone, MapPin, Briefcase, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { categoryApi } from '../services/api';

export const RegisterPage = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('CUSTOMER'); // 'CUSTOMER' or 'PROVIDER'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [address, setAddress] = useState('');

  // Provider Specific
  const [businessName, setBusinessName] = useState('');
  const [experienceYears, setExperienceYears] = useState(3);
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);

  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    categoryApi.getAll().then((res) => {
      setCategories(res.data || []);
      if (res.data && res.data.length > 0) setCategoryId(res.data[0].id);
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const payload = {
        name,
        email,
        password,
        phone,
        role,
        city,
        address,
        businessName: role === 'PROVIDER' ? (businessName || name + ' Services') : undefined,
        experienceYears: role === 'PROVIDER' ? Number(experienceYears) : undefined,
        categoryId: role === 'PROVIDER' && categoryId ? Number(categoryId) : undefined
      };

      const user = await register(payload);
      if (user.role === 'PROVIDER') navigate('/provider/dashboard');
      else navigate('/home');
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 50% 0%, rgba(99, 102, 241, 0.15) 0%, #070a12 70%)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px 16px 90px 16px'
    }}>
      <div style={{ width: '100%', maxWidth: '460px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            fontWeight: 900,
            fontSize: '20px',
            margin: '0 auto 12px auto',
            boxShadow: '0 8px 24px rgba(99, 102, 241, 0.35)'
          }}>
            <Sparkles size={22} />
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.5px' }}>
            Create an Account
          </h1>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
            Join LocalPro as a Customer or Service Provider
          </p>
        </div>

        {errorMsg && (
          <div style={{
            padding: '12px 16px',
            background: 'rgba(239, 68, 68, 0.18)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#fca5a5',
            borderRadius: '12px',
            marginBottom: '16px',
            fontSize: '13px',
            fontWeight: 600
          }}>
            {errorMsg}
          </div>
        )}

        {/* Role Toggle Switch */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px',
          background: 'rgba(30, 41, 59, 0.6)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          padding: '6px',
          borderRadius: '14px',
          marginBottom: '20px'
        }}>
          <button
            type="button"
            onClick={() => setRole('CUSTOMER')}
            style={{
              padding: '11px',
              borderRadius: '10px',
              border: 'none',
              background: role === 'CUSTOMER' ? 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)' : 'transparent',
              color: role === 'CUSTOMER' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              boxShadow: role === 'CUSTOMER' ? '0 4px 14px rgba(99, 102, 241, 0.4)' : 'none',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <User size={15} />
            <span>Customer</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('PROVIDER')}
            style={{
              padding: '11px',
              borderRadius: '10px',
              border: 'none',
              background: role === 'PROVIDER' ? 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)' : 'transparent',
              color: role === 'PROVIDER' ? '#ffffff' : '#94a3b8',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              boxShadow: role === 'PROVIDER' ? '0 4px 14px rgba(99, 102, 241, 0.4)' : 'none',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Briefcase size={15} />
            <span>Service Provider</span>
          </button>
        </div>

        {/* Registration Form Card */}
        <div style={{
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '20px',
          padding: '28px 24px',
          marginBottom: '20px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)'
        }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" style={{ color: '#e2e8f0', fontWeight: 600 }}>
                {role === 'PROVIDER' ? 'Contact Person Name' : 'Full Name'}
              </label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Balaji Tech"
                required
              />
            </div>

            {role === 'PROVIDER' && (
              <>
                <div className="form-group">
                  <label className="form-label" style={{ color: '#e2e8f0', fontWeight: 600 }}>
                    Business / Workshop Name
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. VoltCraft Electricals"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ color: '#e2e8f0', fontWeight: 600 }}>
                    Primary Category
                  </label>
                  <select
                    className="form-control"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ color: '#e2e8f0', fontWeight: 600 }}>
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    min="1"
                    required
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label" style={{ color: '#e2e8f0', fontWeight: 600 }}>
                Email Address
              </label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@email.com"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: '#e2e8f0', fontWeight: 600 }}>
                Password
              </label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                minLength={6}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: '#e2e8f0', fontWeight: 600 }}>
                Phone Number
              </label>
              <input
                type="tel"
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ color: '#e2e8f0', fontWeight: 600 }}>
                City
              </label>
              <input
                type="text"
                className="form-control"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Hyderabad"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-block"
              style={{
                marginTop: '16px',
                height: '48px',
                fontSize: '15px',
                fontWeight: 700,
                boxShadow: '0 4px 16px rgba(99, 102, 241, 0.4)'
              }}
            >
              {loading ? 'Creating Account...' : `Register as ${role === 'CUSTOMER' ? 'Customer' : 'Provider'}`}
            </button>
          </form>
        </div>

        <div style={{ textAlign: 'center', fontSize: '13px', color: '#94a3b8' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#818cf8', fontWeight: 700, textDecoration: 'none' }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
