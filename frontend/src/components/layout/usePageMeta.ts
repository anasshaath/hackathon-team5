import { useEffect } from "react";

/** Sets the browser tab title for a page and starts it at the top (BrowserRouter keeps the old scroll position). */
export function usePageMeta(title: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, [title]);
}
