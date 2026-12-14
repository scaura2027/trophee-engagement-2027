import { Link, createFileRoute } from '@tanstack/react-router'
import { definePage, guardRoute, jsonLdScript, pageHead } from '@softr/sdk'
import { ArrowRight, Trophy, Upload } from 'lucide-react'
import { AppLogo } from '#/components/AppLogo.tsx'
import { domaineStyle } from '#/lib/domaine-style.ts'
import { Button } from '#/components/ui/button.tsx'

const pageSettings = definePage({
  visibility: { userGroupTypes: ['NON_LOGGED_IN_USERS', 'LOGGED_IN_USERS'] },
  title: 'Trophée Engagement 2027 | Ligue Auvergne Rhône Alpes de triathlon',
  description:
    'Déposez les justificatifs de votre club ou de votre épreuve pour le Trophée Engagement 2027 et suivez le classement en direct.',
})

export const Route = createFileRoute('/_public/')({
  beforeLoad: guardRoute(pageSettings),
  head: (ctx) => {
    const origin = ctx.match.context.origin ?? ''
    return {
      ...pageHead(pageSettings)(ctx),
      scripts: [
        jsonLdScript({
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: 'Trophée Engagement',
          url: origin,
          description:
            'Le Trophée Engagement récompense les clubs et les organisateurs d’épreuves pour leur engagement en Paratriathlon, Féminisation, Développement Durable et Arbitrage.',
          parentOrganization: {
            '@type': 'SportsOrganization',
            name: 'Ligue Auvergne Rhône Alpes de triathlon',
            sport: 'Triathlon',
          },
        }),
      ],
    }
  },
  component: Home,
})

const HERO_PHOTO =
  'https://images.pexels.com/photos/5687530/pexels-photo-5687530.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940'

const STEPS_PHOTO =
  'https://images.pexels.com/photos/19298757/pexels-photo-19298757.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940'

const CLOSE_PHOTO =
  'https://images.pexels.com/photos/5687556/pexels-photo-5687556.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940'

const DOMAINS = [
  {
    name: 'Paratriathlon',
    text: 'Ouvrir le club et les épreuves aux paratriathlètes, les accueillir et les faire progresser.',
    examples:
      'créneau d’entraînement adapté, épreuve ouverte au paratriathlon, encadrant formé.',
    photo:
      'https://images.pexels.com/photos/16358571/pexels-photo-16358571.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    alt: 'Athlète en vélo adapté sur une route côtière',
  },
  {
    name: 'Féminisation',
    text: 'Donner aux femmes toute leur place : sur la ligne de départ, au bord du bassin et autour de la table.',
    examples:
      'séance découverte féminine, dirigeante ou entraîneure en formation, départ dédié.',
    photo:
      'https://images.pexels.com/photos/40835843/pexels-photo-40835843.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    alt: 'Une triathlète sort de l’eau pendant une course',
  },
  {
    name: 'Développement Durable',
    text: 'Réduire l’empreinte des entraînements et des épreuves, et en faire un réflexe partagé.',
    examples:
      'gobelets réutilisables, tri des déchets sur l’épreuve, covoiturage organisé.',
    photo:
      'https://assets.softr-files.com/applications/766eb512-5a6d-4986-8954-d9d0611ab433/assets/generated/de962fa2-bb57-403b-96a2-e93e169d4bbc.webp',
    alt: 'Gourdes réutilisables posées dans l’herbe au bord d’un lac',
  },
  {
    name: 'Arbitrage',
    text: 'Former et mobiliser des arbitres, et leur offrir de bonnes conditions sur chaque épreuve.',
    examples:
      'nouvel arbitre formé, arbitres du club mobilisés, accueil de l’arbitrage soigné.',
    photo:
      'https://images.pexels.com/photos/12428451/pexels-photo-12428451.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    alt: 'Un arbitre, drapeau à la main, au bord du terrain',
  },
] as const

const DOMAIN_SLUGS = [
  'paratriathlon',
  'feminisation',
  'developpement-durable',
  'arbitrage',
] as const

