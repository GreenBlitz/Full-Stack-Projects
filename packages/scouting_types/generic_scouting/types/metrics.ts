import { z } from "zod";
import { IdSchema, IdListSchema } from "./buildingBlocks";

export const actionFilterSchema = z.object({
  phases: IdListSchema.optional(),
  objectIds: IdListSchema.optional(),
  scoringLocationIds: IdListSchema.optional(),
  actionIds: IdListSchema.optional(),
});
export type ScoringActionFilter = z.infer<typeof actionFilterSchema>;

const metricBase = {
  id: IdSchema,
  label: z.string(),
  higherIsBetter: z.boolean(),
  dataSources: IdListSchema.optional(),
};

export const pointsFromScoringActionsMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("PointsFromScoringActions"),
  filter: actionFilterSchema,
  includeFields: z.boolean().optional(),
});
export type PointsFromScoringActionsMetric = z.infer<
  typeof pointsFromScoringActionsMetricSchema
>;

export const countMetricSchema = z.object({
  ...metricBase,
  kind: z.literal("count"),
  filter: actionFilterSchema,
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
  kind: z.literal("fieldAverage"),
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
  averageFromInputFieldMetricSchema,
  customMetricSchema,
]);
export type MetricDef = z.infer<typeof MetricDefSchema>;
