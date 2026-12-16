// Actions du Trophée Engagement, reprises du règlement. Elles servent de secours quand la table « Actions »
// de la base Softr est vide ou illisible, afin que le dépôt de justificatifs fonctionne toujours.

export type StaticCible = 'club' | 'manifestation'

export type StaticAction = {
  id: string
  domaine: 'paratriathlon' | 'feminisation' | 'developpement-durable' | 'arbitrage'
  cible: StaticCible
  nom: string
  points: number
  unite: string
  quantiteDemandee: boolean
  detail: string
}

type D = StaticAction['domaine']
let n = 0
function a(
  domaine: D,
  cible: StaticCible,
  nom: string,
  points: number,
  unite: string,
  quantiteDemandee = false,
  detail = '',
): StaticAction {
  n += 1
  return {
    id: `reg-${domaine}-${cible}-${n}`,
    domaine,
    cible,
    nom,
    points,
    unite,
    quantiteDemandee,
    detail,
  }
}

export const STATIC_DOMAINES = [
  { slug: 'paratriathlon', nom: 'Paratriathlon' },
  { slug: 'feminisation', nom: 'Féminisation' },
  { slug: 'developpement-durable', nom: 'Développement Durable' },
  { slug: 'arbitrage', nom: 'Arbitrage' },
] as const

