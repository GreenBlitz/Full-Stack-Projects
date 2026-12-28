import { z } from "zod";

export const legalCharacters = /[a-zA-Z][a-zA-Z0-9_]*$/;
export const IdSchema = z
  .string()
  .regex(
    legalCharacters,
    "id must start with a letter and contain only letters, digits and _",
  );
export type Id = z.infer<typeof IdSchema>;
export type DataSourceId = Id;

export const idListSchema = z.array(IdSchema);
export const dataSourceListSchema = z
  .array(IdSchema)
  .min(1, "must list at least one source");

export const matchPeriodDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
});
export type MatchPeriodDef = z.infer<typeof matchPeriodDefSchema>;

export const scoringElementDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
});
export type ScoringElementDef = z.infer<typeof scoringElementDefSchema>;

export const ScoringLocationDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
});
export type ScoringLocationDef = z.infer<typeof ScoringLocationDefSchema>;

export const DataSourceDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
  defaultWeight: z.number().min(0),
});
export type DataSourceDef = z.infer<typeof DataSourceDefSchema>;

export const createIssueAdder =
  (issues: {
    addIssue: (issue: {
      code: "custom";
      path: (string | number)[];
      message: string;
    }) => void;
  }) =>
  (path: (string | number)[], message: string) => {
    issues.addIssue({
      code: "custom",
      path,
      message,
    });
  };
