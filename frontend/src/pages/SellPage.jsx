import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CONDITIONS } from '../utils/conditions.js';
import { validateListing } from '../utils/validation.js';

const EMPTY_FORM = { courseId: '', title: '', author: '', condition: '', price: '' };

function SellPage({ courses, onAddListing }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // One change handler for every input: it uses the input's name attribute.
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const foundErrors = validateListing(form);
    setErrors(foundErrors);
    setServerError('');
    if (Object.keys(foundErrors).length > 0) return;

    setSubmitting(true);
    try {
      const newId = await onAddListing({
        course_id: Number(form.courseId),
        title: form.title.trim(),
        author: form.author.trim(),
        book_condition: form.condition,
        price: Number(form.price),
      });
      navigate(`/books/${newId}`);
    } catch (err) {
      // The API said no (or couldn't be reached): show its message and keep the form filled in.
      setServerError(err.message);
      setSubmitting(false);
    }
  }

  // Props that connect an input to its error message for screen readers.
  function errorProps(name) {
    return {
      'aria-invalid': errors[name] ? 'true' : 'false',
      'aria-describedby': errors[name] ? `${name}-error` : undefined,
    };
  }

  function errorText(name) {
    return errors[name] ? <p className="error" id={`${name}-error`}>{errors[name]}</p> : null;
  }

  return (
    <section className="sell">
      <p className="eyebrow">List a book</p>
      <h1>Sell a Book</h1>
      <p className="lede">Tag it with the course so the right students find it.</p>

      <form className="form form-card" onSubmit={handleSubmit} noValidate>
        <div className="field span-2">
          <label htmlFor="courseId">Course</label>
          <select id="courseId" name="courseId" value={form.courseId} onChange={handleChange} {...errorProps('courseId')}>
            <option value="">Choose a course…</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>{course.code}: {course.title}</option>
            ))}
          </select>
          {errorText('courseId')}
        </div>

        <div className="field span-2">
          <label htmlFor="title">Book title</label>
          <input id="title" name="title" value={form.title} onChange={handleChange} {...errorProps('title')} />
          {errorText('title')}
        </div>

        <div className="field">
          <label htmlFor="author">Author</label>
          <input id="author" name="author" value={form.author} onChange={handleChange} {...errorProps('author')} />
          {errorText('author')}
        </div>

        <div className="field">
          <label htmlFor="price">Asking price ($)</label>
          <input id="price" name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} {...errorProps('price')} />
          {errorText('price')}
        </div>

        <fieldset className="field span-2 conditions" {...errorProps('condition')}>
          <legend>Condition</legend>
          <div className="condition-options">
            {CONDITIONS.map((condition) => (
              <label key={condition} className={form.condition === condition ? 'pill pill-checked' : 'pill'}>
                <input
                  type="radio"
                  name="condition"
                  value={condition}
                  checked={form.condition === condition}
                  onChange={handleChange}
                />
                {condition}
              </label>
            ))}
          </div>
          {errorText('condition')}
        </fieldset>

        {serverError && <p className="form-error span-2" role="alert">{serverError}</p>}

        <div className="form-actions span-2">
          <button type="button" className="btn btn-secondary" onClick={() => { setForm(EMPTY_FORM); setErrors({}); }}>
            Clear
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Posting…' : 'Post listing'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default SellPage;
