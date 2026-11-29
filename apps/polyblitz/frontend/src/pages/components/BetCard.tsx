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
<<<<<<< HEAD
      {!isPending && (
=======
      {isPending && (
>>>>>>> 16ea313a952ae6288db1836b7b857c7ad43e91ae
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
