import { Filter } from 'lucide-react';

export default function TicketFilters({ status, priority, onStatusChange, onPriorityChange }) {
  return (
    <div className="ticket-filters" aria-label="Filter tickets">
      <span className="filter-label"><Filter size={14} aria-hidden="true" /> Filter</span>
      <label className="visually-hidden" htmlFor="status-filter">Filter by status</label>
      <select id="status-filter" value={status} onChange={(event) => onStatusChange(event.target.value)}>
        <option value="all">All statuses</option>
        <option value="open">Open</option>
        <option value="in_progress">In progress</option>
        <option value="resolved">Resolved</option>
        <option value="closed">Closed</option>
      </select>
      <label className="visually-hidden" htmlFor="priority-filter">Filter by priority</label>
      <select id="priority-filter" value={priority} onChange={(event) => onPriorityChange(event.target.value)}>
        <option value="all">All priorities</option>
        <option value="low">Low priority</option>
        <option value="medium">Medium priority</option>
        <option value="high">High priority</option>
        <option value="urgent">Urgent</option>
      </select>
    </div>
  );
}
