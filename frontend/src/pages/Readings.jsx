import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./Readings.css";
import API from "../services/api";
import { glucoseStatus, localISODate, slotLabel, toDateInput } from "../utils/glucose";
import { TIME_SLOTS, readingError } from "../utils/readingRules";

const PAGE_SIZE = 20;

function Readings() {
  const [formData, setFormData] = useState({
    reading_date: localISODate(),
    time_slot: "Morning",
    glucose_value: "",
  });
  const [readings, setReadings] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchReadings = async (pageToLoad) => {
    try {
      const response = await API.get("/readings", {
        params: { page: pageToLoad, limit: PAGE_SIZE },
      });
      const data = response.data;
      setReadings(Array.isArray(data) ? data : data.readings || []);
      setTotal(data.total ?? (data.readings || []).length);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to fetch readings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReadings(page);
  }, [page]);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      reading_date: localISODate(),
      time_slot: "Morning",
      glucose_value: "",
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    const validationMessage = readingError(formData, {
      readings,
      editingId,
    });

    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    const payload = {
      reading_date: formData.reading_date,
      time_slot: formData.time_slot,
      glucose_value: Number(formData.glucose_value),
    };

    try {
      const response = editingId
        ? await API.put(`/readings/${editingId}`, payload)
        : await API.post("/readings", payload);

      setMessage(response.data.message || "Reading saved.");
      resetForm();

      if (!editingId && page !== 1) {
        setPage(1);
      } else {
        await fetchReadings(editingId ? page : 1);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save reading.");
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      reading_date: toDateInput(item.reading_date),
      time_slot: item.time_slot,
      glucose_value: String(item.glucose_value),
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this glucose reading?");
    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      const response = await API.delete(`/readings/${id}`);
      if (editingId === id) resetForm();
      setMessage(response.data.message || "Reading deleted.");

      const nextPage = readings.length === 1 && page > 1 ? page - 1 : page;
      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await fetchReadings(page);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete reading.");
    }
  };

  return (
    <>
      <Navbar />

      <main className="readings-container">
        <div className="readings-header">
          <h1>Blood Glucose Readings</h1>
          <p>Record up to four readings a day, one for each time slot.</p>
        </div>

        <section className="reading-form-card">
          <h2>{editingId ? "Update Reading" : "Add New Reading"}</h2>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="reading_date">Date</label>
              <input
                id="reading_date"
                type="date"
                name="reading_date"
                value={formData.reading_date}
                max={localISODate()}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="time_slot">Time Slot</label>
              <select
                id="time_slot"
                name="time_slot"
                value={formData.time_slot}
                onChange={handleChange}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="glucose_value">Glucose Value (mg/dl)</label>
              <input
                id="glucose_value"
                type="number"
                name="glucose_value"
                placeholder="Enter glucose value"
                min="40"
                max="600"
                step="1"
                value={formData.glucose_value}
                onChange={handleChange}
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="add-reading-btn">
                {editingId ? "Update Reading" : "Add Reading"}
              </button>
              {editingId && (
                <button type="button" className="cancel-btn" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
          {message && <p className="success-message">{message}</p>}
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
        </section>

        <section className="readings-list-card">
          <h2>Your Readings</h2>
          {loading ? (
            <p>Loading readings...</p>
          ) : readings.length === 0 ? (
            <p>No readings yet. Add your first glucose value above.</p>
          ) : (
            <>
              <div className="table-wrap">
                <table className="readings-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Time Slot</th>
                      <th>Glucose Value</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {readings.map((item) => (
                      <tr key={item.id}>
                        <td>{toDateInput(item.reading_date)}</td>
                        <td>{slotLabel(item.time_slot)}</td>
                        <td className={`glucose-${glucoseStatus(item.glucose_value)}`}>
                          {item.glucose_value} mg/dl
                        </td>
                        <td className="row-actions">
                          <button type="button" className="edit-btn" onClick={() => handleEdit(item)}>
                            Edit
                          </button>
                          <button type="button" className="delete-btn" onClick={() => handleDelete(item.id)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="pager">
                <button
                  type="button"
                  onClick={() => setPage((current) => current - 1)}
                  disabled={page <= 1}
                >
                  Previous
                </button>
                <span>
                  Page {page} of {totalPages} ({total} readings)
                </span>
                <button
                  type="button"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={page >= totalPages}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    </>
  );
}

export default Readings;
