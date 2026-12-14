import { g as toReturnPath, u as useAuthSettings, v as createSsrRpc } from "./dist-C4oo2NuT.js";
import * as React from "react";
import { useActionState, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { Link, isRedirect, useLocation, useNavigate, useRouter } from "@tanstack/react-router";
import { r as createServerFn } from "../server.js";
import { z } from "zod";
import { OTPInput, OTPInputContext, REGEXP_ONLY_DIGITS } from "input-otp";
import { Check, Circle, CircleAlert, CircleCheck, Copy, Download, Loader2Icon, MinusIcon, Printer, TimerOff, UserX } from "lucide-react";
import { cva } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Avatar as Avatar$1 } from "@base-ui/react/avatar";
import { Button as Button$1 } from "@base-ui/react/button";
import { Separator as Separator$1 } from "@base-ui/react/separator";
import { Input as Input$1 } from "@base-ui/react/input";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
// node_modules/.pnpm/@tanstack+react-start@1.170.1_@types+react@19.3.3_react-dom@19.3.1_react@19.3.1__react@_22fdd9a91a4859532b34e59254dfe812/node_modules/@tanstack/react-start/dist/esm/useServerFn.js
function useServerFn(serverFn) {
	const router = useRouter();
	return React.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
// src/lib/app.ts
var APP_NAME = "Trophée Engagement";
// src/lib/utils.ts
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
// src/components/ui/button.tsx
var buttonVariants = cva("group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground hover:bg-primary/80",
			outline: "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
			secondary: "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
			ghost: "hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground",
			destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			default: "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
			sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
			lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			icon: "size-8",
			"icon-xs": "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
			"icon-sm": "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
			"icon-lg": "size-9"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
function Button({ className, variant = "default", size = "default", ...props }) {
	return /* @__PURE__ */ jsx(Button$1, {
		"data-slot": "button",
		"data-variant": variant,
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		...props
	});
}
// src/components/ui/card.tsx
function Card({ className, size = "default", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card",
		"data-size": size,
		className: cn("group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(5)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl", className),
		...props
	});
}
function CardHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-header",
		className: cn("group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)", className),
		...props
	});
}
function CardTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-title",
		className: cn("font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm", className),
		...props
	});
}
function CardDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-description",
		className: cn("text-sm text-muted-foreground", className),
		...props
	});
}
function CardContent({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-content",
		className: cn("px-(--card-spacing)", className),
		...props
	});
}
function CardFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "card-footer",
		className: cn("flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)", className),
		...props
	});
}
// src/hooks/use-mobile.ts
var MOBILE_BREAKPOINT = 768;
function useIsMobile() {
	const [isMobile, setIsMobile] = React.useState(void 0);
	React.useEffect(() => {
		const mql = window.matchMedia(`(max-width: 767px)`);
		const onChange = () => {
			setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
		};
		mql.addEventListener("change", onChange);
		setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
		return () => mql.removeEventListener("change", onChange);
	}, []);
	return !!isMobile;
}
// src/components/ui/alert.tsx
var alertVariants = cva("group/alert relative grid w-full gap-0.5 rounded-lg border px-2.5 py-2 text-left text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pr-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4", {
	variants: { variant: {
		default: "bg-card text-card-foreground",
		destructive: "bg-card text-destructive *:data-[slot=alert-description]:text-destructive/90 *:[svg]:text-current"
	} },
	defaultVariants: { variant: "default" }
});
function Alert({ className, variant, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert",
		role: "alert",
		className: cn(alertVariants({ variant }), className),
		...props
	});
}
function AlertTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert-title",
		className: cn("font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground", className),
		...props
	});
}
function AlertDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert-description",
		className: cn("text-sm text-balance text-muted-foreground md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4", className),
		...props
	});
}
// src/components/ui/avatar.tsx
function Avatar({ className, size = "default", ...props }) {
	return /* @__PURE__ */ jsx(Avatar$1.Root, {
		"data-slot": "avatar",
		"data-size": size,
		className: cn("group/avatar relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6 dark:after:mix-blend-lighten", className),
		...props
	});
}
function AvatarImage({ className, ...props }) {
	return /* @__PURE__ */ jsx(Avatar$1.Image, {
		"data-slot": "avatar-image",
		className: cn("aspect-square size-full rounded-full object-cover", className),
		...props
	});
}
function AvatarFallback({ className, ...props }) {
	return /* @__PURE__ */ jsx(Avatar$1.Fallback, {
		"data-slot": "avatar-fallback",
		className: cn("flex size-full items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground group-data-[size=sm]/avatar:text-xs", className),
		...props
	});
}
// src/components/ui/separator.tsx
function Separator({ className, orientation = "horizontal", ...props }) {
	return /* @__PURE__ */ jsx(Separator$1, {
		"data-slot": "separator",
		orientation,
		className: cn("shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch", className),
		...props
	});
}
// src/components/ui/button-group.tsx
var buttonGroupVariants = cva("flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-lg [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1", {
	variants: { orientation: {
		horizontal: "*:data-slot:rounded-r-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-r-lg! [&>[data-slot]~[data-slot]]:rounded-l-none [&>[data-slot]~[data-slot]]:border-l-0",
		vertical: "flex-col *:data-slot:rounded-b-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-lg! [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0"
	} },
	defaultVariants: { orientation: "horizontal" }
});
function ButtonGroup({ className, orientation, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		role: "group",
		"data-slot": "button-group",
		"data-orientation": orientation,
		className: cn(buttonGroupVariants({ orientation }), className),
		...props
	});
}
// src/components/ui/label.tsx
function Label({ className, ...props }) {
	return /* @__PURE__ */ jsx("label", {
		"data-slot": "label",
		className: cn("flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50", className),
		...props
	});
}
// src/components/ui/field.tsx
function FieldGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "field-group",
		className: cn("group/field-group @container/field-group flex w-full flex-col gap-5 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4", className),
		...props
	});
}
var fieldVariants = cva("group/field flex w-full gap-2 data-[invalid=true]:text-destructive", {
	variants: { orientation: {
		vertical: "flex-col *:w-full [&>.sr-only]:w-auto",
		horizontal: "flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
		responsive: "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px"
	} },
	defaultVariants: { orientation: "vertical" }
});
function Field({ className, orientation = "vertical", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		role: "group",
		"data-slot": "field",
		"data-orientation": orientation,
		className: cn(fieldVariants({ orientation }), className),
		...props
	});
}
function FieldLabel({ className, ...props }) {
	return /* @__PURE__ */ jsx(Label, {
		"data-slot": "field-label",
		className: cn("group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50 has-data-checked:border-primary/30 has-data-checked:bg-primary/5 has-[>[data-slot=field]]:rounded-lg has-[>[data-slot=field]]:border has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-muted/50 has-[>[data-slot=field]]:has-[:focus-visible]:border-ring has-[>[data-slot=field]]:has-[:focus-visible]:ring-3 has-[>[data-slot=field]]:has-[:focus-visible]:ring-ring/50 *:data-[slot=field]:p-2.5 dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10", "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col", className),
		...props
	});
}
function FieldDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("p", {
		"data-slot": "field-description",
		className: cn("text-left text-sm leading-normal font-normal text-muted-foreground group-has-data-horizontal/field:text-balance [[data-variant=legend]+&]:-mt-1.5", "last:mt-0 nth-last-2:-mt-1", "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", className),
		...props
	});
}
function FieldSeparator({ children, className, ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "field-separator",
		"data-content": !!children,
		className: cn("relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2", className),
		...props,
		children: [/* @__PURE__ */ jsx(Separator, { className: "absolute inset-0 top-1/2" }), children && /* @__PURE__ */ jsx("span", {
			className: "relative mx-auto block w-fit bg-background px-2 text-muted-foreground",
			"data-slot": "field-separator-content",
			children
		})]
	});
}
function FieldError({ className, children, errors, ...props }) {
	const content = useMemo(() => {
		if (children) return children;
		if (!errors?.length) return null;
		const uniqueErrors = [...new Map(errors.map((error) => [error?.message, error])).values()];
		if (uniqueErrors.length === 1) return uniqueErrors[0]?.message;
		return /* @__PURE__ */ jsx("ul", {
			className: "ml-4 flex list-disc flex-col gap-1",
			children: uniqueErrors.map((error, index) => error?.message && /* @__PURE__ */ jsx("li", { children: error.message }, index))
		});
	}, [children, errors]);
	if (!content) return null;
	return /* @__PURE__ */ jsx("div", {
		role: "alert",
		"data-slot": "field-error",
		className: cn("text-sm font-normal text-destructive", className),
		...props,
		children: content
	});
}
// src/components/ui/input.tsx
function Input({ className, type, ...props }) {
	return /* @__PURE__ */ jsx(Input$1, {
		type,
		"data-slot": "input",
		className: cn("h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40", className),
		...props
	});
}
// src/components/ui/textarea.tsx
function Textarea({ className, ...props }) {
	return /* @__PURE__ */ jsx("textarea", {
		"data-slot": "textarea",
		className: cn("flex field-sizing-content min-h-16 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40", className),
		...props
	});
}
// src/components/ui/input-group.tsx
function InputGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "input-group",
		role: "group",
		className: cn("group/input-group relative flex h-8 w-full min-w-0 items-center rounded-lg border border-input transition-colors outline-none in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:bg-input/50 has-disabled:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto dark:bg-input/30 dark:has-disabled:bg-input/80 dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5", className),
		...props
	});
}
var inputGroupAddonVariants = cva("flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4", {
	variants: { align: {
		"inline-start": "order-first pl-2 has-[>button]:ml-[-0.3rem] has-[>kbd]:ml-[-0.15rem]",
		"inline-end": "order-last pr-2 has-[>button]:mr-[-0.3rem] has-[>kbd]:mr-[-0.15rem]",
		"block-start": "order-first w-full justify-start px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2",
		"block-end": "order-last w-full justify-start px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2"
	} },
	defaultVariants: { align: "inline-start" }
});
function InputGroupAddon({ className, align = "inline-start", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		role: "group",
		"data-slot": "input-group-addon",
		"data-align": align,
		className: cn(inputGroupAddonVariants({ align }), className),
		onClick: (e) => {
			if (e.target.closest("button")) return;
			e.currentTarget.parentElement?.querySelector("input")?.focus();
		},
		...props
	});
}
var inputGroupButtonVariants = cva("flex items-center gap-2 text-sm shadow-none", {
	variants: { size: {
		xs: "h-6 gap-1 rounded-[calc(var(--radius)-3px)] px-1.5 [&>svg:not([class*='size-'])]:size-3.5",
		sm: "",
		"icon-xs": "size-6 rounded-[calc(var(--radius)-3px)] p-0 has-[>svg]:p-0",
		"icon-sm": "size-8 p-0 has-[>svg]:p-0"
	} },
	defaultVariants: { size: "xs" }
});
function InputGroupButton({ className, type = "button", variant = "ghost", size = "xs", ...props }) {
	return /* @__PURE__ */ jsx(Button, {
		type,
		"data-size": size,
		variant,
		className: cn(inputGroupButtonVariants({ size }), className),
		...props
	});
}
function InputGroupText({ className, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		className: cn("flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4", className),
		...props
	});
}
function InputGroupInput({ className, ...props }) {
	return /* @__PURE__ */ jsx(Input, {
		"data-slot": "input-group-control",
		className: cn("flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent", className),
		...props
	});
}
// src/components/ui/input-otp.tsx
function InputOTP({ className, containerClassName, ...props }) {
	return /* @__PURE__ */ jsx(OTPInput, {
		"data-slot": "input-otp",
		containerClassName: cn("cn-input-otp flex items-center gap-2 has-disabled:opacity-50", containerClassName),
		spellCheck: false,
		className: cn("disabled:cursor-not-allowed", className),
		...props
	});
}
function InputOTPGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "input-otp-group",
		className: cn("flex items-center rounded-lg has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40", className),
		...props
	});
}
function InputOTPSlot({ index, className, ...props }) {
	const { char, hasFakeCaret, isActive } = React.useContext(OTPInputContext).slots[index] ?? {};
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "input-otp-slot",
		"data-active": isActive,
		className: cn("relative flex size-8 items-center justify-center border-y border-r border-input text-sm transition-all outline-none first:rounded-l-lg first:border-l last:rounded-r-lg aria-invalid:border-destructive data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-3 data-[active=true]:ring-ring/50 data-[active=true]:aria-invalid:border-destructive data-[active=true]:aria-invalid:ring-destructive/20 dark:bg-input/30 dark:data-[active=true]:aria-invalid:ring-destructive/40", className),
		...props,
		children: [char, hasFakeCaret && /* @__PURE__ */ jsx("div", {
			className: "pointer-events-none absolute inset-0 flex items-center justify-center",
			children: /* @__PURE__ */ jsx("div", { className: "h-4 w-px animate-caret-blink bg-foreground duration-1000" })
		})]
	});
}
function InputOTPSeparator({ ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "input-otp-separator",
		className: "flex items-center [&_svg:not([class*='size-'])]:size-4",
		role: "separator",
		...props,
		children: /* @__PURE__ */ jsx(MinusIcon, {})
	});
}
// src/components/ui/item.tsx
var itemVariants = cva("group/item flex w-full flex-wrap items-center rounded-lg border text-sm transition-colors duration-100 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [a]:transition-colors [a]:hover:bg-muted", {
	variants: {
		variant: {
			default: "border-transparent",
			outline: "border-border",
			muted: "border-transparent bg-muted/50"
		},
		size: {
			default: "gap-2.5 px-3 py-2.5",
			sm: "gap-2.5 px-3 py-2.5",
			xs: "gap-2 px-2.5 py-2 in-data-[slot=dropdown-menu-content]:p-0"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
function Item({ className, variant = "default", size = "default", render, ...props }) {
	return useRender({
		defaultTagName: "div",
		props: mergeProps({ className: cn(itemVariants({
			variant,
			size,
			className
		})) }, props),
		render,
		state: {
			slot: "item",
			variant,
			size
		}
	});
}
var itemMediaVariants = cva("flex shrink-0 items-center justify-center gap-2 group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:self-start [&_svg]:pointer-events-none", {
	variants: { variant: {
		default: "bg-transparent",
		icon: "[&_svg:not([class*='size-'])]:size-4",
		image: "size-10 overflow-hidden rounded-sm group-data-[size=sm]/item:size-8 group-data-[size=xs]/item:size-6 [&_img]:size-full [&_img]:object-cover"
	} },
	defaultVariants: { variant: "default" }
});
function ItemMedia({ className, variant = "default", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "item-media",
		"data-variant": variant,
		className: cn(itemMediaVariants({
			variant,
			className
		})),
		...props
	});
}
function ItemContent({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "item-content",
		className: cn("flex flex-1 flex-col gap-1 group-data-[size=xs]/item:gap-0 [&+[data-slot=item-content]]:flex-none", className),
		...props
	});
}
function ItemTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "item-title",
		className: cn("line-clamp-1 flex w-fit items-center gap-2 text-sm leading-snug font-medium underline-offset-4", className),
		...props
	});
}
function ItemActions({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "item-actions",
		className: cn("flex items-center gap-2", className),
		...props
	});
}
// src/components/ui/spinner.tsx
function Spinner({ className, ...props }) {
	return /* @__PURE__ */ jsx(Loader2Icon, {
		"data-slot": "spinner",
		role: "status",
		"aria-label": "Loading",
		className: cn("size-4 animate-spin", className),
		...props
	});
}
// src/components/ui/empty.tsx
function Empty({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "empty",
		className: cn("flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 rounded-xl border-dashed p-6 text-center text-balance", className),
		...props
	});
}
function EmptyHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "empty-header",
		className: cn("flex max-w-sm flex-col items-center gap-2", className),
		...props
	});
}
var emptyMediaVariants = cva("mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0", {
	variants: { variant: {
		default: "bg-transparent",
		icon: "flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground [&_svg:not([class*='size-'])]:size-4"
	} },
	defaultVariants: { variant: "default" }
});
function EmptyMedia({ className, variant = "default", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "empty-icon",
		"data-variant": variant,
		className: cn(emptyMediaVariants({
			variant,
			className
		})),
		...props
	});
}
function EmptyTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "empty-title",
		className: cn("font-heading text-sm font-medium tracking-tight", className),
		...props
	});
}
function EmptyDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "empty-description",
		className: cn("text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary", className),
		...props
	});
}
function EmptyContent({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "empty-content",
		className: cn("flex w-full max-w-sm min-w-0 flex-col items-center gap-2.5 text-sm text-balance", className),
		...props
	});
}
// src/components/auth.tsx
function useGoToReturnPath() {
	const navigate = useNavigate();
	const location = useLocation();
	return () => {
		navigate(toReturnPath(location));
		return new Promise(() => {});
	};
}
function CodeSlots({ invalid }) {
	const slot = (index) => /* @__PURE__ */ jsx(InputOTPSlot, {
		index,
		"aria-invalid": invalid || void 0,
		className: "h-11 w-10 text-lg sm:h-12 sm:w-11 sm:text-xl"
	}, index);
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		/* @__PURE__ */ jsx(InputOTPGroup, { children: [
			0,
			1,
			2
		].map(slot) }),
		/* @__PURE__ */ jsx(InputOTPSeparator, {}),
		/* @__PURE__ */ jsx(InputOTPGroup, { children: [
			3,
			4,
			5
		].map(slot) })
	] });
}
function AuthCard({ title, description, children }) {
	return /* @__PURE__ */ jsxs(Card, {
		className: "[--card-spacing:--spacing(6)]",
		children: [/* @__PURE__ */ jsxs(CardHeader, {
			className: "justify-items-center text-center",
			children: [/* @__PURE__ */ jsx(CardTitle, {
				className: "text-xl",
				children: title
			}), /* @__PURE__ */ jsx(CardDescription, {
				className: "text-balance",
				children: description
			})]
		}), /* @__PURE__ */ jsx(CardContent, { children })]
	});
}
function StatusCard({ icon, title, description, children }) {
	return /* @__PURE__ */ jsx(Card, {
		className: "[--card-spacing:--spacing(6)]",
		children: /* @__PURE__ */ jsxs(Empty, {
			className: "gap-(--card-spacing) px-(--card-spacing) py-0",
			children: [/* @__PURE__ */ jsxs(EmptyHeader, {
				className: "gap-1",
				children: [
					/* @__PURE__ */ jsx(EmptyMedia, {
						variant: "icon",
						children: icon
					}),
					/* @__PURE__ */ jsx(EmptyTitle, {
						className: "text-xl tracking-normal",
						children: title
					}),
					/* @__PURE__ */ jsx(EmptyDescription, {
						className: "leading-normal",
						children: description
					})
				]
			}), /* @__PURE__ */ jsx(EmptyContent, { children })]
		})
	});
}
function EmailLine({ email, onChange }) {
	return /* @__PURE__ */ jsxs(Item, {
		variant: "outline",
		size: "sm",
		children: [
			/* @__PURE__ */ jsx(ItemMedia, { children: /* @__PURE__ */ jsx(Avatar, {
				size: "sm",
				children: /* @__PURE__ */ jsx(AvatarFallback, {
					className: "uppercase",
					children: email.charAt(0)
				})
			}) }),
			/* @__PURE__ */ jsx(ItemContent, {
				className: "min-w-0",
				children: /* @__PURE__ */ jsx(ItemTitle, {
					className: "block max-w-full truncate",
					children: email
				})
			}),
			onChange ? /* @__PURE__ */ jsx(ItemActions, { children: /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "link",
				size: "xs",
				onClick: onChange,
				children: "Modifier"
			}) }) : null
		]
	});
}
function CodeField({ error, onResend }) {
	const [seconds, setSeconds] = useState(60);
	const [code, setCode] = useState("");
	const input = useRef(null);
	useEffect(() => {
		if (seconds === 0) return;
		const timer = setTimeout(() => setSeconds(seconds - 1), 1e3);
		return () => clearTimeout(timer);
	}, [seconds]);
	useEffect(() => {
		const form = input.current?.form;
		if (!form) return;
		const clear = () => setCode("");
		form.addEventListener("reset", clear);
		return () => form.removeEventListener("reset", clear);
	}, []);
	return /* @__PURE__ */ jsxs(Field, {
		"data-invalid": error ? true : void 0,
		children: [
			/* @__PURE__ */ jsx(FieldLabel, {
				htmlFor: "code",
				className: "sr-only",
				children: "Verification code"
			}),
			/* @__PURE__ */ jsx(InputOTP, {
				ref: input,
				id: "code",
				name: "code",
				value: code,
				onChange: setCode,
				onComplete: () => input.current?.form?.requestSubmit(),
				maxLength: 6,
				pattern: REGEXP_ONLY_DIGITS,
				autoComplete: "one-time-code",
				containerClassName: "justify-center",
				autoFocus: true,
				required: true,
				children: /* @__PURE__ */ jsx(CodeSlots, { invalid: Boolean(error) })
			}),
			/* @__PURE__ */ jsx(FieldError, {
				className: "text-center",
				children: error
			}),
			/* @__PURE__ */ jsxs(FieldDescription, {
				className: "text-center",
				children: [
					"Didn't get it?",
					" ",
					seconds > 0 ? /* @__PURE__ */ jsxs("span", {
						className: "tabular-nums",
						children: ["Resend in 0:", String(seconds).padStart(2, "0")]
					}) : /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "underline underline-offset-4 hover:text-primary",
						onClick: () => {
							setSeconds(60);
							onResend();
						},
						children: "Resend code"
					})
				]
			})
		]
	});
}
var strongPasswordRules = [
	{
		label: "12 caractères ou plus",
		test: (password) => password.length >= 12
	},
	{
		label: "Majuscules et minuscules",
		test: (password) => /[a-z]/.test(password) && /[A-Z]/.test(password)
	},
	{
		label: "Un chiffre",
		test: (password) => /\d/.test(password)
	},
	{
		label: "Un symbole",
		test: (password) => /\W/.test(password)
	}
];
function PasswordChecklist({ password }) {
	const met = strongPasswordRules.filter((rule) => rule.test(password)).length;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-2 text-sm text-muted-foreground",
		children: [/* @__PURE__ */ jsx("div", {
			className: "grid grid-cols-4 gap-1",
			children: strongPasswordRules.map((rule, index) => /* @__PURE__ */ jsx("div", { className: index < met ? "h-1 rounded-full bg-primary transition-colors" : "h-1 rounded-full bg-muted transition-colors" }, rule.label))
		}), /* @__PURE__ */ jsx("ul", {
			className: "grid grid-cols-2 gap-x-3 gap-y-1",
			children: strongPasswordRules.map((rule) => rule.test(password) ? /* @__PURE__ */ jsxs("li", {
				className: "flex items-center gap-2 text-foreground",
				children: [/* @__PURE__ */ jsx(CircleCheck, { className: "size-4" }), rule.label]
			}, rule.label) : /* @__PURE__ */ jsxs("li", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ jsx(Circle, { className: "size-4" }), rule.label]
			}, rule.label))
		})]
	});
}
function LinkExpiredCard({ title, action }) {
	return /* @__PURE__ */ jsx(StatusCard, {
		icon: /* @__PURE__ */ jsx(TimerOff, {}),
		title,
		description: "Ces liens ne fonctionnent que pendant un temps limité",
		children: /* @__PURE__ */ jsx(Button, {
			className: "w-full",
			nativeButton: false,
			render: /* @__PURE__ */ jsx(Link, {
				to: action.to,
				search: ({ token, ...rest }) => rest
			}),
			children: action.label
		})
	});
}
var userLimitMessage = "Le nombre maximal d’utilisateurs de l’application est atteint.";
var notInPlanMessage = "This sign-in method is not included in the app’s plan. Contact the app owner for help.";
var secondFactorNotInPlanMessage = "This sign-in step is not included in the app’s plan. Contact the app owner for help.";
function UserLimitCard() {
	return /* @__PURE__ */ jsx(StatusCard, {
		icon: /* @__PURE__ */ jsx(UserX, {}),
		title: "The app has reached its user limit",
		description: "Contact the app owner for help.",
		children: /* @__PURE__ */ jsx(Button, {
			variant: "outline",
			className: "w-full",
			nativeButton: false,
			render: /* @__PURE__ */ jsx(Link, {
				to: "/login",
				search: ({ token, ...rest }) => rest
			}),
			children: "Aller à la connexion"
		})
	});
}
var checkPasswordLink = createServerFn({ method: "POST" }).validator(z.object({ token: z.string() })).handler(createSsrRpc("972e5b3a72385381c274dbaf93bc304524dfdfc74c6295acb4708399665d2d8f"));
var setPasswordWithLink = createServerFn({ method: "POST" }).validator(z.object({
	token: z.string(),
	password: z.string()
})).handler(createSsrRpc("dfc7f64e5d0b7325f6e83a85ac2be19b2a50c56bd42a9f026bb41bd240a41850"));
function SetPasswordStep({ title, token, email, onExpired, onSignedIn, onSecondFactor }) {
	const options = useAuthSettings();
	const submit = useServerFn(setPasswordWithLink);
	const [password, setPassword] = useState("");
	const [error, action, pending] = useActionState(async (_previous, fields) => {
		if (fields.get("repeatPassword") !== password) return "Les mots de passe ne correspondent pas.";
		const answer = await submit({ data: {
			token,
			password
		} });
		if (answer.expired) {
			onExpired();
			return null;
		}
		if (answer.message !== null) return answer.message;
		if (answer.outcome.status === "authenticatorRequired") onSecondFactor(answer.outcome.step);
		else await onSignedIn();
		return null;
	}, null);
	return /* @__PURE__ */ jsx(AuthCard, {
		title,
		description: "Choisissez le mot de passe avec lequel vous vous connecterez",
		children: /* @__PURE__ */ jsx("form", {
			action,
			children: /* @__PURE__ */ jsxs(FieldGroup, { children: [
				/* @__PURE__ */ jsx(EmailLine, { email }),
				/* @__PURE__ */ jsxs(Field, { children: [
					/* @__PURE__ */ jsx(FieldLabel, {
						htmlFor: "password",
						children: "Nouveau mot de passe"
					}),
					/* @__PURE__ */ jsx(Input, {
						id: "password",
						type: "password",
						value: password,
						onChange: (event) => setPassword(event.target.value),
						autoComplete: "new-password",
						minLength: 8,
						required: true
					}),
					options.strongPasswords ? /* @__PURE__ */ jsx(PasswordChecklist, { password }) : null
				] }),
				/* @__PURE__ */ jsxs(Field, {
					"data-invalid": error ? true : void 0,
					children: [
						/* @__PURE__ */ jsx(FieldLabel, {
							htmlFor: "repeatPassword",
							children: "Confirmer le mot de passe"
						}),
						/* @__PURE__ */ jsx(Input, {
							id: "repeatPassword",
							name: "repeatPassword",
							type: "password",
							autoComplete: "new-password",
							"aria-invalid": error ? true : void 0,
							required: true
						}),
						/* @__PURE__ */ jsx(FieldError, { children: error })
					]
				}),
				/* @__PURE__ */ jsxs(Button, {
					type: "submit",
					disabled: pending || options.strongPasswords && !strongPasswordRules.every((rule) => rule.test(password)),
					children: [pending ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Enregistrer le mot de passe"]
				})
			] })
		})
	});
}
var signInWithGoogle = createServerFn({ method: "POST" }).validator(z.object({ token: z.string() })).handler(createSsrRpc("309dce952fa3b54d53c820af22f69d75bc49635be588e2007ab8ac9b24f8b187"));
function GoogleButton({ clientId, onSignedIn, onSecondFactor }) {
	const submit = useServerFn(signInWithGoogle);
	const [error, setError] = useState(null);
	const container = useRef(null);
	const signIn = useEffectEvent(async (credential) => {
		const answer = await submit({ data: { token: credential } });
		if (answer.message !== null) return setError(answer.message);
		if (answer.outcome.status === "authenticatorRequired") return onSecondFactor(answer.outcome.step);
		await onSignedIn();
	});
	useEffect(() => {
		const render = () => {
			if (container.current === null) return;
			google.accounts.id.initialize({
				client_id: clientId,
				callback: ({ credential }) => signIn(credential)
			});
			google.accounts.id.renderButton(container.current, {
				text: "continue_with",
				width: container.current.offsetWidth,
				size: "medium",
				logo_alignment: "center",
				locale: document.documentElement.lang
			});
		};
		if ("google" in window) return render();
		const script = document.createElement("script");
		script.src = "https://accounts.google.com/gsi/client";
		script.async = true;
		script.onload = render;
		document.head.append(script);
	}, [clientId]);
	return /* @__PURE__ */ jsxs(Field, { children: [/* @__PURE__ */ jsx("div", {
		ref: container,
		className: "flex h-8 justify-center scheme-light"
	}), error ? /* @__PURE__ */ jsxs(Alert, {
		variant: "destructive",
		children: [/* @__PURE__ */ jsx(CircleAlert, {}), /* @__PURE__ */ jsx(AlertTitle, { children: error })]
	}) : null] });
}
var verifyAuthenticator = createServerFn({ method: "POST" }).validator(z.union([z.object({ code: z.string() }), z.object({ backupCode: z.string() })])).handler(createSsrRpc("b99c1005a4010e79d6e1a41503fb6f93bd15d08b08d69da82bf2c78efe803933"));
var startAuthenticatorSetup = createServerFn({ method: "POST" }).handler(createSsrRpc("4b7d8892ec7b3857b7da1f56215726fdc42c969db16810a002c358874024c825"));
var confirmAuthenticatorSetup = createServerFn({ method: "POST" }).validator(z.object({ code: z.string() })).handler(createSsrRpc("be19fa9e66e57d0e8bd548bf9de6b4d526aafa74d61f59f21dfd330d5c57d7d2"));
var skipAuthenticatorSetup = createServerFn({ method: "POST" }).handler(createSsrRpc("268f969525d06411862f6b0dffe4be8085ed5dda23c3ae5932f3db73491b8733"));
function SecondFactorStep({ opensOn }) {
	const [step, setStep] = useState({ name: opensOn });
	const onDone = useGoToReturnPath();
	switch (step.name) {
		case "verify": return /* @__PURE__ */ jsx(TotpChallenge, {
			onDone,
			onUseBackupCode: () => setStep({ name: "backupCode" })
		});
		case "backupCode": return /* @__PURE__ */ jsx(BackupCodeChallenge, {
			onDone,
			onBack: () => setStep({ name: "verify" })
		});
		case "setupOptional": return /* @__PURE__ */ jsx(SetupPrompt, {
			onSkipped: onDone,
			onSetUp: () => setStep({ name: "setup" })
		});
		case "setup": return /* @__PURE__ */ jsx(ScanStep, { onConfirmed: (codes) => setStep({
			name: "backupCodes",
			codes
		}) });
		case "backupCodes": return /* @__PURE__ */ jsx(BackupCodesStep, {
			codes: step.codes,
			onContinue: onDone
		});
	}
}
function TotpChallenge({ onDone, onUseBackupCode }) {
	const submit = useServerFn(verifyAuthenticator);
	const [code, setCode] = useState("");
	const [error, action, pending] = useActionState(async () => {
		const answer = await submit({ data: { code } });
		if (answer.message !== null) return answer.message;
		await onDone();
		return null;
	}, null);
	return /* @__PURE__ */ jsx(AuthCard, {
		title: "Two-step verification",
		description: "Enter the code from your authenticator app",
		children: /* @__PURE__ */ jsx("form", {
			action,
			children: /* @__PURE__ */ jsxs(FieldGroup, { children: [/* @__PURE__ */ jsxs(Field, {
				"data-invalid": error ? true : void 0,
				children: [
					/* @__PURE__ */ jsx(FieldLabel, {
						htmlFor: "code",
						className: "sr-only",
						children: "Authenticator code"
					}),
					/* @__PURE__ */ jsx(InputOTP, {
						id: "code",
						value: code,
						onChange: setCode,
						maxLength: 6,
						pattern: REGEXP_ONLY_DIGITS,
						containerClassName: "justify-center",
						autoComplete: "one-time-code",
						autoFocus: true,
						required: true,
						children: /* @__PURE__ */ jsx(CodeSlots, { invalid: Boolean(error) })
					}),
					/* @__PURE__ */ jsx(FieldError, {
						className: "text-center",
						children: error
					})
				]
			}), /* @__PURE__ */ jsxs(Field, { children: [/* @__PURE__ */ jsxs(Button, {
				type: "submit",
				disabled: pending,
				children: [pending ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Verify"]
			}), /* @__PURE__ */ jsxs(FieldDescription, {
				className: "text-center",
				children: [
					"Lost your device?",
					" ",
					/* @__PURE__ */ jsx("button", {
						type: "button",
						className: "underline underline-offset-4 hover:text-primary",
						onClick: onUseBackupCode,
						children: "Use a backup code"
					})
				]
			})] })] })
		})
	});
}
function BackupCodeChallenge({ onDone, onBack }) {
	const submit = useServerFn(verifyAuthenticator);
	const [backupCode, setBackupCode] = useState("");
	const [error, action, pending] = useActionState(async () => {
		const answer = await submit({ data: { backupCode } });
		if (answer.message !== null) return answer.message;
		await onDone();
		return null;
	}, null);
	return /* @__PURE__ */ jsx(AuthCard, {
		title: "Enter a backup code",
		description: "Enter one of the codes you saved",
		children: /* @__PURE__ */ jsx("form", {
			action,
			children: /* @__PURE__ */ jsxs(FieldGroup, { children: [/* @__PURE__ */ jsxs(Field, {
				"data-invalid": error ? true : void 0,
				children: [
					/* @__PURE__ */ jsx(FieldLabel, {
						htmlFor: "backupCode",
						children: "Backup code"
					}),
					/* @__PURE__ */ jsx(Input, {
						id: "backupCode",
						value: backupCode,
						onChange: (event) => setBackupCode(event.target.value.replace(/\s/g, "")),
						className: "font-mono",
						autoComplete: "one-time-code",
						"aria-invalid": error ? true : void 0,
						autoFocus: true,
						required: true
					}),
					/* @__PURE__ */ jsx(FieldError, { children: error })
				]
			}), /* @__PURE__ */ jsxs(Field, { children: [/* @__PURE__ */ jsxs(Button, {
				type: "submit",
				disabled: pending,
				children: [pending ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Verify"]
			}), /* @__PURE__ */ jsxs(FieldDescription, {
				className: "text-center",
				children: [
					"Have your device?",
					" ",
					/* @__PURE__ */ jsx("button", {
						type: "button",
						className: "underline underline-offset-4 hover:text-primary",
						onClick: onBack,
						children: "Use your authenticator app"
					})
				]
			})] })] })
		})
	});
}
function SetupPrompt({ onSkipped, onSetUp }) {
	const skip = useServerFn(skipAuthenticatorSetup);
	const [error, skipAction, pending] = useActionState(async () => {
		const answer = await skip();
		if (answer.message !== null) return answer.message;
		await onSkipped();
		return null;
	}, null);
	return /* @__PURE__ */ jsx(AuthCard, {
		title: "Secure your account",
		description: "Add an authenticator app to your account",
		children: /* @__PURE__ */ jsx("form", {
			action: skipAction,
			children: /* @__PURE__ */ jsxs(Field, { children: [
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					onClick: onSetUp,
					children: "Set up authenticator"
				}),
				/* @__PURE__ */ jsxs(Button, {
					type: "submit",
					variant: "ghost",
					disabled: pending,
					children: [pending ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Skip for now"]
				}),
				error ? /* @__PURE__ */ jsxs(Alert, {
					variant: "destructive",
					children: [/* @__PURE__ */ jsx(CircleAlert, {}), /* @__PURE__ */ jsx(AlertTitle, { children: error })]
				}) : null
			] })
		})
	});
}
function ScanStep({ onConfirmed }) {
	const start = useServerFn(startAuthenticatorSetup);
	const confirm = useServerFn(confirmAuthenticatorSetup);
	const isMobile = useIsMobile();
	const started = useRef(false);
	const [setup, setSetup] = useState(null);
	const [code, setCode] = useState("");
	const [error, setError] = useState(null);
	const [checking, setChecking] = useState(false);
	useEffect(() => {
		if (started.current) return;
		started.current = true;
		start().then(setSetup);
	}, [start]);
	const onCode = async (value) => {
		setCode(value);
		if (value.length < 6) return;
		setChecking(true);
		const answer = await confirm({ data: { code: value } });
		setChecking(false);
		if (answer.message !== null) {
			setCode("");
			return setError(answer.message);
		}
		onConfirmed(answer.backupCodes);
	};
	const description = isMobile ? "Add this account to your authenticator app" : "Scan the QR code with your authenticator app";
	if (setup !== null && setup.message !== null) return /* @__PURE__ */ jsx(AuthCard, {
		title: "Set up your authenticator",
		description,
		children: /* @__PURE__ */ jsxs(Alert, {
			variant: "destructive",
			children: [/* @__PURE__ */ jsx(CircleAlert, {}), /* @__PURE__ */ jsx(AlertTitle, { children: setup.message })]
		})
	});
	const secret = setup ? new URL(setup.setup.otpauthUri).searchParams.get("secret") : null;
	return /* @__PURE__ */ jsx(AuthCard, {
		title: "Set up your authenticator",
		description,
		children: /* @__PURE__ */ jsx("form", {
			onSubmit: (event) => {
				event.preventDefault();
				onCode(code);
			},
			children: /* @__PURE__ */ jsxs(FieldGroup, { children: [
				isMobile ? /* @__PURE__ */ jsx(Button, {
					nativeButton: false,
					render: /* @__PURE__ */ jsx("a", { href: setup?.setup.otpauthUri }),
					children: "Open authenticator app"
				}) : setup ? /* @__PURE__ */ jsx("div", {
					className: "mx-auto size-44 overflow-hidden rounded-xl bg-white ring-1 ring-foreground/10",
					children: /* @__PURE__ */ jsx("img", {
						src: `data:image/png;base64,${setup.setup.qrPngBase64}`,
						alt: "Authenticator setup QR code",
						className: "size-full scale-125"
					})
				}) : /* @__PURE__ */ jsx("div", {
					className: "mx-auto flex size-44 items-center justify-center rounded-xl text-muted-foreground ring-1 ring-foreground/10",
					children: /* @__PURE__ */ jsx(Spinner, {})
				}),
				/* @__PURE__ */ jsx(FieldSeparator, {
					className: "*:data-[slot=field-separator-content]:bg-card",
					children: "Or enter the key"
				}),
				/* @__PURE__ */ jsxs(Field, { children: [/* @__PURE__ */ jsx(FieldLabel, {
					htmlFor: "secret",
					className: "sr-only",
					children: "Setup key"
				}), /* @__PURE__ */ jsx(CopyableSecret, { secret: secret ?? "" })] }),
				/* @__PURE__ */ jsxs(Field, {
					"data-invalid": error ? true : void 0,
					className: "items-center",
					children: [
						/* @__PURE__ */ jsx(FieldLabel, {
							htmlFor: "code",
							className: "justify-center",
							children: "Code from the app"
						}),
						/* @__PURE__ */ jsx(InputOTP, {
							id: "code",
							value: code,
							onChange: (value) => void onCode(value),
							maxLength: 6,
							pattern: REGEXP_ONLY_DIGITS,
							containerClassName: "justify-center",
							autoComplete: "one-time-code",
							disabled: setup === null || checking,
							required: true,
							children: /* @__PURE__ */ jsx(CodeSlots, { invalid: Boolean(error) })
						}),
						/* @__PURE__ */ jsx(FieldError, {
							className: "text-center",
							children: error
						})
					]
				}),
				/* @__PURE__ */ jsxs(Button, {
					type: "submit",
					disabled: setup === null || checking,
					children: [checking ? /* @__PURE__ */ jsx(Spinner, { "data-icon": "inline-start" }) : null, "Turn on"]
				})
			] })
		})
	});
}
function CopyableSecret({ secret }) {
	const [copied, setCopied] = useState(false);
	return /* @__PURE__ */ jsxs(InputGroup, { children: [/* @__PURE__ */ jsx(InputGroupInput, {
		id: "secret",
		value: secret.match(/.{1,4}/g)?.join(" ") ?? secret,
		className: "font-mono text-xs md:text-xs",
		readOnly: true
	}), /* @__PURE__ */ jsx(InputGroupAddon, {
		align: "inline-end",
		children: /* @__PURE__ */ jsx(InputGroupButton, {
			"aria-label": "Copy the key",
			size: "icon-xs",
			disabled: secret === "",
			onClick: () => {
				navigator.clipboard.writeText(secret);
				setCopied(true);
				setTimeout(() => setCopied(false), 2e3);
			},
			children: copied ? /* @__PURE__ */ jsx(Check, {}) : /* @__PURE__ */ jsx(Copy, {})
		})
	})] });
}
function BackupCodesStep({ codes, onContinue }) {
	const [copied, setCopied] = useState(false);
	const text = codes.join("\n");
	return /* @__PURE__ */ jsx(AuthCard, {
		title: "Save your backup codes",
		description: "Use them to sign in if you lose your device",
		children: /* @__PURE__ */ jsxs(FieldGroup, { children: [/* @__PURE__ */ jsxs(Field, { children: [
			/* @__PURE__ */ jsx("ul", {
				className: "grid grid-cols-2 gap-x-6 gap-y-2 rounded-lg bg-muted p-4 text-center font-mono text-sm tabular-nums",
				children: codes.map((code) => /* @__PURE__ */ jsx("li", { children: code }, code))
			}),
			/* @__PURE__ */ jsxs(ButtonGroup, {
				className: "w-full *:flex-1",
				children: [
					/* @__PURE__ */ jsxs(Button, {
						variant: "outline",
						nativeButton: false,
						render: /* @__PURE__ */ jsx("a", {
							href: `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`,
							download: `${APP_NAME} backup codes.txt`
						}),
						children: [/* @__PURE__ */ jsx(Download, {}), "Download"]
					}),
					/* @__PURE__ */ jsxs(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							navigator.clipboard.writeText(text);
							setCopied(true);
							setTimeout(() => setCopied(false), 2e3);
						},
						children: [copied ? /* @__PURE__ */ jsx(Check, {}) : /* @__PURE__ */ jsx(Copy, {}), copied ? "Copied" : "Copy"]
					}),
					/* @__PURE__ */ jsxs(Button, {
						type: "button",
						variant: "outline",
						onClick: () => {
							const popup = window.open("", "_blank", "width=400,height=600");
							if (popup === null) return;
							popup.document.body.innerText = text;
							popup.print();
							popup.close();
						},
						children: [/* @__PURE__ */ jsx(Printer, {}), "Print"]
					})
				]
			}),
			/* @__PURE__ */ jsx(FieldDescription, {
				className: "text-center",
				children: "Each code works once. You won't see them again."
			})
		] }), /* @__PURE__ */ jsx(Button, {
			type: "button",
			onClick: onContinue,
			children: "I've saved my codes"
		})] })
	});
}
export { FieldError as A, AlertDescription as B, InputGroupButton as C, Input as D, Textarea as E, Separator as F, CardFooter as G, Card as H, Avatar as I, Button as J, CardHeader as K, AvatarFallback as L, FieldLabel as M, FieldSeparator as N, Field as O, Label as P, AvatarImage as R, InputGroupAddon as S, InputGroupText as T, CardContent as U, AlertTitle as V, CardDescription as W, APP_NAME as X, cn as Y, useServerFn as Z, EmptyDescription as _, LinkExpiredCard as a, Spinner as b, StatusCard as c, notInPlanMessage as d, secondFactorNotInPlanMessage as f, EmptyContent as g, Empty as h, GoogleButton as i, FieldGroup as j, FieldDescription as k, UserLimitCard as l, userLimitMessage as m, CodeField as n, SecondFactorStep as o, useGoToReturnPath as p, CardTitle as q, EmailLine as r, SetPasswordStep as s, AuthCard as t, checkPasswordLink as u, EmptyHeader as v, InputGroupInput as w, InputGroup as x, EmptyTitle as y, Alert as z };
