import { HeadContent, Link, ScriptOnce, Scripts, createFileRoute, createRootRouteWithContext, createRouter, lazyRouteComponent, notFound } from "@tanstack/react-router";
import { c as initialSoftrContext, i as registerSoftrFields, m as useFormatting, n as useOfflineMode, o as getAuthSettings, r as SoftrProvider, s as getSoftrContext, t as DefaultErrorOverlay, v as createSsrRpc } from "./dist-C4oo2NuT.js";
import { G as CardFooter, H as Card, J as Button, K as CardHeader, W as CardDescription, X as APP_NAME, Y as cn, q as CardTitle, u as checkPasswordLink } from "./auth-HUkcmkAF.js";
import { i as TemplateDemoBanner } from "./context-CwKR0ONu.js";
import { CircleCheckIcon, FileQuestionMark, House, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon, WifiOff } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";
import { createContext, useContext, useEffect, useState } from "react";
import { Toaster as Toaster$1 } from "sonner";
import { n as sitemapXml, t as robotsTxt } from "./server-C6W9B2zZ.js";
import { z } from "zod";
import { r as createServerFn } from "../server.js";
import { f as defineMutation, p as defineQuery } from "./record-D4HFSTRb.js";
import { r as guardRoute } from "./datasource-F0CFBVTy.js";
import { a as numberOf, i as linksOf, r as linkId, s as fieldText, t as dateText } from "./field-values-BCTGFxbL.js";
// \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
// node_modules/.pnpm/@softr+sdk@1.29.1_@tanstack+react-router@1.171.0_@types+react@19.3.3_react-dom@19.3.1_r_5477400e525f7952bf0203e91b88a545/node_modules/@softr/sdk/dist/route/page.js
/**
* Declares a route's settings: its name in Studio, who may open it, its title and its SEO tags.
*
* One call per route file, at module scope, with an object literal. Studio
* reads and rewrites each setting written out as a literal; a computed one is
* changed in the code. A head setting that depends on the route's data is a
* function of its head context. The route's `beforeLoad` and `head` apply it.
*
* @example
* const pageSettings = definePage({
*   visibility: { userGroupTypes: ["LOGGED_IN_USERS"] },
*   title: ({ loaderData }) => loaderData?.name,
* })
*
* export const Route = createFileRoute("/_app/projects/$projectId")({
*   beforeLoad: guardRoute(pageSettings),
*   loader: ({ params }) => loadProject({ data: params.projectId }),
*   head: pageHead(pageSettings),
*   component: Project,
* })
*/
function definePage(settings) {
	return settings;
}
/**
* The router keeps the deepest route's tag for each title, name and property,
* so a layout's settings reach every page under it that does not state its own.
* A canonical URL names one page, so only the page the visitor is on renders
* its own.
*
* With `seo.enabled` in softr.json, a page also gets what search engines and
* link previews expect when it states nothing else: a canonical link to its own
* address, `og:url`, `og:title` and `og:description` from its title and
* description, and an absolute `og:image`. A page with a social image asks
* for the large link preview card, `twitter:card` set to `summary_large_image`.
*
* Returned rather than called with the route's context: a `head` written as
* `(ctx) => …` before `loader` stops TypeScript inferring the loader's types.
*
* @example
* head: pageHead(pageSettings)
*/
function pageHead(page) {
	return (ctx) => {
		const resolve = (setting) => typeof setting === "function" ? setting(ctx) : setting;
		const text = (setting) => {
			const value = resolve(setting);
			return typeof value === "string" && value !== "" ? value : void 0;
		};
		const defaults = {
			"auth": {
				"routes": {
					"login": {
						"path": "/login",
						"redirectParam": "redirect"
					},
					"resetPassword": {
						"path": "/reset-password",
						"tokenParam": "token"
					},
					"acceptInvitation": null,
					"magicLink": null,
					"sso": null
				},
				"guard": {
					"unauthenticated": "/login",
					"forbidden": { "strategy": "throw" },
					"alreadyAuthenticated": "/administration"
				}
			},
			"logo": {
				"source": "image",
				"icon": "trophy",
				"image": {
					"square": { "onLight": "/logo-trophee.png" },
					"horizontal": { "onLight": "/logo-trophee.png" }
				}
			},
			"seo": { "enabled": true }
		}.seo?.enabled === true;
		const { match } = ctx;
		const context = "context" in match ? match.context : void 0;
		const origin = typeof context === "object" && context !== null && "origin" in context && typeof context.origin === "string" ? context.origin : void 0;
		const absolute = (url) => defaults && origin !== void 0 && url.startsWith("/") && !url.startsWith("//") ? origin + url : url;
		const isVisitedPage = ctx.matches.at(-1)?.id === match.id;
		const indexing = resolve(page.searchEngineIndexing);
		const title = text(page.title);
		const description = text(page.description);
		const socialTitle = text(page.socialTitle) ?? (defaults ? title : void 0);
		const socialDescription = text(page.socialDescription) ?? (defaults ? description : void 0);
		const socialImage = text(page.socialImage);
		let ownAddress;
		if (defaults && origin !== void 0 && "pathname" in match && typeof match.pathname === "string") {
			const path = match.pathname.length > 1 ? match.pathname.replace(/\/+$/, "") : match.pathname;
			const search = "search" in match ? match.search : void 0;
			ownAddress = `${origin}${path}${typeof search === "object" && search !== null && "page" in search && (typeof search.page === "number" || typeof search.page === "string") && String(search.page) !== "1" ? `?page=${encodeURIComponent(String(search.page))}` : ""}`;
		}
		const stated = text(page.canonicalUrl);
		const canonical = !isVisitedPage ? void 0 : stated !== void 0 ? absolute(stated) : ownAddress;
		return {
			meta: [
				...title === void 0 ? [] : [{ title }],
				...description === void 0 ? [] : [{
					name: "description",
					content: description
				}],
				...socialTitle === void 0 ? [] : [{
					property: "og:title",
					content: socialTitle
				}],
				...socialDescription === void 0 ? [] : [{
					property: "og:description",
					content: socialDescription
				}],
				...socialImage === void 0 ? [] : [{
					property: "og:image",
					content: absolute(socialImage)
				}],
				...defaults && socialImage !== void 0 ? [{
					name: "twitter:card",
					content: "summary_large_image"
				}] : [],
				...defaults && canonical !== void 0 ? [{
					property: "og:url",
					content: canonical
				}] : [],
				...typeof indexing === "boolean" ? [{
					name: "robots",
					content: indexing ? "index" : "noindex"
				}] : []
			],
			links: canonical === void 0 ? [] : [{
				rel: "canonical",
				href: canonical
			}]
		};
	};
}
/**
* Structured data for search engines, as a `head` script entry. Record text is
* safe in it: a value such as `<\/script>` cannot close the tag.
*
* @example
* head: (ctx) => ({
*   ...pageHead(pageSettings)(ctx),
*   scripts: [jsonLdScript({ "@context": "https://schema.org", "@type": "Product", name: ctx.loaderData?.fields.name })],
* })
*/
function jsonLdScript(data) {
	return {
		type: "application/ld+json",
		children: JSON.stringify(data).replaceAll("<", "\\u003c")
	};
}
// src/components/NotFound.tsx
function NotFound() {
	return /* @__PURE__ */ jsx("div", {
		className: "flex min-h-svh items-center justify-center bg-background p-6",
		children: /* @__PURE__ */ jsxs(Card, {
			className: "w-full max-w-md",
			children: [/* @__PURE__ */ jsxs(CardHeader, { children: [
				/* @__PURE__ */ jsx("div", {
					className: "mb-3 flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground",
					children: /* @__PURE__ */ jsx(FileQuestionMark, { className: "size-5" })
				}),
				/* @__PURE__ */ jsx(CardTitle, { children: "Page not found" }),
				/* @__PURE__ */ jsx(CardDescription, { children: "The page you are looking for does not exist or has been moved." })
			] }), /* @__PURE__ */ jsx(CardFooter, { children: /* @__PURE__ */ jsxs(Button, {
				nativeButton: false,
				render: /* @__PURE__ */ jsx(Link, { to: "/" }),
				children: [/* @__PURE__ */ jsx(House, {}), "Go to home page"]
			}) })]
		})
	});
}
// src/components/ui/badge.tsx
var badgeVariants = cva("group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!", {
	variants: { variant: {
		default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
		secondary: "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
		destructive: "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
		outline: "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
		ghost: "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
		link: "text-primary underline-offset-4 hover:underline"
	} },
	defaultVariants: { variant: "default" }
});
function Badge({ className, variant = "default", render, ...props }) {
	return useRender({
		defaultTagName: "span",
		props: mergeProps({ className: cn(badgeVariants({ variant }), className) }, props),
		render,
		state: {
			slot: "badge",
			variant
		}
	});
}
// src/components/OfflineBadge.tsx
/**
* Keeps the app working offline and says so while there is no connection.
* Render it once, from `RootDocument`, so every page is kept.
*/
function OfflineBadge() {
	const { online } = useOfflineMode();
	return /* @__PURE__ */ jsx("div", {
		role: "status",
		className: "pointer-events-none fixed inset-x-0 top-[calc(4.5rem+env(safe-area-inset-top))] z-50 flex justify-center",
		children: !online && /* @__PURE__ */ jsxs(Badge, {
			variant: "secondary",
			children: [/* @__PURE__ */ jsx(WifiOff, { "data-icon": "inline-start" }), "You're offline. Showing the last saved data."]
		})
	});
}
// src/components/ThemeProvider.tsx
/**
* Runs before hydration so the page never paints the wrong theme. Keep it in
* sync with `applyTheme` below.
*/
function getThemeScript(storageKey, defaultTheme) {
	return `(function(){try{var t=localStorage.getItem(${JSON.stringify(storageKey)});if(t!=='light'&&t!=='dark'&&t!=='system'){t=${JSON.stringify(defaultTheme)}}var d=matchMedia('(prefers-color-scheme: dark)').matches;var r=t==='system'?(d?'dark':'light'):t;var e=document.documentElement;e.classList.add(r);e.style.colorScheme=r}catch(e){}})();`;
}
var ThemeProviderContext = createContext({
	theme: "system",
	setTheme: () => {}
});
function applyTheme(theme) {
	const root = document.documentElement;
	root.classList.remove("light", "dark");
	const resolved = theme === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : theme;
	root.classList.add(resolved);
	root.style.colorScheme = resolved;
}
function ThemeProvider({ children, defaultTheme = "system", storageKey = "theme" }) {
	const [theme, setThemeState] = useState(defaultTheme);
	const [mounted, setMounted] = useState(false);
	useEffect(() => {
		const stored = localStorage.getItem(storageKey);
		setThemeState(stored === "light" || stored === "dark" || stored === "system" ? stored : defaultTheme);
		setMounted(true);
	}, [defaultTheme, storageKey]);
	useEffect(() => {
		if (!mounted) return;
		applyTheme(theme);
	}, [theme, mounted]);
	useEffect(() => {
		if (!mounted || theme !== "system") return;
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const onChange = () => {
			applyTheme("system");
		};
		media.addEventListener("change", onChange);
		return () => {
			media.removeEventListener("change", onChange);
		};
	}, [theme, mounted]);
	const setTheme = (next) => {
		localStorage.setItem(storageKey, next);
		setThemeState(next);
	};
	return /* @__PURE__ */ jsxs(ThemeProviderContext, {
		value: {
			theme,
			setTheme
		},
		children: [/* @__PURE__ */ jsx(ScriptOnce, { children: getThemeScript(storageKey, defaultTheme) }), children]
	});
}
function useTheme() {
	return useContext(ThemeProviderContext);
}
// src/components/ui/sonner.tsx
var Toaster = ({ ...props }) => {
	const { theme = "system" } = useTheme();
	return /* @__PURE__ */ jsx(Toaster$1, {
		theme,
		className: "toaster group",
		icons: {
			success: /* @__PURE__ */ jsx(CircleCheckIcon, { className: "size-4" }),
			info: /* @__PURE__ */ jsx(InfoIcon, { className: "size-4" }),
			warning: /* @__PURE__ */ jsx(TriangleAlertIcon, { className: "size-4" }),
			error: /* @__PURE__ */ jsx(OctagonXIcon, { className: "size-4" }),
			loading: /* @__PURE__ */ jsx(Loader2Icon, { className: "size-4 animate-spin" })
		},
		style: {
			"--normal-bg": "var(--popover)",
			"--normal-text": "var(--popover-foreground)",
			"--normal-border": "var(--border)",
			"--border-radius": "var(--radius)"
		},
		toastOptions: { classNames: { toast: "cn-toast" } },
		...props
	});
};
// src/styles.css?url
var styles_default = "/assets/styles-DFX6_3dE.css";
registerSoftrFields({
	"27f12a61-5d8e-4d71-a720-9b252710e64e": {
		"3dqhF": {
			"type": "LONG_TEXT",
			"options": { "type": "TEXT" }
		},
		"cUnjt": {
			"type": "CREATED_AT",
			"options": {
				"precision": "DATETIME",
				"useRelativeDatetimeFormat": false,
				"timezoneType": "FIXED",
				"timezone": "DEFAULT"
			}
		},
		"lBVpI": {
			"type": "LINKED_RECORD",
			"options": {
				"linkedTableId": "nSTD2VkiaGxrG5",
				"category": null,
				"relationshipName": null
			},
			"allowMultipleEntries": true
		},
		"NkfQO": {
			"type": "NUMBER",
			"options": {
				"precision": 0,
				"min": -0x80000000,
				"max": 0x7fffffff,
				"showThousandSeparator": true,
				"thousandSeparatorLocale": "en-US",
				"largeNumberAbbreviation": "NONE",
				"prefix": null,
				"suffix": null
			}
		},
		"Ps2XZ": {
			"type": "UPDATED_AT",
			"options": {
				"precision": "DATETIME",
				"useRelativeDatetimeFormat": false,
				"timezoneType": "FIXED",
				"timezone": "DEFAULT"
			}
		},
		"XzmXB": {
			"type": "SINGLE_LINE_TEXT",
			"options": {
				"minLength": 0,
				"maxLength": 0x7fffffff
			}
		}
	},
	"5d2ac1d9-76c0-413f-9598-f298fe489ba8": {
		"7YelN": {
			"type": "SINGLE_LINE_TEXT",
			"options": {
				"minLength": 0,
				"maxLength": 0x7fffffff
			}
		},
		"KA89X": {
			"type": "UPDATED_AT",
			"options": {
				"precision": "DATETIME",
				"useRelativeDatetimeFormat": false,
				"timezoneType": "FIXED",
				"timezone": "DEFAULT"
			}
		},
		"YYA8p": {
			"type": "CREATED_AT",
			"options": {
				"precision": "DATETIME",
				"useRelativeDatetimeFormat": false,
				"timezoneType": "FIXED",
				"timezone": "DEFAULT"
			}
		},
		"Z2y4W": {
			"type": "LINKED_RECORD",
			"options": {
				"linkedTableId": "5lVtu9ce1mBfDB",
				"category": null,
				"relationshipName": null
			},
			"allowMultipleEntries": true
		}
	},
	"629e8687-b347-4f49-ac99-6bd700a447a5": {
		"Am1IN": {
			"type": "LINKED_RECORD",
			"options": {
				"linkedTableId": "5lVtu9ce1mBfDB",
				"category": null,
				"relationshipName": null
			},
			"allowMultipleEntries": true
		},
		"HkMRN": {
			"type": "SINGLE_LINE_TEXT",
			"options": {
				"minLength": 0,
				"maxLength": 0x7fffffff
			}
		},
		"Mgbh3": {
			"type": "UPDATED_AT",
			"options": {
				"precision": "DATETIME",
				"useRelativeDatetimeFormat": false,
				"timezoneType": "FIXED",
				"timezone": "DEFAULT"
			}
		},
		"sAej4": {
			"type": "CREATED_AT",
			"options": {
				"precision": "DATETIME",
				"useRelativeDatetimeFormat": false,
				"timezoneType": "FIXED",
				"timezone": "DEFAULT"
			}
		}
	},
	"64556f7b-8c6f-4717-ba50-b931a6101b02": {
		"6DJs7": {
			"type": "ATTACHMENT",
			"options": {
				"showAs": "PREVIEW",
				"inferredFileType": "OTHER",
				"enableFileLinkExpiration": true,
				"fileLinkExpirationValue": 2,
				"fileLinkExpirationUnit": "HOURS"
			},
			"allowMultipleEntries": true
		},
		"7rOts": {
			"type": "LINKED_RECORD",
			"options": {
				"linkedTableId": "J44OH69v915SF6",
				"category": null,
				"relationshipName": null
			}
		},
		"8nqw3": {
			"type": "ATTACHMENT",
			"options": {
				"showAs": "PREVIEW",
				"inferredFileType": "OTHER",
				"enableFileLinkExpiration": true,
				"fileLinkExpirationValue": 2,
				"fileLinkExpirationUnit": "HOURS"
			},
			"allowMultipleEntries": true
		},
		"BlYR5": {
			"type": "LONG_TEXT",
			"options": { "type": "TEXT" }
		},
		"C6Fwq": {
			"type": "SINGLE_LINE_TEXT",
			"options": {
				"minLength": 0,
				"maxLength": 0x7fffffff
			}
		},
		"cwuOx": {
			"type": "UPDATED_AT",
			"options": {
				"precision": "DATETIME",
				"useRelativeDatetimeFormat": false,
				"timezoneType": "FIXED",
				"timezone": "DEFAULT"
			}
		},
		"dcp0F": {
			"type": "NUMBER",
			"options": {
				"precision": 0,
				"min": -0x80000000,
				"max": 0x7fffffff,
				"showThousandSeparator": true,
				"thousandSeparatorLocale": "en-US",
				"largeNumberAbbreviation": "NONE",
				"prefix": null,
				"suffix": null
			}
		},
		"f6JRJ": {
			"type": "DATETIME",
			"options": {
				"precision": "DATETIME",
				"useRelativeDatetimeFormat": false,
				"timezoneType": "FIXED",
				"timezone": "DEFAULT",
				"format": null
			}
		},
		"OpwtR": {
			"type": "LINKED_RECORD",
			"options": {
				"linkedTableId": "nSTD2VkiaGxrG5",
				"category": null,
				"relationshipName": null
			}
		},
		"p3Bok": {
			"type": "SELECT",
			"options": {
				"allowToAddNewChoice": true,
				"filters": null,
				"choices": [
					{
						"id": "92b71f6b-f9fe-41c0-8922-5cfeb1613aeb",
						"label": "En attente",
						"color": "#eab308"
					},
					{
						"id": "4beedeb6-18fb-4143-bf5e-d8b42b76b7b1",
						"label": "Validée",
						"color": "#16a34a"
					},
					{
						"id": "11800e22-5f3a-4a05-ab6f-1fff62ea555e",
						"label": "Refusée",
						"color": "#e5484d"
					}
				]
			}
		},
		"sYw6Y": {
			"type": "LOOKUP",
			"options": {
				"linkedRecordFieldId": "OpwtR",
				"lookupFieldId": "b7nPo",
				"returnedField": {
					"type": "LINKED_RECORD",
					"vendorSideFieldType": null,
					"options": {
						"linkedTableId": "WQLmMnF2lrvr4l",
						"category": null,
						"relationshipName": null
					}
				}
			}
		},
		"tv2gk": {
			"type": "FORMULA",
			"options": {
				"formula": "{Points de l'action} * IF(BLANK({Quantité}), 1, {Quantité})",
				"referencedFieldIds": ["dcp0F", "Z8NLC"],
				"returnedField": {
					"type": "SINGLE_LINE_TEXT",
					"vendorSideFieldType": null,
					"options": {
						"minLength": 0,
						"maxLength": 1024
					}
				},
				"valid": true
			}
		},
		"uPtJu": {
			"type": "CREATED_AT",
			"options": {
				"precision": "DATETIME",
				"useRelativeDatetimeFormat": false,
				"timezoneType": "FIXED",
				"timezone": "DEFAULT"
			}
		},
		"VUDDr": {
			"type": "LINKED_RECORD",
			"options": {
				"linkedTableId": "8S9QC2cdN8zLUV",
				"category": null,
				"relationshipName": null
			}
		},
		"XEprG": {
			"type": "FORMULA",
			"options": {
				"formula": "IF(BLANK({Points de l'action}), 0, IF(BLANK({Quantité}), {Points de l'action}, {Points de l'action} * {Quantité}))",
				"referencedFieldIds": ["dcp0F", "Z8NLC"],
				"returnedField": {
					"type": "SINGLE_LINE_TEXT",
					"vendorSideFieldType": null,
					"options": {
						"minLength": 0,
						"maxLength": 1024
					}
				},
				"valid": true
			}
		},
		"Z57s0": {
			"type": "SINGLE_LINE_TEXT",
			"options": {
				"minLength": 0,
				"maxLength": 0x7fffffff
			}
		},
		"Z8NLC": {
			"type": "LOOKUP",
			"options": {
				"linkedRecordFieldId": "OpwtR",
				"lookupFieldId": "MkihX",
				"returnedField": {
					"type": "NUMBER",
					"vendorSideFieldType": null,
					"options": {
						"precision": 0,
						"min": -0x80000000,
						"max": 0x7fffffff,
						"showThousandSeparator": true,
						"thousandSeparatorLocale": "en-US",
						"largeNumberAbbreviation": "NONE",
						"prefix": null,
						"suffix": null
					}
				}
			}
		}
	},
	"f2342b63-49bd-4f44-ae34-bf85b6311575": {
		"akTge": {
			"type": "LONG_TEXT",
			"options": { "type": "TEXT" }
		},
		"b7nPo": {
			"type": "LINKED_RECORD",
			"options": {
				"linkedTableId": "WQLmMnF2lrvr4l",
				"category": null,
				"relationshipName": null
			}
		},
		"f4ec2": {
			"type": "SINGLE_LINE_TEXT",
			"options": {
				"minLength": 0,
				"maxLength": 0x7fffffff
			}
		},
		"i0NNb": {
			"type": "CREATED_AT",
			"options": {
				"precision": "DATETIME",
				"useRelativeDatetimeFormat": false,
				"timezoneType": "FIXED",
				"timezone": "DEFAULT"
			}
		},
		"kVWsY": {
			"type": "LINKED_RECORD",
			"options": {
				"linkedTableId": "5lVtu9ce1mBfDB",
				"category": null,
				"relationshipName": null
			},
			"allowMultipleEntries": true
		},
		"L4c28": {
			"type": "NUMBER",
			"options": {
				"precision": 0,
				"min": -0x80000000,
				"max": 0x7fffffff,
				"showThousandSeparator": true,
				"thousandSeparatorLocale": "en-US",
				"largeNumberAbbreviation": "NONE",
				"prefix": null,
				"suffix": null
			}
		},
		"MkihX": {
			"type": "NUMBER",
			"options": {
				"precision": 0,
				"min": -0x80000000,
				"max": 0x7fffffff,
				"showThousandSeparator": true,
				"thousandSeparatorLocale": "en-US",
				"largeNumberAbbreviation": "NONE",
				"prefix": null,
				"suffix": null
			}
		},
		"MMzmB": { "type": "CHECKBOX" },
		"Oyxkl": {
			"type": "UPDATED_AT",
			"options": {
				"precision": "DATETIME",
				"useRelativeDatetimeFormat": false,
				"timezoneType": "FIXED",
				"timezone": "DEFAULT"
			}
		},
		"p38La": {
			"type": "SINGLE_LINE_TEXT",
			"options": {
				"minLength": 0,
				"maxLength": 0x7fffffff
			}
		},
		"Qhw5i": {
			"type": "SELECT",
			"options": {
				"allowToAddNewChoice": true,
				"filters": null,
				"choices": [
					{
						"id": "24f12e08-d643-4d59-a641-410080ea08b4",
						"label": "Club",
						"color": "#386af5"
					},
					{
						"id": "a9d5ef07-dd3e-4785-9a0f-20691aee6ca3",
						"label": "Organisation",
						"color": "#8e4ec6"
					},
					{
						"id": "2e9b7a1c-6da8-44b5-a746-80a2dd482c08",
						"label": "Les deux",
						"color": "#20956f"
					}
				]
			}
		}
	}
});
// src/routes/__root.tsx
var pageSettings$18 = definePage({});
var Route$20 = createRootRouteWithContext()({
	beforeLoad: async () => await getSoftrContext(),
	errorComponent: ({ error, reset }) => /* @__PURE__ */ jsx(DefaultErrorOverlay, {
		error,
		reset
	}),
	notFoundComponent: NotFound,
	head: (ctx) => {
		const page = pageHead(pageSettings$18)(ctx);
		return {
			meta: [
				{ charSet: "utf-8" },
				{
					name: "viewport",
					content: "width=device-width, initial-scale=1"
				},
				{ title: APP_NAME },
				{
					property: "og:site_name",
					content: APP_NAME
				},
				{
					property: "og:type",
					content: "website"
				},
				{
					name: "twitter:card",
					content: "summary"
				},
				...page.meta
			],
			links: [
				{
					rel: "preconnect",
					href: "https://fonts.googleapis.com"
				},
				{
					rel: "preconnect",
					href: "https://fonts.gstatic.com",
					crossOrigin: "anonymous"
				},
				{
					rel: "stylesheet",
					href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,800&display=swap"
				},
				{
					rel: "stylesheet",
					href: styles_default
				},
				...page.links
			]
		};
	},
	shellComponent: RootDocument
});
function RootDocument({ children }) {
	const { language, rtl } = useFormatting();
	return /* @__PURE__ */ jsxs("html", {
		lang: language,
		dir: rtl ? "rtl" : "ltr",
		className: "overscroll-y-none",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ jsx("head", { children: /* @__PURE__ */ jsx(HeadContent, {}) }), /* @__PURE__ */ jsxs("body", {
			className: "font-sans antialiased [overflow-wrap:anywhere]",
			children: [/* @__PURE__ */ jsx(SoftrProvider, { children: /* @__PURE__ */ jsxs(ThemeProvider, { children: [
				/* @__PURE__ */ jsx(TemplateDemoBanner, {}),
				children,
				/* @__PURE__ */ jsx(OfflineBadge, {}),
				/* @__PURE__ */ jsx(Toaster, {})
			] }) }), /* @__PURE__ */ jsx(Scripts, {})]
		})]
	});
}
// src/routes/_app.tsx
var $$splitComponentImporter$17 = () => import("./_app-C1qq7__I.js");
var pageSettings$17 = definePage({ visibility: { userGroupTypes: ["LOGGED_IN_USERS"] } });
var Route$19 = createFileRoute("/_app")({
	beforeLoad: guardRoute(pageSettings$17),
	head: pageHead(pageSettings$17),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
// src/routes/_auth.tsx
var $$splitNotFoundComponentImporter = () => import("./_auth-Wy6Ll_5v.js");
var $$splitComponentImporter$16 = () => import("./_auth-Ba5Qj2Fn.js");
var pageSettings$16 = definePage({
	visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] },
	searchEngineIndexing: false
});
var Route$18 = createFileRoute("/_auth")({
	beforeLoad: guardRoute(pageSettings$16),
	head: pageHead(pageSettings$16),
	loader: () => getAuthSettings(),
	staleTime: 6e4,
	component: lazyRouteComponent($$splitComponentImporter$16, "component"),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent")
});
// src/routes/_public.tsx
var $$splitComponentImporter$15 = () => import("./_public-DiX88aGx.js");
/**
* The facts a visitor looks for at the bottom of a page, in order, such as the address, the email and the
* opening hours. With none, the footer is one row.
*/
var pageSettings$15 = definePage({ visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] } });
var Route$17 = createFileRoute("/_public")({
	beforeLoad: guardRoute(pageSettings$15),
	head: pageHead(pageSettings$15),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
/**
* A link to a page, or to a section on it. A section link is current only while the address names it.
* It passes any other prop to the link, so a Button can render it.
*/
/** Whether the page has scrolled away from its top. False on the server, and on the first render. */
// src/routes/robots[.]txt.ts
var Route$16 = createFileRoute("/robots.txt")({ server: { handlers: { GET: robotsTxt() } } });
// src/routes/sitemap[.]xml.ts
var Route$15 = createFileRoute("/sitemap.xml")({ server: { handlers: { GET: sitemapXml({ records: [] }) } } });
// src/routes/_auth/forgot-password.tsx
var $$splitComponentImporter$14 = () => import("./forgot-password-Bb3xBZHB.js");
var pageSettings$14 = definePage({
	visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] },
	title: "Mot de passe oublié",
	description: "Recevez un lien par email pour choisir votre mot de passe."
});
var Route$14 = createFileRoute("/_auth/forgot-password")({
	validateSearch: z.object({ email: z.string().optional() }),
	beforeLoad: guardRoute(pageSettings$14),
	loader: async ({ parentMatchPromise }) => {
		const { loaderData: options } = await parentMatchPromise;
		if (!options?.password) throw notFound();
	},
	head: pageHead(pageSettings$14),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
// src/routes/_auth/login.tsx
var $$splitComponentImporter$13 = () => import("./login-Bm1mFuCv.js");
var pageSettings$13 = definePage({
	visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS"] },
	title: "Connexion administrateur"
});
var Route$13 = createFileRoute("/_auth/login")({
	validateSearch: z.object({
		prefill_email: z.string().optional(),
		step: z.enum([
			"password",
			"code",
			"emailCode"
		]).optional().catch(void 0),
		email: z.string().optional(),
		redirect: z.string().optional(),
		signedOut: z.boolean().optional().catch(void 0)
	}),
	beforeLoad: guardRoute(pageSettings$13),
	loader: async ({ parentMatchPromise }) => {
		const { loaderData: options } = await parentMatchPromise;
		if (!(options?.password || options?.emailCode || options?.google || options?.sso)) throw notFound();
	},
	head: pageHead(pageSettings$13),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
// src/routes/_auth/reset-password.tsx
var $$splitComponentImporter$12 = () => import("./reset-password-B5Ty5URo.js");
var pageSettings$12 = definePage({
	visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] },
	title: "Nouveau mot de passe",
	description: "Choisissez le mot de passe de votre compte administrateur."
});
var Route$12 = createFileRoute("/_auth/reset-password")({
	validateSearch: z.object({ token: z.string().catch("") }),
	beforeLoad: guardRoute(pageSettings$12),
	loaderDeps: ({ search }) => ({ token: search.token }),
	loader: async ({ parentMatchPromise, deps }) => {
		const { loaderData: options } = await parentMatchPromise;
		if (!options?.password) throw notFound();
		return checkPasswordLink({ data: deps });
	},
	head: pageHead(pageSettings$12),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
// src/routes/_public/index.tsx
var $$splitComponentImporter$11 = () => import("./_public-EOuB9k8f.js");
var pageSettings$11 = definePage({
	visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] },
	title: "Trophée Engagement 2027 | Ligue Auvergne Rhône Alpes de triathlon",
	description: "Déposez les justificatifs de votre club ou de votre épreuve pour le Trophée Engagement 2027 et suivez le classement en direct."
});
var Route$11 = createFileRoute("/_public/")({
	beforeLoad: guardRoute(pageSettings$11),
	head: (ctx) => {
		const origin = ctx.match.context.origin ?? "";
		return {
			...pageHead(pageSettings$11)(ctx),
			scripts: [jsonLdScript({
				"@context": "https://schema.org",
				"@type": "Organization",
				name: "Trophée Engagement",
				url: origin,
				description: "Le Trophée Engagement récompense les clubs et les organisateurs d’épreuves pour leur engagement en Paratriathlon, Féminisation, Développement Durable et Arbitrage.",
				parentOrganization: {
					"@type": "SportsOrganization",
					name: "Ligue Auvergne Rhône Alpes de triathlon",
					sport: "Triathlon"
				}
			})]
		};
	},
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
// src/routes/_public/_section.tsx
var $$splitComponentImporter$10 = () => import("./_section-DzLnQCBn.js");
/** The frame every public section shares, under the public header: the landing page's measure. */
var pageSettings$10 = definePage({ visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] } });
var Route$10 = createFileRoute("/_public/_section")({
	beforeLoad: guardRoute(pageSettings$10),
	head: pageHead(pageSettings$10),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
// src/components/ui/skeleton.tsx
function Skeleton({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "skeleton",
		className: cn("animate-pulse rounded-md bg-muted", className),
		...props
	});
}
// src/server/administration.ts
var KindSchema$1 = z.enum(["club", "manifestation"]);
var adminDepotCreate = defineMutation({
	id: "adminDepotCreate",
	datasourceId: "64556f7b-8c6f-4717-ba50-b931a6101b02",
	operation: "create",
	fields: {
		nomDuDeposant: "Z57s0",
		action: "OpwtR",
		club: "7rOts",
		manifestation: "VUDDr",
		statut: "p3Bok",
		fichiers: "6DJs7",
		photos: "8nqw3",
		commentaire: "BlYR5",
		quantite: "dcp0F",
		date: "f6JRJ"
	},
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
var ListSchema = z.object({
	statut: z.enum([
		"attente",
		"validee",
		"refusee",
		"tous"
	]),
	page: z.number().int().min(1)
});
/** One page of deposits, newest first, with the number of deposits in each status for the tabs. */
var adminListDepots = createServerFn().validator(ListSchema).handler(createSsrRpc("c6bd6af23dccb1bc5075b358b69adb900146889edd5fe92373cc1a3155b84296"));
/** Validates or refuses one deposit. Only the administrator's session reaches the mutation. */
var adminSetDepotStatut = createServerFn({ method: "POST" }).validator(z.object({
	recordId: z.string().min(1),
	statut: z.enum(["validee", "refusee"])
})).handler(createSsrRpc("e7e2af3a2aba15aee5d4fce0ed630a81a6e2f36c940a07881813021ec72d0826"));
/** The actions an identity of this kind can file for, with their domain, in the challenge's order. */
var adminLoadActions = createServerFn().validator(z.object({ kind: KindSchema$1 })).handler(createSsrRpc("a84c03f74757aabc3d88628dce0ca6f064810a7eb3d5c3d5bdf7a16028b47042"));
var AttachmentSchema$1 = z.object({
	url: z.string(),
	filename: z.string().nullish(),
	id: z.string().nullish(),
	type: z.string().nullish()
});
var SaisieSchema = z.object({
	kind: KindSchema$1,
	identityId: z.string().min(1),
	actionId: z.string().min(1),
	quantite: z.number().int().nullable(),
	commentaire: z.string(),
	fichiers: z.array(AttachmentSchema$1),
	photos: z.array(AttachmentSchema$1)
});
/**
* Files a deposit on behalf of a club or an event. The status is set here to "Validée": the points count
* at once, and nothing is left for the club to do.
*/
var adminSaisieDepot = createServerFn({ method: "POST" }).validator(SaisieSchema).handler(createSsrRpc("195e82b3038836e6b1812450854c398096d33ca77c60cafef6e64b3ad6fcf714"));
// src/routes/_app/administration/index.tsx
var $$splitComponentImporter$9 = () => import("./administration-CpCnVI4U.js");
var $$splitErrorComponentImporter$4 = () => import("./administration-DCRReWs0.js");
var pageSettings$9 = definePage({
	visibility: { userGroupTypes: ["LOGGED_IN_USERS"] },
	title: "Administration – Validation des dépôts"
});
var Route$9 = createFileRoute("/_app/administration/")({
	validateSearch: z.object({
		statut: z.enum([
			"attente",
			"validee",
			"refusee",
			"tous"
		]).catch("attente"),
		page: z.number().int().min(1).catch(1)
	}),
	beforeLoad: guardRoute(pageSettings$9),
	head: pageHead(pageSettings$9),
	loaderDeps: ({ search }) => ({
		statut: search.statut,
		page: search.page
	}),
	loader: ({ deps }) => adminListDepots({ data: deps }),
	pendingComponent: ValidationSkeleton,
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$4, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
function ValidationSkeleton() {
	return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-4",
		"aria-busy": "true",
		children: [
			/* @__PURE__ */ jsx(Skeleton, { className: "h-10 w-72" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-48 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-48 w-full" })
		]
	});
}
// src/routes/_app/administration/saisie.tsx
var $$splitComponentImporter$8 = () => import("./saisie-CTMY2kbD.js");
var pageSettings$8 = definePage({
	visibility: { userGroupTypes: ["LOGGED_IN_USERS"] },
	title: "Administration – Saisie pour un club"
});
var Route$8 = createFileRoute("/_app/administration/saisie")({
	beforeLoad: guardRoute(pageSettings$8),
	head: pageHead(pageSettings$8),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
// src/components/kit/skeletons.tsx
/**
* What a page shows while its loader runs: the shape of what is coming, in pulses. One per layout, so a
* list, a record and a board each wait in their own outline.
*/
/** A page heading and a run of rows: as a table (one frame), as cards, or as a grid of tiles. */
function ListSkeleton({ shape = "table", rows = 4, className }) {
	const items = Array.from({ length: rows }, (_, index) => index);
	return /* @__PURE__ */ jsxs("div", {
		"data-kit": "list-skeleton",
		className: cn("space-y-4", className),
		children: [/* @__PURE__ */ jsx(Skeleton, { className: "h-8 w-32" }), shape === "table" ? /* @__PURE__ */ jsx(Card, {
			className: "gap-0 py-0",
			children: /* @__PURE__ */ jsx("div", {
				className: "divide-y",
				children: items.map((row) => /* @__PURE__ */ jsx("div", {
					className: "px-4 py-3",
					children: /* @__PURE__ */ jsx(Skeleton, { className: "h-6" })
				}, row))
			})
		}) : shape === "cards" ? /* @__PURE__ */ jsx("div", {
			className: "space-y-2",
			children: items.map((row) => /* @__PURE__ */ jsx(Skeleton, { className: "h-16" }, row))
		}) : /* @__PURE__ */ jsx("div", {
			className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
			children: items.map((row) => /* @__PURE__ */ jsx(Skeleton, { className: "h-24" }, row))
		})]
	});
}
// src/server/actions.ts
/**
* The actions table as the app reads and writes it: its fields, its query and its mutations, the
* server functions every view calls, and the one row shape they all hold a action in. A view
* imports what it shows from here and declares no query or write of its own, so a field added to
* actions is added here first — FIELDS or the extras, the query, the mutations, the validators —
* and then shown where it belongs.
*
* The query also reads the roles a board's card shows: the owner, the due date, the priority, the
* records it belongs to and the owner's picture. No mutation writes them. Writes are the title, the
* status and the extras.
*/
var FIELDS$2 = {
	title: {
		name: "Nom de l'action",
		id: "p38La"
	},
	recordKey: null,
	recordCreated: {
		name: "Created",
		id: "i0NNb"
	},
	status: null,
	start: null,
	owner: null,
	end: null,
	priority: null,
	belongsTo: null,
	ownerPicture: null
};
defineQuery({
	id: "readActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	fields: {
		"Nom de l'action": "p38La",
		Created: "i0NNb",
		domaine: "b7nPo",
		points: "MkihX",
		cible: "Qhw5i",
		ordreDAffichage: "L4c28",
		unite: "f4ec2",
		quantiteDemandee: "MMzmB",
		detail: "akTge",
		created: "i0NNb",
		lastModified: "Oyxkl"
	},
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
defineMutation({
	id: "addActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	operation: "create",
	fields: {
		"Nom de l'action": "p38La",
		domaine: "b7nPo",
		points: "MkihX",
		cible: "Qhw5i",
		ordreDAffichage: "L4c28",
		unite: "f4ec2",
		quantiteDemandee: "MMzmB",
		detail: "akTge"
	},
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
defineMutation({
	id: "updateActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	operation: "update",
	fields: {
		"Nom de l'action": "p38La",
		domaine: "b7nPo",
		points: "MkihX",
		cible: "Qhw5i",
		ordreDAffichage: "L4c28",
		unite: "f4ec2",
		quantiteDemandee: "MMzmB",
		detail: "akTge"
	},
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
defineMutation({
	id: "deleteActions",
	datasourceId: "f2342b63-49bd-4f44-ae34-bf85b6311575",
	operation: "delete",
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
/**
* What each control picks from, by field: the status's and every SELECT's choices as the field holds them
* now, and the rows each linked field can point at. Read once by a page and handed to its controls.
*/
/** The rows Domaine can point at, for the control that sets it. */
/**
* Every list a control picks from, for a loader to hand its page, its drawer and its Add dialog. Choices
* are read live, so one added in Studio shows without a new build. Each list is a request of its own, so
* all of them are read at once.
*/
var loadOptions$2 = createServerFn().handler(createSsrRpc("fb3a8e7a75907d1e4964aecf116870de298d7054319f43c064c99a8aa37bcdd0"));
/** What the list reads with: each of its search params, where to start, and the one board column it reads, if any. */
var ListFilters$2 = z.object({
	q: z.string().optional(),
	status: z.string().optional(),
	sort: z.string().optional(),
	dir: z.enum(["asc", "desc"]).optional(),
	domaine: z.string().optional(),
	cible: z.string().optional(),
	offset: z.union([z.coerce.number().int().min(0), z.string()]).optional(),
	/** A board column's choice id: only the rows with that status, a column's page at a time. */
	column: z.string().optional()
});
/** One page of actions, or of one board column, filtered and sorted as the list's search params say. */
var listItems$2 = createServerFn().validator(ListFilters$2).handler(createSsrRpc("a6e185cf1c175d0cb9cb29bd3b25a7d60a6527339364655c7f5bf1ccb7a88ff3"));
/**
* One action by its id, or null when there is none. Given the list's search params, it is null too when
* they leave the action out: a board reads an edited card this way to learn whether it still belongs.
*/
var loadRecord$2 = createServerFn().validator(ListFilters$2.extend({ recordId: z.string() })).handler(createSsrRpc("eea92e2cbc0c05f396349cb0394b04683ddfd5eb001e9ba81aeda8456636f7c8"));
/** A action as the datasource answers with it. */
/** A action as read, as a row. */
function toRow$2(record) {
	return {
		id: record.id,
		title: fieldText(record.fields[FIELDS$2.title.name]),
		status: FIELDS$2.status ? linkId(record.fields[FIELDS$2.status.name]) : null,
		recordKey: FIELDS$2.recordKey ? fieldText(record.fields[FIELDS$2.recordKey.name]) : "",
		recordCreated: FIELDS$2.recordCreated ? dateText(record.fields[FIELDS$2.recordCreated.name]) : null,
		domaine: linksOf(record.fields["domaine"])[0] ?? null,
		points: numberOf(record.fields["points"]),
		cible: linksOf(record.fields["cible"])[0] ?? null,
		ordreDAffichage: numberOf(record.fields["ordreDAffichage"]),
		unite: fieldText(record.fields["unite"]),
		quantiteDemandee: record.fields["quantiteDemandee"] === true,
		detail: fieldText(record.fields["detail"]),
		lastModified: record.fields["lastModified"]
	};
}
createServerFn({ method: "POST" }).validator(z.object({
	title: z.string().trim().min(1, "Indiquez le nom de l’action"),
	status: z.string().nullable(),
	domaine: z.string().nullable().optional(),
	points: z.number().nullable().optional(),
	cible: z.string().nullable().optional(),
	ordreDAffichage: z.number().nullable().optional(),
	unite: z.string().optional(),
	quantiteDemandee: z.boolean().optional(),
	detail: z.string().optional()
})).handler(createSsrRpc("8201aedadad0f92929edea44516cb57e4c120a02dacb6fe5a5ad5ad103aeccbb"));
createServerFn({ method: "POST" }).validator(z.object({
	recordId: z.string(),
	title: z.string().trim().min(1, "Indiquez le nom de l’action").optional(),
	status: z.string().nullable().optional(),
	domaine: z.string().nullable().optional(),
	points: z.number().nullable().optional(),
	cible: z.string().nullable().optional(),
	ordreDAffichage: z.number().nullable().optional(),
	unite: z.string().optional(),
	quantiteDemandee: z.boolean().optional(),
	detail: z.string().optional()
})).handler(createSsrRpc("174b9073b2663d9bb3a9dcf04516563d504634222b78546ebb5fb7d1d16ba6d9"));
createServerFn({ method: "POST" }).validator(z.object({ recordId: z.string() })).handler(createSsrRpc("991e7d2c582e4bf46507fa26e80fde97db177de0acf465e402a58e46ddb8ce3a"));
// src/routes/_app/administration/actions/index.tsx
var $$splitComponentImporter$7 = () => import("./actions-B1LEBbeK.js");
var pageSettings$7 = definePage({
	visibility: { userGroupTypes: ["LOGGED_IN_USERS"] },
	title: "Administration – Actions"
});
var Route$7 = createFileRoute("/_app/administration/actions/")({
	beforeLoad: guardRoute(pageSettings$7),
	head: pageHead(pageSettings$7),
	validateSearch: (search) => ({
		...typeof search.q === "string" && search.q !== "" ? { q: search.q } : {},
		...FIELDS$2.status && typeof search.status === "string" && search.status !== "" ? { status: search.status } : {},
		...typeof search.sort === "string" && search.sort !== "" ? { sort: search.sort } : {},
		...search.dir === "asc" || search.dir === "desc" ? { dir: search.dir } : {},
		...typeof search.page === "number" && Number.isInteger(search.page) && search.page > 1 ? { page: search.page } : {},
		domaine: typeof search.domaine === "string" && search.domaine !== "" ? search.domaine : void 0,
		cible: typeof search.cible === "string" && search.cible !== "" ? search.cible : void 0,
		...typeof search.record === "string" && search.record !== "" ? { record: search.record } : {}
	}),
	loaderDeps: ({ search }) => ({
		q: search.q,
		...FIELDS$2.status ? { status: search.status } : {},
		domaine: search.domaine,
		cible: search.cible,
		sort: search.sort,
		dir: search.dir,
		page: search.page
	}),
	loader: async ({ deps }) => {
		try {
			let page = deps.page ?? 1;
			const [first, options] = await Promise.all([listItems$2({ data: {
				...deps,
				offset: (page - 1) * 50
			} }), loadOptions$2()]);
			let rows = first;
			if (rows.records.length === 0 && page > 1) {
				page = 1;
				rows = await listItems$2({ data: {
					...deps,
					offset: 0
				} });
			}
			return {
				...rows,
				page,
				options,
				failed: false
			};
		} catch (error) {
			console.error(error);
			return {
				records: [],
				total: 0,
				nextOffset: null,
				hidden: [],
				board: null,
				page: 1,
				options: {},
				failed: true
			};
		}
	},
	pendingComponent: () => /* @__PURE__ */ jsx(ListSkeleton, { shape: "table" }),
	pendingMs: 1e400,
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
/**
* Previous, the page numbers and Next, each a link to its `?page=` on the current route, so a page can
* be shared and back works. A phone shows the current page alone between Previous and Next. One page
* needs no pager.
*/
/** The pages the pager names: the first, the last and the ones beside the current, a gap as null. */
// src/server/clubs.ts
/**
* The clubs table as the app reads and writes it: its fields, its query and its mutations, the
* server functions every view calls, and the one row shape they all hold a club in. A view
* imports what it shows from here and declares no query or write of its own, so a field added to
* clubs is added here first — FIELDS or the extras, the query, the mutations, the validators —
* and then shown where it belongs.
*
* The query also reads the roles a board's card shows: the owner, the due date, the priority, the
* records it belongs to and the owner's picture. No mutation writes them. Writes are the title, the
* status and the extras.
*/
var FIELDS$1 = {
	title: {
		name: "nomDuClub",
		id: "HkMRN"
	},
	recordKey: null,
	recordCreated: null,
	status: null,
	start: null,
	owner: null,
	end: null,
	priority: null,
	belongsTo: null,
	ownerPicture: null
};
defineQuery({
	id: "readClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
defineMutation({
	id: "addClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	operation: "create",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
defineMutation({
	id: "updateClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	operation: "update",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
defineMutation({
	id: "deleteClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	operation: "delete",
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
/**
* What each control picks from, by field: the status's and every SELECT's choices as the field holds them
* now, and the rows each linked field can point at. Read once by a page and handed to its controls.
*/
/**
* Every list a control picks from, for a loader to hand its page, its drawer and its Add dialog. Choices
* are read live, so one added in Studio shows without a new build. Each list is a request of its own, so
* all of them are read at once.
*/
var loadOptions$1 = createServerFn().handler(createSsrRpc("36e40f95167dea964514e065e8806af6f39e6365e36e50cf8bce22523e4bcbd5"));
/** What the list reads with: each of its search params, where to start, and the one board column it reads, if any. */
var ListFilters$1 = z.object({
	q: z.string().optional(),
	status: z.string().optional(),
	sort: z.string().optional(),
	dir: z.enum(["asc", "desc"]).optional(),
	offset: z.union([z.coerce.number().int().min(0), z.string()]).optional(),
	/** A board column's choice id: only the rows with that status, a column's page at a time. */
	column: z.string().optional()
});
/** One page of clubs, or of one board column, filtered and sorted as the list's search params say. */
var listItems$1 = createServerFn().validator(ListFilters$1).handler(createSsrRpc("2299114a61f45aff26af41a446b54a195cfce7e23bcd2f644044cc628dc3df97"));
/**
* One club by its id, or null when there is none. Given the list's search params, it is null too when
* they leave the club out: a board reads an edited card this way to learn whether it still belongs.
*/
var loadRecord$1 = createServerFn().validator(ListFilters$1.extend({ recordId: z.string() })).handler(createSsrRpc("576a7e61defff183b2f91c1cf4046ea195444caf8cc8d269cea5a404ec6baad0"));
/** A club as the datasource answers with it. */
/** A club as read, as a row. */
function toRow$1(record) {
	return {
		id: record.id,
		title: fieldText(record.fields[FIELDS$1.title.name]),
		status: FIELDS$1.status ? linkId(record.fields[FIELDS$1.status.name]) : null,
		recordKey: FIELDS$1.recordKey ? fieldText(record.fields[FIELDS$1.recordKey.name]) : "",
		recordCreated: FIELDS$1.recordCreated ? dateText(record.fields[FIELDS$1.recordCreated.name]) : null
	};
}
createServerFn({ method: "POST" }).validator(z.object({
	title: z.string().trim().min(1, "A name is required"),
	status: z.string().nullable()
})).handler(createSsrRpc("f2c4b26f0e085ed96151dcd1efd1be2c85049f1df85221847baa68c23a11b1b5"));
createServerFn({ method: "POST" }).validator(z.object({
	recordId: z.string(),
	title: z.string().trim().min(1, "A name is required").optional(),
	status: z.string().nullable().optional()
})).handler(createSsrRpc("134cf02b956d356d0af30316152cb908dbb4e31aaf99dfdcf618faa695b46a26"));
createServerFn({ method: "POST" }).validator(z.object({ recordId: z.string() })).handler(createSsrRpc("400dd7d21956bc613fe890286152b0cda5dfd4ecf687a2cb02b4f22ffbd72153"));
// src/routes/_app/administration/clubs/index.tsx
var $$splitComponentImporter$6 = () => import("./clubs-DKplHQ-L.js");
var pageSettings$6 = definePage({
	visibility: { userGroupTypes: ["LOGGED_IN_USERS"] },
	title: "Administration – Clubs"
});
var Route$6 = createFileRoute("/_app/administration/clubs/")({
	beforeLoad: guardRoute(pageSettings$6),
	head: pageHead(pageSettings$6),
	validateSearch: (search) => ({
		...typeof search.q === "string" && search.q !== "" ? { q: search.q } : {},
		...FIELDS$1.status && typeof search.status === "string" && search.status !== "" ? { status: search.status } : {},
		...typeof search.sort === "string" && search.sort !== "" ? { sort: search.sort } : {},
		...search.dir === "asc" || search.dir === "desc" ? { dir: search.dir } : {},
		...typeof search.page === "number" && Number.isInteger(search.page) && search.page > 1 ? { page: search.page } : {},
		...typeof search.record === "string" && search.record !== "" ? { record: search.record } : {}
	}),
	loaderDeps: ({ search }) => ({
		q: search.q,
		...FIELDS$1.status ? { status: search.status } : {},
		sort: search.sort,
		dir: search.dir,
		page: search.page
	}),
	loader: async ({ deps }) => {
		try {
			let page = deps.page ?? 1;
			const [first, options] = await Promise.all([listItems$1({ data: {
				...deps,
				offset: (page - 1) * 50
			} }), loadOptions$1()]);
			let rows = first;
			if (rows.records.length === 0 && page > 1) {
				page = 1;
				rows = await listItems$1({ data: {
					...deps,
					offset: 0
				} });
			}
			return {
				...rows,
				page,
				options,
				failed: false
			};
		} catch (error) {
			console.error(error);
			return {
				records: [],
				total: 0,
				nextOffset: null,
				hidden: [],
				board: null,
				page: 1,
				options: {},
				failed: true
			};
		}
	},
	pendingComponent: () => /* @__PURE__ */ jsx(ListSkeleton, { shape: "table" }),
	pendingMs: 1e400,
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
/**
* Previous, the page numbers and Next, each a link to its `?page=` on the current route, so a page can
* be shared and back works. A phone shows the current page alone between Previous and Next. One page
* needs no pager.
*/
/** The pages the pager names: the first, the last and the ones beside the current, a gap as null. */
// src/server/manifestations.ts
/**
* The manifestations table as the app reads and writes it: its fields, its query and its mutations, the
* server functions every view calls, and the one row shape they all hold a manifestation in. A view
* imports what it shows from here and declares no query or write of its own, so a field added to
* manifestations is added here first — FIELDS or the extras, the query, the mutations, the validators —
* and then shown where it belongs.
*
* The query also reads the roles a board's card shows: the owner, the due date, the priority, the
* records it belongs to and the owner's picture. No mutation writes them. Writes are the title, the
* status and the extras.
*/
var FIELDS = {
	title: {
		name: "nomDeLaManifestation",
		id: "7YelN"
	},
	recordKey: null,
	recordCreated: null,
	status: null,
	start: null,
	owner: null,
	end: null,
	priority: null,
	belongsTo: null,
	ownerPicture: null
};
defineQuery({
	id: "readManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
defineMutation({
	id: "addManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	operation: "create",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
defineMutation({
	id: "updateManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	operation: "update",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
defineMutation({
	id: "deleteManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	operation: "delete",
	permissions: { userGroupTypes: ["LOGGED_IN_USERS"] }
});
/**
* What each control picks from, by field: the status's and every SELECT's choices as the field holds them
* now, and the rows each linked field can point at. Read once by a page and handed to its controls.
*/
/**
* Every list a control picks from, for a loader to hand its page, its drawer and its Add dialog. Choices
* are read live, so one added in Studio shows without a new build. Each list is a request of its own, so
* all of them are read at once.
*/
var loadOptions = createServerFn().handler(createSsrRpc("e69ead5e5ba1fc0489f210a1257b2cf63fd55a6b91482270c24336b5ce4e6673"));
/** What the list reads with: each of its search params, where to start, and the one board column it reads, if any. */
var ListFilters = z.object({
	q: z.string().optional(),
	status: z.string().optional(),
	sort: z.string().optional(),
	dir: z.enum(["asc", "desc"]).optional(),
	offset: z.union([z.coerce.number().int().min(0), z.string()]).optional(),
	/** A board column's choice id: only the rows with that status, a column's page at a time. */
	column: z.string().optional()
});
/** One page of manifestations, or of one board column, filtered and sorted as the list's search params say. */
var listItems = createServerFn().validator(ListFilters).handler(createSsrRpc("48df70c1bc446cccc1e429f9a471d8b838bc9132ded344aed32b69cc56c63454"));
/**
* One manifestation by its id, or null when there is none. Given the list's search params, it is null too when
* they leave the manifestation out: a board reads an edited card this way to learn whether it still belongs.
*/
var loadRecord = createServerFn().validator(ListFilters.extend({ recordId: z.string() })).handler(createSsrRpc("a398f752230ff889fefb1f03b704ad07b85b1c2f876681daea7807dcac43b169"));
/** A manifestation as the datasource answers with it. */
/** A manifestation as read, as a row. */
function toRow(record) {
	return {
		id: record.id,
		title: fieldText(record.fields[FIELDS.title.name]),
		status: FIELDS.status ? linkId(record.fields[FIELDS.status.name]) : null,
		recordKey: FIELDS.recordKey ? fieldText(record.fields[FIELDS.recordKey.name]) : "",
		recordCreated: FIELDS.recordCreated ? dateText(record.fields[FIELDS.recordCreated.name]) : null
	};
}
createServerFn({ method: "POST" }).validator(z.object({
	title: z.string().trim().min(1, "A name is required"),
	status: z.string().nullable()
})).handler(createSsrRpc("8e36502cfb4bbb0bcb850861a1585b6caebd52d9d2b1f18e059916295878d7f9"));
createServerFn({ method: "POST" }).validator(z.object({
	recordId: z.string(),
	title: z.string().trim().min(1, "A name is required").optional(),
	status: z.string().nullable().optional()
})).handler(createSsrRpc("73333879fc665b7482420acb1948139a38b5d0838160d915b33f1d0780001fbe"));
createServerFn({ method: "POST" }).validator(z.object({ recordId: z.string() })).handler(createSsrRpc("cd07c6356f24369773ae50e4f1509779bb99ce4ca5d0d5b4ae4c91366d3c45d3"));
// src/routes/_app/administration/manifestations/index.tsx
var $$splitComponentImporter$5 = () => import("./manifestations-BBjO9KAG.js");
var pageSettings$5 = definePage({
	visibility: { userGroupTypes: ["LOGGED_IN_USERS"] },
	title: "Administration – Manifestations"
});
var Route$5 = createFileRoute("/_app/administration/manifestations/")({
	beforeLoad: guardRoute(pageSettings$5),
	head: pageHead(pageSettings$5),
	validateSearch: (search) => ({
		...typeof search.q === "string" && search.q !== "" ? { q: search.q } : {},
		...FIELDS.status && typeof search.status === "string" && search.status !== "" ? { status: search.status } : {},
		...typeof search.sort === "string" && search.sort !== "" ? { sort: search.sort } : {},
		...search.dir === "asc" || search.dir === "desc" ? { dir: search.dir } : {},
		...typeof search.page === "number" && Number.isInteger(search.page) && search.page > 1 ? { page: search.page } : {},
		...typeof search.record === "string" && search.record !== "" ? { record: search.record } : {}
	}),
	loaderDeps: ({ search }) => ({
		q: search.q,
		...FIELDS.status ? { status: search.status } : {},
		sort: search.sort,
		dir: search.dir,
		page: search.page
	}),
	loader: async ({ deps }) => {
		try {
			let page = deps.page ?? 1;
			const [first, options] = await Promise.all([listItems({ data: {
				...deps,
				offset: (page - 1) * 50
			} }), loadOptions()]);
			let rows = first;
			if (rows.records.length === 0 && page > 1) {
				page = 1;
				rows = await listItems({ data: {
					...deps,
					offset: 0
				} });
			}
			return {
				...rows,
				page,
				options,
				failed: false
			};
		} catch (error) {
			console.error(error);
			return {
				records: [],
				total: 0,
				nextOffset: null,
				hidden: [],
				board: null,
				page: 1,
				options: {},
				failed: true
			};
		}
	},
	pendingComponent: () => /* @__PURE__ */ jsx(ListSkeleton, { shape: "table" }),
	pendingMs: 1e400,
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
defineQuery({
	id: "classementClubs",
	datasourceId: "629e8687-b347-4f49-ac99-6bd700a447a5",
	fields: { nomDuClub: "HkMRN" },
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
defineQuery({
	id: "classementManifestations",
	datasourceId: "5d2ac1d9-76c0-413f-9598-f298fe489ba8",
	fields: { nomDeLaManifestation: "7YelN" },
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
defineQuery({
	id: "classementDomaines",
	datasourceId: "27f12a61-5d8e-4d71-a720-9b252710e64e",
	fields: {
		nom: "XzmXB",
		ordre: "NkfQO"
	},
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
defineQuery({
	id: "classementDepots",
	datasourceId: "64556f7b-8c6f-4717-ba50-b931a6101b02",
	fields: {
		club: "7rOts",
		manifestation: "VUDDr",
		statut: "p3Bok",
		quantit: "dcp0F",
		pointsDeLAction: "Z8NLC",
		domaine: "sYw6Y"
	},
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
var loadClassement = createServerFn().validator(z.object({ q: z.string().optional() })).handler(createSsrRpc("156ef94c18148ba5a9c0ea5e580176efa3cb5ad4a3842d0bd9b4ca92c32330ed"));
// src/routes/_public/_section/classement/index.tsx
var $$splitComponentImporter$4 = () => import("./classement-a30NZYgK.js");
var $$splitErrorComponentImporter$3 = () => import("./classement-CErfB-bl.js");
var pageSettings$4 = definePage({
	visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] },
	title: "Classement | Trophée Engagement",
	description: "Le classement général des clubs et des manifestations du Trophée Engagement, points par domaine."
});
var searchSchema = z.object({
	q: z.string().optional(),
	onglet: z.enum(["clubs", "manifestations"]).catch("clubs")
});
z.object({
	type: z.enum(["club", "manifestation"]),
	id: z.string(),
	name: z.string()
});
var Route$4 = createFileRoute("/_public/_section/classement/")({
	validateSearch: searchSchema,
	beforeLoad: guardRoute(pageSettings$4),
	loaderDeps: ({ search }) => ({ q: search.q }),
	loader: ({ deps }) => loadClassement({ data: { q: deps.q } }),
	head: pageHead(pageSettings$4),
	pendingComponent: () => /* @__PURE__ */ jsx(ListSkeleton, {
		shape: "table",
		rows: 6
	}),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$3, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
// src/routes/_public/_section/domaines/index.tsx?tsr-shared=1
function DomainesSkeleton() {
	return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-6",
		"aria-busy": "true",
		children: [
			/* @__PURE__ */ jsx(Skeleton, { className: "h-10 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-8 w-64" }),
			/* @__PURE__ */ jsxs("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ jsx(Skeleton, { className: "h-40 w-full" }),
					/* @__PURE__ */ jsx(Skeleton, { className: "h-40 w-full" }),
					/* @__PURE__ */ jsx(Skeleton, { className: "h-40 w-full" }),
					/* @__PURE__ */ jsx(Skeleton, { className: "h-40 w-full" })
				]
			})
		]
	});
}
// src/server/domaines.ts
var KindSchema = z.enum(["club", "manifestation"]);
/** The address segment of a domain, from its name: "Développement Durable" reads developpement-durable. */
function domaineSlug(nom) {
	return nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
var domainesDepotCreate = defineMutation({
	id: "domainesDepotCreate",
	datasourceId: "64556f7b-8c6f-4717-ba50-b931a6101b02",
	operation: "create",
	fields: {
		nomDuDeposant: "Z57s0",
		action: "OpwtR",
		club: "7rOts",
		manifestation: "VUDDr",
		statut: "p3Bok",
		fichiersJustificatifs: "6DJs7",
		photosJustificatives: "8nqw3",
		commentaire: "BlYR5",
		quantite: "dcp0F",
		date: "f6JRJ"
	},
	permissions: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] }
});
/** The domains, in their display order. */
var listDomaines = createServerFn().handler(createSsrRpc("ac68632636208866b2a74e022ca728dc6f53d43ed7796277e197430f54b4cac1"));
/** The actions of one domain that the identity's kind may file for, in their display order. */
var loadDomaineActions = createServerFn().validator(z.object({
	domaineId: z.string(),
	kind: KindSchema
})).handler(createSsrRpc("d897c066c93b11e6306693bbaf7c3cb4032f69ef64df4ca09030fbaa34986456"));
var AttachmentSchema = z.object({
	url: z.string(),
	filename: z.string().nullish(),
	id: z.string().nullish(),
	type: z.string().nullish()
});
var SubmitSchema = z.object({
	kind: KindSchema,
	identityId: z.string().min(1),
	actionId: z.string().min(1),
	nom: z.string(),
	quantite: z.number().int().nullable(),
	commentaire: z.string(),
	fichiers: z.array(AttachmentSchema),
	photos: z.array(AttachmentSchema)
});
/** Files one Dépôt for an action. The action and its Cible are checked here, and the status is set here. */
var submitDepot = createServerFn({ method: "POST" }).validator(SubmitSchema).handler(createSsrRpc("675ef73296c74f84f025fe804f98cdd5396a181cbc68656c1d091db40839354c"));
// src/routes/_public/_section/domaines/index.tsx
var $$splitComponentImporter$3 = () => import("./domaines-PoAV_8k3.js");
var $$splitErrorComponentImporter$2 = () => import("./domaines-DX_hyfcp.js");
var pageSettings$3 = definePage({
	visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] },
	title: "Domaines d'engagement | Trophée Engagement",
	description: "Choisissez un domaine d'engagement et déposez vos justificatifs pour le Trophée Engagement de la Ligue Auvergne Rhône Alpes de triathlon."
});
var Route$3 = createFileRoute("/_public/_section/domaines/")({
	beforeLoad: guardRoute(pageSettings$3),
	head: pageHead(pageSettings$3),
	loader: () => listDomaines(),
	pendingComponent: DomainesSkeleton,
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$2, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
// src/routes/_public/_section/domaines/$slug.tsx?tsr-shared=1
function DetailSkeleton() {
	return /* @__PURE__ */ jsxs("div", {
		className: "grid gap-6",
		"aria-busy": "true",
		children: [
			/* @__PURE__ */ jsx(Skeleton, { className: "h-10 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-10 w-64" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-64 w-full" })
		]
	});
}
// src/routes/_public/_section/domaines/$slug.tsx
var $$splitComponentImporter$2 = () => import("./_slug-5ZtWXhnE.js");
var $$splitErrorComponentImporter$1 = () => import("./_slug-BczZ51no.js");
var pageSettings$2 = definePage({
	visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] },
	title: "Actions d'un domaine | Trophée Engagement",
	description: "Les actions d'un domaine d'engagement du Trophée Engagement et le dépôt de leurs justificatifs à la Ligue Auvergne Rhône Alpes de triathlon."
});
var Route$2 = createFileRoute("/_public/_section/domaines/$slug")({
	beforeLoad: guardRoute(pageSettings$2),
	loader: () => listDomaines(),
	head: (ctx) => {
		const domaine = ctx.loaderData?.find((item) => domaineSlug(item.fields.nom ?? "") === ctx.params.slug);
		return pageHead({
			...pageSettings$2,
			title: domaine ? `${domaine.fields.nom ?? ""} | Trophée Engagement` : pageSettings$2.title
		})(ctx);
	},
	pendingComponent: DetailSkeleton,
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$1, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
// src/routes/_public/_section/espace/index.tsx?tsr-shared=1
function EspaceSkeleton() {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-6 py-8",
		children: [
			/* @__PURE__ */ jsx(Skeleton, { className: "h-10 w-2/3" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-40 w-full" }),
			/* @__PURE__ */ jsx(Skeleton, { className: "h-72 w-full" })
		]
	});
}
// src/server/espace.ts
var espaceClassement = createServerFn().handler(createSsrRpc("3b2205578250c52c6c18deb3e9ed6ac75fcd96f22ebad650d7a256b82c301afc"));
var espaceMonEspace = createServerFn().validator(z.object({
	type: z.enum(["club", "manifestation"]),
	id: z.string()
})).handler(createSsrRpc("aba63127f28298436aea77d3670cb04ebba608f67099f37128e199e681d04648"));
// src/routes/_public/_section/espace/index.tsx
var $$splitComponentImporter$1 = () => import("./espace-Q_nFrVY2.js");
var $$splitErrorComponentImporter = () => import("./espace-DIU71nZE.js");
var pageSettings$1 = definePage({
	visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] },
	title: "Mon espace | Trophée Engagement",
	description: "Vos points, vos dépôts et le classement en direct du Trophée Engagement."
});
var Route$1 = createFileRoute("/_public/_section/espace/")({
	beforeLoad: guardRoute(pageSettings$1),
	loader: () => espaceClassement(),
	head: pageHead(pageSettings$1),
	pendingComponent: EspaceSkeleton,
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
// src/routes/_public/_section/selection/index.tsx
var $$splitComponentImporter = () => import("./selection-CEPBUe89.js");
var pageSettings = definePage({
	visibility: { userGroupTypes: ["NON_LOGGED_IN_USERS", "LOGGED_IN_USERS"] },
	title: "Trophée Engagement | Sélection",
	description: "Choisissez votre club ou votre manifestation pour déposer vos actions au Trophée Engagement."
});
var Route = createFileRoute("/_public/_section/selection/")({
	beforeLoad: guardRoute(pageSettings),
	head: pageHead(pageSettings),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
// src/routeTree.gen.ts
var AppRoute = Route$19.update({
	id: "/_app",
	getParentRoute: () => Route$20
});
var AuthRoute = Route$18.update({
	id: "/_auth",
	getParentRoute: () => Route$20
});
var PublicRoute = Route$17.update({
	id: "/_public",
	getParentRoute: () => Route$20
});
var RobotsDottxtRoute = Route$16.update({
	id: "/robots.txt",
	path: "/robots.txt",
	getParentRoute: () => Route$20
});
var SitemapDotxmlRoute = Route$15.update({
	id: "/sitemap.xml",
	path: "/sitemap.xml",
	getParentRoute: () => Route$20
});
var AuthForgotPasswordRoute = Route$14.update({
	id: "/forgot-password",
	path: "/forgot-password",
	getParentRoute: () => AuthRoute
});
var AuthLoginRoute = Route$13.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => AuthRoute
});
var AuthResetPasswordRoute = Route$12.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => AuthRoute
});
var PublicIndexRoute = Route$11.update({
	id: "/",
	path: "/",
	getParentRoute: () => PublicRoute
});
var PublicSectionRoute = Route$10.update({
	id: "/_section",
	getParentRoute: () => PublicRoute
});
var AppAdministrationIndexRoute = Route$9.update({
	id: "/administration/",
	path: "/administration/",
	getParentRoute: () => AppRoute
});
var AppAdministrationSaisieRoute = Route$8.update({
	id: "/administration/saisie",
	path: "/administration/saisie",
	getParentRoute: () => AppRoute
});
var AppAdministrationActionsIndexRoute = Route$7.update({
	id: "/administration/actions/",
	path: "/administration/actions/",
	getParentRoute: () => AppRoute
});
var AppAdministrationClubsIndexRoute = Route$6.update({
	id: "/administration/clubs/",
	path: "/administration/clubs/",
	getParentRoute: () => AppRoute
});
var AppAdministrationManifestationsIndexRoute = Route$5.update({
	id: "/administration/manifestations/",
	path: "/administration/manifestations/",
	getParentRoute: () => AppRoute
});
var PublicSectionClassementIndexRoute = Route$4.update({
	id: "/classement/",
	path: "/classement/",
	getParentRoute: () => PublicSectionRoute
});
var PublicSectionDomainesIndexRoute = Route$3.update({
	id: "/domaines/",
	path: "/domaines/",
	getParentRoute: () => PublicSectionRoute
});
var PublicSectionDomainesSlugRoute = Route$2.update({
	id: "/domaines/$slug",
	path: "/domaines/$slug",
	getParentRoute: () => PublicSectionRoute
});
var PublicSectionEspaceIndexRoute = Route$1.update({
	id: "/espace/",
	path: "/espace/",
	getParentRoute: () => PublicSectionRoute
});
var PublicSectionSelectionIndexRoute = Route.update({
	id: "/selection/",
	path: "/selection/",
	getParentRoute: () => PublicSectionRoute
});
var AppRouteChildren = {
	AppAdministrationSaisieRoute,
	AppAdministrationIndexRoute,
	AppAdministrationActionsIndexRoute,
	AppAdministrationClubsIndexRoute,
	AppAdministrationManifestationsIndexRoute
};
var AppRouteWithChildren = AppRoute._addFileChildren(AppRouteChildren);
var AuthRouteChildren = {
	AuthForgotPasswordRoute,
	AuthLoginRoute,
	AuthResetPasswordRoute
};
var AuthRouteWithChildren = AuthRoute._addFileChildren(AuthRouteChildren);
var PublicSectionRouteChildren = {
	PublicSectionDomainesSlugRoute,
	PublicSectionClassementIndexRoute,
	PublicSectionDomainesIndexRoute,
	PublicSectionEspaceIndexRoute,
	PublicSectionSelectionIndexRoute
};
var PublicRouteChildren = {
	PublicSectionRoute: PublicSectionRoute._addFileChildren(PublicSectionRouteChildren),
	PublicIndexRoute
};
var rootRouteChildren = {
	AppRoute: AppRouteWithChildren,
	AuthRoute: AuthRouteWithChildren,
	PublicRoute: PublicRoute._addFileChildren(PublicRouteChildren),
	RobotsDottxtRoute,
	SitemapDotxmlRoute
};
var routeTree = Route$20._addFileChildren(rootRouteChildren)._addFileTypes();
// src/router.tsx
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		context: initialSoftrContext(),
		scrollRestoration: true,
		defaultPreload: "intent",
		defaultPreloadStaleTime: 0
	});
}
export { adminSetDepotStatut as A, FIELDS$2 as C, adminDepotCreate as D, Route$9 as E, Route$18 as F, useTheme as I, Badge as L, Route$12 as M, Route$13 as N, adminLoadActions as O, Route$14 as P, Route$7 as S, toRow$2 as T, toRow as _, Route$2 as a, loadRecord$1 as b, domaineSlug as c, submitDepot as d, DomainesSkeleton as f, loadRecord as g, getRouter, FIELDS as h, EspaceSkeleton as i, Skeleton as j, adminSaisieDepot as k, domainesDepotCreate as l, Route$5 as m, Route$1 as n, DetailSkeleton as o, Route$4 as p, espaceMonEspace as r, Route$3 as s, router_exports as t, loadDomaineActions as u, Route$6 as v, loadRecord$2 as w, toRow$1 as x, FIELDS$1 as y };
