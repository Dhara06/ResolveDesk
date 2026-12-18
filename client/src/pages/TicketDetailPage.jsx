import { AlertCircle, ArrowLeft, MessageSquareText, Send, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PriorityBadge from '../components/PriorityBadge.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { ErrorState, LoadingState } from '../components/AsyncState.jsx';
import { useAuth } from '../context/useAuth.js';
import {
  createComment,
  fetchComments,
  fetchTicket,
  getApiErrorMessage,
  updateTicket,
} from '../services/tickets.js';
import { formatTicketDate } from '../utils/ticketPresentation.js';

const statuses = [
  ['open', 'Open'],
  ['in_progress', 'In progress'],
  ['resolved', 'Resolved'],
  ['closed', 'Closed'],
];
const priorities = [
  ['low', 'Low'],
  ['medium', 'Medium'],
  ['high', 'High'],
  ['urgent', 'Urgent'],
];

export default function TicketDetailPage() {
  const { ticketId } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [commentError, setCommentError] = useState('');
  const [notice, setNotice] = useState('');

  const loadTicket = useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    try {
      const currentTicket = await fetchTicket(ticketId);
      setTicket(currentTicket);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load this ticket.'));
    } finally {
      setIsLoading(false);
    }
  }, [ticketId]);

  useEffect(() => {
    let active = true;

    fetchTicket(ticketId)
      .then((currentTicket) => {
        if (active) setTicket(currentTicket);
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Could not load this ticket.'));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [ticketId]);

  const isTicketParticipant = ticket && (
    user.role === 'admin' ||
    (user.role === 'customer' && (ticket.customer?._id || ticket.customer) === (user._id || user.id)) ||
    (user.role === 'agent' && (ticket.assignedAgent?._id || ticket.assignedAgent) === (user._id || user.id))
  );

  const loadComments = useCallback(async () => {
    if (!isTicketParticipant) return;
    try {
      setComments(await fetchComments(ticketId));
    } catch (requestError) {
      setCommentError(getApiErrorMessage(requestError, 'Could not load comments.'));
    }
  }, [isTicketParticipant, ticketId]);

  useEffect(() => {
    if (!isTicketParticipant) return undefined;
    let active = true;

    fetchComments(ticketId)
      .then((currentComments) => {
        if (active) setComments(currentComments);
      })
      .catch((requestError) => {
        if (active) {
          setCommentError(getApiErrorMessage(requestError, 'Could not load comments.'));
        }
      });

    return () => {
      active = false;
    };
  }, [isTicketParticipant, ticketId]);

  async function saveUpdates(event) {
    event.preventDefault();
    if (!ticket || isSaving) return;
    const formData = new FormData(event.currentTarget);
    const updates = {
      status: formData.get('status'),
      priority: formData.get('priority'),
    };
    if (user.role === 'agent' && !ticket.assignedAgent) {
      updates.assignedAgent = user._id || user.id;
    }

    setIsSaving(true);
    setNotice('');
    setError('');
    try {
      const updatedTicket = await updateTicket(ticketId, updates);
      setTicket(updatedTicket);
      setNotice('Ticket updates saved.');
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not update this ticket.'));
    } finally {
      setIsSaving(false);
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    if (isSending || !message.trim()) {
      setCommentError('Enter a message before sending.');
      return;
    }
    setIsSending(true);
    setCommentError('');
    try {
      await createComment(ticketId, message.trim());
      setMessage('');
      await loadComments();
    } catch (requestError) {
      setCommentError(getApiErrorMessage(requestError, 'Could not send your comment.'));
    } finally {
      setIsSending(false);
    }
  }

  if (isLoading) return <LoadingState label="Loading ticket…" />;
  if (error && !ticket) return <ErrorState message={error} onRetry={loadTicket} />;
  if (!ticket) return null;

  const isStaff = user.role === 'agent' || user.role === 'admin';
  const assignedAgent = ticket.assignedAgent?.name || 'Unassigned';

  return (
    <div className="ticket-detail-page">
      <Link to="/dashboard" className="back-link"><ArrowLeft size={16} /> Back to tickets</Link>
      {error && <div className="dashboard-notice dashboard-notice-error" role="alert">{error}</div>}
      {notice && <div className="dashboard-notice" role="status">{notice}</div>}
      <section className="panel detail-main-panel">
        <div className="detail-title-row">
          <div>
            <span className="section-eyebrow">{ticket.category}</span>
            <h1>{ticket.title}</h1>
          </div>
          <StatusBadge status={ticket.status} />
        </div>
        <p className="ticket-description">{ticket.description}</p>
        <div className="ticket-meta-grid">
          <div><span>Priority</span><PriorityBadge priority={ticket.priority} /></div>
          <div><span>Created</span><strong>{formatTicketDate(ticket.createdAt)}</strong></div>
          <div><span>Customer</span><strong>{ticket.customer?.name || 'You'}</strong></div>
          <div><span>Assigned agent</span><strong>{assignedAgent}</strong></div>
        </div>
      </section>

      {isStaff && (
        <section className="panel ticket-update-panel">
          <div className="panel-heading">
            <div>
              <h2>Update ticket</h2>
              <p>Changes are saved to this request.</p>
            </div>
          </div>
          <form className="update-ticket-form" onSubmit={saveUpdates}>
            <label>
              Status
              <select name="status" defaultValue={ticket.status}>
                {statuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select>
            </label>
            <label>
              Priority
              <select name="priority" defaultValue={ticket.priority}>
                {priorities.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select>
            </label>
            {user.role === 'agent' && !ticket.assignedAgent && (
              <p className="assign-self-note"><ShieldCheck size={15} /> Saving will assign this unassigned ticket to you.</p>
            )}
            <button type="submit" className="primary-button compact-button" disabled={isSaving}>
              {isSaving ? 'Saving…' : 'Save updates'}
            </button>
          </form>
        </section>
      )}

      <section className="panel comments-panel">
        <div className="panel-heading">
          <div>
            <h2><MessageSquareText size={18} aria-hidden="true" /> Conversation</h2>
            <p>Updates and messages about this request.</p>
          </div>
        </div>
        {!isTicketParticipant ? (
          <div className="comment-access-note">
            <AlertCircle size={16} /> Comments are available to the ticket customer, assigned agent, and admins.
          </div>
        ) : commentError ? (
          <div className="inline-alert" role="alert"><AlertCircle size={16} />{commentError}</div>
        ) : comments.length === 0 ? (
          <div className="comments-empty">No messages yet. Start the conversation below.</div>
        ) : (
          <ol className="comment-list">
            {comments.map((comment) => (
              <li className="comment-item" key={comment._id || comment.id}>
                <span className="comment-avatar">{comment.author?.name?.slice(0, 1)?.toUpperCase() || 'U'}</span>
                <div className="comment-content">
                  <div className="comment-byline">
                    <strong>{comment.author?.name || 'ResolveDesk user'}</strong>
                    <span>{formatTicketDate(comment.createdAt)}</span>
                  </div>
                  <p>{comment.message}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
        {isTicketParticipant && (
          <form className="comment-form" onSubmit={submitComment}>
            <label className="visually-hidden" htmlFor="comment-message">Write a message</label>
            <textarea
              id="comment-message"
              rows={3}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Write a message…"
              maxLength={5000}
            />
            <div className="comment-form-footer">
              <span>{message.length}/5000</span>
              <button className="primary-button compact-button" type="submit" disabled={isSending || !message.trim()}>
                <Send size={15} aria-hidden="true" /> {isSending ? 'Sending…' : 'Send message'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
