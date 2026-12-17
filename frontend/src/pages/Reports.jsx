import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Navbar from "../components/Navbar";
import API from "../services/api";
import { formatAverage, formatDisplayDate, localISODate, slotLabel } from "../utils/glucose";
import "./Reports.css";

function formatRange(startDate, endDate) {
  if (startDate === endDate) return formatDisplayDate(startDate);
  return `${formatDisplayDate(startDate)} – ${formatDisplayDate(endDate)}`;
}

function StatCard({ title, period, stats, emptyText }) {
  const empty = !stats || stats.totalReadings === 0;

  return (
    <article className="report-card">
      <h2>{title}</h2>
      <p className="report-period">{period}</p>
      {empty ? (
        <p className="empty-state">{emptyText}</p>
      ) : (
        <dl>
          <div>
            <dt>Highest</dt>
            <dd>{stats.highest} mg/dl</dd>
          </div>
          <div>
            <dt>Lowest</dt>
            <dd>{stats.lowest} mg/dl</dd>
          </div>
          <div>
            <dt>Average</dt>
            <dd>{formatAverage(stats.average)} mg/dl</dd>
          </div>
          <div>
            <dt>Readings</dt>
            <dd>{stats.totalReadings}</dd>
          </div>
        </dl>
      )}
    </article>
  );
}

function Reports() {
  const [date, setDate] = useState(localISODate());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await API.get("/reports", { params: { date } });
        if (!ignore) setReport(response.data);
      } catch (err) {
        if (!ignore) {
          setReport(null);
          setError(err.response?.data?.message || "Unable to load reports.");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, [date]);

  const chartData = (report?.monthToDate.readings || []).map((item) => ({
    label: `${formatDisplayDate(item.reading_date)} · ${slotLabel(item.time_slot)}`,
    value: Number(item.glucose_value),
  }));

  return (
    <>
      <Navbar />
      <main className="reports-container">
        <div className="reports-header">
          <div>
            <h1>Glucose Reports</h1>
            <p>Daily, month-to-date, and previous-month summaries.</p>
          </div>
          <label className="report-date" htmlFor="report-date">
            Date
            <input
              id="report-date"
              type="date"
              value={date}
              max={localISODate()}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
        </div>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        {loading && <p className="reports-status">Loading reports...</p>}

        {!loading && report && (
          <>
            <section className="report-grid">
              <StatCard
                title="Daily"
                period={formatRange(report.daily.date, report.daily.date)}
                stats={report.daily}
                emptyText="No readings for this day yet."
              />
              <StatCard
                title="Month to date"
                period={formatRange(report.monthToDate.startDate, report.monthToDate.endDate)}
                stats={report.monthToDate}
                emptyText="No readings from the 1st through this date."
              />
              <StatCard
                title="Previous month"
                period={formatRange(report.monthly.startDate, report.monthly.endDate)}
                stats={report.monthly}
                emptyText="No readings in the previous month."
              />
            </section>

            <section className="report-card daily-list">
              <h2>Readings on {formatDisplayDate(report.daily.date)}</h2>
              {report.daily.readings.length === 0 ? (
                <p className="empty-state">
                  Nothing recorded for this day. Add a reading and it will show up here with its time slot.
                </p>
              ) : (
                <ul>
                  {report.daily.readings.map((item) => (
                    <li key={item.id}>
                      <span>{slotLabel(item.time_slot)}</span>
                      <strong>{item.glucose_value} mg/dl</strong>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="report-card chart-card">
              <h2>Month-to-date chart</h2>
              <p className="report-period">
                {formatRange(report.monthToDate.startDate, report.monthToDate.endDate)}
              </p>
              {chartData.length === 0 ? (
                <p className="empty-state">Add readings this month to see them on the chart.</p>
              ) : (
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 48 }}>
                      <CartesianGrid stroke="#e6efed" />
                      <XAxis
                        dataKey="label"
                        interval={0}
                        angle={-35}
                        textAnchor="end"
                        height={70}
                        tick={{ fontSize: 11, fill: "#52635f" }}
                      />
                      <YAxis domain={[40, "auto"]} tick={{ fontSize: 12, fill: "#52635f" }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="value"
                        name="mg/dl"
                        stroke="#159887"
                        strokeWidth={2}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}

export default Reports;
