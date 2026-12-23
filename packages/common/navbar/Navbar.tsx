import { NavbarLink, type NavbarLinkProps } from "@repo/common";

export interface NavbarProps {
  links: NavbarLinkProps[];
}

export const Navbar = ({ links }: NavbarProps) => {
  return (
    <nav
      aria-label="Main navigation"
      className="border-b border-slate-700 bg-slate-900 px-4 py-3"
    >
      <ul className="m-0 flex flex-wrap items-center justify-center gap-2 p-0">
        {links.map((link) => (
          <li key={link.url} className="list-none">
            <NavbarLink name={link.name} url={link.url} />
          </li>
        ))}
      </ul>
    </nav>
  );
};
