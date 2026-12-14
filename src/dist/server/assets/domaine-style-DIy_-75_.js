import { Accessibility, Flag, Leaf, Venus } from "lucide-react";
// src/lib/domaine-style.ts
var FALLBACK = {
	icon: Flag,
	fill: "bg-muted text-foreground",
	dot: "bg-muted-foreground",
	edge: "border-t-muted-foreground"
};
var STYLES = {
	paratriathlon: {
		icon: Accessibility,
		fill: "bg-domain-para text-domain-para-foreground",
		dot: "bg-domain-para",
		edge: "border-t-domain-para"
	},
	feminisation: {
		icon: Venus,
		fill: "bg-domain-femi text-domain-femi-foreground",
		dot: "bg-domain-femi",
		edge: "border-t-domain-femi"
	},
	"developpement-durable": {
		icon: Leaf,
		fill: "bg-domain-dd text-domain-dd-foreground",
		dot: "bg-domain-dd",
		edge: "border-t-domain-dd"
	},
	arbitrage: {
		icon: Flag,
		fill: "bg-domain-arbi text-domain-arbi-foreground",
		dot: "bg-domain-arbi",
		edge: "border-t-domain-arbi"
	}
};
function domaineStyle(slug) {
	return STYLES[slug] ?? FALLBACK;
}
export { domaineStyle as t };
