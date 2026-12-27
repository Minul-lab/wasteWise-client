import { authClient } from "./auth-client";
import { publicApiUrl } from "./public-api";

export async function fetchWithAuth(path, options = {}) {
  const { data: tokenData, error: tokenError } = await authClient.token();

  if (tokenError || !tokenData?.token) {
    const error = new Error(
      tokenError?.message || "Your session token could not be loaded.",
    );
    error.status = 401;
    throw error;
  }

  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${tokenData.token}`);

  if (
    options.body &&
    !headers.has("Content-Type") &&
    !(typeof FormData !== "undefined" && options.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(publicApiUrl(path), {
    ...options,
    headers,
    cache: "no-store",
  });

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    payload = await response.json();
  }

  if (!response.ok) {
    const error = new Error(
      payload?.message || "The request could not be completed.",
    );
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}
