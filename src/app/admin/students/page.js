import { Suspense } from "react";
import { getSessionUser } from "@/lib/auth";
import UsersManager from "@/components/manage/UsersManager";

export default async function Page() {
  const me = await getSessionUser();
  return (
    <Suspense>
      <UsersManager title="Students" subtitle="View-only. Only the Director can create or edit accounts" roles={["student"]} createRole="student" canEdit={false} meId={String(me._id)} />
    </Suspense>
  );
}
