import { Router } from "express";
import { GetBetCollection, GetUserCollection } from "../main";
import { UserSchema, User } from "@repo/polyblitz-types";
import { StatusCodes } from "http-status-codes";

export const UserRouter: Router = Router();

export async function getUserByName(name: string): Promise<User | null> {
  return GetUserCollection().findOne({ name });
}

async function checkIfNameIsUnique(name: string): Promise<boolean> {
  const existingUser = await GetUserCollection().findOne({ name: name });
  return existingUser === null;
}

async function findNewid(): Promise<number> {
  const UserIDarray = GetUserCollection()
    .find({}, { projection: { name: 0, money: 0, isAdmin: 0 } })
    .toArray();
  const usedIds = (await UserIDarray).map((user) => user.id);
  return Math.max(0, ...usedIds) + 1;
}

UserRouter.post("/User", async (req, res) => {
  const resultName = UserSchema.shape.name.safeParse(req.body.name);
  resultName.data = resultName.data?.trim();
  if (!resultName.success) {
    res.status(StatusCodes.BAD_REQUEST).json(resultName.error.issues);
    return;
  }
  const resultPass = UserSchema.shape.password.safeParse(req.body.password);
  if (!resultPass.success) {
    res.status(StatusCodes.BAD_REQUEST).json(resultPass.error.issues);
    return;
  }

  const nameRegex = /^(?:[A-Za-z]+|[\u05D0-\u05EA]+)$/u;
  if (!nameRegex.test(resultName.data)) {
    res.status(StatusCodes.NOT_ACCEPTABLE).json({
      message:
        "Name is empty or has unacceptable characters, name can contain only English letters or only Hebrew letters",
    });
    return;
  }

  const passRegex = /^[\x21-\x7E]{1,16}$/;
  if (!passRegex.test(resultPass.data)) {
    res.status(StatusCodes.NOT_ACCEPTABLE).json({
      message:
        "Password is empty or has unacceptable characters, password can only be length 1-16 and can only contain english letters, numbers and non whitespace special characters",
    });
    return;
  }

  if (!(await checkIfNameIsUnique(req.body.name))) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: "User name already taken" });
    return;
  }
  try {
    const temp: User = {
      name: req.body.name,
      password: req.body.password,
      money: 250,
      isAdmin: false,
      id: await findNewid(),
    };

    await GetUserCollection().insertOne(temp);

    const { password: _password, ...publicUser } = temp;
    res.status(StatusCodes.CREATED).json(publicUser);
  } catch (error) {
    console.error("Failed to add user :", error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Failed to add user" });
  }
});

UserRouter.post("/login", async (req, res) => {
  const resultName = UserSchema.shape.name.safeParse(req.body.name);
  if (!resultName.success) {
    res.status(StatusCodes.BAD_REQUEST).json(resultName.error.issues);
    return;
  }
  const resultPass = UserSchema.shape.password.safeParse(req.body.password);
  if (!resultPass.success && !resultName.success) {
    res.status(StatusCodes.BAD_REQUEST).json(resultPass.error.issues);
    return;
  }

  try {
    const user = await getUserByName(resultName.data);
    if (!user || user.password !== resultPass.data) {
      res
        .status(StatusCodes.UNAUTHORIZED)
        .json({ message: "Invalid name or password" });
      return;
    }

    const { password: _password, ...publicUser } = user;
    res.status(StatusCodes.OK).json(publicUser);
  } catch (error) {
    console.error("Failed to log in:", error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Login failed" });
  }
});

UserRouter.get("/User/:id", async (req, res) => {
  const result = UserSchema.shape.id.safeParse(Number(req.params.id));
  if (!result.success) {
    res.status(StatusCodes.BAD_REQUEST).json(result.error.issues);
    return;
  }
  const id = result.data;

  try {
    const User = await GetUserCollection().findOne({ id: id });
    if (!User) {
      res.status(StatusCodes.NOT_FOUND).json({ message: "User not found" });
      return;
    }
    res.status(StatusCodes.OK).json(User);
  } catch (error) {
    console.error("Failed to find User:", error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Failed to find User" });
  }
});

UserRouter.get("/User/:id/wagers", async (req, res) => {
  const NUMBER_OF_ARRAYS_IN_WAGER = 2;
  const result = UserSchema.shape.id.safeParse(Number(req.params.id));
  if (!result.success) {
    res.status(StatusCodes.BAD_REQUEST).json(result.error.issues);
    return;
  }
  const id = result.data;

  try {
    const User = await GetUserCollection().findOne({ id: id });
    if (!User) {
      res.status(StatusCodes.NOT_FOUND).json({ message: "User not found" });
      return;
    }
    try {
      const bets = await GetBetCollection().find({}).toArray();
      const optionsOne = bets.map((bet) => bet.optionOne);
      const optionsTwo = bets.map((bet) => bet.optionTwo);
      const wagers = [
        optionsOne.map((option) => option.wagers),
        optionsTwo.map((option) => option.wagers),
      ];
      const userWagers = wagers
        .flat(NUMBER_OF_ARRAYS_IN_WAGER)
        .filter((wager) => wager.userID === id);
      res.status(StatusCodes.OK).json(userWagers);
    } catch (error) {
      res
        .status(StatusCodes.INTERNAL_SERVER_ERROR)
        .json({ message: "somthing went wrong " });
    }
  } catch (error) {
    console.error("Failed to find User:", error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Failed to find User" });
  }
});
