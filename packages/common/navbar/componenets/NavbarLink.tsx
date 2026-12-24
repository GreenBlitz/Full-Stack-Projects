import { NavLink } from "react-router-dom";

export interface NavbarLinkProps {
  name: string;
  url: string;
  component?: React.JSX.Element;
}

export const NavbarLink = ({ name, url }: NavbarLinkProps) => {
  return (
    <NavLink
      to={url}
      className={({ isActive }) =>
        `navbar__link${isActive ? " navbar__link--active" : ""}`
      }
    >
      {name}
    </NavLink>
  );
};
