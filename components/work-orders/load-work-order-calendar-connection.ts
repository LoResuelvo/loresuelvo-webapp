import { getCurrentUserAction } from "@/app/api/me/actions";
import type { WorkOrderCalendarConnectionState } from "./useWorkOrderCalendarConnection";

export async function loadWorkOrderCalendarConnection(): Promise<WorkOrderCalendarConnectionState> {
  try {
    const user = await getCurrentUserAction();
    return { state: "ready", status: user.calendarConnectionStatus };
  } catch {
    return { state: "error" };
  }
}
