const STORAGE_KEY = "freshmart-order-access-v1";

type TokenMap = Record<string, string>;

function readMap(): TokenMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string",
      ),
    );
  } catch {
    return {};
  }
}

export function saveOrderAccess(orderId: string, token: string): void {
  const map = readMap();
  map[orderId] = token;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

export function getOrderAccess(orderId: string): string | null {
  return readMap()[orderId] ?? null;
}
