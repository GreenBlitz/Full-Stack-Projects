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
import type { MetricActionFilter } from "./metrics";
import { MetricDefSchema } from "./metrics";
import { createIssueAdder } from "@repo/type-utils";

const createIdSet = (items: { id: string }[]) =>
  new Set(items.map((item) => item.id));

export const SeasonConfigSchema = z
  .object({
    year: z.number().int(),
    dataSources: z.array(DataSourceDefSchema).min(1),
    matchPeriod: z.array(matchPeriodDefSchema).min(1),
    gameObjects: z.array(scoringElementDefSchema),
    scoringLocations: z.array(ScoringLocationDefSchema),
    scoringActions: z.array(ScoringActionDefSchema),
    inputFields: z.array(inputFieldDefSchema),
    metrics: z.array(MetricDefSchema),
  })
  .superRefine((config, issues) => {
    const addIssue = createIssueAdder(issues);

    const confirmUniqueIds = (
      path: (string | number)[],
      items: { id: string }[],
    ) => {
      const seen = new Set<string>();
      items.forEach((item, index) => {
        if (seen.has(item.id))
          addIssue([...path, index, "id"], `duplicate id "${item.id}"`);
        seen.add(item.id);
      });
    };
    const idCollections: {
      path: (string | number)[];
      items: { id: string }[];
    }[] = [
      { path: ["dataSources"], items: config.dataSources },
      { path: ["matchPeriod"], items: config.matchPeriod },
      { path: ["gameObjects"], items: config.gameObjects },
      { path: ["scoringLocations"], items: config.scoringLocations },
      { path: ["scoringActions"], items: config.scoringActions },
      { path: ["inputFields"], items: config.inputFields },
      { path: ["metrics"], items: config.metrics },
      ...config.inputFields.flatMap((inputField, fieldIndex) =>
        inputField.type === "enum"
          ? [
              {
                path: ["inputFields", fieldIndex, "options"],
                items: inputField.options,
              },
            ]
          : [],
      ),
    ];
    idCollections.forEach(({ path, items }) => confirmUniqueIds(path, items));

    const addIssueForUnknown = (
      path: (string | number)[],
      what: string,
      id: string,
    ) => addIssue(path, `unknown ${what} "${id}"`);

    const sourceIds = createIdSet(config.dataSources);
    const matchPeriodIds = createIdSet(config.matchPeriod);
    const scoringElementIds = createIdSet(config.gameObjects);
    const locationIds = createIdSet(config.scoringLocations);
    const actionIds = createIdSet(config.scoringActions);
    const fieldsById = new Map(
      config.inputFields.map((inputField) => [inputField.id, inputField]),
    );

    const checkIdReferences = (
      path: (string | number)[],
      what: string,
      ids: string[] | undefined,
      known: Set<string>,
    ) =>
      ids?.forEach((id, index) => {
        if (!known.has(id)) addIssueForUnknown([...path, index], what, id);
      });

    const checkFilter = (
      path: (string | number)[],
      filter: MetricActionFilter,
    ) => {
      const references: {
        key: string;
        label: string;
        ids: string[] | undefined;
        known: Set<string>;
      }[] = [
        {
          key: "matchPeriods",
          label: "match period",
          ids: filter.matchPeriods,
          known: matchPeriodIds,
        },
        {
          key: "scoringElementsIds",
          label: "scoring element",
          ids: filter.scoringElementsIds,
          known: scoringElementIds,
        },
        {
          key: "scoringLocationIds",
          label: "location",
          ids: filter.scoringLocationIds,
          known: locationIds,
        },
        {
          key: "scoringActionIds",
          label: "action",
          ids: filter.scoringActionIds,
          known: actionIds,
        },
      ];
      references.forEach(({ key, label, ids, known }) =>
        checkIdReferences([...path, key], label, ids, known),
      );
    };

    config.scoringActions.forEach((scoringAction, index) => {
      if (!scoringElementIds.has(scoringAction.scoringElementId))
        addIssueForUnknown(
          ["scoringActions", index, "scoringElementId"],
          "scoring element",
          scoringAction.scoringElementId,
        );
      if (!locationIds.has(scoringAction.scoringlocationId))
        addIssueForUnknown(
          ["scoringActions", index, "scoringlocationId"],
          "location",
          scoringAction.scoringlocationId,
        );
      checkIdReferences(
        ["scoringActions", index, "allowedMatchPeriod"],
        "match period",
        scoringAction.allowedMatchPeriod,
        matchPeriodIds,
      );
      checkIdReferences(
        ["scoringActions", index, "dataSources"],
        "source",
        scoringAction.dataSources,
        sourceIds,
      );
      scoringAction.allowedMatchPeriod.forEach((matchPeriod) => {
        if (scoringAction.pointsPerMatchPeriod[matchPeriod] === undefined)
          addIssue(
            ["scoringActions", index, "pointsPerMatchPeriod"],
            `missing points for match period "${matchPeriod}"`,
          );
      });
      Object.keys(scoringAction.pointsPerMatchPeriod).forEach((matchPeriod) => {
        if (!scoringAction.allowedMatchPeriod.includes(matchPeriod)) {
          addIssue(
            ["scoringActions", index, "pointsPerMatchPeriod"],
            `has points for match period "${matchPeriod}" which is not in the action's match periods`,
          );
        }
      });
    });

    config.inputFields.forEach((inputField, index) => {
      checkIdReferences(
        ["inputFields", index, "dataSources"],
        "source",
        inputField.dataSources,
        sourceIds,
      );
      if (
        inputField.matchPeriods !== undefined &&
        !matchPeriodIds.has(inputField.matchPeriods)
      )
        addIssueForUnknown(
          ["inputFields", index, "matchPeriods"],
          "match period",
          inputField.matchPeriods,
        );
      if (inputField.type === "rating" && inputField.min >= inputField.max)
        addIssue(["inputFields", index], "rating min must be smaller than max");
    });

    config.metrics.forEach((metric, index) => {
      checkIdReferences(
        ["metrics", index, "dataSources"],
        "source",
        metric.dataSources,
        sourceIds,
      );
      if (metric.kind === "PointsFromScoringActions" || metric.kind === "count")
        checkFilter(["metrics", index, "filter"], metric.filter);
      if (
        metric.kind === "fieldAverage" ||
        metric.kind === "PointsFromFieldInputs"
      ) {
        const field = fieldsById.get(metric.fieldId);
        if (!field) {
          addIssueForUnknown(
            ["metrics", index, "fieldId"],
            "inputField",
            metric.fieldId,
          );
          return;
        }
        const allowed =
          metric.kind === "PointsFromFieldInputs"
            ? ["counter", "boolean", "enum", "rating", "text"]
            : ["counter", "rating"];
        if (!allowed.includes(field.type)) {
          addIssue(
            ["metrics", index, "fieldId"],
            `kind "${metric.kind}" needs an inputField of type ${allowed.join("/")}, but "${field.id}" is ${field.type}`,
          );
        }
      }
    });
  });

export type SeasonData = z.infer<typeof SeasonConfigSchema>;

export type CustomMetricFn = (
  report: MatchReport,
  config: SeasonConfig,
) => number | undefined;

export type SeasonConfig = SeasonData & {
  customMetrics?: Record<Id, CustomMetricFn>;
};
