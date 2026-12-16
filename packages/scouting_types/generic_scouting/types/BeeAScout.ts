import { IdSchema } from "./buildingBlocks";
import { z } from "zod";

export const ColumnTargetSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("count"), actionId: IdSchema, phaseId: IdSchema }),
  z.object({ kind: z.literal("field"), fieldId: IdSchema }),
]);
export type ColumnTarget = z.infer<typeof ColumnTargetSchema>;

export const BeeAScoutMappingSchema = z.object({
  meta: z.object({
    teamNumber: z.string(),
    matchKey: z.string(),
    eventKey: z.string().optional(),
    scouterName: z.string().optional(),
  }),
  columnMap: z.record(z.string(), ColumnTargetSchema),
});
export type BeeAScoutMapping = z.infer<typeof BeeAScoutMappingSchema>;
