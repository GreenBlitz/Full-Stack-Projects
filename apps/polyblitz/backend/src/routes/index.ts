// בס"ד
import { Router } from "express";
import { StatusCodes } from "http-status-codes";

export const apiRouter = Router();

apiRouter.get("/health", (req, res) => {
  res.status(StatusCodes.OK).send({ message: "Healthy!" });
});
<<<<<<< HEAD
=======

>>>>>>> 84028b6efd8c49ded4f14225c74597a3b5f1fbc3
