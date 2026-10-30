import { Suspense } from "react";
import { getSessionUser } from "@/lib/auth";
import UsersManager from "@/components/manage/UsersManager";

export default async function Page() {
  const me = await getSessionUser();
  return (
    <Suspense>
      <UsersManager title="Tutors" subtitle="Manage tutor accounts" roles={["tutor"]} createRole="tutor" canEdit={true} meId={String(me._id)} />
    </Suspense>
  );
}
