import { z } from "zod";
import { IdSchema, dataSourceListSchema } from "./buildingBlocks";

const minimumMatchePeriods = 1;

export const ScoringActionDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
  scoringElementId: IdSchema,
  scoringLocationId: IdSchema,
  allowedMatchPeriod: z.array(IdSchema).min(minimumMatchePeriods),
  pointsPerMatchPeriod: z.record(z.string(), z.number()),
  dataSources: dataSourceListSchema,
});
export type ScoreingActionDef = z.infer<typeof ScoringActionDefSchema>;
