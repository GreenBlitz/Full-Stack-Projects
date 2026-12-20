import {NavbarLink, type NavbarLinkProps} from "@repo/common/navbar/componenets/Page"

export interface NavbarProps {
  pages: NavbarLinkProps[];
}

export const Navbar = ({ pages }: NavbarProps) => {
  return (
    <>
      <ul>
        {pages.map((page) => (
          <li>
            <Page name={page.name} url={page.url} />
          </li>
        ))}
      </ul>
    </>
  );
};
