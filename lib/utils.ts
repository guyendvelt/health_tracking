export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatNumber(n: number): string {
  return n.toLocaleString();
}

export function getStepsPercentage(current: number, goal: number): number {
  return Math.min(Math.round((current / goal) * 100), 100);
}

export function getMotivationMessage(pct: number): string {
  if (pct === 0)  return 'Ready to move?';
  if (pct < 25)   return 'Good start!';
  if (pct < 50)   return 'Keep it up!';
  if (pct < 75)   return 'More than halfway!';
  if (pct < 100)  return 'Almost there!';
  return 'Daily goal reached!';
}
