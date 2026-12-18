import { api } from './api.js';

export async function fetchTickets() {
  const { data } = await api.get('/tickets');
  return data.tickets;
}

export async function fetchTicket(ticketId) {
  const { data } = await api.get(`/tickets/${ticketId}`);
  return data.ticket;
}

export async function createTicket(ticket) {
  const { data } = await api.post('/tickets', ticket);
  return data.ticket;
}

export async function updateTicket(ticketId, updates) {
  const { data } = await api.patch(`/tickets/${ticketId}`, updates);
  return data.ticket;
}

export async function fetchComments(ticketId) {
  const { data } = await api.get(`/tickets/${ticketId}/comments`);
  return data.comments;
}

export async function createComment(ticketId, message) {
  const { data } = await api.post(`/tickets/${ticketId}/comments`, { message });
  return data.comment;
}

export function getApiErrorMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}

export function getTicketId(ticket) {
  return ticket?._id || ticket?.id;
}
