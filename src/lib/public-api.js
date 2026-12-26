export function publicApiUrl(path) {
  const base = process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NODE_ENV === "development" ? "http://localhost:5000" : "");

  if (!base) throw new Error("The public API URL is not configured.");
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}
