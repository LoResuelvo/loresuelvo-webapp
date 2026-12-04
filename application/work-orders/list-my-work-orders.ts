import type { WorkOrder } from "@/domain/work-order/types";
import type { WorkOrderRepository } from "@/ports/work-orders/work-order-repository";

export async function listMyWorkOrders(repository: WorkOrderRepository): Promise<WorkOrder[]> {
  return repository.listMine();
}
