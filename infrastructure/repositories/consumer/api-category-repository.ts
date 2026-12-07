import { api } from "@/infrastructure/api/base-client";
import type { ApiCategory } from "@/infrastructure/api/types";
import { Category } from "@/domain/shared/types";
import { CategoryRepository } from "@/ports/consumer/category-repository";

export function mapCategory(category: ApiCategory): Category {
  return {
    id: category.id,
    name: category.name,
    icon: category.icon ?? "",
    description: category.description ?? "",
  };
}

export class ApiCategoryRepository implements CategoryRepository {
  async getAll(): Promise<Category[]> {
    const categories = await api.get<ApiCategory[]>("/categories");
    return categories.map(mapCategory);
  }
}
