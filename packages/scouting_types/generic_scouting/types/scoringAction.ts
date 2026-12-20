import { z } from "zod";
import { IdSchema, SourceListSchema } from "./buildingBlocks";

//An action is a scoring button the scout taps
// during a match. Each tap adds 1 to a counter

export const ScoreActionDefSchema = z.object({
  id: IdSchema,
  label: z.string(),
  objectId: IdSchema,
  locationId: IdSchema,
  allowedPhases: z.array(IdSchema).min(1),
  pointsPerPhase: z.record(z.string(), z.number()),
  sources: SourceListSchema,
});
export type ScoreActionDef = z.infer<typeof ScoreActionDefSchema>;