const STEPS = [
  {
    title: 'Choisissez votre structure',
    text: 'Club ou organisateur d’épreuve : retrouvez votre nom dans la liste. Aucun compte, aucun mot de passe.',
  },
  {
    title: 'Choisissez le domaine',
    text: 'Paratriathlon, Féminisation, Développement Durable ou Arbitrage, puis l’action que vous avez menée.',
  },
  {
    title: 'Déposez vos justificatifs',
    text: 'Une photo prise sur le moment, un PDF, une capture d’écran : tout se dépose depuis votre téléphone.',
  },
  {
    title: 'La Ligue valide, le classement bouge',
    text: 'La Ligue Auvergne Rhône Alpes de triathlon vérifie chaque justificatif. Les points validés rejoignent le classement en direct.',
  },
] as const

function Home() {
  return (
    <div style={{ '--highlight': '#007BC7' } as React.CSSProperties}>
      <section className="first-screen">
        <div className="mx-auto grid w-full max-w-6xl gap-5 px-4 pt-4 pb-6 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:py-10">
          <div className="relative h-36 lg:order-2 lg:h-full">
            <div className="parallax absolute inset-0 min-h-0 rounded-3xl">
              <img
                src={HERO_PHOTO}
                alt="Des triathlètes en combinaison sortent de l’eau en courant"
                className="size-full object-cover"
              />
            </div>
            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-[#007BC7] px-4 py-1.5 font-heading text-lg font-bold tracking-wide text-highlight-foreground uppercase lg:bottom-6 lg:left-6 lg:px-5 lg:text-2xl">
              Saison 2027
            </div>
          </div>
          <div className="flex flex-col justify-center gap-5 lg:gap-7">
            <div className="intro-0 flex flex-col gap-3">
              <AppLogo
                withName
                size="lg"
                className="[&_img]:h-44 [&_img]:w-auto sm:[&_img]:h-60"
              />
              <span
                aria-hidden
                className="h-1.5 w-16 rounded-full bg-[#007BC7]"
              />
            </div>
            <h1 className="intro-1 text-[2.5rem] leading-[0.95] font-extrabold tracking-tight text-balance uppercase sm:text-6xl xl:text-7xl">
              Le <span className="text-[#007BC7]">Trophée Engagement</span> de
              la Ligue Auvergne Rhône Alpes de triathlon
            </h1>
            <p className="intro-2 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Le défi qui récompense les clubs et les organisateurs d’épreuves
              pour leur engagement en Paratriathlon, Féminisation, Développement
              Durable et Arbitrage. Chaque action rapporte des points : vous
              déposez vos justificatifs, la Ligue les valide, le classement se
              met à jour en direct.
            </p>
            <div className="intro-3 cta-buttons flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                nativeButton={false}
                render={<Link to="/selection" />}
              >
                <Upload data-icon="inline-start" />
                Déposer mes justificatifs
              </Button>
              <Button
                size="lg"
                variant="outline"
                nativeButton={false}
                render={<Link to="/classement" search={{ onglet: 'clubs' }} />}
              >
                <Trophy data-icon="inline-start" />
                Voir le classement
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div
        aria-hidden
        className="flex overflow-clip bg-[#007BC7] py-4 text-highlight-foreground"
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex min-w-full shrink-0 items-center justify-around gap-12 pr-12 font-heading text-3xl font-extrabold whitespace-nowrap uppercase italic motion-safe:animate-marquee md:text-4xl"
          >
            {DOMAINS.map((domain) => (
              <span key={domain.name} className="flex items-center gap-12">
                {domain.name}
                <span className="size-2.5 rounded-full bg-highlight-foreground" />
              </span>
            ))}
          </div>
        ))}
      </div>

      <section
        id="domaines"
        className="mx-auto w-full max-w-6xl px-4 py-20 md:py-28"
      >
        <div className="grid gap-6 md:grid-cols-[1fr_22rem] md:items-end md:gap-12">
          <div className="flex flex-col gap-4">
            <p className="reveal font-heading text-lg font-bold tracking-widest text-[#007BC7] uppercase">
              Quatre domaines
            </p>
            <h2 className="reveal text-5xl leading-[0.95] font-extrabold tracking-tight text-balance uppercase md:text-7xl">
              Là où votre engagement marque des points
            </h2>
          </div>
          <p className="reveal text-base leading-relaxed text-muted-foreground md:text-lg">
            Chaque domaine regroupe des actions concrètes. Les actions citées
            ici sont des exemples : la liste officielle s’affiche au moment du
            dépôt.
          </p>
        </div>
        <ol className="mt-12 md:mt-16">
          {DOMAINS.map((domain, index) => (
            <li
              key={domain.name}
              className="reveal grid gap-5 border-t-2 border-foreground/10 py-8 md:grid-cols-[7rem_1fr_17rem] md:items-center md:gap-10 md:py-10"
            >
              <span
                className={`flex size-20 items-center justify-center rounded-2xl font-heading text-5xl leading-none font-extrabold italic tabular-nums md:size-28 md:text-7xl ${domaineStyle(DOMAIN_SLUGS[index] ?? '').fill}`}
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="flex flex-col gap-3">
                <h3 className="text-4xl leading-none font-bold tracking-tight uppercase md:text-5xl">
                  {domain.name}
                </h3>
                <p className="max-w-xl text-base leading-relaxed md:text-lg">
                  {domain.text}
                </p>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    Exemples d’actions :{' '}
                  </span>
                  {domain.examples}
                </p>
              </div>
              <div className="aspect-[4/3] overflow-clip rounded-2xl">
                <img
                  src={domain.photo}
                  alt={domain.alt}
                  loading="lazy"
                  className="size-full object-cover"
                />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="fonctionnement"
        className="dark scheme-dark bg-background text-foreground dark:bg-muted"
      >
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 md:py-28 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div className="flex flex-col gap-5">
            <p className="reveal font-heading text-lg font-bold tracking-widest text-[#007BC7] uppercase">
              Comment ça marche
            </p>
            <h2 className="reveal text-5xl leading-[0.95] font-extrabold tracking-tight text-balance uppercase md:text-7xl">
              Quatre étapes, zéro compte
            </h2>
            <p className="reveal max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
              Tout se fait depuis votre téléphone, au bord du bassin ou le soir
              de l’épreuve. Vos dépôts restent consultables dans Mon espace.
            </p>
            <div className="reveal parallax mt-4 hidden aspect-[4/3] rounded-3xl lg:block">
              <img
                src={STEPS_PHOTO}
                alt="Un triathlète sort de l’eau pendant une course"
                loading="lazy"
                className="size-full object-cover"
              />
            </div>
          </div>
          <ol className="flex flex-col">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="reveal grid grid-cols-[3.5rem_1fr] gap-5 border-t border-border py-8 first:border-t-0 first:pt-0 md:grid-cols-[5rem_1fr] lg:first:pt-24"
              >
                <span className="flex size-14 items-center justify-center rounded-full border-2 border-[#007BC7] font-heading text-3xl font-extrabold text-[#007BC7] tabular-nums md:size-20 md:text-5xl">
                  {index + 1}
                </span>
                <div className="flex flex-col gap-2 pt-1 md:pt-3">
                  <h3 className="text-3xl leading-none font-bold tracking-tight uppercase md:text-4xl">
                    {step.title}
                  </h3>
                  <p className="max-w-md text-base leading-relaxed text-muted-foreground">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-20 md:py-28 lg:grid-cols-2 lg:gap-16">
        <div className="reveal parallax aspect-[4/3] rounded-3xl lg:aspect-[4/5]">
          <img
            src={CLOSE_PHOTO}
            alt="Des triathlètes en combinaison courent vers l’eau au départ d’une course"
            className="size-full object-cover"
          />
        </div>
        <div className="flex flex-col gap-6">
          <h2 className="reveal text-5xl leading-[0.95] font-extrabold tracking-tight text-balance uppercase md:text-7xl">
            Chaque action compte.{' '}
            <span className="text-[#007BC7]">Faites-la compter.</span>
          </h2>
          <p className="reveal max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
            Une action menée cette saison mérite ses points. Déposez le
            justificatif maintenant, et retrouvez votre club ou votre épreuve
            dans le classement dès sa validation.
          </p>
          <div className="reveal cta-buttons flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link to="/selection" />}
            >
              Déposer mes justificatifs
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link to="/classement" search={{ onglet: 'clubs' }} />}
            >
              Voir le classement
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
