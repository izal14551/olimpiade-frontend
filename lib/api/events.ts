import {apiRequest} from "@/lib/api/client";
import type {components, paths} from "@/lib/api/generated/schema";

export type EventSummary = components["schemas"]["EventResource"];
export type EventDetail = components["schemas"]["EventDetailResource"];
export type PublicEventsResponse =
  paths["/v1/events"]["get"]["responses"][200]["content"]["application/json"];

export interface PublicEventFilters {
  audience?: EventSummary["audience"] | "";
  registration_status?: "open" | "upcoming" | "closed" | "";
  search?: string;
  page?: number;
}

export async function fetchPublicEvents(
  filters: PublicEventFilters = {},
): Promise<PublicEventsResponse> {
  const params = new URLSearchParams();

  if (filters.audience) {
    params.set("audience", filters.audience);
  }
  if (filters.registration_status) {
    params.set("registration_status", filters.registration_status);
  }
  if (filters.search && filters.search.trim() !== "") {
    params.set("search", filters.search.trim());
  }
  if (filters.page && filters.page > 1) {
    params.set("page", String(filters.page));
  }

  const query = params.toString();
  const path = query ? `/api/v1/events?${query}` : "/api/v1/events";

  return apiRequest<PublicEventsResponse>(path, {
    method: "GET",
    cache: "no-store",
  });
}

export async function fetchPublicEventBySlug(
  slug: string,
): Promise<EventDetail> {
  const response = await apiRequest<{event: EventDetail}>(
    `/api/v1/events/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      cache: "no-store",
    },
  );

  return response.event;
}
