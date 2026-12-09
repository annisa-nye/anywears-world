const dateFormat = new Intl.DateTimeFormat("en-AU", {
  day: "numeric", month: "short", year: "numeric", timeZone: "Australia/Melbourne",
});
const monthFormat = new Intl.DateTimeFormat("en-AU", { month: "short", timeZone: "UTC" });

export const observedDate = (value: string) => dateFormat.format(new Date(value));
export const monthName = (value: string) => monthFormat.format(new Date(`${value}-01T00:00:00Z`));
export const money = (cents: number, currency: string) =>
  new Intl.NumberFormat("en-AU", { style: "currency", currency, currencyDisplay: "code" }).format(cents / 100);
