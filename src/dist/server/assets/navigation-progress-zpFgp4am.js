import { Outlet, useRouter, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Y as cn } from "./auth-HUkcmkAF.js";
import { jsx } from "react/jsx-runtime";
// src/components/kit/reveal.ts
/**
* Brings in each `reveal` element of the page as it scrolls into view. `PageOutlet` calls it, so every layout
* does.
*
* It hides each one that starts below the screen, and shows it once its top is a tenth of the screen above the
* bottom edge. Elements that come into view together show one after another. Once the page is scrolled to its
* end, it shows every element still hidden, since one near the end may never get that far up.
* The server, a page without script, a printed page and a visitor who asks for less motion see every element:
* the stylesheet hides one only on a screen while motion is allowed, and this hides none already on screen.
*/
function useReveal() {
	const page = useRouterState({ select: (s) => s.resolvedLocation?.pathname });
	useEffect(() => {
		const show = (targets) => targets.forEach((target, index) => {
			if (!(target instanceof HTMLElement)) return;
			target.style.animationDelay = `${Math.min(index, 5) * 100}ms`;
			target.dataset.reveal = "shown";
			observer.unobserve(target);
		});
		const observer = new IntersectionObserver((entries) => show(entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target)), { rootMargin: "0px 0px -10% 0px" });
		const showRestAtEnd = () => {
			if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 1) return;
			show([...document.querySelectorAll("[data-reveal=\"hidden\"]")]);
		};
		for (const element of document.querySelectorAll(".reveal")) {
			if (!(element instanceof HTMLElement)) continue;
			if (element.getBoundingClientRect().top < window.innerHeight) continue;
			element.dataset.reveal = "hidden";
			observer.observe(element);
		}
		window.addEventListener("scroll", showRestAtEnd, { passive: true });
		return () => {
			observer.disconnect();
			window.removeEventListener("scroll", showRestAtEnd);
		};
	}, [page]);
}
// src/components/kit/navigation-progress.tsx
var REVEAL_MS = 150;
var MIN_SHOWN_MS = 300;
/**
* True while the current page reloads for a new search, filter or page of rows.
* A list dims its results on it. A click to another page is not one: the layout shows that.
*
* A new search counts only when it changes what a loader reads, as its route's `loaderDeps` say.
* So opening a record in a drawer does not dim the list. A reload after a save still does.
*/
function usePageReload() {
	const router = useRouter();
	const readKey = (location) => router.matchRoutes(location).map((match) => match.id).join();
	return useRouterState({ select: (s) => s.isLoading && s.resolvedLocation !== void 0 && s.location.pathname === s.resolvedLocation.pathname && (s.location.href === s.resolvedLocation.href || readKey(s.location) !== readKey(s.resolvedLocation)) });
}
/**
* Whether a change of path is loading, and whether its loading state is on screen.
*
* It shows once the load has taken a moment, and stays at least `MIN_SHOWN_MS`.
*/
function usePageChange() {
	const loading = useRouterState({ select: (s) => s.isLoading && s.resolvedLocation !== void 0 && s.location.pathname !== s.resolvedLocation.pathname });
	const [shownAt, setShownAt] = useState(null);
	useEffect(() => {
		if (loading) {
			if (shownAt !== null) return;
			const timer = setTimeout(() => setShownAt(Date.now()), REVEAL_MS);
			return () => clearTimeout(timer);
		}
		if (shownAt === null) return;
		const timer = setTimeout(() => setShownAt(null), shownAt + MIN_SHOWN_MS - Date.now());
		return () => clearTimeout(timer);
	}, [loading, shownAt]);
	return {
		loading,
		shown: shownAt !== null
	};
}
/** A thin bar at the top of the window while the next page loads. A layout renders it once. */
function NavigationProgress({ className }) {
	if (!usePageChange().shown) return null;
	return /* @__PURE__ */ jsx("div", {
		"data-kit": "navigation-progress",
		role: "progressbar",
		"aria-label": "Loading page",
		className: cn("fixed inset-x-0 top-0 z-50 h-0.5 motion-safe:animate-in motion-safe:fade-in", className),
		children: /* @__PURE__ */ jsx("div", { className: "size-full bg-primary motion-safe:animate-pulse" })
	});
}
/**
* A layout's `<Outlet />`. While the next page loads, the old page stays and dims a little.
*
* The dim ends as soon as the page is ready, so a loaded page is never dimmed.
* A slow page swaps in its route's `pendingComponent` after the route's `pendingMs`.
* The skeleton is not dimmed: the router marks its match `pending` while it shows.
* Same-page changes (search, filters, paging) do not dim, so a filter bar stays as it is.
* The wrapper takes no box, so the page stays a direct child of the layout's flex column.
* Each page's `reveal` elements rise in as they scroll into view.
*/
function PageOutlet() {
	useReveal();
	const { loading, shown } = usePageChange();
	const skeleton = useRouterState({ select: (s) => s.matches.some((m) => m.status === "pending") });
	return /* @__PURE__ */ jsx("div", {
		"data-kit": "page-outlet",
		"data-loading": loading && shown && !skeleton || void 0,
		className: "contents *:transition-opacity *:duration-200 data-loading:*:opacity-70",
		children: /* @__PURE__ */ jsx(Outlet, {})
	});
}
export { PageOutlet as n, usePageReload as r, NavigationProgress as t };
