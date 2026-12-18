import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import Brand from './Brand.jsx';

const highlights = [
  'Every request, in one clear place',
  'A team that keeps you in the loop',
  'Support that moves things forward',
];
const currentYear = new Date().getFullYear();

export default function AuthLayout({ children }) {
  return (
    <main className="auth-shell">
      <section className="auth-promo" aria-label="ResolveDesk">
        <div className="promo-inner">
          <Brand />
          <div className="promo-content">
            <span className="eyebrow"><span className="eyebrow-dot" /> SUPPORT, SIMPLIFIED</span>
            <h2>Make every support moment count.</h2>
            <p>
              Keep requests organized, conversations clear, and your team focused on what matters.
            </p>
            <ul className="promo-list">
              {highlights.map((highlight) => (
                <li key={highlight}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
          <div className="promo-footer">
            <span>Thoughtful support starts here.</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </div>
        </div>
        <div className="promo-orb promo-orb-one" aria-hidden="true" />
        <div className="promo-orb promo-orb-two" aria-hidden="true" />
        <div className="promo-grid" aria-hidden="true" />
      </section>
      <section className="auth-panel">
        <div className="mobile-brand"><Brand compact /></div>
        <div className="auth-content">{children}</div>
        <footer className="auth-footer">
          <span>© {currentYear} ResolveDesk</span>
          <span>Here to help you move forward.</span>
        </footer>
      </section>
    </main>
  );
}
