import { z } from "zod";
import { IdSchema, idListSchema } from "./buildingBlocks";

export const metricFilterSchema = z.object({
  matchPeriods: idListSchema.optional(),
  scoringElementIds: idListSchema.optional(),
  scoringLocationIds: idListSchema.optional(),
  scoringActionIds: idListSchema.optional(),
});
export type ScoringActionFilter = z.infer<typeof metricFilterSchema>;

const metricBase = {
  id: IdSchema,
  label: z.string(),
  higherIsBetter: z.boolean(),
  dataSources: idListSchema.optional(),
};

export const pointsFromScoringActionsMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("PointsFromScoringActions"),
  filter: metricFilterSchema,
  includeFields: z.boolean().optional(),
});
export type PointsFromScoringActionsMetric = z.infer<
  typeof pointsFromScoringActionsMetricSchema
>;

export const countMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("count"),
  filter: metricFilterSchema,
});
export type CountMetric = z.infer<typeof countMetricSchema>;

export const pointsFromFieldInputsMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("PointsFromFieldInputs"),
  fieldId: IdSchema,
});
export type PointsFromInputFieldsMetric = z.infer<
  typeof pointsFromFieldInputsMetricSchema
>;

export const averageFromInputFieldMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("AverageFromInputField"),
  fieldId: IdSchema,
});
export type AverageFromInputFieldMetric = z.infer<
  typeof averageFromInputFieldMetricSchema
>;

export const customMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("custom"),
});
export type CustomMetric = z.infer<typeof customMetricSchema>;

export const MetricDefSchema = z.discriminatedUnion("kind", [
  pointsFromScoringActionsMetricSchema,
  countMetricSchema,
  averageFromInputFieldMetricSchema,
  pointsFromFieldInputsMetricSchema,
  customMetricSchema,
]);
export type MetricDef = z.infer<typeof MetricDefSchema>;
