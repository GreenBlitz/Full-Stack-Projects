import { z } from "zod";

export const IdSchema = z
  .string()
  .regex(
    /^[a-zA-Z][a-zA-Z0-9_]*$/,
    "id must start with a letter and contain only letters, digits and _",
  );
export type Id = z.infer<typeof IdSchema>;
export type SourceId = Id;

export const IdListSchema = z.array(IdSchema);
export const DataSourceListSchema = z
  .array(IdSchema)
  .min(1, "must list at least one source");

export const GamePhaseDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
});
export type GamePhaseDef = z.infer<typeof GamePhaseDefSchema>;

export const ScoringElementDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
});
export type ScoringElementDef = z.infer<typeof ScoringElementDefSchema>;

export const ScoringLocationDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
});
export type LocationDef = z.infer<typeof ScoringLocationDefSchema>;

export const DataSourceDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
  defaultWeight: z.number().min(0),
});
export type SourceDef = z.infer<typeof DataSourceDefSchema>;
