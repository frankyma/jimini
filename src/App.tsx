import useSWRInfinite from "swr/infinite";
import "./App.css";
import {
  mockGetEncounters,
  type EncountersResponse,
} from "./api/mockEncounters";

const PAGE_SIZE = 20;

const getKey = (
  pageIndex: number,
  previousPageData: EncountersResponse | null
) => {
  if (previousPageData && !previousPageData.pagination.hasMore) return null;
  const page = pageIndex + 1;
  return `/api/encounters?page=${page}`;
};

const fetchPage = async (key: string): Promise<EncountersResponse> => {
  const query = key.split("?")[1] ?? "";
  const params = new URLSearchParams(query);
  const page = Number(params.get("page") ?? "1");
  return mockGetEncounters(page, PAGE_SIZE);
};

function App() {
  const { data, error, setSize, isValidating, mutate } =
    useSWRInfinite<EncountersResponse>(getKey, fetchPage);

  const encounters = data?.flatMap((page) => page.encounters) ?? [];

  const isLoadingInitial = !data && !error;
  const lastPage = data?.[data.length - 1];
  const isReachingEnd = !!lastPage && !lastPage.pagination.hasMore;

  const loadMore = () => setSize((prev) => prev + 1);

  const isInitialError = error && encounters.length === 0;

  if (isInitialError) {
    return (
      <div className="app-root">
        <h1>Patient Encounters</h1>
        <p className="encounter-error">{error.message}</p>
        <button
          type="button"
          className="load-more-btn"
          onClick={() => mutate()}
          disabled={isValidating}
        >
          {isValidating ? "Retrying…" : "Retry"}
        </button>
      </div>
    );
  }

  if (isLoadingInitial) {
    return <div className="app-root">Loading encounters…</div>;
  }

  if (encounters.length === 0) {
    return (
      <div className="app-root">
        <h1>Patient Encounters</h1>
        <p className="encounter-empty">No encounters found.</p>
      </div>
    );
  }

  return (
    <div className="app-root">
      <h1>Patient Encounters</h1>
      <ul className="encounter-list">
        {encounters.map((encounter, index) => (
          <li key={encounter.id} className="encounter-item">
            <div className="encounter-main">
              <span className="encounter-number">{index + 1}.</span>
              <span className="encounter-initials">
                {encounter.patientInitials}
              </span>
              <span className="encounter-date">
                {new Date(encounter.encounterDate).toLocaleString()}
              </span>
            </div>
            <div className="encounter-meta">
              <span className="encounter-type">{encounter.encounterType}</span>
              <span className="encounter-status">{encounter.status}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className="encounter-loader">
        {error ? (
          <>
            <p className="encounter-error">{error.message}</p>
            <button
              type="button"
              className="load-more-btn"
              onClick={() => mutate()}
              disabled={isValidating}
            >
              {isValidating ? "Retrying…" : "Retry"}
            </button>
          </>
        ) : isReachingEnd ? (
          <span className="encounter-loader-message">No more encounters.</span>
        ) : (
          <button
            type="button"
            className="load-more-btn"
            onClick={loadMore}
            disabled={isValidating}
          >
            {isValidating ? "Loading…" : "Load more"}
          </button>
        )}
      </div>
    </div>
  );
}

export default App;
