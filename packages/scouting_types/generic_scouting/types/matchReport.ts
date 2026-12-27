import { z } from "zod";
import type { SeasonData } from "./seasonConfig";
import { InputFieldValueSchema } from "./inputFields";
import { createIssueAdder, IdSchema, legalCharacters } from "./buildingBlocks";

export const EventNameSchema = z.union([
  z.literal("district1"),
  z.literal("district2"),
  z.literal("district3"),
  z.literal("district4"),
  z.literal("districtChampionship"),
  z.literal("worldsArchimedes"),
  z.literal("worldsCurie"),
  z.literal("worldsDaly"),
  z.literal("worldsGalileo"),
  z.literal("worldsHopper"),
  z.literal("worldsJohnson"),
  z.literal("worldsMilstein"),
  z.literal("worldsNewton"),
  z.literal("worldsEinstein"),
]);
export type EventName = z.infer<typeof EventNameSchema>;

export const EVENT_CODES = {
  district1: "isde1",
  district2: "isde2",
  district3: "isde3",
  district4: "isde4",
  districtChampionship: "iscmp",

  worldsArchimedes: "arc",
  worldsCurie: "cur",
  worldsDaly: "dal",
  worldsGalileo: "gal",
  worldsHopper: "hop",
  worldsJohnson: "joh",
  worldsMilstein: "mil",
  worldsNewton: "new",

  worldsEinstein: "cmptx",
} as const satisfies Record<EventName, string>;

export const eventKey = (year: number, name: EventName): string =>
  `${year}${EVENT_CODES[name]}`;

const eventCodePattern = Object.values(EVENT_CODES).join("|");
export const EventKeySchema = z
  .string()
  .regex(new RegExp(`^\\d+(?:${eventCodePattern})$`));
export type EventKey = z.infer<typeof EventKeySchema>;

export const MatchReportSchema = z.object({
  season: z.number().int(),
  eventKey: EventKeySchema,
  matchKey: z
    .string()
    .min(1)
    .regex(
      legalCharacters,
      "id must start with a letter and contain only letters, digits and _",
    ),
  matchOrder: z.number(),
  teamNumber: z.number().int().positive(),
  dataSource: IdSchema,
  scouterName: z.string().optional(),
  scoringActionCountsByMatchPeriod: z.record(
    z.string(),
    z.record(z.string(), z.number().int().nonnegative()),
  ),
  inputFieldsRecorded: z.record(z.string(), InputFieldValueSchema),
});
export type MatchReport = z.infer<typeof MatchReportSchema>;
