import { Router } from "express";
import multer from "multer";
import StatusCodes from "http-status-codes";
import { runPythonScript } from "@repo/python";
import {
  DrivingData,
  drivingDataSchema,
  drivingScoresSchema,
  fileToLogFile,
} from "@repo/drivers-types";
import { db } from "../db";
import { z } from "zod";
import { resolveFromRoot } from "@repo/directory-paths";

export const logsRouter = Router();

const upload = multer({
  dest: "temp/uploads/",
  limits: { fileSize: 200 * 1024 * 1024 },
});

const drivingDataCollection = db.collection<DrivingData>("logs");
const parsingScriptPath = resolveFromRoot("scripts/wpilog_parsing/main.py");

export async function indexDrivingDataCollection() {
  return await drivingDataCollection.createIndex({ "log.date": -1 });
}

logsRouter.post("/", upload.single("file"), async (req, res) => {
  if (req.file) {
    const logFile = {
      ...fileToLogFile(req.file),
      ...(typeof req.body.displayName === "string" &&
      req.body.displayName.trim()
        ? { displayName: req.body.displayName.trim() }
        : {}),
    };

    const scriptResult = await runPythonScript(parsingScriptPath, [
      req.file.path,
    ]).catch((err) => {
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).send(err);
    });
    if (scriptResult) {
      const drivingScores = drivingScoresSchema.parse(JSON.parse(scriptResult));
      const drivingData: DrivingData = { log: logFile, scores: drivingScores };

      const insertion = await drivingDataCollection.insertOne(drivingData);
      res.sendStatus(
        insertion.acknowledged
          ? StatusCodes.CREATED
          : StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }
  } else {
    res.sendStatus(StatusCodes.BAD_REQUEST);
  }
});

logsRouter.get("/", async (req, res) => {
  try {
    const filter = z.deepPartial(drivingDataSchema).parse(req.body ?? {});

    drivingDataCollection
      .find<DrivingData>(filter)
      .sort({ "log.date": -1 })
      .toArray()
      .then((drivingDataArray) => {
        res.status(StatusCodes.OK).send(drivingDataArray);
      })
      .catch((error) => {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).send(error);
      });
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).send(error);
  }
});

logsRouter.delete("/:name", async (req, res) => {
  const name = req.params.name;
  if (!name) {
    res
      .status(StatusCodes.BAD_REQUEST)
      .json({ message: "name must not be empty" });
    return;
  }
  try {
    await drivingDataCollection.deleteOne({ log: { name: name } });
    res.status(StatusCodes.NO_CONTENT).json({ message: "log deleted!" });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Failed to delete log", error: error });
  }
});
