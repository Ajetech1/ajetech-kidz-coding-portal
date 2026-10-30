import { monthKey, nowLagos } from "@/lib/dates";
import AttendanceHistory from "@/components/tutor/AttendanceHistory";

export default function Page() {
  return <AttendanceHistory currentMonth={monthKey(nowLagos())} />;
}
