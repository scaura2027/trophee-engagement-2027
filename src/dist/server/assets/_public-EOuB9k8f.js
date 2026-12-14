import { Link } from "@tanstack/react-router";
import { ArrowRight, Trophy, Upload } from "lucide-react";
import { t as AppLogo } from "./AppLogo-CTBqM2GW.js";
import { t as domaineStyle } from "./domaine-style-DIy_-75_.js";
import { J as Button } from "./auth-HUkcmkAF.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
// src/routes/_public/index.tsx?tsr-split=component
var HERO_PHOTO = "https://images.pexels.com/photos/5687530/pexels-photo-5687530.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
var STEPS_PHOTO = "https://images.pexels.com/photos/19298757/pexels-photo-19298757.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
var CLOSE_PHOTO = "https://images.pexels.com/photos/5687556/pexels-photo-5687556.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
var DOMAINS = [
	{
		name: "Paratriathlon",
		text: "Ouvrir le club et les épreuves aux paratriathlètes, les accueillir et les faire progresser.",
		examples: "créneau d’entraînement adapté, épreuve ouverte au paratriathlon, encadrant formé.",
		photo: "https://images.pexels.com/photos/16358571/pexels-photo-16358571.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
		alt: "Athlète en vélo adapté sur une route côtière"
	},
	{
		name: "Féminisation",
		text: "Donner aux femmes toute leur place : sur la ligne de départ, au bord du bassin et autour de la table.",
		examples: "séance découverte féminine, dirigeante ou entraîneure en formation, départ dédié.",
		photo: "https://images.pexels.com/photos/40835843/pexels-photo-40835843.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
		alt: "Une triathlète sort de l’eau pendant une course"
	},
	{
		name: "Développement Durable",
		text: "Réduire l’empreinte des entraînements et des épreuves, et en faire un réflexe partagé.",
		examples: "gobelets réutilisables, tri des déchets sur l’épreuve, covoiturage organisé.",
		photo: "https://assets.softr-files.com/applications/766eb512-5a6d-4986-8954-d9d0611ab433/assets/generated/de962fa2-bb57-403b-96a2-e93e169d4bbc.webp",
		alt: "Gourdes réutilisables posées dans l’herbe au bord d’un lac"
	},
	{
		name: "Arbitrage",
		text: "Former et mobiliser des arbitres, et leur offrir de bonnes conditions sur chaque épreuve.",
		examples: "nouvel arbitre formé, arbitres du club mobilisés, accueil de l’arbitrage soigné.",
		photo: "https://images.pexels.com/photos/12428451/pexels-photo-12428451.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
		alt: "Un arbitre, drapeau à la main, au bord du terrain"
	}
];
var DOMAIN_SLUGS = [
	"paratriathlon",
	"feminisation",
	"developpement-durable",
	"arbitrage"
];
var STEPS = [
	{
		title: "Choisissez votre structure",
		text: "Club ou organisateur d’épreuve : retrouvez votre nom dans la liste. Aucun compte, aucun mot de passe."
	},
	{
		title: "Choisissez le domaine",
		text: "Paratriathlon, Féminisation, Développement Durable ou Arbitrage, puis l’action que vous avez menée."
	},
	{
		title: "Déposez vos justificatifs",
		text: "Une photo prise sur le moment, un PDF, une capture d’écran : tout se dépose depuis votre téléphone."
	},
	{
		title: "La Ligue valide, le classement bouge",
		text: "La Ligue Auvergne Rhône Alpes de triathlon vérifie chaque justificatif. Les points validés rejoignent le classement en direct."
	}
];
function Home() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx("section", {
			className: "first-screen",
			children: /* @__PURE__ */ jsxs("div", {
				className: "mx-auto grid w-full max-w-6xl gap-5 px-4 pt-4 pb-6 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:py-10",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "relative h-36 lg:order-2 lg:h-full",
					children: [/* @__PURE__ */ jsx("div", {
						className: "parallax absolute inset-0 min-h-0 rounded-3xl",
						children: /* @__PURE__ */ jsx("img", {
							src: HERO_PHOTO,
							alt: "Des triathlètes en combinaison sortent de l’eau en courant",
							className: "size-full object-cover"
						})
					}), /* @__PURE__ */ jsx("div", {
						className: "absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-highlight px-4 py-1.5 font-heading text-lg font-bold tracking-wide text-highlight-foreground uppercase lg:bottom-6 lg:left-6 lg:px-5 lg:text-2xl",
						children: "Saison 2027"
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col justify-center gap-5 lg:gap-7",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "intro-0 flex flex-col gap-3",
							children: [/* @__PURE__ */ jsx(AppLogo, {
								withName: true,
								size: "lg",
								className: "[&_img]:h-44 [&_img]:w-auto sm:[&_img]:h-60"
							}), /* @__PURE__ */ jsx("span", {
								"aria-hidden": true,
								className: "h-1.5 w-16 rounded-full bg-highlight"
							})]
						}),
						/* @__PURE__ */ jsxs("h1", {
							className: "intro-1 text-[2.5rem] leading-[0.95] font-extrabold tracking-tight text-balance uppercase sm:text-6xl xl:text-7xl",
							children: [
								"Le ",
								/* @__PURE__ */ jsx("span", {
									className: "text-highlight",
									children: "Trophée Engagement"
								}),
								" de la Ligue Auvergne Rhône Alpes de triathlon"
							]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "intro-2 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg",
							children: "Le défi qui récompense les clubs et les organisateurs d’épreuves pour leur engagement en Paratriathlon, Féminisation, Développement Durable et Arbitrage. Chaque action rapporte des points : vous déposez vos justificatifs, la Ligue les valide, le classement se met à jour en direct."
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "intro-3 cta-buttons flex flex-col gap-3 sm:flex-row",
							children: [/* @__PURE__ */ jsxs(Button, {
								size: "lg",
								nativeButton: false,
								render: /* @__PURE__ */ jsx(Link, { to: "/selection" }),
								children: [/* @__PURE__ */ jsx(Upload, { "data-icon": "inline-start" }), "Déposer mes justificatifs"]
							}), /* @__PURE__ */ jsxs(Button, {
								size: "lg",
								variant: "outline",
								nativeButton: false,
								render: /* @__PURE__ */ jsx(Link, {
									to: "/classement",
									search: { onglet: "clubs" }
								}),
								children: [/* @__PURE__ */ jsx(Trophy, { "data-icon": "inline-start" }), "Voir le classement"]
							})]
						})
					]
				})]
			})
		}),
		/* @__PURE__ */ jsx("div", {
			"aria-hidden": true,
			className: "flex overflow-clip bg-highlight py-4 text-highlight-foreground",
			children: [0, 1].map((copy) => /* @__PURE__ */ jsx("div", {
				className: "flex min-w-full shrink-0 items-center justify-around gap-12 pr-12 font-heading text-3xl font-extrabold whitespace-nowrap uppercase italic motion-safe:animate-marquee md:text-4xl",
				children: DOMAINS.map((domain) => /* @__PURE__ */ jsxs("span", {
					className: "flex items-center gap-12",
					children: [domain.name, /* @__PURE__ */ jsx("span", { className: "size-2.5 rounded-full bg-highlight-foreground" })]
				}, domain.name))
			}, copy))
		}),
		/* @__PURE__ */ jsxs("section", {
			id: "domaines",
			className: "mx-auto w-full max-w-6xl px-4 py-20 md:py-28",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "grid gap-6 md:grid-cols-[1fr_22rem] md:items-end md:gap-12",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-4",
					children: [/* @__PURE__ */ jsx("p", {
						className: "reveal font-heading text-lg font-bold tracking-widest text-highlight uppercase",
						children: "Quatre domaines"
					}), /* @__PURE__ */ jsx("h2", {
						className: "reveal text-5xl leading-[0.95] font-extrabold tracking-tight text-balance uppercase md:text-7xl",
						children: "Là où votre engagement marque des points"
					})]
				}), /* @__PURE__ */ jsx("p", {
					className: "reveal text-base leading-relaxed text-muted-foreground md:text-lg",
					children: "Chaque domaine regroupe des actions concrètes. Les actions citées ici sont des exemples : la liste officielle s’affiche au moment du dépôt."
				})]
			}), /* @__PURE__ */ jsx("ol", {
				className: "mt-12 md:mt-16",
				children: DOMAINS.map((domain, index) => /* @__PURE__ */ jsxs("li", {
					className: "reveal grid gap-5 border-t-2 border-foreground/10 py-8 md:grid-cols-[7rem_1fr_17rem] md:items-center md:gap-10 md:py-10",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: `flex size-20 items-center justify-center rounded-2xl font-heading text-5xl leading-none font-extrabold italic tabular-nums md:size-28 md:text-7xl ${domaineStyle(DOMAIN_SLUGS[index] ?? "").fill}`,
							children: String(index + 1).padStart(2, "0")
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-col gap-3",
							children: [
								/* @__PURE__ */ jsx("h3", {
									className: "text-4xl leading-none font-bold tracking-tight uppercase md:text-5xl",
									children: domain.name
								}),
								/* @__PURE__ */ jsx("p", {
									className: "max-w-xl text-base leading-relaxed md:text-lg",
									children: domain.text
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "max-w-xl text-sm leading-relaxed text-muted-foreground",
									children: [/* @__PURE__ */ jsxs("span", {
										className: "font-semibold text-foreground",
										children: ["Exemples d’actions :", " "]
									}), domain.examples]
								})
							]
						}),
						/* @__PURE__ */ jsx("div", {
							className: "aspect-[4/3] overflow-clip rounded-2xl",
							children: /* @__PURE__ */ jsx("img", {
								src: domain.photo,
								alt: domain.alt,
								loading: "lazy",
								className: "size-full object-cover"
							})
						})
					]
				}, domain.name))
			})]
		}),
		/* @__PURE__ */ jsx("section", {
			id: "fonctionnement",
			className: "dark scheme-dark bg-background text-foreground dark:bg-muted",
			children: /* @__PURE__ */ jsxs("div", {
				className: "mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 md:py-28 lg:grid-cols-[1fr_1.15fr] lg:gap-16",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-5",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "reveal font-heading text-lg font-bold tracking-widest text-highlight uppercase",
							children: "Comment ça marche"
						}),
						/* @__PURE__ */ jsx("h2", {
							className: "reveal text-5xl leading-[0.95] font-extrabold tracking-tight text-balance uppercase md:text-7xl",
							children: "Quatre étapes, zéro compte"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "reveal max-w-md text-base leading-relaxed text-muted-foreground md:text-lg",
							children: "Tout se fait depuis votre téléphone, au bord du bassin ou le soir de l’épreuve. Vos dépôts restent consultables dans Mon espace."
						}),
						/* @__PURE__ */ jsx("div", {
							className: "reveal parallax mt-4 hidden aspect-[4/3] rounded-3xl lg:block",
							children: /* @__PURE__ */ jsx("img", {
								src: STEPS_PHOTO,
								alt: "Un triathlète sort de l’eau pendant une course",
								loading: "lazy",
								className: "size-full object-cover"
							})
						})
					]
				}), /* @__PURE__ */ jsx("ol", {
					className: "flex flex-col",
					children: STEPS.map((step, index) => /* @__PURE__ */ jsxs("li", {
						className: "reveal grid grid-cols-[3.5rem_1fr] gap-5 border-t border-border py-8 first:border-t-0 first:pt-0 md:grid-cols-[5rem_1fr] lg:first:pt-24",
						children: [/* @__PURE__ */ jsx("span", {
							className: "flex size-14 items-center justify-center rounded-full border-2 border-highlight font-heading text-3xl font-extrabold text-highlight tabular-nums md:size-20 md:text-5xl",
							children: index + 1
						}), /* @__PURE__ */ jsxs("div", {
							className: "flex flex-col gap-2 pt-1 md:pt-3",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "text-3xl leading-none font-bold tracking-tight uppercase md:text-4xl",
								children: step.title
							}), /* @__PURE__ */ jsx("p", {
								className: "max-w-md text-base leading-relaxed text-muted-foreground",
								children: step.text
							})]
						})]
					}, step.title))
				})]
			})
		}),
		/* @__PURE__ */ jsxs("section", {
			className: "mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-20 md:py-28 lg:grid-cols-2 lg:gap-16",
			children: [/* @__PURE__ */ jsx("div", {
				className: "reveal parallax aspect-[4/3] rounded-3xl lg:aspect-[4/5]",
				children: /* @__PURE__ */ jsx("img", {
					src: CLOSE_PHOTO,
					alt: "Des triathlètes en combinaison courent vers l’eau au départ d’une course",
					className: "size-full object-cover"
				})
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-6",
				children: [
					/* @__PURE__ */ jsxs("h2", {
						className: "reveal text-5xl leading-[0.95] font-extrabold tracking-tight text-balance uppercase md:text-7xl",
						children: [
							"Chaque action compte.",
							" ",
							/* @__PURE__ */ jsx("span", {
								className: "text-highlight",
								children: "Faites-la compter."
							})
						]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "reveal max-w-md text-base leading-relaxed text-muted-foreground md:text-lg",
						children: "Une action menée cette saison mérite ses points. Déposez le justificatif maintenant, et retrouvez votre club ou votre épreuve dans le classement dès sa validation."
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "reveal cta-buttons flex flex-col gap-3 sm:flex-row",
						children: [/* @__PURE__ */ jsxs(Button, {
							size: "lg",
							nativeButton: false,
							render: /* @__PURE__ */ jsx(Link, { to: "/selection" }),
							children: ["Déposer mes justificatifs", /* @__PURE__ */ jsx(ArrowRight, { "data-icon": "inline-end" })]
						}), /* @__PURE__ */ jsx(Button, {
							size: "lg",
							variant: "outline",
							nativeButton: false,
							render: /* @__PURE__ */ jsx(Link, {
								to: "/classement",
								search: { onglet: "clubs" }
							}),
							children: "Voir le classement"
						})]
					})
				]
			})]
		})
	] });
}
export { Home as component };
