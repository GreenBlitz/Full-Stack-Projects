import { Link } from "react-router-dom";

export interface NavbarLinkProps {
  name: string;
  url: string;
  component?: React.JSX.Element;
}

export const NavbarLink = ({ name, url }: NavbarLinkProps) => {
  return (
    <Link to={url} key={name}>
      {name}
    </Link>
  );
};
