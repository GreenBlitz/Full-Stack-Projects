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
        {links.map((page) => (
          <li key={page.url} className="list-none">
            <NavbarLink name={page.name} url={page.url} />
          </li>
        ))}
      </ul>
    </nav>
  );
};
