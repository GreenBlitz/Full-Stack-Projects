import type { FC } from "react";
import { Link } from "react-router-dom";

export interface PageProps {
  name: string;
  url: string;
  component?: React.JSX.Element;
}

export const Page = ({ name, url }: PageProps) => {
  return (
    <Link to={url} key={name}>
      {name}
    </Link>
  );
};
