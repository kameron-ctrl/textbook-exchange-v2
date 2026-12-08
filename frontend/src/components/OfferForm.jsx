import { useState } from 'react';
import { validateOffer } from '../utils/validation.js';

function OfferForm({ askingPrice, onSubmit }) {
  const [form, setForm] = useState({ amount: String(askingPrice), message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSent(false);
  }

  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page
    const foundErrors = validateOffer(form);
    setErrors(foundErrors);
    setServerError('');
    setSent(false);
    if (Object.keys(foundErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit(Number(form.amount), form.message.trim());
      setForm({ ...form, message: '' });
      setSent(true);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="panel form" onSubmit={handleSubmit} noValidate>
      <h2>Make an offer</h2>

      <div className="field">
        <label htmlFor="amount">Your offer ($)</label>
        <input
          id="amount"
          name="amount"
          type="number"
          min="1"
          step="0.01"
          value={form.amount}
          onChange={handleChange}
          aria-invalid={errors.amount ? 'true' : 'false'}
          aria-describedby={errors.amount ? 'amount-error' : undefined}
        />
        {errors.amount && <p className="error" id="amount-error">{errors.amount}</p>}
      </div>

      <div className="field">
        <label htmlFor="message">Message to seller <span className="optional">(optional)</span></label>
        <textarea
          id="message"
          name="message"
          rows="3"
          placeholder="When and where can you meet?"
          value={form.message}
          onChange={handleChange}
          aria-invalid={errors.message ? 'true' : 'false'}
          aria-describedby={errors.message ? 'message-error' : undefined}
        />
        {errors.message && <p className="error" id="message-error">{errors.message}</p>}
      </div>

      {sent && <p className="success" role="status">Offer sent! Check My Offers for the seller&apos;s answer.</p>}
      {serverError && <p className="form-error" role="alert">{serverError}</p>}
      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Sending…' : 'Send offer'}
      </button>
    </form>
  );
}

export default OfferForm;
