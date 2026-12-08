import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { AuthContext } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      if (isRegister) {
        await api.post('/auth/register', { name, email, password, phone });
        setMessage('Account created! Please log in with your email and password.');
        setIsRegister(false);
        setPassword('');
      } else {
        const res = await api.post('/auth/login', { email, password });
        const { token, customer } = res.data;
        login(token, customer);
        navigate(customer.role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card form-card">
      <h1>{isRegister ? 'Create Account' : 'Sign In to SwiftParcel'}</h1>
      <p className="subtitle">
        {isRegister
          ? 'Register a customer account to book and track parcels.'
          : 'Enter your email and password to manage your parcels.'}
      </p>

      {error && <p className="alert error">{error}</p>}
      {message && <p className="alert success">{message}</p>}

      <form onSubmit={handleSubmit} className="form">
        {isRegister && (
          <>
            <label className="field">
              <span>Full Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Patel"
                required
              />
            </label>
            <label className="field">
              <span>Phone</span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
              />
            </label>
          </>
        )}

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </label>

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
        </button>
      </form>

      <div className="form-switch">
        <button
          type="button"
          className="btn-link"
          onClick={() => {
            setIsRegister((prev) => !prev);
            setError('');
            setMessage('');
          }}
        >
          {isRegister ? 'Already have an account? Login' : 'New customer? Register here'}
        </button>
      </div>
    </section>
  );
}
