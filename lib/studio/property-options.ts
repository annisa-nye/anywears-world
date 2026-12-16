/** Match approved facts only to existing schema options; never create options. */
export function approvedOption(field: string, value: string, options: string[]): string | undefined {
  const input = value.trim().toLowerCase();
  const exact = options.find(option => option.toLowerCase() === input);
  if (exact) return exact;
  if (field === "Category" && ["women-shoes", "men-shoes", "boots", "shoes", "footwear"].includes(input)) {
    return options.find(option => option === "Shoes");
  }
  if (field === "Condition") {
    return options.find(option => input.startsWith(option.toLowerCase()) && /^[\s,.:;—–-]/.test(input.slice(option.length, option.length + 1)));
  }
  return undefined;
}
