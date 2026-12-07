import { ApiProvider } from "@/infrastructure/api/types";
import { Provider } from "@/domain/provider/types";

export function mapApiToProvider(api: ApiProvider): Provider {
  return {
    identityVerified: api.identity_verified === true,
    id: api.id,
    name: api.name,
    surname: api.surname,
    categoryName: api.category_name,
    categoryId: api.category_id,
    description: api.description,
    rating: api.rating_average,
    reviews: api.rating_count,
    jobs: api.completed_jobs ?? 0,
    profilePhotoUrl: api.profile_photo_url,
  };
}
