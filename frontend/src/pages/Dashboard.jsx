import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../services/api";
import { formatGlucose, glucoseStatus, slotLabel, toDateInput } from "../utils/glucose";
import "./Dashboard.css";

function Dashboard() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        setName(JSON.parse(stored).name || "");
      } catch {
        setName("");
      }
    }

    const load = async () => {
      try {
        const response = await API.get("/readings");
        const data = response.data;
        setReadings(Array.isArray(data) ? data : data.readings || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your summary.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const total = readings.length;
  const average =
    total === 0
      ? null
      : readings.reduce((sum, item) => sum + Number(item.glucose_value), 0) / total;
  const latest = readings[0];
  const recent = readings.slice(0, 5);

  return (
    <>
      <Navbar />

      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>{name ? `Welcome, ${name}` : "Welcome to Sweety"}</h1>
          <p>Monitor your blood glucose levels and keep track of your health.</p>
        </div>

        {error && <p className="error-message">{error}</p>}

        <div className="dashboard-cards">
          <div className="dashboard-card">
            <h3>Total Readings</h3>
            <h2>{loading ? "…" : total}</h2>
            <p>Your recorded glucose readings</p>
          </div>

          <div className="dashboard-card">
            <h3>Average Glucose</h3>
            <h2>{loading ? "…" : formatGlucose(average === null ? null : Number(average.toFixed(1)))}</h2>
            <p>Average glucose level (mg/dl)</p>
          </div>

          <div className="dashboard-card">
            <h3>Latest Reading</h3>
            <h2 className={latest ? `glucose-${glucoseStatus(latest.glucose_value)}` : ""}>
              {loading ? "…" : latest ? `${latest.glucose_value}` : "—"}
            </h2>
            <p>
              {latest
                ? `${slotLabel(latest.time_slot)} on ${toDateInput(latest.reading_date)}`
                : "Your latest glucose measurement"}
            </p>
          </div>
        </div>

        <div className="dashboard-info">
          <h2>Recent readings</h2>
          {loading ? (
            <p>Loading your readings...</p>
          ) : recent.length === 0 ? (
            <p>
              No readings yet. <Link to="/readings">Add your first glucose reading</Link>, then review trends in Reports.
            </p>
          ) : (
            <table className="readings-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time slot</th>
                  <th>Glucose</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((item) => (
                  <tr key={item.id}>
                    <td>{toDateInput(item.reading_date)}</td>
                    <td>{slotLabel(item.time_slot)}</td>
                    <td className={`glucose-${glucoseStatus(item.glucose_value)}`}>
                      {item.glucose_value} mg/dl
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

export default Dashboard;
