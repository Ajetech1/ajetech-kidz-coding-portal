import { guard, json } from "@/lib/auth";
import { waitingClasses } from "@/lib/attendance";

// Classes this tutor still has to submit (own students) + classes they could stand in for.
export const GET = guard(["tutor"], async (_req, { user }) => {
  const [my, standin] = await Promise.all([
    waitingClasses({ tutor: user._id }),
    waitingClasses({ tutor: { $ne: user._id } }),
  ]);
  return json({ my, standin, myCount: my.reduce((n, s) => n + s.classes.length, 0) });
});
