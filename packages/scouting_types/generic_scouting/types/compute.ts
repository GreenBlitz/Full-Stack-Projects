import type { MatchReport } from "../types/matchReport";
import type { Id, SeasonConfig } from "./seasonConfig";
import type { DataSourceId } from "./buildingBlocks";
import type { InputFieldDef } from "./inputFields";
import type { MetricDef, ScoringActionFilter } from "./metrics";
import type { ScoringActionDef } from "./scoringAction";

const passesFilter = (
  action: ScoringActionDef,
  filter: ScoringActionFilter,
): boolean =>
  (!filter.matchPeriods ||
    action.allowedMatchPeriod.some((period) =>
      filter.matchPeriods!.includes(period),
    )) &&
  (!filter.scoringElementIds ||
    filter.scoringElementIds.includes(action.scoringElementId)) &&
  (!filter.scoringLocationIds ||
    filter.scoringLocationIds.includes(action.locationId)) &&
  (!filter.actionIds || filter.actionIds.includes(action.id));

const matchPeriodAllowed = (
  matchPeriod: Id,
  filter: ScoringActionFilter,
): boolean =>
  !filter.matchPeriods || filter.matchPeriods.includes(matchPeriod);

const sourceCollectsAnyMatching = (
  config: SeasonConfig,
  dataSource: DataSourceId,
  filter: ScoringActionFilter,
): boolean =>
  config.scoringActions.some(
    (action) =>
      passesFilter(action, filter) && action.dataSources.includes(dataSource),
  );

/** שדות שנותנים נקודות (בוליאני עם points, או enum) שהמקור אוסף */
const pointFieldsOf = (
  config: SeasonConfig,
  dataSource: DataSourceId,
  matchPeriods?: Id[],
): InputFieldDef[] =>
  config.inputFields.filter(
    (field) =>
      field.dataSources.includes(dataSource) &&
      (field.type === "enum" ||
        (field.type === "boolean" && (field.pointsWorth ?? 0) !== 0)) &&
      (!matchPeriods ||
        !field.matchPeriods ||
        field.matchPeriods.some((period) => matchPeriods.includes(period))),
  );

const fieldValuePoints = (field: InputFieldDef, value: unknown): number => {
  if (field.type === "boolean")
    return value === true ? (field.pointsWorth ?? 0) : 0;
  if (field.type === "enum")
    return field.options.find((option) => option.id === value)?.points ?? 0;
  return 0;
};

export const countOf = (
  config: SeasonConfig,
  report: MatchReport,
  filter: ScoringActionFilter = {},
): number =>
  config.scoringActions
    .filter(
      (action) =>
        action.dataSources.includes(report.dataSource) &&
        passesFilter(action, filter),
    )
    .reduce((sum, action) => {
      const perMatchPeriod =
        report.scoringActionCountsByMatchPeriod[action.id] ?? {};
      return (
        sum +
        Object.entries(perMatchPeriod)
          .filter(([period]) => matchPeriodAllowed(period, filter))
          .reduce((s, [, n]) => s + n, 0)
      );
    }, 0);

export const pointsOf = (
  config: SeasonConfig,
  report: MatchReport,
  filter: ScoringActionFilter = {},
): number =>
  config.scoringActions
    .filter(
      (action) =>
        action.dataSources.includes(report.dataSource) &&
        passesFilter(action, filter),
    )
    .reduce((sum, action) => {
      const perMatchPeriod =
        report.scoringActionCountsByMatchPeriod[action.id] ?? {};
      return (
        sum +
        Object.entries(perMatchPeriod)
          .filter(([period]) => matchPeriodAllowed(period, filter))
          .reduce(
            (s, [period, n]) =>
              s + n * (action.pointsPerMatchPeriod[period] ?? 0),
            0,
          )
      );
    }, 0);

export interface FieldPointsOptions {
  inputFieldIds?: Id[];
  matchPeriods?: Id[];
}

export const fieldPointsOf = (
  config: SeasonConfig,
  report: MatchReport,
  options: FieldPointsOptions = {},
): number =>
  config.inputFields
    .filter(
      (field) =>
        field.dataSources.includes(report.dataSource) &&
        (!options.inputFieldIds || options.inputFieldIds.includes(field.id)) &&
        (!options.matchPeriods ||
          !field.matchPeriods ||
          field.matchPeriods.some((period) =>
            options.matchPeriods!.includes(period),
          )),
    )
    .reduce(
      (sum, field) =>
        sum +
        fieldValuePoints(field, report.inputFieldsRecorded[field.id]),
      0,
    );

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
        pointFieldsOf(
          config,
          report.dataSource,
          metric.filter.matchPeriods,
        ).length > 0;
      if (!hasActions && !hasFields) return undefined;
      const fromActions = pointsOf(config, report, metric.filter);
      const fromFields = metric.includeFields
        ? fieldPointsOf(config, report, {
            matchPeriods: metric.filter.matchPeriods,
          })
        : 0;
      return fromActions + fromFields;
    }

    case "count":
      return sourceCollectsAnyMatching(
        config,
        report.dataSource,
        metric.filter,
      )
        ? countOf(config, report, metric.filter)
        : undefined;

    case "fieldRate": {
      const field = config.inputFields.find(
        (inputField) => inputField.id === metric.fieldId,
      );
      if (!field || !field.dataSources.includes(report.dataSource))
        return undefined;
      const value = report.inputFieldsRecorded[metric.fieldId];
      return typeof value === "boolean" ? (value ? 1 : 0) : undefined;
    }

    case "averageOverTime": {
      const field = config.inputFields.find(
        (inputField) => inputField.id === metric.fieldId,
      );
      const value = report.inputFieldsRecorded[metric.fieldId];
      if (!field || !field.dataSources.includes(report.dataSource))
        return undefined;
      return value !== undefined ? fieldValuePoints(field, value) : undefined;
    }

    case "fieldAverage": {
      const field = config.inputFields.find(
        (inputField) => inputField.id === metric.fieldId,
      );
      if (!field || !field.dataSources.includes(report.dataSource))
        return undefined;
      const value = report.inputFieldsRecorded[metric.fieldId];
      return typeof value === "number" ? value : undefined;
    }

    case "custom":
      return config.customMetrics?.[metric.id]?.(report, config);
  }
};
