import { z } from "zod";
import { IdSchema, IdListSchema } from "./buildingBlocks";

export const ActionFilterSchema = z.object({
  matchPeriods: IdListSchema.optional(),
  scoringElementIds: IdListSchema.optional(),
  scoringLocationIds: IdListSchema.optional(),
  actionIds: IdListSchema.optional(),
});
export type ScoringActionFilter = z.infer<typeof ActionFilterSchema>;

const metricBase = {
  id: IdSchema,
  label: z.string(),
  higherIsBetter: z.boolean(),
  dataSources: IdListSchema.optional(),
};

export const PointsMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("points"),
  filter: ActionFilterSchema,
  includeFields: z.boolean().optional(),
});
export type PointsMetric = z.infer<typeof PointsMetricSchema>;

export const CountMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("count"),
  filter: ActionFilterSchema,
});
export type CountMetric = z.infer<typeof CountMetricSchema>;

export const FieldRateMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("fieldRate"),
  fieldId: IdSchema,
});
export type FieldRateMetric = z.infer<typeof FieldRateMetricSchema>;

export const FieldPointsMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("averageOverTime"),
  fieldId: IdSchema,
});
export type FieldPointsMetric = z.infer<typeof FieldPointsMetricSchema>;

export const FieldAverageMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("fieldAverage"),
  fieldId: IdSchema,
});
export type FieldAverageMetric = z.infer<typeof FieldAverageMetricSchema>;

export const CustomMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("custom"),
});
export type CustomMetric = z.infer<typeof CustomMetricSchema>;

export const MetricDefSchema = z.discriminatedUnion("kind", [
  PointsMetricSchema,
  CountMetricSchema,
  FieldRateMetricSchema,
  FieldPointsMetricSchema,
  FieldAverageMetricSchema,
  CustomMetricSchema,
]);
export type MetricDef = z.infer<typeof MetricDefSchema>;
