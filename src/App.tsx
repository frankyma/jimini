import useSWR from "swr";
import "./App.css";
import {
  mockGetEncounters,
  type EncountersResponse,
} from "./api/mockEncounters";

const fetchEncounters = async (): Promise<EncountersResponse> =>
  mockGetEncounters(1, 20);

function App() {
  const { data, error, isLoading } = useSWR("/api/encounters", fetchEncounters);

  if (error) {
    return <div className="app-root">Failed to load encounters.</div>;
  }

  if (isLoading || !data) {
    return <div className="app-root">Loading encounters…</div>;
  }

  return (
    <div className="app-root">
      <h1>Patient Encounters</h1>
      <ul className="encounter-list">
        {data.encounters.map((encounter) => (
          <li key={encounter.id} className="encounter-item">
            <div className="encounter-main">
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
    </div>
  );
}

export default App;
