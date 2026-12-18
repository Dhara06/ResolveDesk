const dateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

export function formatTicketDate(date) {
  return date ? dateFormatter.format(new Date(date)) : '—';
}

export function countTickets(tickets = []) {
  return tickets.reduce(
    (counts, ticket) => {
      counts.total += 1;
      if (ticket.status in counts) counts[ticket.status] += 1;
      return counts;
    },
    { total: 0, open: 0, in_progress: 0, resolved: 0 },
  );
}
