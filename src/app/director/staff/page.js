import { Suspense } from "react";
import { getSessionUser } from "@/lib/auth";
import UsersManager from "@/components/manage/UsersManager";

export default async function Page() {
  const me = await getSessionUser();
  return (
    <Suspense>
      <UsersManager title="Staff &amp; Roles" subtitle="Admins and Directors — change roles from any user's edit form" roles={["admin","director"]} createRole="admin" canEdit={true} meId={String(me._id)} />
    </Suspense>
  );
}
