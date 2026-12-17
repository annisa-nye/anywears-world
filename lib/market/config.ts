// Build-time switch: change MARKET_MODE and redeploy.
export const MARKET_MODE = process.env.MARKET_MODE?.trim().toLowerCase() === "true";
