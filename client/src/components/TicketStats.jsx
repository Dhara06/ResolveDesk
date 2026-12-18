import { CheckCircle2, Circle, Clock3, Layers3 } from 'lucide-react';
import { countTickets } from '../utils/ticketPresentation.js';

const cardMeta = [
  { key: 'total', label: 'Total tickets', Icon: Layers3, color: 'stat-indigo' },
  { key: 'open', label: 'Open', Icon: Circle, color: 'stat-blue' },
  { key: 'in_progress', label: 'In progress', Icon: Clock3, color: 'stat-amber' },
  { key: 'resolved', label: 'Resolved', Icon: CheckCircle2, color: 'stat-green' },
];

export default function TicketStats({ tickets }) {
  const counts = countTickets(tickets);

  return (
    <section className="stats-grid" aria-label="Ticket totals">
      {cardMeta.map(({ key, label, Icon, color }) => (
        <article className="stat-card" key={key}>
          <span className={`stat-icon ${color}`}><Icon size={17} aria-hidden="true" /></span>
          <div className="stat-copy">
            <span>{label}</span>
            <strong>{counts[key]}</strong>
          </div>
        </article>
      ))}
    </section>
  );
}
