import { useEffect, useState } from 'react';
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
} from 'recharts';
import PageTitle from '../components/PageTitle';
import StatCard from '../components/StatCard';
import { analyticsApi, predictionApi } from '../api';

export default function DashboardPage() {
  const [overview, setOverview] = useState(null);
  const [performance, setPerformance] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [o, p, h] = await Promise.all([
          analyticsApi.overview(),
          analyticsApi.performance(),
          predictionApi.history(),
        ]);
        setOverview(o.data);
        setPerformance(p.data);
        setHistory(h.data.slice(0, 6));
      } catch (e) {
        setError(e.response?.data?.detail || 'Load dataset and train model to unlock dashboard analytics.');
      }
    };
    load();
  }, []);

  return (
    <div>
      <PageTitle title="Analytics Dashboard" subtitle="Live model and solar performance insights from backend data." />
      {error ? <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{error}</div> : null}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Dataset Records" value={overview?.total_records ?? '-'} />
        <StatCard title="Average Predicted Output" value={overview ? `${overview.average_predicted_output.toFixed(3)} W` : '-'} />
        <StatCard title="Model Accuracy (R2)" value={overview?.model_accuracy_r2 != null ? overview.model_accuracy_r2.toFixed(4) : '-'} />
        <StatCard title="Mean Absolute Error" value={overview?.mae != null ? overview.mae.toFixed(4) : '-'} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card h-80 p-4">
          <h3 className="mb-3 text-sm font-semibold text-slate-600">Performance Trend</h3>
          <ResponsiveContainer width="100%" height="90%">
            <LineChart data={performance?.performance_trend || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="index" />
              <YAxis />
              <Tooltip />
              <Line dataKey="actual" stroke="#234B38" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card h-80 p-4">
          <h3 className="mb-3 text-sm font-semibold text-slate-600">Actual vs Predicted</h3>
          <ResponsiveContainer width="100%" height="90%">
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" dataKey="actual" name="Actual" />
              <YAxis type="number" dataKey="predicted" name="Predicted" />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter data={performance?.actual_vs_predicted || []} fill="#7FA68A" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-4 card p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-600">Recent Prediction History</h3>
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2">ID</th>
                <th>Model</th>
                <th>Predicted Output</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="py-2">{item.id}</td>
                  <td>{item.model_name}</td>
                  <td>{item.predicted_output.toFixed(3)} W</td>
                  <td>{new Date(item.created_at).toLocaleString()}</td>
                </tr>
              ))}
              {!history.length ? (
                <tr>
                  <td colSpan={4} className="py-3 text-slate-500">No predictions yet.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
