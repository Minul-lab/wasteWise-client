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
