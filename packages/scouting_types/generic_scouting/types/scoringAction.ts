import { z } from "zod";
import { IdSchema, DataSourceListSchema } from "./buildingBlocks";

const minimumPhases = 1;

export const ScoringActionDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
  objectId: IdSchema,
  locationId: IdSchema,
  allowedMatchPeriod: z.array(IdSchema).min(minimumPhases),
  pointsPerMatchPeriod: z.record(z.string(), z.number()),
  sources: DataSourceListSchema,
});
export type ScoreActionDef = z.infer<typeof ScoringActionDefSchema>;
