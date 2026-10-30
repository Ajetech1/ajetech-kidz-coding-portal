import Shell from "@/components/Shell";
import { requireArea } from "@/lib/guard-page";

export const dynamic = "force-dynamic";

export default async function Layout({ children }) {
  const { user, unread } = await requireArea("admin");
  return (
    <Shell user={user} unread={unread}>
      {children}
    </Shell>
  );
}
