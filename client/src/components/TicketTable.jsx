import { ArrowUpRight, Inbox } from 'lucide-react';
import { Link } from 'react-router-dom';
import PriorityBadge from './PriorityBadge.jsx';
import StatusBadge from './StatusBadge.jsx';
import { getTicketId } from '../services/tickets.js';
import { formatTicketDate } from '../utils/ticketPresentation.js';

function EmptyTickets({ message = 'No tickets match your filters.' }) {
  return (
    <div className="tickets-empty">
      <span className="empty-icon"><Inbox size={20} aria-hidden="true" /></span>
      <strong>Nothing here yet</strong>
      <p>{message}</p>
    </div>
  );
}

export default function TicketTable({ tickets, role, emptyMessage, renderAction }) {
  if (tickets.length === 0) return <EmptyTickets message={emptyMessage} />;

  return (
    <div className="ticket-table-wrap">
      <table className="ticket-table">
        <thead>
          <tr>
            <th scope="col">Ticket</th>
            {(role === 'agent' || role === 'admin') && <th scope="col">Customer</th>}
            {role === 'admin' && <th scope="col">Assigned to</th>}
            <th scope="col">Priority</th>
            <th scope="col">Status</th>
            <th scope="col">Created</th>
            {renderAction && <th scope="col"><span className="visually-hidden">Ticket action</span></th>}
            <th scope="col"><span className="visually-hidden">Open ticket</span></th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={getTicketId(ticket)}>
              <td>
                <Link className="ticket-title-link" to={`/dashboard/tickets/${getTicketId(ticket)}`}>
                  <span className="ticket-title">{ticket.title}</span>
                  <span className="ticket-category">{ticket.category}</span>
                </Link>
              </td>
              {(role === 'agent' || role === 'admin') && (
                <td>{ticket.customer?.name || 'Customer'}</td>
              )}
              {role === 'admin' && <td>{ticket.assignedAgent?.name || 'Unassigned'}</td>}
              <td><PriorityBadge priority={ticket.priority} /></td>
              <td><StatusBadge status={ticket.status} /></td>
              <td className="ticket-date">{formatTicketDate(ticket.createdAt)}</td>
              {renderAction && <td>{renderAction(ticket)}</td>}
              <td>
                <Link
                  className="ticket-open-link"
                  to={`/dashboard/tickets/${getTicketId(ticket)}`}
                  aria-label={`Open ticket: ${ticket.title}`}
                >
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
