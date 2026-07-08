// TODO: Implement date formatting utility

export function formatDate(date: Date | string): string {
  // TODO: Format date to localized human-readable string
  return typeof date === "string" ? date : date.toISOString();
}
