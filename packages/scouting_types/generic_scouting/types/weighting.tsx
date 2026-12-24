import { z } from "zod";
import { mapObject } from "@repo/array-functions";
import { IdSchema } from "./seasonConfig";
import type { SeasonData } from "./seasonConfig";
const minimumReacency = 0;
const maximimReacency = 1;
export const WeightingSchema = z.object({
  recency: z.number().min(minimumReacency).max(maximimReacency),
  sourceWeights: z.record(IdSchema, z.number().min(0)),
});
export type Weighting = z.infer<typeof WeightingSchema>;

export const defaultWeighting = (config: SeasonData): Weighting => ({
  recency: 0,
  sourceWeights: Object.fromEntries(
    config.sources.map((sourse) => [sourse.id, sourse.defaultWeight]),
  ),
});

export const resolveStoredWeighting = (
  raw: string | null,
  config: SeasonData,
): Weighting => {
  const defaults = defaultWeighting(config);
  if (raw === null) return defaults;

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return defaults;
  }

  const parsed = WeightingSchema.safeParse(json);
  if (!parsed.success) return defaults;

  const sourceWeights = mapObject(
    defaults.sourceWeights,
    (weight, id) => parsed.data.sourceWeights[id] ?? weight,
  );
  return { recency: parsed.data.recency, sourceWeights };
};
