import { AdminView } from "./admin-view";

/** Admin console page — APIs enforce SUPER_ADMIN server-side (Constitution §9). */
export default function AdminPage() {
  return <AdminView />;
}
