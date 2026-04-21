export function formatNumber(value: number) {
  return new Intl.NumberFormat("ko-KR").format(Math.round(value));
}

export function formatDate(input: string) {
  if (!input) return "";
  return new Date(input).toLocaleDateString("ko-KR");
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
