import { z } from "zod";
import { IdSchema, DataSourceListSchema } from "./buildingBlocks";

export const ScoreActionDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
  objectId: IdSchema,
  locationId: IdSchema,
  allowedPhases: z.array(IdSchema).min(1),
  pointsPerPhase: z.record(z.string(), z.number()),
  sources: DataSourceListSchema,
});
export type ScoreActionDef = z.infer<typeof ScoreActionDefSchema>;
