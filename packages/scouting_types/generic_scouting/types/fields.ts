import { z } from "zod";
import { IdSchema, DataSourceListSchema } from "./buildingBlocks";

const inputFieldBase = {
  id: IdSchema,
  label: z.string(),
  dataSources: DataSourceListSchema,
  gamePhase: IdSchema.optional(),
};

export const inputCounterFieldSchema = z.object({
  ...inputFieldBase,
  type: z.literal("counter"),
});
export type inputCounterField = z.infer<typeof inputCounterFieldSchema>;

export const inputBooleanFieldSchema = z.object({
  ...inputFieldBase,
  type: z.literal("boolean"),
  pointsWorth: z.number().optional(),
});
export type inputBooleanField = z.infer<typeof inputBooleanFieldSchema>;

export const inputTextFieldSchema = z.object({
  ...inputFieldBase,
  type: z.literal("text"),
});
export type inputTextField = z.infer<typeof inputTextFieldSchema>;

export const inputEnumOptionSchema = z.object({
  id: IdSchema,
  label: z.string(),
  points: z.number(),
});
export type inputEnumOption = z.infer<typeof inputEnumOptionSchema>;

export const EnumFieldSchema = z.object({
  ...inputFieldBase,
  type: z.literal("enum"),
  options: z.array(inputEnumOptionSchema).min(1),
});
export type inputEnumField = z.infer<typeof EnumFieldSchema>;

export const inputScaleRatingFieldSchema = z.object({
  ...inputFieldBase,
  type: z.literal("rating"),
  min: z.number(),
  max: z.number(),
});
export type inputScaleRatingField = z.infer<typeof inputScaleRatingFieldSchema>;

export const inputFieldDefSchema = z.discriminatedUnion("type", [
  inputCounterFieldSchema,
  inputBooleanFieldSchema,
  inputTextFieldSchema,
  EnumFieldSchema,
  inputScaleRatingFieldSchema,
]);
export type inputFieldDef = z.infer<typeof inputFieldDefSchema>;
