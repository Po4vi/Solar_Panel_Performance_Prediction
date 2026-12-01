import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import PageTitle from '../components/PageTitle';
import { analyticsApi } from '../api';

export default function PerformancePage() {
  const [performance, setPerformance] = useState(null);
  const [importance, setImportance] = useState([]);

  useEffect(() => {
    const load = async () => {
      const [p, i] = await Promise.all([analyticsApi.performance(), analyticsApi.featureImportance()]);
      setPerformance(p.data);
      setImportance(i.data.feature_importance || []);
    };
    load().catch(() => {});
  }, []);

  return (
    <div>
      <PageTitle title="Performance Analysis" subtitle="Model behavior, prediction error trends, and environmental impact comparison." />
      {!performance ? <div className="card p-4 text-sm text-slate-500">Train a model first to view analysis.</div> : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card h-80 p-4">
              <h3 className="mb-2 text-sm font-semibold text-slate-600">Actual vs Predicted Comparison</h3>
              <ResponsiveContainer width="100%" height="90%">
                <LineChart data={performance.actual_vs_predicted || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="actual" />
                  <YAxis />
                  <Tooltip />
                  <Line dataKey="actual" stroke="#234B38" dot={false} />
                  <Line dataKey="predicted" stroke="#7FA68A" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="card h-80 p-4">
              <h3 className="mb-2 text-sm font-semibold text-slate-600">Feature Importance</h3>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={importance.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="feature" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="importance" fill="#234B38" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 card p-4">
            <h3 className="mb-2 text-sm font-semibold text-slate-600">Prediction Comparison Table</h3>
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-500">
                    <th className="py-2">#</th>
                    <th>Actual</th>
                    <th>Predicted</th>
                    <th>Error</th>
                  </tr>
                </thead>
                <tbody>
                  {(performance.actual_vs_predicted || []).slice(0, 50).map((item, idx) => {
                    const err = item.actual - item.predicted;
                    return (
                      <tr key={idx} className="border-b border-slate-100">
                        <td className="py-2">{idx + 1}</td>
                        <td>{item.actual.toFixed(4)}</td>
                        <td>{item.predicted.toFixed(4)}</td>
                        <td>{err.toFixed(4)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
