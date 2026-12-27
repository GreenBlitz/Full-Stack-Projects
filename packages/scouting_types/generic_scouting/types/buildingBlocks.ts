import { z } from "zod";

export const createIssueAdder =
  (context: z.RefinementCtx) => (path: (string | number)[], message: string) =>
    context.addIssue({ code: "custom", path, message });

export const legalCharacters = /[a-zA-Z][a-zA-Z0-9_]*$/;
export const IdSchema = z
  .string()
  .regex(
    legalCharacters,
    "id must start with a letter and contain only letters, digits and _",
  );
export type Id = z.infer<typeof IdSchema>;
export type DataSourceId = Id;

export const IdListSchema = z.array(IdSchema);
export const DataSourceListSchema = z
  .array(IdSchema)
  .min(1, "must list at least one source");

export const MatchPeriodDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
});
export type MatchPeriodDef = z.infer<typeof MatchPeriodDefSchema>;

export const ScoringElementDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
});
export type ScoringElementDef = z.infer<typeof ScoringElementDefSchema>;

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
