import { Router } from "express";
import { BetSchema, BetOptionSchema, WagerSchema } from "@repo/polyblitz-types";
import { StatusCodes } from "http-status-codes";
import { GetBetCollection, GetUserCollection } from "../main";
import { $ZodSet } from "zod/v4/core";

export const AdminRouter: Router = Router();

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
    const awarded = option.data.wagers;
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
