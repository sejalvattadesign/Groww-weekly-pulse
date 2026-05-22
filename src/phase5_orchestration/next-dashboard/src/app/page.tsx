import DashboardClient from "./dashboard-client";
import { getDashboardData } from "@/lib/dashboard-data";

export default function DashboardPage() {
  const data = getDashboardData();

  return <DashboardClient data={data} />;
}
