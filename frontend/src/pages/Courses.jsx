import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import CourseCard, { CourseCardSkeleton } from '../components/course/CourseCard.jsx';
import CourseFilters from '../components/course/CourseFilters.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { Pagination } from '../components/ui/Misc.jsx';
import Button from '../components/ui/Button.jsx';

const SORTS = [
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

const split = (v) => (v ? v.split(',').filter(Boolean) : []);

export default function Courses() {
  useDocumentTitle('Courses');
  const [params, setParams] = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filters = {
    search: params.get('search') || '',
    category: split(params.get('category')),
    level: split(params.get('level')),
    price: params.get('price') || '',
    sort: params.get('sort') || 'popular',
    page: Number(params.get('page')) || 1,
  };

  // Search box is local state so typing stays snappy; the URL updates after a short pause.
  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, 350);
  useEffect(() => setSearchInput(filters.search), [filters.search]);
  useEffect(() => {
    if (debouncedSearch !== filters.search) update({ search: debouncedSearch });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  function update(changes, { resetPage = true } = {}) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      const v = Array.isArray(value) ? value.join(',') : value;
      if (v && !(key === 'sort' && v === 'popular')) next.set(key, v);
      else next.delete(key);
    }
    if (resetPage && !('page' in changes)) next.delete('page');
    setParams(next, { replace: 'search' in changes });
  }

  const resetFilters = () => {
    setSearchInput('');
    setParams(new URLSearchParams());
  };

  const categories = useApi(() => api.categories.list(), []);
  const query = params.toString();
  const { data, loading, error, reload } = useApi(
    () => api.courses.list({ ...filters, limit: 9 }),
    [query]
  );

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  const total = data?.pagination.total ?? 0;
  const catList = categories.data?.categories || [];
  const chips = [
    ...filters.category.map((slug) => ({ key: `c-${slug}`, label: catList.find((c) => c.slug === slug)?.name || slug, remove: () => update({ category: filters.category.filter((s) => s !== slug) }) })),
    ...filters.level.map((l) => ({ key: `l-${l}`, label: l, remove: () => update({ level: filters.level.filter((x) => x !== l) }) })),
    ...(filters.price ? [{ key: 'price', label: filters.price === 'free' ? 'Free' : 'Paid', remove: () => update({ price: '' }) }] : []),
  ];

  return (
    <div className="courses-page">
      <section className="page-hero">
        <div className="container">
          <h1>Find your next course</h1>
          <p>Browse {catList.reduce((s, c) => s + c.course_count, 0) || 'our'} courses across {catList.length || 'every'} categories. Filter by topic, level and price.</p>
          <div className="search-bar">
            <Search size={20} aria-hidden="true" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title, skill or instructor"
              aria-label="Search courses"
            />
            {searchInput && (
              <button className="icon-btn" onClick={() => setSearchInput('')} aria-label="Clear search"><X size={18} /></button>
            )}
          </div>
        </div>
      </section>

      <div className="container courses-layout">
        <aside className={`courses-layout__filters ${drawerOpen ? 'is-open' : ''}`} aria-label="Course filters">
          <div className="drawer-head">
            <h2>Filters</h2>
            <button className="icon-btn" onClick={() => setDrawerOpen(false)} aria-label="Close filters"><X size={20} /></button>
          </div>
          <CourseFilters categories={catList} filters={filters} onChange={update} onReset={resetFilters} />
          <div className="drawer-foot">
            <Button block onClick={() => setDrawerOpen(false)}>Show {total} results</Button>
          </div>
        </aside>
        {drawerOpen && <div className="scrim" onClick={() => setDrawerOpen(false)} />}

        <section className="courses-layout__results" aria-live="polite">
          <div className="results-bar">
            <p>
              {loading ? 'Searching…' : <><strong>{total}</strong> {total === 1 ? 'course' : 'courses'}{filters.search && <> for “{filters.search}”</>}</>}
            </p>
            <div className="results-bar__controls">
              <Button variant="secondary" size="sm" icon={SlidersHorizontal} className="filters-trigger" onClick={() => setDrawerOpen(true)}>
                Filters{chips.length ? ` (${chips.length})` : ''}
              </Button>
              <label className="sort-select">
                <span>Sort by</span>
                <select value={filters.sort} onChange={(e) => update({ sort: e.target.value })}>
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </label>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="chips">
              {chips.map((c) => (
                <button key={c.key} className="chip" onClick={c.remove}>
                  {c.label} <X size={14} aria-label={`Remove ${c.label} filter`} />
                </button>
              ))}
              <button className="link-btn" onClick={resetFilters}>Clear all</button>
            </div>
          )}

          {error ? (
            <ErrorState error={error} onRetry={reload} />
          ) : loading && !data ? (
            <div className="course-grid course-grid--3">{[0, 1, 2, 3, 4, 5].map((i) => <CourseCardSkeleton key={i} />)}</div>
          ) : data.courses.length === 0 ? (
            <EmptyState icon={SearchX} title="No courses match these filters" action={<Button variant="secondary" onClick={resetFilters}>Clear search and filters</Button>}>
              Try a broader search term or remove a filter.
            </EmptyState>
          ) : (
            <>
              <div className={`course-grid course-grid--3 ${loading ? 'is-refreshing' : ''}`}>
                {data.courses.map((c) => <CourseCard key={c.id} course={c} />)}
              </div>
              <Pagination
                page={data.pagination.page}
                pages={data.pagination.pages}
                onChange={(p) => {
                  update({ page: p > 1 ? String(p) : '' }, { resetPage: false });
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
