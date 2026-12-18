import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useState } from 'react';
import { createTicket, getApiErrorMessage } from '../services/tickets.js';

const initialForm = { title: '', description: '', category: '', priority: 'medium' };

export default function TicketForm({ onClose, onCreated }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    setError('');
    setSuccess('');

    if (!form.title.trim() || !form.description.trim() || !form.category.trim()) {
      setError('Complete the title, description, and category before submitting.');
      return;
    }

    setIsSubmitting(true);
    try {
      await createTicket({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        priority: form.priority,
      });
      setForm(initialForm);
      setSuccess('Your support request has been created.');
      await onCreated();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'We could not create your ticket. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="ticket-modal" role="dialog" aria-modal="true" aria-labelledby="create-ticket-title">
        <div className="modal-heading">
          <div>
            <span className="section-eyebrow">CUSTOMER SUPPORT</span>
            <h2 id="create-ticket-title">Create a request</h2>
            <p>Tell us what you need help with. Our team will take it from here.</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close form">
            <X size={19} />
          </button>
        </div>
        <form className="ticket-form" onSubmit={handleSubmit}>
          <label>
            Title
            <input name="title" value={form.title} onChange={updateField} maxLength={140} required />
          </label>
          <label>
            Description
            <textarea name="description" rows={5} value={form.description} onChange={updateField} required />
          </label>
          <label>
            Category
            <input name="category" value={form.category} onChange={updateField} maxLength={80} placeholder="e.g. Billing, technical issue" required />
          </label>
          <label>
            Priority
            <select name="priority" value={form.priority} onChange={updateField}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </label>
          {error && <div className="inline-alert" role="alert"><AlertCircle size={16} />{error}</div>}
          {success && <div className="inline-success" role="status"><CheckCircle2 size={16} />{success}</div>}
          <div className="modal-actions">
            <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button compact-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting…' : 'Submit request'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
