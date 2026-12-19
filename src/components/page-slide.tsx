import { ViewTransition } from "react";

const SLIDE = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" };

/**
 * Wrap a page's content so it slides when you navigate with a <Link transitionTypes>:
 * "nav-forward" (into a session) slides left, "nav-back" slides right. Other navigations
 * (browser back, refreshes) don't animate. Goes in each page.tsx, not the layout.
 */
export function PageSlide({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={SLIDE} exit={SLIDE} default="none">
      {children}
    </ViewTransition>
  );
}
