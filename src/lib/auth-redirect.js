export function getDashboardPathForRole(role) {
  const normalizedRole = String(role || "customer").trim().toLowerCase();

  switch (normalizedRole) {
    case "admin":
      return "/admin/dashboard";
    case "operator":
      return "/operator/dashboard";
    case "customer":
    default:
      return "/dashboard";
  }
}

export function getProfilePathForRole(role) {
  const normalizedRole = String(role || "customer").trim().toLowerCase();

  switch (normalizedRole) {
    case "admin":
      return "/admin/profile";
    case "operator":
      return "/operator/profile";
    case "customer":
    default:
      return "/dashboard/profile";
  }
}

export function getRequestDetailsPathForRole(role, requestId) {
  const rawId =
    requestId && typeof requestId === "object"
      ? requestId._id || requestId.id
      : requestId;
  if (!rawId) return null;

  const encodedId = encodeURIComponent(String(rawId));
  const normalizedRole = String(role || "customer").trim().toLowerCase();

  switch (normalizedRole) {
    case "admin":
      return `/admin/requests/${encodedId}`;
    case "operator":
      return `/operator/requests/${encodedId}`;
    case "customer":
    default:
      return `/dashboard/requests/${encodedId}`;
  }
}

export function formatRoleLabel(role) {
  const normalizedRole = String(role || "customer").trim().toLowerCase();

  switch (normalizedRole) {
    case "admin":
      return "Admin";
    case "operator":
      return "Operator";
    case "customer":
    default:
      return "Customer";
  }
}
