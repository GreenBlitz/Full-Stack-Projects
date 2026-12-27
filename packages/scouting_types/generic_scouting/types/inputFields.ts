import { z } from "zod";
import { IdSchema, IdListSchema, DataSourceListSchema } from "./buildingBlocks";

const inputFieldBase = {
  id: IdSchema,
  label: z.string(),
  dataSources: DataSourceListSchema,
  matchPeriods: IdListSchema.optional(),
};

export const counterInputFieldSchema = z.object({
  ...inputFieldBase,
  type: z.literal("counter"),
});
export type CounterInputField = z.infer<typeof counterInputFieldSchema>;

export const booleanInputFieldSchema = z.object({
  ...inputFieldBase,
  type: z.literal("boolean"),
  pointsWorth: z.number().optional(),
});
export type BooleanInputField = z.infer<typeof booleanInputFieldSchema>;

export const textInputFieldSchema = z.object({
  ...inputFieldBase,
  type: z.literal("text"),
});
export type TextInputField = z.infer<typeof textInputFieldSchema>;

export const enumOptionSchema = z.object({
  id: IdSchema,
  label: z.string(),
  points: z.number(),
});
export type EnumOption = z.infer<typeof enumOptionSchema>;

export const enumInputFieldSchema = z.object({
  ...inputFieldBase,
  type: z.literal("enum"),
  options: z.array(enumOptionSchema).min(1),
});
export type EnumInputField = z.infer<typeof enumInputFieldSchema>;

export const scaleRatingInputFieldSchema = z.object({
  ...inputFieldBase,
  type: z.literal("rating"),
  min: z.number(),
  max: z.number(),
});
export type ScaleRatingInputField = z.infer<typeof scaleRatingInputFieldSchema>;

export const inputFieldDefSchema = z.discriminatedUnion("type", [
  counterInputFieldSchema,
  booleanInputFieldSchema,
  textInputFieldSchema,
  enumInputFieldSchema,
  scaleRatingInputFieldSchema,
]);

export type InputFieldDef = z.infer<typeof inputFieldDefSchema>;
export const InputFieldValueSchema = z.union([
  z.number(),
  z.boolean(),
  z.string(),
]);
export type InputFieldValue = z.infer<typeof InputFieldValueSchema>;
