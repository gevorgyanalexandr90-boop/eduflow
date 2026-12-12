import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | EduFlow` : 'EduFlow — Learn Skills. Build Your Future.';
  }, [title]);
}
