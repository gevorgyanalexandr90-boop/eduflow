import { useState } from 'react';
import { MessageSquareQuote } from 'lucide-react';
import { Avatar, StarRating } from '../ui/Misc.jsx';
import { Textarea } from '../ui/Field.jsx';
import Button from '../ui/Button.jsx';
import { EmptyState } from '../ui/Feedback.jsx';
import { formatCompact, timeAgo } from '../../utils/format.js';

export function RatingSummary({ rating, ratingCount, breakdown = [] }) {
  return (
    <div className="rating-summary">
      <div className="rating-summary__score">
        <strong>{Number(rating).toFixed(1)}</strong>
        <StarRating value={rating} size={18} />
        <span>{formatCompact(ratingCount)} ratings</span>
      </div>
      <ul className="rating-summary__bars">
        {breakdown.map((b) => (
          <li key={b.stars}>
            <span>{b.stars} star</span>
            <span className="rating-summary__track"><span style={{ width: `${b.percent}%` }} /></span>
            <span className="rating-summary__pct">{b.percent}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ReviewList({ reviews = [] }) {
  if (!reviews.length) {
    return (
      <EmptyState icon={MessageSquareQuote} title="No reviews yet">
        Learners who enroll can share what they thought of this course.
      </EmptyState>
    );
  }
  return (
    <ul className="review-list">
      {reviews.map((r) => (
        <li key={r.id} className="review">
          <Avatar name={r.author.name} color={r.author.avatarColor} size={40} />
          <div>
            <div className="review__head">
              <strong>{r.author.name}</strong>
              <span className="text-faint">{timeAgo(r.createdAt)}</span>
            </div>
            <StarRating value={r.rating} size={14} />
            <p>{r.comment}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ReviewForm({ existing, onSubmit }) {
  const [rating, setRating] = useState(existing?.rating || 0);
  const [comment, setComment] = useState(existing?.comment || '');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const next = {};
    if (!rating) next.rating = 'Choose a star rating';
    if (comment.trim().length < 10) next.comment = 'Write at least 10 characters so others know what you thought';
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await onSubmit({ rating, comment: comment.trim() });
    } catch (err) {
      setErrors(err.errors || { comment: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit} noValidate>
      <h3>{existing ? 'Update your review' : 'Rate this course'}</h3>
      <div className="field">
        <StarRating value={rating} onChange={setRating} size={26} />
        {errors.rating && <p className="field__error" role="alert">{errors.rating}</p>}
      </div>
      <Textarea
        label="Your review"
        placeholder="What did you like? What could be better?"
        value={comment}
        maxLength={1000}
        onChange={(e) => setComment(e.target.value)}
        error={errors.comment}
        hint={`${comment.length}/1000`}
      />
      <Button type="submit" loading={saving}>{existing ? 'Update review' : 'Post review'}</Button>
    </form>
  );
}
