import { Suspense } from "react";
import { getSessionUser } from "@/lib/auth";
import UsersManager from "@/components/manage/UsersManager";

export default async function Page() {
  const me = await getSessionUser();
  return (
    <Suspense>
      <UsersManager title="Students" subtitle="Manage student accounts" roles={["student"]} createRole="student" canEdit={true} meId={String(me._id)} />
    </Suspense>
  );
}
