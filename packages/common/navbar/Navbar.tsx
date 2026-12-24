import { NavbarLink, type NavbarLinkProps } from "@repo/common";
import "./Navbar.css";

export interface NavbarProps {
  links: NavbarLinkProps[];
}

export const Navbar = ({ links }: NavbarProps) => {
  return (
    <nav
      aria-label="Main navigation"
      className="navbar"
    >
      <ul className="navbar__links">
        {links.map((link) => (
          <li key={link.url} className="navbar__item">
            <NavbarLink name={link.name} url={link.url} />
          </li>
        ))}
      </ul>
    </nav>
  );
};
