import { z } from "zod";
import type { MatchReport } from "./matchReport";
import type { Id } from "./buildingBlocks";
import {
  IdSchema,
  DataSourceDefSchema,
  MatchPeriodDefSchema,
  ScoringElementDefSchema,
  ScoringLocationDefSchema,
  IdListSchema,
} from "./buildingBlocks";
import { ScoringActionDefSchema } from "./scoringAction";
import { inputFieldDefSchema } from "./inputFields";
import { MetricDefSchema, type ScoringActionFilter } from "./metrics";

// ───────────────────────── הקונפיג של עונה ─────────────────────────

/**
 * החלק של העונה שהוא דאטה טהור (אפשר לבדוק, לסריאליזציה ולשלוח ללקוח).
 * בנוסף לצורה, ה-superRefine בודק עקביות בין חלקים: כל הפניה (objectId, phaseId, sourceId, fieldId...)
 * חייבת להצביע על משהו שקיים, ומזהים לא יכולים להיות כפולים.
 */
export const SeasonDataSchema = z
  .object({
    year: z.number().int(),
    dataSources: z.array(DataSourceDefSchema).min(1),
    matchPeriods: z.array(MatchPeriodDefSchema).min(1),
    scoringElements: z.array(ScoringElementDefSchema),
    scoringLocations: z.array(ScoringLocationDefSchema),
    scoringActions: z.array(ScoringActionDefSchema),
    inputFields: z.array(inputFieldDefSchema),
    metrics: z.array(MetricDefSchema),
  })
  .superRefine((cfg, ctx) => {
    //this is just error handling to find were the input is bad
    const issue = (path: (string | number)[], message: string) =>
      ctx.addIssue({ code: "custom", path, message });

    // מזהים כפולים
    const uniqueIds = (key: string, items: { id: string }[]) => {
      const seen = new Set<string>();
      items.forEach((item, i) => {
        if (seen.has(item.id))
          issue([key, i, "id"], `duplicate id "${item.id}"`);
        seen.add(item.id);
      });
    };
    uniqueIds("dataSources", cfg.dataSources);
    uniqueIds("matchPeriods", cfg.matchPeriods);
    uniqueIds("scoringElements", cfg.scoringElements);
    uniqueIds("scoringLocations", cfg.scoringLocations);
    uniqueIds("scoringActions", cfg.scoringActions);
    uniqueIds("inputFields", cfg.inputFields);
    uniqueIds("metrics", cfg.metrics);

    const dataSourceIds = new Set(cfg.dataSources.map((source) => source.id));
    const matchPeriodIds = new Set(cfg.matchPeriods.map((period) => period.id));
    const scoringElementIds = new Set(
      cfg.scoringElements.map((element) => element.id),
    );
    const scoringLocationIds = new Set(
      cfg.scoringLocations.map((location) => location.id),
    );
    const actionIds = new Set(cfg.scoringActions.map((action) => action.id));
    const inputFieldsById = new Map(
      cfg.inputFields.map((field) => [field.id, field]),
    );

    const checkRefs = (
      path: (string | number)[],
      what: string,
      ids: string[] | undefined,
      known: Set<string>,
    ) =>
      ids?.forEach((id, i) => {
        if (!known.has(id)) issue([...path, i], `unknown ${what} "${id}"`);
      });

    const checkFilter = (
      path: (string | number)[],
      filter: ScoringActionFilter,
    ) => {
      checkRefs(
        [...path, "matchPeriods"],
        "match period",
        filter.matchPeriods,
        matchPeriodIds,
      );
      checkRefs(
        [...path, "scoringElementIds"],
        "scoring element",
        filter.scoringElementIds,
        scoringElementIds,
      );
      checkRefs(
        [...path, "scoringLocationIds"],
        "scoring location",
        filter.scoringLocationIds,
        scoringLocationIds,
      );
      checkRefs(
        [...path, "actionIds"],
        "scoring action",
        filter.actionIds,
        actionIds,
      );
    };

    cfg.scoringActions.forEach((action, i) => {
      if (!scoringElementIds.has(action.scoringElementId))
        issue(
          ["scoringActions", i, "scoringElementId"],
          `unknown scoring element "${action.scoringElementId}"`,
        );
      if (!scoringLocationIds.has(action.locationId))
        issue(
          ["scoringActions", i, "locationId"],
          `unknown scoring location "${action.locationId}"`,
        );
      checkRefs(
        ["scoringActions", i, "allowedMatchPeriod"],
        "match period",
        action.allowedMatchPeriod,
        matchPeriodIds,
      );
      checkRefs(
        ["scoringActions", i, "dataSources"],
        "data source",
        action.dataSources,
        dataSourceIds,
      );
      for (const period of action.allowedMatchPeriod) {
        if (action.pointsPerMatchPeriod[period] === undefined)
          issue(
            ["scoringActions", i, "pointsPerMatchPeriod"],
            `missing points for match period "${period}"`,
          );
      }
      for (const period of Object.keys(action.pointsPerMatchPeriod)) {
        if (!action.allowedMatchPeriod.includes(period)) {
          issue(
            ["scoringActions", i, "pointsPerMatchPeriod"],
            `has points for match period "${period}" which is not allowed by the action`,
          );
        }
      }
    });

    cfg.inputFields.forEach((field, i) => {
      checkRefs(
        ["inputFields", i, "dataSources"],
        "data source",
        field.dataSources,
        dataSourceIds,
      );
      checkRefs(
        ["inputFields", i, "matchPeriods"],
        "match period",
        field.matchPeriods,
        matchPeriodIds,
      );
      if (field.type === "rating" && field.min >= field.max)
        issue(["inputFields", i], "rating min must be smaller than max");
      if (field.type === "enum") {
        const seen = new Set<string>();
        field.options.forEach((option, j) => {
          if (seen.has(option.id))
            issue(
              ["inputFields", i, "options", j, "id"],
              `duplicate option id "${option.id}"`,
            );
          seen.add(option.id);
        });
      }
    });

    cfg.metrics.forEach((metric, i) => {
      checkRefs(
        ["metrics", i, "dataSources"],
        "data source",
        metric.dataSources,
        dataSourceIds,
      );
      if (metric.kind === "points" || metric.kind === "count")
        checkFilter(["metrics", i, "filter"], metric.filter);
      if (
        metric.kind === "fieldRate" ||
        metric.kind === "averageOverTime" ||
        metric.kind === "fieldAverage"
      ) {
        const field = inputFieldsById.get(metric.fieldId);
        if (!field) {
          issue(
            ["metrics", i, "fieldId"],
            `unknown input field "${metric.fieldId}"`,
          );
          return;
        }
        const allowed =
          metric.kind === "fieldRate"
            ? ["boolean"]
            : metric.kind === "averageOverTime"
              ? ["boolean", "enum"]
              : ["counter", "rating"];
        if (!allowed.includes(field.type)) {
          issue(
            ["metrics", i, "fieldId"],
            `kind "${metric.kind}" needs a field of type ${allowed.join("/")}, but "${field.id}" is ${field.type}`,
          );
        }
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
export { IdSchema };
export type { Id };
