import { AdminView } from "./admin-view";
import { CurriculumQualityPanel } from "./curriculum-quality-panel";
import { buildCurriculumQualitySnapshot } from "./curriculum-quality-data";

/**
 * Admin console page — APIs enforce SUPER_ADMIN server-side (Constitution §9).
 * S3-DRAGON: the read-only Curriculum & Quality snapshot is computed here on
 * the server from the canonical sources (curriculum-version registry + pack
 * loaders) and rendered into the client console as an element — the client
 * bundle never reads content files, and the panel performs zero writes.
 */
export default function AdminPage() {
  const snapshot = buildCurriculumQualitySnapshot();
  return (
    <AdminView
      curriculumQualityPanel={<CurriculumQualityPanel snapshot={snapshot} />}
    />
  );
}
