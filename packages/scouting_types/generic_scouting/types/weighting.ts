import { z } from "zod";
import { IdSchema } from "./buildingBlocks";
import type { SeasonData } from "./seasonConfig";

export const WeightingSchema = z.object({
  //at recency = 0.5 the weights are 1, 1.5, 2.25, 3.375 and so on, and the newest match counts the most.
  recency: z.number().min(0).max(1),
  sourceWeights: z.record(IdSchema, z.number().min(0)),
});
export type Weighting = z.infer<typeof WeightingSchema>;

export const defaultWeighting = (config: SeasonData): Weighting => ({
  recency: 0,
  sourceWeights: Object.fromEntries(
    config.dataSources.map((source) => [source.id, source.defaultWeight]),
  ),
});

//if something is bad this fixes it and returns somthing safe
export const parseStoredWeighting = (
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

  const sourceWeights = Object.fromEntries(
    Object.entries(defaults.sourceWeights).map(([id, weight]) => [
      id,
      parsed.data.sourceWeights[id] ?? weight,
    ]),
  );
  return { recency: parsed.data.recency, sourceWeights };
};
