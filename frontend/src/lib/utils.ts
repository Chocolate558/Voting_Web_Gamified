export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const formatNumber = (n: number) => {
  if (!n) return "0";
  return n.toLocaleString("en-US");
};

export function timeAgo(iso: string) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 5) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export const DEPARTMENTS = [
  "C",
  "Mech",
  "EP",
  "EC",
  "CEIT",
  "McE",
  "ChE",
  "Tex",
  "Mn",
  "PE",
  "Arch",
  "Tele",
  "FE"
];