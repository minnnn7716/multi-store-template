export const brandColors = ["primary", "secondary", "tertiary"] as const;
export const colorSteps = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
export const colorTokens = [
  ...brandColors.flatMap(brand => colorSteps.map(step => `${brand}-${step}` as const)),
  ...colorSteps.map(step => `neutral-${step}` as const),
  "black",
  "white",
] as const;

export type ColorToken = (typeof colorTokens)[number];
