import type { MatchReport } from "../types/matchReport";
import type { SeasonConfig } from "../types/seasonConfig";
import { Id, SourceId } from "./buildingBlocks";
import { inputFieldDef } from "./inputFields";
import { scoringActionFilter, MetricDef } from "./metrics";
import { ScoreActionDef } from "./scoringAction";

const passesFilter = (
  action: ScoreActionDef,
  filter: scoringActionFilter,
): boolean =>
  (!filter.phases ||
    action.allowedMatchPeriod.some((p) => filter.phases!.includes(p))) &&
  (!filter.objectIds || filter.objectIds.includes(action.objectId)) &&
  (!filter.scoringLocationIds ||
    filter.scoringLocationIds.includes(action.locationId)) &&
  (!filter.actionIds || filter.actionIds.includes(action.id));

const phaseAllowed = (phase: Id, filter: scoringActionFilter): boolean =>
  !filter.phases || filter.phases.includes(phase);

const sourceCollectsAnyMatching = (
  config: SeasonConfig,
  source: SourceId,
  filter: scoringActionFilter,
): boolean =>
  config.scoringActions.some(
    (a) => passesFilter(a, filter) && a.sources.includes(source),
  );

/** שדות שנותנים נקודות (בוליאני עם points, או enum) שהמקור אוסף */
const pointFieldsOf = (
  config: SeasonConfig,
  source: SourceId,
  phases?: Id[],
): inputFieldDef[] =>
  config.inputFields.filter(
    (f) =>
      f.dataSources.includes(source) &&
      (f.type === "enum" ||
        (f.type === "boolean" && (f.pointsWorth ?? 0) !== 0)) &&
      (!phases || (f.gamePhase !== undefined && phases.includes(f.gamePhase))),
  );

const fieldValuePoints = (field: inputFieldDef, value: unknown): number => {
  if (field.type === "boolean")
    return value === true ? (field.pointsWorth ?? 0) : 0;
  if (field.type === "enum")
    return field.options.find((o) => o.id === value)?.points ?? 0;
  return 0;
};

export const countOf = (
  config: SeasonConfig,
  report: MatchReport,
  filter: scoringActionFilter = {},
): number =>
  config.scoringActions
    .filter((a) => passesFilter(a, filter))
    .reduce((sum, a) => {
      const perPhase = report.scoringActionCountsByPhase[a.id] ?? {};
      return (
        sum +
        Object.entries(perPhase)
          .filter(([phase]) => phaseAllowed(phase, filter))
          .reduce((s, [, n]) => s + n, 0)
      );
    }, 0);

export const pointsOf = (
  config: SeasonConfig,
  report: MatchReport,
  filter: scoringActionFilter = {},
): number =>
  config.scoringActions
    .filter((a) => passesFilter(a, filter))
    .reduce((sum, a) => {
      const perPhase = report.scoringActionCountsByPhase[a.id] ?? {};
      return (
        sum +
        Object.entries(perPhase)
          .filter(([phase]) => phaseAllowed(phase, filter))
          .reduce(
            (s, [phase, n]) => s + n * (a.pointsPerMatchPeriod[phase] ?? 0),
            0,
          )
      );
    }, 0);

export interface FieldPointsOptions {
  fieldIds?: Id[];
  phases?: Id[];
}

export const fieldPointsOf = (
  config: SeasonConfig,
  report: MatchReport,
  options: FieldPointsOptions = {},
): number =>
  config.inputFields
    .filter(
      (f) =>
        (!options.fieldIds || options.fieldIds.includes(f.id)) &&
        (!options.phases ||
          (f.gamePhase !== undefined && options.phases.includes(f.gamePhase))),
    )
    .reduce((sum, f) => sum + fieldValuePoints(f, report.fields[f.id]), 0);

export const totalPoints = (
  config: SeasonConfig,
  report: MatchReport,
): number => pointsOf(config, report) + fieldPointsOf(config, report);

export const computeMetric = (
  config: SeasonConfig,
  metric: MetricDef,
  report: MatchReport,
): number | undefined => {
  if (metric.dataSources && !metric.dataSources.includes(report.dataSource))
    return undefined;

  switch (metric.kind) {
    case "points": {
      const hasActions = sourceCollectsAnyMatching(
        config,
        report.dataSource,
        metric.filter,
      );
      const hasFields =
        !!metric.includeFields &&
        pointFieldsOf(config, report.dataSource, metric.filter.phases).length >
          0;
      if (!hasActions && !hasFields) return undefined;
      const fromActions = pointsOf(config, report, metric.filter);
      const fromFields = metric.includeFields
        ? fieldPointsOf(config, report, { phases: metric.filter.phases })
        : 0;
      return fromActions + fromFields;
    }

    case "count":
      return sourceCollectsAnyMatching(config, report.dataSource, metric.filter)
        ? countOf(config, report, metric.filter)
        : undefined;

    case "fieldRate": {
      const value = report.fields[metric.fieldId];
      return typeof value === "boolean" ? (value ? 1 : 0) : undefined;
    }

    case "fieldPoints": {
      const field = config.inputFields.find((f) => f.id === metric.fieldId);
      const value = report.fields[metric.fieldId];
      return field && value !== undefined
        ? fieldValuePoints(field, value)
        : undefined;
    }

    case "fieldAverage": {
      const value = report.fields[metric.fieldId];
      return typeof value === "number" ? value : undefined;
    }

    case "custom":
      return config.customMetrics?.[metric.id]?.(report, config);
  }
};
