/** Item do menu ativo para o caminho atual ("/" só conta na própria Home). */
export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
