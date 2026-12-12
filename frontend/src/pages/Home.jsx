import { useMemo, useState } from 'react';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import Hero from '../components/home/Hero.jsx';
import { CategoryGrid, CtaBanner, FeaturedCourses, SectionHeader, StatsBand, Testimonials } from '../components/home/HomeSections.jsx';
import PricingCards, { BillingToggle } from '../components/pricing/PricingCards.jsx';

export default function Home() {
  useDocumentTitle();
  const { user } = useAuth();
  const [billing, setBilling] = useState('monthly');
  const courses = useApi(() => api.courses.list({ limit: 50, sort: 'popular' }), []);
  const categories = useApi(() => api.categories.list(), []);

  const list = courses.data?.courses || [];

  const totals = useMemo(() => {
    if (!list.length) return null;
    const ratingWeight = list.reduce((s, c) => s + c.ratingCount, 0);
    return {
      learners: list.reduce((s, c) => s + c.studentsCount, 0),
      courses: list.length,
      lessons: list.reduce((s, c) => s + c.lessonCount, 0),
      avgRating: ratingWeight ? list.reduce((s, c) => s + c.rating * c.ratingCount, 0) / ratingWeight : 0,
    };
  }, [list]);

  const featured = list.filter((c) => c.isFeatured).slice(0, 6);
  const spotlight = featured[0] || list[0];

  return (
    <>
      <Hero spotlight={spotlight} totals={totals} />
      <StatsBand totals={totals} />
      <CategoryGrid categories={categories.data?.categories || []} />
      <FeaturedCourses courses={featured} loading={courses.loading} />
      <Testimonials />
      <section className="section section--white" id="pricing">
        <div className="container">
          <SectionHeader title="Simple pricing that grows with you" action={<BillingToggle value={billing} onChange={setBilling} />}>
            Start free. Upgrade when you want the whole catalog.
          </SectionHeader>
          <PricingCards billing={billing} />
        </div>
      </section>
      <CtaBanner signedIn={Boolean(user)} />
    </>
  );
}
