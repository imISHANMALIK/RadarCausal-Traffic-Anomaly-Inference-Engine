import { addDays, startOfDay } from 'date-fns';
export interface TrafficPoint {
  timestamp: string;
  [countryCode: string]: number | string;
}
export const COUNTRIES = [
  { code: 'US', name: 'United States', base: 100, trend: 0.05 },
  { code: 'GB', name: 'United Kingdom', base: 80, trend: 0.03 },
  { code: 'FR', name: 'France', base: 75, trend: 0.02 },
  { code: 'DE', name: 'Germany', base: 85, trend: 0.04 },
  { code: 'BR', name: 'Brazil', base: 60, trend: 0.08 },
  { code: 'JP', name: 'Japan', base: 90, trend: 0.01 },
  { code: 'IN', name: 'India', base: 110, trend: 0.12 },
  { code: 'AU', name: 'Australia', base: 40, trend: 0.02 },
  { code: 'CA', name: 'Canada', base: 50, trend: 0.03 },
  { code: 'IR', name: 'Iran', base: 55, trend: 0.01 },
];
export function generateTrafficData(days: number = 30): TrafficPoint[] {
  const data: TrafficPoint[] = [];
  const start = startOfDay(addDays(new Date(), -days));
  const anomalyTarget = 'IR';
  const anomalyStart = Math.floor(days * 0.7);
  const anomalyDuration = 5;
  for (let d = 0; d < days; d++) {
    for (let h = 0; h < 24; h++) {
      const date = addDays(start, d);
      date.setHours(h, 0, 0, 0); // Strictly align to hour
      const timestamp = date.toISOString();
      const point: TrafficPoint = { timestamp };
      COUNTRIES.forEach((c) => {
        const dailyCycle = Math.sin((h / 24) * Math.PI * 2 - Math.PI / 2) * 20 + 30;
        const noise = (Math.random() - 0.5) * 8; // Increased noise for realism
        const trendEffect = d * c.trend;
        let value = c.base + dailyCycle + noise + trendEffect;
        if (c.code === anomalyTarget && d >= anomalyStart && d < anomalyStart + anomalyDuration) {
          const recoveryFactor = (d - anomalyStart) / anomalyDuration;
          const drop = 0.75 * (1 - recoveryFactor * 0.4); 
          value *= (1 - drop);
        }
        point[c.code] = Math.max(0, value);
      });
      data.push(point);
    }
  }
  return data;
}