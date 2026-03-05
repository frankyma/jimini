import type { EncountersResponse } from "../api/mockEncounters";
import { mockGetEncounters } from "../api/mockEncounters";

export const PAGE_SIZE = 20;

export const getKey = (
  pageIndex: number,
  previousPageData: EncountersResponse | null
) => {
  if (previousPageData && !previousPageData.pagination.hasMore) return null;
  const page = pageIndex + 1;
  return `/api/encounters?page=${page}`;
};

export const fetchPage = async (key: string): Promise<EncountersResponse> => {
  const query = key.split("?")[1] ?? "";
  const params = new URLSearchParams(query);
  const page = Number(params.get("page") ?? "1");
  return mockGetEncounters(page, PAGE_SIZE);
};

export const swrOptions = {
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
  shouldRetryOnError: false,
  revalidateFirstPage: false,
};
