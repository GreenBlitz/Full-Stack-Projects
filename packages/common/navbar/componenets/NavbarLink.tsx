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
        `inline-flex whitespace-nowrap px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300 ${
          isActive
            ? "bg-slate-800 text-white"
            : "text-slate-300 hover:bg-slate-800 hover:text-white"
        }`
      }
    >
      {name}
    </NavLink>
  );
};
