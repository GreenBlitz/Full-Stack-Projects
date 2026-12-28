import { z } from "zod";
import { IdSchema } from "./buildingBlocks";

const BeeAScoutCountTargetSchema = z.object({
  kind: z.literal("count"),
  actionId: IdSchema,
  phaseId: IdSchema,
});

const BeeAScoutFieldTargetSchema = z.object({
  kind: z.literal("field"),
  fieldId: IdSchema,
});

export const BeeAScoutMappingSchema = z.object({
  columnMap: z.record(
    z.string(),
    z.discriminatedUnion("kind", [
      BeeAScoutCountTargetSchema,
      BeeAScoutFieldTargetSchema,
    ]),
  ),
});
