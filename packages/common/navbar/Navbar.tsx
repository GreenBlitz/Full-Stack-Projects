import {Page, type PageProps} from "@repo/common/navbar/componenets/Page"

export interface NavbarProps {
  pages: PageProps[];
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
