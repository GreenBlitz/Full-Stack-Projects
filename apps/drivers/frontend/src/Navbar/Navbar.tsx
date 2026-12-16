import { Link } from "react-router-dom";

export interface NavbarProps {
  pages: { pageName: string; pageURL: string }[];
}

export const Navbar = ({ pages }: NavbarProps) => {
  return (
    <>
      <ul>
        {pages.map((page) => (
          <li>
            <Link to={page.pageURL} key={page.pageURL}>
              {page.pageName}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};
