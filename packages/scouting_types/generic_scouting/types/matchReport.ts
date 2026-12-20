import { z } from "zod";
import { IdSchema } from "./seasonConfig";
import type { SeasonData } from "./seasonConfig";

export const FieldValueSchema = z.union([z.number(), z.boolean(), z.string()]);
export type FieldValue = z.infer<typeof FieldValueSchema>;

// matchKey is the label that identifies a match (for example "qm12"),
// while matchOrder is a number derived from it so matches can be sorted chronologically.
// Use matchKey to group or de-duplicate reports and matchOrder to find a team's most recent matches.

export const MatchReportSchema = z.object({
  season: z.number().int(),
  eventKey: z.string(),
  matchKey: z.string().min(1),
  matchOrder: z.number(),
  teamNumber: z.number().int().positive(),
  source: IdSchema,
  scouterName: z.string(),
  counts: z.record(
    z.string(),
    z.record(z.string(), z.number().int().nonnegative()),
  ),
  fields: z.record(z.string(), FieldValueSchema),
});
export type MatchReport = z.infer<typeof MatchReportSchema>;

export const buildMatchReportSchema = (config: SeasonData) => {
  const actionsById = new Map(config.actions.map((a) => [a.id, a]));
  const fieldsById = new Map(config.fields.map((f) => [f.id, f]));
  const sourceIds = new Set(config.sources.map((s) => s.id));

  return MatchReportSchema.superRefine((report, ctx) => {
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });

    if (report.season !== config.year)
      issue(["season"], `expected season ${config.year}, got ${report.season}`);
    if (!sourceIds.has(report.source))
      issue(["source"], `unknown source "${report.source}"`);

    for (const [actionId, perPhase] of Object.entries(report.counts)) {
      const action = actionsById.get(actionId);
      if (!action) {
        issue(["counts", actionId], `unknown action "${actionId}"`);
        continue;
      }
      if (!action.sources.includes(report.source)) {
        issue(
          ["counts", actionId],
          `source "${report.source}" does not collect action "${actionId}"`,
        );
      }
      for (const phaseId of Object.keys(perPhase)) {
        if (!action.allowedPhases.includes(phaseId)) {
          issue(
            ["counts", actionId, phaseId],
            `action "${actionId}" is not allowed in phase "${phaseId}"`,
          );
        }
      }
    }

    for (const [fieldId, value] of Object.entries(report.fields)) {
      const field = fieldsById.get(fieldId);
      if (!field) {
        issue(["fields", fieldId], `unknown field "${fieldId}"`);
        continue;
      }
      if (!field.dataSources.includes(report.source)) {
        issue(
          ["fields", fieldId],
          `source "${report.source}" does not collect field "${fieldId}"`,
        );
      }
      switch (field.type) {
        case "counter":
          if (
            typeof value !== "number" ||
            !Number.isInteger(value) ||
            value < 0
          ) {
            issue(["fields", fieldId], "expected a non-negative integer");
          }
          break;
        case "boolean":
          if (typeof value !== "boolean")
            issue(["fields", fieldId], "expected a boolean");
          break;
        case "text":
          if (typeof value !== "string")
            issue(["fields", fieldId], "expected a string");
          break;
        case "enum":
          if (
            typeof value !== "string" ||
            !field.options.some((o) => o.id === value)
          ) {
            issue(
              ["fields", fieldId],
              `expected one of: ${field.options.map((o) => o.id).join(", ")}`,
            );
          }
          break;
        case "rating":
          if (
            typeof value !== "number" ||
            value < field.min ||
            value > field.max
          ) {
            issue(
              ["fields", fieldId],
              `expected a number between ${field.min} and ${field.max}`,
            );
          }
          break;
      }
    }
  });
};
