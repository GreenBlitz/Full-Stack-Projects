import type { MatchReport } from "../types/matchReport";
import type { Id, SeasonConfig } from "../types/seasonConfig";
import type { SourceId } from "../types/buildingBlocks";
import type { Weighting } from "../types/weighting";
import { MetricDef } from "./metrics";
import { computeMetric } from "./compute";

export interface AggregateResult {
  value?: number;
  bySource: Record<SourceId, number | undefined>;
}

const byMatchOrder = (a: MatchReport, b: MatchReport): number =>
  a.matchOrder - b.matchOrder;

export const recencyWeightedMean = (
  values: number[],
  recency: number,
): number | undefined => {
  if (values.length === 0) return undefined;
  const growth = 1 + recency;
  let weightedSum = 0;
  let totalWeight = 0;
  values.forEach((value, i) => {
    const weight = growth ** i;
    weightedSum += value * weight;
    totalWeight += weight;
  });
  return weightedSum / totalWeight;
};

export const aggregate = (
  config: SeasonConfig,
  reports: MatchReport[],
  metric: MetricDef,
  weighting: Weighting,
): AggregateResult => {
  const sources = metric.sources ?? config.sources.map((s) => s.id);
  const sorted = [...reports].sort(byMatchOrder);
  const bySource: Record<SourceId, number | undefined> = {};

  for (const source of sources) {
    const values = sorted
      .filter((r) => r.source === source)
      .map((r) => computeMetric(config, metric, r))
      .filter((v): v is number => v !== undefined);
    bySource[source] = recencyWeightedMean(values, weighting.recency);
  }

  const present = sources.filter((s) => bySource[s] !== undefined);
  const totalWeight = present.reduce(
    (sum, s) => sum + (weighting.sourceWeights[s] ?? 0),
    0,
  );
  const value =
    totalWeight === 0
      ? undefined
      : present.reduce(
          (sum, s) => sum + bySource[s]! * (weighting.sourceWeights[s] ?? 0),
          0,
        ) / totalWeight;

  return { value, bySource };
};

export const aggregateTeam = (
  config: SeasonConfig,
  reports: MatchReport[],
  weighting: Weighting,
): Record<Id, AggregateResult> =>
  Object.fromEntries(
    config.metrics.map((m) => [m.id, aggregate(config, reports, m, weighting)]),
  );
