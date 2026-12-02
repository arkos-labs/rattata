import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

interface PageShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** Remonte en haut à chaque page et met à jour le titre / la meta description. */
export function PageShell({ title, description, children }: PageShellProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', description);
  }, [title, description]);

  return <>{children}</>;
}
