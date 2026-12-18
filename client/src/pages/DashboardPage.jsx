import { useCallback, useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';
import { fetchTickets, getApiErrorMessage, updateTicket } from '../services/tickets.js';
import TicketStats from '../components/TicketStats.jsx';
import { countTickets } from '../utils/ticketPresentation.js';
import TicketListPanel from '../components/TicketListPanel.jsx';
import TicketForm from '../components/TicketForm.jsx';
import { ErrorState, LoadingState } from '../components/AsyncState.jsx';

function useTicketList() {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setError('');
    setIsLoading(true);
    try {
      setTickets(await fetchTickets());
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not load tickets. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetchTickets()
      .then((nextTickets) => {
        if (active) setTickets(nextTickets);
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Could not load tickets. Please try again.'));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { tickets, isLoading, error, reload };
}

function DashboardIntro({ title, description, userName }) {
  return (
    <div className="dashboard-intro-row">
      <div>
        <span className="section-eyebrow">YOUR RESOLVEDESK</span>
        <h1>{title}, {userName?.split(' ')[0] || 'there'}</h1>
        <p>{description}</p>
      </div>
    </div>
  );
}

function CustomerDashboard({ user }) {
  const { tickets, isLoading, error, reload } = useTicketList();
  const location = useLocation();
  const navigate = useNavigate();
  const [isCreateOpenLocally, setIsCreateOpenLocally] = useState(false);
  const isCreateOpen = isCreateOpenLocally || Boolean(location.state?.openCreateTicket);
  const [notice, setNotice] = useState('');

  function closeCreateForm() {
    setIsCreateOpenLocally(false);
    if (location.state?.openCreateTicket) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }

  async function handleCreated() {
    setNotice('Your support request was created successfully.');
    await reload();
  }

  return (
    <>
      <DashboardIntro
        title="Welcome"
        userName={user.name}
        description="Keep an eye on your support requests and stay connected with our team."
      />
      <div className="dashboard-action-row">
        <span className="dashboard-caption">A clear view of every conversation.</span>
        <button className="primary-button compact-button" onClick={() => setIsCreateOpenLocally(true)}>
          <span aria-hidden="true">+</span> Create ticket
        </button>
      </div>
      {notice && <div className="dashboard-notice" role="status">{notice}</div>}
      {isLoading ? <LoadingState /> : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <TicketStats tickets={tickets} />
          <TicketListPanel
            tickets={tickets}
            role="customer"
            title="Recent tickets"
            emptyMessage="Create your first request and it will appear here."
          />
        </>
      )}
      {isCreateOpen && (
        <TicketForm
          onClose={closeCreateForm}
          onCreated={handleCreated}
        />
      )}
    </>
  );
}

function StaffDashboard({ user, isAdmin }) {
  const { tickets, isLoading, error, reload } = useTicketList();
  const [assigningId, setAssigningId] = useState('');
  const [actionError, setActionError] = useState('');
  const counts = countTickets(tickets);

  async function assignToSelf(ticket) {
    const ticketId = ticket._id || ticket.id;
    setAssigningId(ticketId);
    setActionError('');
    try {
      await updateTicket(ticketId, { assignedAgent: user._id || user.id });
      await reload();
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError, 'Could not assign this ticket.'));
    } finally {
      setAssigningId('');
    }
  }

  return (
    <>
      <DashboardIntro
        title={isAdmin ? 'Overview' : 'Welcome'}
        userName={user.name}
        description={isAdmin
          ? 'A live overview of tickets across your support workspace.'
          : 'Review your assigned work and pick up unassigned requests.'}
      />
      {isLoading ? <LoadingState /> : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <TicketStats tickets={tickets} />
          {actionError && <div className="dashboard-notice dashboard-notice-error" role="alert">{actionError}</div>}
          <TicketListPanel
            tickets={tickets}
            role={isAdmin ? 'admin' : 'agent'}
            title={isAdmin ? 'All tickets' : 'Visible tickets'}
            emptyMessage={isAdmin ? 'There are no tickets to review yet.' : 'No tickets are available in your queue.'}
            renderAction={!isAdmin ? (ticket) => {
              if (ticket.assignedAgent) return null;
              const ticketId = ticket._id || ticket.id;
              return (
                <button
                  type="button"
                  className="assign-button"
                  disabled={assigningId === ticketId}
                  onClick={() => assignToSelf(ticket)}
                >
                  {assigningId === ticketId ? 'Assigning…' : 'Assign to me'}
                </button>
              );
            } : undefined}
          />
          <div className="staff-summary" aria-label="Ticket status summary">
            <span>{counts.open} open</span>
            <span>{counts.in_progress} in progress</span>
            <span>{counts.resolved} resolved</span>
          </div>
        </>
      )}
    </>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();

  if (user?.role === 'customer') return <CustomerDashboard user={user} />;
  if (user?.role === 'agent') return <StaffDashboard user={user} isAdmin={false} />;
  if (user?.role === 'admin') return <StaffDashboard user={user} isAdmin />;
  return <Navigate to="/login" replace />;
}
