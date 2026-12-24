import { z } from "zod";
import type { SeasonData } from "./seasonConfig";
import { FieldValueSchema } from "./inputFields";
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

export const MatchReportSchema = z.object({
  season: z.number().int(),
  eventKey: eventKey,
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
  scoringActionCountsByPhase: z.record(
    z.string(),
    z.record(z.string(), z.number().int().nonnegative()),
  ),
  fields: z.record(z.string(), FieldValueSchema),
});
export type MatchReport = z.infer<typeof MatchReportSchema>;

export const buildMatchReportSchema = (config: SeasonData) => {
  const scoringActionsById = new Map(
    config.scoringActions.map((action) => [action.id, action]),
  );
  const inputFieldsById = new Map(
    config.inputFields.map((inputField) => [inputField.id, inputField]),
  );
  const dataSourceIds = new Set(
    config.dataSources.map((dataSources) => dataSources.id),
  );

  return MatchReportSchema.superRefine((report, reportIssue) => {
    const addIssue = createIssueAdder(reportIssue);

    if (report.season !== config.year)
      addIssue(
        ["season"],
        `expected season ${config.year}, got ${report.season}`,
      );
    if (!dataSourceIds.has(report.dataSource))
      addIssue(["source"], `unknown data source "${report.dataSource}"`);

    for (const [actionId, perPhase] of Object.entries(
      report.scoringActionCountsByPhase,
    )) {
      const action = scoringActionsById.get(actionId);
      if (!action) {
        addIssue(["counts", actionId], `unknown action "${actionId}"`);
        continue;
      }
      if (!action.sources.includes(report.dataSource)) {
        addIssue(
          ["counts", actionId],
          `source "${report.dataSource}" does not collect scoring action action "${actionId}"`,
        );
      }
      for (const phaseId of Object.keys(perPhase)) {
        if (!action.allowedMatchPeriod.includes(phaseId)) {
          addIssue(
            ["counts", actionId, phaseId],
            `action "${actionId}" is not allowed in match period "${phaseId}"`,
          );
        }
      }
    }

    for (const [fieldId, value] of Object.entries(report.fields)) {
      const field = inputFieldsById.get(fieldId);
      if (!field) {
        addIssue(["fields", fieldId], `unknown field "${fieldId}"`);
        continue;
      }
      if (!field.dataSources.includes(report.dataSource)) {
        addIssue(
          ["fields", fieldId],
          `source "${report.dataSource}" does not collect field "${fieldId}"`,
        );
      }
      switch (field.type) {
        case "counter":
          if (
            typeof value !== "number" ||
            !Number.isInteger(value) ||
            value < 0
          ) {
            addIssue(["fields", fieldId], "expected a non-negative integer");
          }
          break;
        case "boolean":
          if (typeof value !== "boolean")
            addIssue(["fields", fieldId], "expected a boolean");
          break;
        case "text":
          if (typeof value !== "string")
            addIssue(["fields", fieldId], "expected a string");
          break;
        case "enum":
          if (
            typeof value !== "string" ||
            !field.options.some((option) => option.id === value)
          ) {
            addIssue(
              ["fields", fieldId],
              `expected one of: ${field.options.map((option) => option.id).join(", ")}`,
            );
          }
          break;
        case "rating":
          if (
            typeof value !== "number" ||
            value < field.min ||
            value > field.max
          ) {
            addIssue(
              ["fields", fieldId],
              `expected a number between ${field.min} and ${field.max}`,
            );
          }
          break;
      }
    }
  });
};
