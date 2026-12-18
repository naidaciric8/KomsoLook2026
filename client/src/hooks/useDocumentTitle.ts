import { useEffect } from 'react';

/** Updates the browser tab title whenever the page (or the title) changes. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Komšolook`;
  }, [title]);
}
