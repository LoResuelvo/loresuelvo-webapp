"use client";

import { useEffect, useState } from "react";
import type { CalendarConnectionStatus } from "@/domain/user/types";
import { loadWorkOrderCalendarConnection } from "./load-work-order-calendar-connection";

export type WorkOrderCalendarConnectionState =
  | { state: "loading" }
  | { state: "ready"; status: CalendarConnectionStatus }
  | { state: "error" };

export function requiresCalendarReauthorization(connection: WorkOrderCalendarConnectionState): boolean {
  return connection.state === "ready" && connection.status === "action_required";
}

export function useWorkOrderCalendarConnection(
  initialConnection?: Promise<WorkOrderCalendarConnectionState>,
): WorkOrderCalendarConnectionState {
  const [connection, setConnection] = useState<WorkOrderCalendarConnectionState>({ state: "loading" });

  useEffect(() => {
    let active = true;
    Promise.resolve(initialConnection ?? loadWorkOrderCalendarConnection()).then((loaded) => {
      if (active) setConnection(loaded);
    });

    return () => { active = false; };
  }, [initialConnection]);

  return connection;
}
