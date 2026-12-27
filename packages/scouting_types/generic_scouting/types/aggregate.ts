import type { MatchReport } from "../types/matchReport";
import type { Id, SeasonConfig } from "../types/seasonConfig";
import type { DataSourceId } from "../types/buildingBlocks";
import type { Weighting } from "../types/weighting";
import type { MetricDef } from "./metrics";
import { computeMetric } from "./compute";

export interface AggregateResult {
  value?: number;
  bySource: Record<DataSourceId, number | undefined>;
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
  const dataSources =
    metric.dataSources ?? config.dataSources.map((source) => source.id);
  const sorted = [...reports].sort(byMatchOrder);
  const bySource: Record<DataSourceId, number | undefined> = {};

  for (const dataSource of dataSources) {
    const values = sorted
      .filter((report) => report.dataSource === dataSource)
      .map((r) => computeMetric(config, metric, r))
      .filter((v): v is number => v !== undefined);
    bySource[dataSource] = recencyWeightedMean(values, weighting.recency);
  }

  const present = dataSources.filter(
    (dataSource) => bySource[dataSource] !== undefined,
  );
  const totalWeight = present.reduce(
    (sum, dataSource) => sum + (weighting.sourceWeights[dataSource] ?? 0),
    0,
  );
  const value =
    totalWeight === 0
      ? undefined
      : present.reduce(
          (sum, dataSource) =>
            sum +
            bySource[dataSource]! *
              (weighting.sourceWeights[dataSource] ?? 0),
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
