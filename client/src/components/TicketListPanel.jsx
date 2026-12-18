import { useMemo, useState } from 'react';
import TicketFilters from './TicketFilters.jsx';
import TicketTable from './TicketTable.jsx';

export default function TicketListPanel({
  tickets,
  role,
  title = 'Recent tickets',
  emptyMessage,
  renderAction,
}) {
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const filteredTickets = useMemo(
    () => tickets.filter((ticket) => (
      (status === 'all' || ticket.status === status) &&
      (priority === 'all' || ticket.priority === priority)
    )),
    [tickets, status, priority],
  );

  return (
    <section className="panel ticket-panel">
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          <p>{filteredTickets.length} {filteredTickets.length === 1 ? 'ticket' : 'tickets'}</p>
        </div>
        <TicketFilters
          status={status}
          priority={priority}
          onStatusChange={setStatus}
          onPriorityChange={setPriority}
        />
      </div>
      <TicketTable
        tickets={filteredTickets}
        role={role}
        emptyMessage={emptyMessage}
        renderAction={renderAction}
      />
    </section>
  );
}
