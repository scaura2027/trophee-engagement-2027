import { useEffect, useRef, useState } from "react";
import { SearchIcon } from "lucide-react";
import { S as InputGroupAddon, Y as cn, w as InputGroupInput, x as InputGroup } from "./auth-HUkcmkAF.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/components/kit/search-box.tsx
/**
* A list's search field. It holds what is typed and hands it on, trimmed, once typing pauses or Enter
* is pressed. `value` is what the list searches on now; a change to it from elsewhere — Clear filters,
* back and forward — resets the field without asking for that value again.
*/
function SearchBox({ value, onApply, placeholder, debounceMs = 300, className }) {
	const [text, setText] = useState(value ?? "");
	const timer = useRef(void 0);
	const applied = useRef(value);
	useEffect(() => () => clearTimeout(timer.current), []);
	useEffect(() => {
		if (value !== applied.current) {
			clearTimeout(timer.current);
			applied.current = value;
			setText(value ?? "");
		}
	}, [value]);
	function apply(raw) {
		const next = raw.trim() || void 0;
		if (next === applied.current) return;
		applied.current = next;
		onApply(next);
	}
	return /* @__PURE__ */ jsxs(InputGroup, {
		"data-kit": "search-box",
		className: cn("w-full sm:w-64", className),
		children: [/* @__PURE__ */ jsx(InputGroupInput, {
			type: "search",
			value: text,
			placeholder,
			onChange: (event) => {
				const next = event.currentTarget.value;
				setText(next);
				clearTimeout(timer.current);
				timer.current = setTimeout(() => apply(next), debounceMs);
			},
			onKeyDown: (event) => {
				if (event.key !== "Enter") return;
				clearTimeout(timer.current);
				apply(event.currentTarget.value);
			}
		}), /* @__PURE__ */ jsx(InputGroupAddon, {
			align: "inline-start",
			children: /* @__PURE__ */ jsx(SearchIcon, { "aria-hidden": true })
		})]
	});
}
export { SearchBox as t };
