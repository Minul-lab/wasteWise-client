import AdminCategoriesView from "./admin-categories-view";

export const metadata = {
  title: "Manage Categories | WasteWise Admin",
  description: "Create, update, deactivate, or delete waste categories.",
};

export default function AdminCategoriesPage() {
  return <AdminCategoriesView />;
}
