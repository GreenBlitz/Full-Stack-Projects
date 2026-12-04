import { Router } from "express";
import { BetOptionSchema } from "@repo/polyblitz-types";
import { StatusCodes } from "http-status-codes";
import { GetBetCollection, GetUserCollection } from "../main";
<<<<<<< HEAD
=======
import { $ZodSet } from "zod/v4/core";
>>>>>>> 47b0505c349a679d4afa3e60cd584498ee87bcbb

export const AdminRouter: Router = Router();

async function getTotalMoneyInBet(betId: number): Promise<number> {
  const bet = await GetBetCollection().findOne({ id: betId });
  if (!bet) throw new Error("Bet not found");

  const total =
    bet.optionOne.wagers.reduce((sum, wager) => sum + wager.amountWagered, 0) +
    bet.optionTwo.wagers.reduce((sum, wager) => sum + wager.amountWagered, 0);

  return total;
}

AdminRouter.post("/admin/bets/:id/resolve", async (req, res) => {
  const option = BetOptionSchema.safeParse(req.body);
  const bet = BetSchema.safeParse(
    GetBetCollection().findOne({ id: Number(req.params.id) }),
  );
  if (!option.success) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: "Option's type wasn't a BetOptionSchema" });
    return;
  }
  if (!bet.success) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: "Bet's type wasn't a BetSchema" });
    return;
  }
  try {
<<<<<<< HEAD
    const totalMoneyInBet = await getTotalMoneyInBet(Number(req.params.id));
    const awarded = option.data.wagers;

    const bet = await GetBetCollection().findOne({
      id: Number(req.params.id),
    });

    if (!bet) {
      res.status(StatusCodes.NOT_FOUND).json({ message: "Bet not found" });
      return;
    }

    const total =
      bet.optionOne.wagers.reduce(
        (sum, wager) => sum + wager.amountWagered,
        0,
      ) +
      bet.optionTwo.wagers.reduce((sum, wager) => sum + wager.amountWagered, 0);

=======
    const awarded = option.data.wagers;
>>>>>>> 47b0505c349a679d4afa3e60cd584498ee87bcbb
    awarded.forEach((user) => {
      GetUserCollection().updateOne(
        { id: user.userID },
        { $inc: { money: user.amountWagered * 2 } },
      );
    });
    bet.data.isPending=false;
  } catch (e) {
    console.error("Failed to resolve option :", e);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Failed to resolve option" });
  }
});
