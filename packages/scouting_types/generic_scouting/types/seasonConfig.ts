import { z } from "zod";
import type { MatchReport } from "./matchReport";
import {
  DataSourceDefSchema,
  matchPeriodDefSchema,
  scoringElementDefSchema,
  ScoringLocationDefSchema,
  type Id,
} from "./buildingBlocks";
import { ScoringActionDefSchema } from "./scoringAction";
import { inputFieldDefSchema } from "./inputFields";
import { BeeAScoutMappingSchema } from "./BeeAScout";
import type { ScoringActionFilter } from "./metrics";
import { MetricDefSchema } from "./metrics";
import { createIssueAdder } from "@repo/type-utils";

export const SeasonDataSchema = z
  .object({
    year: z.number().int(),
    dataSources: z.array(DataSourceDefSchema).min(1),
    matchPeriod: z.array(matchPeriodDefSchema).min(1),
    gameObjects: z.array(scoringElementDefSchema),
    scoringLocations: z.array(ScoringLocationDefSchema),
    scoringActions: z.array(ScoringActionDefSchema),
    inputFields: z.array(inputFieldDefSchema),
    metrics: z.array(MetricDefSchema),
    beeAScout: BeeAScoutMappingSchema,
  })
  .superRefine((config, issues) => {
    const addIssue = createIssueAdder(issues);

    const uniqueIds = (key: string, items: { id: string }[]) => {
      const seen = new Set<string>();
      items.forEach((item, i) => {
        if (seen.has(item.id))
          addIssue([key, i, "id"], `duplicate id "${item.id}"`);
        seen.add(item.id);
      });
    };
    uniqueIds("sources", config.dataSources);
    uniqueIds("phases", config.matchPeriod);
    uniqueIds("gameObjects", config.gameObjects);
    uniqueIds("locations", config.scoringLocations);
    uniqueIds("actions", config.scoringActions);
    uniqueIds("fields", config.inputFields);
    uniqueIds("metrics", config.metrics);

    const sourceIds = new Set(config.dataSources.map((s) => s.id));
    const phaseIds = new Set(config.matchPeriod.map((p) => p.id));
    const objectIds = new Set(config.gameObjects.map((o) => o.id));
    const locationIds = new Set(config.scoringLocations.map((l) => l.id));
    const actionIds = new Set(config.scoringActions.map((a) => a.id));
    const fieldsById = new Map(config.inputFields.map((f) => [f.id, f]));

    const checkRefs = (
      path: (string | number)[],
      what: string,
      ids: string[] | undefined,
      known: Set<string>,
    ) =>
      ids?.forEach((id, i) => {
        if (!known.has(id)) addIssue([...path, i], `unknown ${what} "${id}"`);
      });

    const checkFilter = (
      path: (string | number)[],
      filter: ScoringActionFilter,
    ) => {
      checkRefs([...path, "phases"], "phase", filter.phases, phaseIds);
      checkRefs([...path, "objectIds"], "object", filter.objectIds, objectIds);
      checkRefs(
        [...path, "locationIds"],
        "location",
        filter.scoringLocationIds,
        locationIds,
      );
      checkRefs([...path, "actionIds"], "action", filter.actionIds, actionIds);
    };

    config.scoringActions.forEach((a, i) => {
      if (!objectIds.has(a.scoringElementId))
        addIssue(
          ["actions", i, "scoringElementId"],
          `unknown object "${a.scoringElementId}"`,
        );
      if (!locationIds.has(a.locationId))
        addIssue(
          ["actions", i, "locationId"],
          `unknown location "${a.locationId}"`,
        );
      checkRefs(
        ["actions", i, "phases"],
        "phase",
        a.allowedMatchPeriod,
        phaseIds,
      );
      checkRefs(
        ["actions", i, "dataSources"],
        "source",
        a.dataSources,
        sourceIds,
      );
      for (const phase of a.allowedMatchPeriod) {
        if (a.pointsPerMatchPeriod[phase] === undefined)
          addIssue(
            ["actions", i, "points"],
            `missing points for phase "${phase}"`,
          );
      }
      for (const phase of Object.keys(a.pointsPerMatchPeriod)) {
        if (!a.allowedMatchPeriod.includes(phase)) {
          addIssue(
            ["actions", i, "points"],
            `has points for phase "${phase}" which is not in the action's phases`,
          );
        }
      }
    });

    config.inputFields.forEach((f, i) => {
      checkRefs(["fields", i, "sources"], "source", f.dataSources, sourceIds);
      if (f.matchPeriods !== undefined && !phaseIds.has(f.matchPeriods))
        addIssue(
          ["fields", i, "matchPeriods"],
          `unknown phase "${f.matchPeriods}"`,
        );
      if (f.type === "rating" && f.min >= f.max)
        addIssue(["fields", i], "rating min must be smaller than max");
      if (f.type === "enum") {
        const seen = new Set<string>();
        f.options.forEach((o, j) => {
          if (seen.has(o.id))
            addIssue(
              ["fields", i, "options", j, "id"],
              `duplicate option id "${o.id}"`,
            );
          seen.add(o.id);
        });
      }
    });

    config.metrics.forEach((m, i) => {
      checkRefs(["metrics", i, "sources"], "source", m.dataSources, sourceIds);
      if (m.kind === "PointsFromScoringActions" || m.kind === "count")
        checkFilter(["metrics", i, "filter"], m.filter);
      if (m.kind === "fieldAverage" || m.kind === "PointsFromFieldInputs") {
        const field = fieldsById.get(m.fieldId);
        if (!field) {
          addIssue(["metrics", i, "fieldId"], `unknown field "${m.fieldId}"`);
          return;
        }
        const allowed =
          m.kind === "PointsFromFieldInputs"
            ? ["counter", "boolean", "enum", "rating", "text"]
            : ["counter", "rating"];
        if (!allowed.includes(field.type)) {
          addIssue(
            ["metrics", i, "fieldId"],
            `kind "${m.kind}" needs a field of type ${allowed.join("/")}, but "${field.id}" is ${field.type}`,
          );
        }
      }
    });

    Object.entries(config.beeAScout.columnMap).forEach(([column, target]) => {
      const path = ["beeAScout", "columnMap", column];
      if (target.kind === "count") {
        if (!actionIds.has(target.actionId))
          addIssue(path, `unknown action "${target.actionId}"`);
        if (!phaseIds.has(target.phaseId))
          addIssue(path, `unknown phase "${target.phaseId}"`);
      } else if (!fieldsById.has(target.fieldId)) {
        addIssue(path, `unknown field "${target.fieldId}"`);
      }
    });
  });

export type SeasonData = z.infer<typeof SeasonDataSchema>;

export type CustomMetricFn = (
  report: MatchReport,
  config: SeasonConfig,
) => number | undefined;

export type SeasonConfig = SeasonData & {
  customMetrics?: Record<Id, CustomMetricFn>;
};
