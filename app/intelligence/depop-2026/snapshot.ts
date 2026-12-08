// Reviewed public subset of the December 2026 Anywears Depop snapshot.
// Source: four private exports with a requested range of 31 Dec 2025–7 Dec 2026.
export const months = [
  { label: "January", items: 11 },
  { label: "February", items: 26 },
  { label: "March", items: 16 },
  { label: "April", items: 22 },
  { label: "May", items: 29 },
  { label: "June", items: 80 },
  { label: "July", items: 73 },
  { label: "August", items: 54 },
  { label: "September", items: 43 },
  { label: "October", items: 17 },
  { label: "November", items: 22 },
  { label: "December", items: 2, partial: true },
] as const;

export const itemCount = months.reduce((total, month) => total + month.items, 0);
export const orders = 353;

export const standoutSellers = [
  { label: "Rain and waterproof jackets", items: 17 },
  { label: "Archive leather bags", items: 9 },
  { label: "Knee-high boots", items: 13 },
  { label: "Vintage jackets", items: 7 },
  { label: "Ballet flats / Mary Janes", items: 30 },
] as const;

export const topBrands = [
  { label: "Zara", items: 14 },
  { label: "The North Face", items: 11 },
  { label: "Arc’teryx", items: 10 },
  { label: "Witchery", items: 8 },
  { label: "Country Road", items: 7 },
  { label: "Skechers", items: 7 },
] as const;

export const topCategories = [
  { label: "Tops", items: 122 },
  { label: "Footwear", items: 96 },
  { label: "Coats and jackets", items: 70 },
  { label: "Bottoms", items: 59 },
  { label: "Accessories", items: 25 },
] as const;