export const STATIC_ACTIONS: StaticAction[] = [
  // Paratriathlon, clubs
  a('paratriathlon', 'club', 'Licencié(e) paratriathlète', 3, 'pts par licencié(e)', true, 'Coefficient selon le label « club para-accueillant » : 1★ x1,4 ; 2★ x1,6 ; 3★ x2.'),
  a('paratriathlon', 'club', 'Stage paratriathlon (ligue Auvergne-Rhône-Alpes ou national)', 2, 'pts par licencié(e) participant(e)', true),
  a('paratriathlon', 'club', 'Participation à une épreuve affiliée en Auvergne-Rhône-Alpes', 1, 'pt par épreuve finie et par athlète', true),
  // Paratriathlon, organisations
  a('paratriathlon', 'manifestation', 'Athlète paratriathlète catégorie debout', 3, 'pts par athlète', true, 'Points réinjectés au club organisateur. Organisations labellisées « Accessibles » : x1,5.'),
  a('paratriathlon', 'manifestation', 'Athlète paratriathlète catégorie fauteuil ou tandem', 8, 'pts par athlète', true, 'Points réinjectés au club organisateur. Organisations labellisées « Accessibles » : x1,5.'),
  // Féminisation, clubs
  a('feminisation', 'club', 'Présence en CA : présidente, co-présidente ou gestion collégiale', 3, 'pts', false),
  a('feminisation', 'club', 'Présence en CA : secrétaire ou trésorière', 1, 'pt par fonction', true),
  a('feminisation', 'club', 'Intervention sur le cycle menstruel', 2, 'pts'),
  a('feminisation', 'club', 'Nommer un(e) représentant(e) Féminisation', 2, 'pts'),
  a('feminisation', 'club', 'Entraînement réservé aux femmes', 1, 'pt par entraînement hebdomadaire', true),
  a('feminisation', 'club', 'Représentation sur compétitions', 1, 'pt par dizaine de licenciées sur une épreuve affiliée', true),
  a('feminisation', 'club', 'Stage féminin', 1, 'pt par licenciée présente', true),
  a('feminisation', 'club', 'Éducatrice ou arbitre', 1, 'pt par fonction', true),
  a('feminisation', 'club', 'Entraînement « famille »', 1, 'pt par entraînement hebdomadaire', true),
  // Féminisation, organisations
  a('feminisation', 'manifestation', 'Label Mixité', 4, 'pts'),
  // Développement durable, organisations
  a('developpement-durable', 'manifestation', 'Aucune bouteille d’eau en plastique sur toute la manifestation', 6, 'pts', false, 'Coefficient selon label (1★ x1,4 ; 2★ x1,6 ; CNOSF x2 / x2,5 / x3), uniquement si le bilan DD est envoyé à la ligue avant le 31/10.'),
  a('developpement-durable', 'manifestation', 'Ravitaillements propres (0 déchet non organique)', 4, 'pts'),
  a('developpement-durable', 'manifestation', 'Levée de fonds pour une ou plusieurs associations caritatives', 4, 'pts'),
  a('developpement-durable', 'manifestation', 'Fontaines ou rampes à eau potable', 3, 'pts'),
  a('developpement-durable', 'manifestation', 'Événement Mov’ici pour promouvoir le covoiturage', 2, 'pts'),
  a('developpement-durable', 'manifestation', 'Quantifier le volume de déchets recyclables / non recyclables / organiques', 2, 'pts'),
  a('developpement-durable', 'manifestation', 'Boîte à idées pour les retours des participants', 1, 'pt'),
  a('developpement-durable', 'manifestation', 'Utiliser le pack organisateur fourni par les CoDep', 1, 'pt'),
  a('developpement-durable', 'manifestation', 'Poubelle à sondage pour les emballages de nutrition sportive', 1, 'pt'),
  a('developpement-durable', 'manifestation', 'Bonnets de natation réutilisables, ou participants qui apportent le leur', 1, 'pt'),
  // Développement durable, clubs
  a('developpement-durable', 'club', 'CleanWalk sur un lieu d’entraînement', 4, 'pts'),
  a('developpement-durable', 'club', 'Partenariat avec un producteur à moins de 40 km du club', 3, 'pts'),
  a('developpement-durable', 'club', 'Promouvoir sur les réseaux l’environnement des lieux d’entraînement', 2, 'pts'),
  a('developpement-durable', 'club', 'Trophée H/F de l’épreuve phare réalisé par un artisan local', 1, 'pt'),
  a('developpement-durable', 'club', 'Promouvoir le covoiturage entre adhérents pour les entraînements', 2, 'pts'),
  a('developpement-durable', 'club', 'Plateforme de prêt de matériel entre adhérents', 2, 'pts'),
  a('developpement-durable', 'club', 'Prêter ou donner du matériel sur l’application Troc Tri', 2, 'pts'),
  a('developpement-durable', 'club', 'Réaliser 4 actions du challenge Tri4Change (01/01/2027 au 30/06/2027)', 4, 'pts'),
  a('developpement-durable', 'club', 'Braderie de matériel et de tenues', 3, 'pts'),
  a('developpement-durable', 'club', 'Promouvoir le covoiturage pour les déplacements en compétition', 3, 'pts'),
  a('developpement-durable', 'club', 'Guide conseil pour débuter le triathlon', 2, 'pts'),
  a('developpement-durable', 'club', 'Nommer un représentant développement durable', 2, 'pts'),
  // Arbitrage, clubs
  a('arbitrage', 'club', 'Arbitre principal', 4, 'pts par arbitre', true, 'Bonus : 2 pts pour une femme arbitre principale.'),
  a('arbitrage', 'club', 'Femme arbitre', 3, 'pts par arbitre', true),
  a('arbitrage', 'club', 'Jeune arbitre', 2, 'pts par arbitre', true, 'Bonus : 1 pt pour une jeune femme arbitre.'),
  a('arbitrage', 'club', 'Arbitre au-dessus du quota', 2, 'pts par arbitre', true),
  a('arbitrage', 'club', 'Journée d’arbitrage effectuée', 1, 'pt par épreuve et par arbitre', true, 'Bonus : 1 pt pour un arbitre principal.'),
  a('arbitrage', 'club', 'Fidélisation des arbitres', 1, 'pt par saison d’arbitrage et par arbitre', true),
]

export function staticActionsFor(domaineSlug: string, cible: StaticCible) {
  return STATIC_ACTIONS.filter(
    (action) => action.domaine === domaineSlug && action.cible === cible,
  )
}

export function isStaticId(id: string): boolean {
  return /^(reg-|dom-|club-|manif-)/.test(id)
}
