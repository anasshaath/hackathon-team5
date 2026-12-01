import type { ReactNode } from 'react';
import { SiteHeader } from './layout/SiteHeader';
import { SiteFooter } from './layout/SiteFooter';
import { pageWrap } from './layout/page-layout';
import { usePageMeta } from './layout/usePageMeta';

export function PageShell({ title, children }: { title: string; children: ReactNode }) {
  usePageMeta(`${title} · UPORA`);
  return <><SiteHeader /><main id="main" className={`${pageWrap} min-h-[70vh] pb-16 pt-28 sm:pt-36`}><h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1><div className="lms-content">{children}</div></main><SiteFooter /></>;
}
