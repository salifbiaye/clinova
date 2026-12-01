/**
 * Animation propre à chaque entrée de navigation (voir les @keyframes `nav-*` de globals.css) :
 * jouée au survol et quand l'entrée devient active.
 *  - tableau de bord : les tuiles « pop »       - patients / utilisateurs : petit saut
 *  - agenda : le calendrier se balance          - ordonnances / audit : la feuille s'incline
 *  - certificats : le tampon frappe             - paramètres : l'engrenage tourne
 *  - cabinets : le bâtiment se hisse            - stockage : le disque vibre
 */
const BY_SEGMENT: Record<string, string> = {
  dashboard: "pop",
  patients: "hop",
  users: "hop",
  agenda: "swing",
  ordonnances: "tilt",
  audit: "tilt",
  certificats: "stamp",
  settings: "spin",
  cabinets: "rise",
  storage: "buzz",
  account: "hop",
};

export function navIconAnim(href: string): string {
  const segment = href.split("?")[0].split("/").filter(Boolean).pop() ?? "";
  return BY_SEGMENT[segment] ?? "pop";
}
