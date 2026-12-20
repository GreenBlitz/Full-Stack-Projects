import { SeasonDataSchema } from "./seasonConfig";
import type { SeasonConfig } from "./seasonConfig";

//   Validates a full season config before the app uses it: it runs SeasonDataSchema (shape, references, duplicate ids) and then checks that every "custom" metric has a function in customMetrics, which Zod can't see.
//   validateSeasonConfig returns the list of errors (empty = valid), and assertValidSeasonConfig throws one error with all of them, so a broken config fails at startup instead of mid-event.

export const validateSeasonConfig = (config: SeasonConfig): string[] => {
  const result = SeasonDataSchema.safeParse(config);
  const errors = result.success
    ? []
    : result.error.issues.map(
        (i) =>
          `${i.path.length > 0 ? i.path.join(".") : "(root)"}: ${i.message}`,
      );

  for (const metric of config.metrics) {
    if (metric.kind === "custom" && !config.customMetrics?.[metric.id]) {
      errors.push(
        `metrics.${metric.id}: custom metric has no function in customMetrics`,
      );
    }
  }
  return errors;
};

// If it finds any errors, the app stops with a clear list of what's wrong,
// instead of showing wrong numbers later. its not nessery but cool
export const assertValidSeasonConfig = (config: SeasonConfig): SeasonConfig => {
  const errors = validateSeasonConfig(config);
  if (errors.length > 0) {
    throw new Error(
      `Invalid season config (${config.year}):\n- ${errors.join("\n- ")}`,
    );
  }
  return config;
};
