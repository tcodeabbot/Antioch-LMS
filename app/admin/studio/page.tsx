import { redirect } from "next/navigation";
import { checkAdminAccess } from "@/lib/adminAuth";
import { AdminStudio } from "@/components/admin/studio/AdminStudio";

export const metadata = {
  title: "Admin Studio",
};

export default async function AdminStudioPage() {
  const auth = await checkAdminAccess();

  if (!auth.isAuthorized) {
    redirect(auth.redirect || "/dashboard");
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
          Admin Studio
        </h1>
        <p className="text-muted-foreground">
          Manage courses, modules, and lessons directly via the Sanity GraphQL API
        </p>
      </div>

      <AdminStudio />
    </div>
  );
}
