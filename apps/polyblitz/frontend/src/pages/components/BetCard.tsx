import type { Bet } from "@repo/polyblitz-types";

export function BetCard({
  title,
  description,
  optionOne,
  optionTwo,
  closesAt,
  isPending,
}: Bet) {
  return (
    <article style={{ border: "white", padding: 20 }}>
      {!isPending && (
        <>
          <h2>{title}</h2>
          <p>{description}</p>
          <p>Option 1: {optionOne.title}</p>
          <p>Option 2: {optionTwo.title}</p>
          <p>Closes: {new Date(closesAt).toLocaleString()}</p>
        </>
      )}
    </article>
  );
}
