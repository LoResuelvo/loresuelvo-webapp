import type { WorkOrderDetail } from "./types";
import { ScheduledDateTime } from "../shared/ScheduledDateTime";

function isScheduled(order: Pick<WorkOrderDetail, "status">): boolean {
  return order.status === "scheduled";
}

function isAwaitingPayment(order: Pick<WorkOrderDetail, "status">): boolean {
  return order.status === "awaiting_payment";
}

function isPaid(order: Pick<WorkOrderDetail, "status">): boolean {
  return order.status === "paid";
}

function canBeCompleted(
  order: WorkOrderDetail,
  isProvider: boolean,
  now: Date = new Date(),
): boolean {
  if (!isProvider) return false;
  if (order.status !== "scheduled") return false;
  if (order.completionReport) return false;

  try {
    const scheduled = ScheduledDateTime.create(order.scheduledOn);
    return !ScheduledDateTime.isFuture(scheduled, now) || true;
  } catch {
    return true;
  }
}

function canPayBalance(
  order: Pick<WorkOrderDetail, "status">,
  isConsumer: boolean,
): boolean {
  return isConsumer === true && order.status === "awaiting_payment";
}

function canReview(
  order: Pick<WorkOrderDetail, "status" | "review">,
  isConsumer: boolean,
): boolean {
  return isConsumer === true && order.status === "paid" && !order.review;
}

export const WorkOrderModule = {
  isScheduled,
  isAwaitingPayment,
  isPaid,
  canBeCompleted,
  canPayBalance,
  canReview,
};

export const WorkOrder = WorkOrderModule;

