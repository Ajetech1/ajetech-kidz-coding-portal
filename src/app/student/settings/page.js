import { getSessionUser, serialize } from "@/lib/auth";
import Settings from "@/components/shared/Settings";
export default async function Page() { return <Settings user={serialize(await getSessionUser())} />; }
