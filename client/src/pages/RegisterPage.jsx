import { ArrowRight, Mail, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { api } from '../services/api.js';

function getRegistrationError(error) {
  if (!error.response) return 'Unable to reach ResolveDesk. Check your connection and try again.';
  return error.response.data?.message || 'We could not create your account. Please try again.';
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    setFieldError('');
    setFormError('');

    if (!name.trim()) {
      setFieldError('Enter your full name.');
      return;
    }
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setFieldError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setFieldError('Your password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setFieldError('Your passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/auth/register', { name: name.trim(), email: normalizedEmail, password });
      navigate('/login', {
        replace: true,
        state: { notice: 'Your account is ready. Sign in to continue.' },
      });
    } catch (error) {
      setFormError(getRegistrationError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="form-heading">
        <span className="form-kicker"><UserRound size={15} /> GET STARTED</span>
        <h1>Create your account</h1>
        <p>Set up your customer account to keep your support requests in one place.</p>
      </div>

      <form className="auth-form register-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="name">Full name</label>
          <div className="input-wrap">
            <UserRound className="input-icon" size={18} aria-hidden="true" />
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="email">Email address</label>
          <div className="input-wrap">
            <Mail className="input-icon" size={18} aria-hidden="true" />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
        </div>

        <PasswordField
          id="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          hint="Use at least 8 characters."
        />

        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          autoComplete="new-password"
        />

        {fieldError && <div className="form-alert" role="alert">{fieldError}</div>}
        {formError && <div className="form-alert" role="alert">{formError}</div>}

        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <><span className="button-spinner" aria-hidden="true" /> Creating account…</>
          ) : (
            <>Create account <ArrowRight size={17} aria-hidden="true" /></>
          )}
        </button>
        <p className="terms-note">By continuing, you agree to use ResolveDesk responsibly.</p>
      </form>

      <p className="form-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
