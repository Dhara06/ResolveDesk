import { ArrowRight, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout.jsx';
import PasswordField from '../components/PasswordField.jsx';
import { useAuth } from '../context/useAuth.js';

function getLoginError(error) {
  if (!error.response) return 'Unable to reach ResolveDesk. Check your connection and try again.';
  if (error.response.status === 401) return 'The email or password you entered is incorrect.';
  return error.response.data?.message || 'We could not sign you in. Please try again.';
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.notice;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    setEmailError('');
    setFormError('');

    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    if (!password) {
      setFormError('Enter your password to continue.');
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: normalizedEmail, password });
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (error) {
      setFormError(getLoginError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <div className="form-heading">
        <span className="form-kicker"><LockKeyhole size={15} /> YOUR WORKSPACE</span>
        <h1>Welcome back</h1>
        <p>Sign in to manage your support requests and stay up to date.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {notice && <div className="form-success" role="status">{notice}</div>}
        <div className="form-field">
          <label htmlFor="email">Email address</label>
          <div className={`input-wrap${emailError ? ' input-wrap-error' : ''}`}>
            <Mail className="input-icon" size={18} aria-hidden="true" />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? 'email-error' : undefined}
              required
            />
          </div>
          {emailError && <span className="field-error" id="email-error">{emailError}</span>}
        </div>

        <PasswordField
          id="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
        />

        <div className="form-options">
          <span className="secure-note"><ShieldCheck size={15} /> Secure sign-in</span>
          <button
            className="text-button"
            type="button"
            onClick={() => setFormError('Password reset is not available yet. Please contact your support administrator.')}
          >
            Forgot password?
          </button>
        </div>

        {formError && <div className="form-alert" role="alert">{formError}</div>}

        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <><span className="button-spinner" aria-hidden="true" /> Signing in…</>
          ) : (
            <>Sign in <ArrowRight size={17} aria-hidden="true" /></>
          )}
        </button>
      </form>

      <p className="form-switch">
        New to ResolveDesk? <Link to="/register">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
