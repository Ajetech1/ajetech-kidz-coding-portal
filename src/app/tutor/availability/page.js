import { getSessionUser, serialize } from "@/lib/auth";
import Availability from "@/components/tutor/Availability";

export default async function Page() {
  const me = await getSessionUser();
  return <Availability initial={serialize(me.availability || [])} />;
}
