// בס"ד
import { z } from "zod";

export const createIssueAdder =
  (context: z.RefinementCtx) => (path: (string | number)[], message: string) =>
    context.addIssue({ code: "custom", path, message });
