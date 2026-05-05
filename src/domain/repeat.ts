export type RepeatFrequency = "daily" | "weekly" | "monthly";

export type RepeatRule = {
  frequency: RepeatFrequency;
  interval: number;
};

export function normalizeRepeatRule(rule: RepeatRule | null): RepeatRule | null {
  if (!rule) return null;
  return {
    frequency: rule.frequency,
    interval: Math.max(1, Math.floor(rule.interval))
  };
}
