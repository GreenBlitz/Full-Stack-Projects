const isoDateRegex =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

<<<<<<< HEAD
export function parseDates(body: any) {
=======
export function parseDates(body: unknown) {
>>>>>>> origin/master
  if (body === null || body === undefined || typeof body !== "object") {
    return body;
  }

  Object.entries(body).forEach(([key, value]) => {
    if (typeof value === "string" && isoDateRegex.test(value)) {
      body[key] = new Date(value);
    } else if (typeof value === "object") {
      parseDates(value);
    }
  });
  return body;
}
