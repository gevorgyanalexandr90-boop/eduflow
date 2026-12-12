import { Compass } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <section className="not-found container">
      <span className="not-found__code" aria-hidden="true">404</span>
      <h1>This page doesn't exist</h1>
      <p>The link may be broken or the page may have moved. Head back home or browse the course catalog.</p>
      <div className="not-found__actions">
        <Button to="/">Go to homepage</Button>
        <Button variant="secondary" icon={Compass} to="/courses">Browse courses</Button>
      </div>
    </section>
  );
}
