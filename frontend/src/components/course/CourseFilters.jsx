import { CategoryIcon } from '../ui/Icon.jsx';

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
export const PRICE_OPTIONS = [
  { value: '', label: 'All prices' },
  { value: 'free', label: 'Free' },
  { value: 'paid', label: 'Paid' },
];

function toggle(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export default function CourseFilters({ categories = [], filters, onChange, onReset }) {
  const activeCount = filters.category.length + filters.level.length + (filters.price ? 1 : 0);
  return (
    <div className="filters">
      <div className="filters__head">
        <h2>Filters</h2>
        {activeCount > 0 && (
          <button className="link-btn" onClick={onReset}>Clear all</button>
        )}
      </div>

      <fieldset className="filters__group">
        <legend>Category</legend>
        {categories.map((c) => (
          <label key={c.slug} className="check">
            <input
              type="checkbox"
              checked={filters.category.includes(c.slug)}
              onChange={() => onChange({ category: toggle(filters.category, c.slug) })}
            />
            <span className="check__box" aria-hidden="true" />
            <span className="check__icon" style={{ color: c.color }}>
              <CategoryIcon name={c.icon} size={15} />
            </span>
            <span className="check__label">{c.name}</span>
            <span className="check__count">{c.course_count}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filters__group">
        <legend>Difficulty</legend>
        {LEVELS.map((level) => (
          <label key={level} className="check">
            <input
              type="checkbox"
              checked={filters.level.includes(level)}
              onChange={() => onChange({ level: toggle(filters.level, level) })}
            />
            <span className="check__box" aria-hidden="true" />
            <span className={`level-dot level--${level.toLowerCase()}`} aria-hidden="true" />
            <span className="check__label">{level}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="filters__group">
        <legend>Price</legend>
        {PRICE_OPTIONS.map((p) => (
          <label key={p.value || 'all'} className="check check--radio">
            <input type="radio" name="price" checked={filters.price === p.value} onChange={() => onChange({ price: p.value })} />
            <span className="check__box" aria-hidden="true" />
            <span className="check__label">{p.label}</span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
