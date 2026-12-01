import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import PageTitle from '../components/PageTitle';
import { datasetApi, modelApi, analyticsApi } from '../api';

const modelOptions = [
  { key: 'linear_regression', label: 'Linear Regression' },
  { key: 'decision_tree', label: 'Decision Tree Regressor' },
  { key: 'random_forest', label: 'Random Forest Regressor' },
];

export default function TrainPage() {
  const [columns, setColumns] = useState([]);
  const [targetColumn, setTargetColumn] = useState('');
  const [featureColumns, setFeatureColumns] = useState([]);
  const [selectedModels, setSelectedModels] = useState(modelOptions.map((m) => m.key));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadColumns = async () => {
      try {
        const [colRes, sumRes] = await Promise.all([datasetApi.columns(), datasetApi.summary()]);
        setColumns(colRes.data.columns);
        setTargetColumn(sumRes.data.inferred_target_column || colRes.data.columns.at(-1) || '');
      } catch {
        setError('Could not load the bundled dataset columns.');
      }
    };
    loadColumns();
  }, []);

  useEffect(() => {
    if (!targetColumn) return;
    setFeatureColumns(columns.filter((c) => c !== targetColumn));
  }, [columns, targetColumn]);

  const toggleFeature = (col) => {
    setFeatureColumns((prev) => (prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]));
  };

  const toggleModel = (key) => {
    setSelectedModels((prev) => (prev.includes(key) ? prev.filter((m) => m !== key) : [...prev, key]));
  };

  const train = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await modelApi.train({
        target_column: targetColumn,
        feature_columns: featureColumns,
        model_names: selectedModels,
        test_size: 0.2,
      });
      const perf = await analyticsApi.performance();
      setResult({ ...res.data, actual_vs_predicted: perf.data.actual_vs_predicted || [] });
    } catch (e) {
      setError(e.response?.data?.detail || 'Training failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageTitle title="Model Training" subtitle="Configure target/features, compare models, and persist the best pipeline." />
      {error ? <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-4">
          <label className="text-sm font-semibold text-slate-600">Target Column</label>
          <select className="input mt-2" value={targetColumn} onChange={(e) => setTargetColumn(e.target.value)}>
            {columns.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <p className="mt-4 text-sm font-semibold text-slate-600">Feature Columns</p>
          <div className="mt-2 grid max-h-48 grid-cols-2 gap-2 overflow-auto rounded-xl border border-slate-200 p-2">
            {columns.filter((c) => c !== targetColumn).map((c) => (
              <label key={c} className="text-sm">
                <input type="checkbox" checked={featureColumns.includes(c)} onChange={() => toggleFeature(c)} className="mr-2" />
                {c}
              </label>
            ))}
          </div>

          <p className="mt-4 text-sm font-semibold text-slate-600">Models</p>
          <div className="mt-2 space-y-2">
            {modelOptions.map((m) => (
              <label key={m.key} className="block text-sm">
                <input type="checkbox" checked={selectedModels.includes(m.key)} onChange={() => toggleModel(m.key)} className="mr-2" />
                {m.label}
              </label>
            ))}
          </div>

          <button onClick={train} disabled={loading} className="btn-primary mt-4 w-full">{loading ? 'Training...' : 'Train and Compare Models'}</button>
        </div>

        <div className="card p-4">
          <h3 className="font-semibold text-ink">Training Results</h3>
          {!result ? <p className="mt-2 text-sm text-slate-500">Train models to view MAE, MSE, RMSE, R2, and selected model.</p> : (
            <div className="mt-2 text-sm">
              <p><strong>Selected Model:</strong> {result.selected_model}</p>
              <p><strong>Target:</strong> {result.target_column}</p>
              <p><strong>Duration:</strong> {result.training_duration_seconds.toFixed(2)} sec</p>
              <div className="mt-3 overflow-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-slate-500">
                      <th className="py-2">Model</th>
                      <th>MAE</th>
                      <th>MSE</th>
                      <th>RMSE</th>
                      <th>R2</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.metrics.map((m) => (
                      <tr key={m.model_name} className="border-b border-slate-100">
                        <td className="py-2">{m.model_name}</td>
                        <td>{m.mae.toFixed(4)}</td>
                        <td>{m.mse.toFixed(4)}</td>
                        <td>{m.rmse.toFixed(4)}</td>
                        <td>{m.r2.toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 card h-80 p-4">
        <h3 className="mb-2 text-sm font-semibold text-slate-600">Actual vs Predicted (Best Model)</h3>
        <ResponsiveContainer width="100%" height="90%">
          <LineChart data={result?.actual_vs_predicted || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="actual" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="actual" stroke="#234B38" dot={false} />
            <Line type="monotone" dataKey="predicted" stroke="#7FA68A" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
