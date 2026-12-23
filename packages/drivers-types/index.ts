import { z } from "zod";

const wpilibLogFileRegex =
  /^WPILIB_(?<year>\d{4})(?<month>\d{2})(?<day>\d{2})_(?<hours>\d{2})(?<minutes>\d{2})(?<seconds>\d{2})_(?<event>\w+)_(?<type>[PQET])(?<number>\d{1,3})\.wpilog$/;
const advantageKitLogFileRegex =
  /^akit_(?<year>\d{2})-(?<month>\d{2})-(?<day>\d{2})_(?<hours>\d{2})-(?<minutes>\d{2})-(?<seconds>\d{2})_(?<event>\w+)_(?<type>[pqe])(?<number>\d{1,3})\.wpilog$/;

const matchSchema = z
  .object({
    type: z.literal("test"),
  })
  .or(
    z.object({
      event: z.string(),
      type: z
        .literal("practice")
        .or(z.literal("qual"))
        .or(z.literal("elimination")),
      number: z.number(),
    }),
  );

type Match = z.infer<typeof matchSchema>;

function charToMatchType(string: string): "practice" | "qual" | "elimination" {
  switch (string.charAt(0)) {
    case "q":
      return "qual";
    case "e":
      return "elimination";
    default:
      return "practice";
  }
}

const logFileSchema = z.object({
  name: z.string(),
  date: z.date(),
  match: matchSchema,
});

type LogFile = z.infer<typeof logFileSchema>;

export function fileToLogFile(file: Express.Multer.File): LogFile {
  const name = file.originalname;
<<<<<<< HEAD
  const matchAdvantageKit = name.match(advantageKitLogFileRegex);
  const matchWPILib = name.match(wpilibLogFileRegex);
  if (matchAdvantageKit?.groups) {
    const { year, month, day, hours, minutes, seconds, event, type, number } =
      matchAdvantageKit.groups;
    const date = new Date(
      Number(year) + 2000,
      Number(month) - 1,
      Number(day),
      Number(hours),
      Number(minutes),
      Number(seconds),
    );
    const match = {
      event: event,
      type: charToMatchType(type.toLowerCase()),
      number: Number(number),
    };
    return { name, date, match };
  } else if (matchWPILib?.groups) {
    const { year, month, day, hours, minutes, seconds, event, type, number } =
      matchWPILib.groups;
    const date = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hours),
      Number(minutes),
      Number(seconds),
    );
    const match = {
      event: event,
      type: charToMatchType(type.toLowerCase()),
      number: Number(number),
    };
    return { name, date, match };
  } else {
    const date = new Date();
    const match: Match = { type: "test" };
    return { name, date, match };
  }
=======
  const groups = (
    name.match(advantageKitLogFileRegex) ?? name.match(wpilibLogFileRegex)
  )?.groups;

  if (!groups) {
    return { name, date: new Date(), match: { type: "test" } };
  }

  const { year, month, day, hours, minutes, seconds, event, type, number } =
    groups;

  return {
    name,
    date: new Date(
      Number(year.padStart(4, "20")),
      Number(month) - 1,
      Number(day),
      Number(hours),
      Number(minutes),
      Number(seconds),
    ),
    match: {
      event,
      type: charToMatchType(type.toLowerCase()),
      number: Number(number),
    },
  };
>>>>>>> origin/master
}

export const drivingScoresSchema = z.object({
  timeStillSeconds: z.number(),
  joystickNormSpeedPeaks: z.number(),
  joystickAngularSpeedPeaks: z.number(),
});

export const drivingDataSchema = z.object({
  log: logFileSchema,
  scores: drivingScoresSchema,
});

export type DrivingData = z.infer<typeof drivingDataSchema>;
