import { Router } from "express";
import { BetOptionSchema } from "@repo/polyblitz-types";
import { StatusCodes } from "http-status-codes";
import { GetBetCollection, GetUserCollection } from "../main";

export const AdminRouter: Router = Router();

async function getTotalMoneyInBet(betId: number): Promise<number> {
  const bet = await GetBetCollection().findOne({ id: betId });
  if (!bet) throw new Error("Bet not found");

  const total =
    bet.optionOne.wagers.reduce((sum, wager) => sum + wager.amountWagered, 0) +
    bet.optionTwo.wagers.reduce((sum, wager) => sum + wager.amountWagered, 0);

  return total;
}

AdminRouter.post("/bets/:id/resolve", async (req, res) => {
  const option = BetOptionSchema.safeParse(req.body);
  if (!option.success) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: "Type wasn't a BetOptionSchema" });
    return;
  }
  try {
    const totalMoneyInBet = await getTotalMoneyInBet(Number(req.params.id));
    const awarded = option.data.wagers;

    const bet = await GetBetCollection().findOne({
      id: Number(req.params.id),
    });

    if (!bet) {
      res.status(StatusCodes.NOT_FOUND).json({ message: "Bet not found" });
      return;
    }

    if (!bet.isPending) {
      res
        .status(StatusCodes.NOT_ACCEPTABLE)
        .json({ message: "Bet was already resolved" });
      return;
    }

    await GetBetCollection().updateOne(
      { id: bet.id },
      {
        $set: {
          isPending: false,
        },
      },
    );

    await Promise.all(
      awarded.map((user) =>
        GetUserCollection().updateOne(
          { id: user.userID },
          {
            $inc: {
              money: totalMoneyInBet / awarded.length,
            },
          },
        ),
      ),
    );
    alert("Bet removed");
    res.status(StatusCodes.OK).json({ message: "Bet resolved" });
  } catch (e) {
    console.error("Failed to resolve option :", e);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Failed to resolve option" });
  }
});
