import { Router } from "express";
import { BetSchema, BetOptionSchema, WagerSchema } from "@repo/polyblitz-types";
import { StatusCodes } from "http-status-codes";
import { GetUserCollection } from "../main";
import { $ZodSet } from "zod/v4/core";

export const AdminRouter: Router = Router();

AdminRouter.post("/admin/bets/:id/resolve", async (req, res) => {
  const option = BetOptionSchema.safeParse(req.body);
  if (!option.success) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: "Type wasn't a BetOptionSchema" });
    return;
  }
  try {
    const awarded = option.data?.wagers;
    awarded.forEach((user) => {
      GetUserCollection().updateOne(
        { id: user.userID },
        { $inc: { money: user.amountWagered * 2 } },
      );
    });
  } catch (e) {
    console.error("Failed to resolve option :", e);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Failed to resolve option" });
  }
});
