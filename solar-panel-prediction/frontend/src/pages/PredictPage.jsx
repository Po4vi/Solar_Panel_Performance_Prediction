import { useEffect, useState } from 'react';
import PageTitle from '../components/PageTitle';
import { modelApi, predictionApi } from '../api';

export default function PredictPage() {
  const [featureColumns, setFeatureColumns] = useState([]);
  const [targetColumn, setTargetColumn] = useState('');
  const [form, setForm] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await modelApi.metrics();
        setFeatureColumns(res.data.feature_columns || []);
        setTargetColumn(res.data.target_column || 'power_output');
      } catch {
        setError('Train a model first to enable prediction.');
      }
    };
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {};
    for (const key of featureColumns) {
      const raw = form[key];
      if (raw === '' || raw == null) {
        setError(`Field ${key} is required.`);
        return;
      }
      const num = Number(raw);
      payload[key] = Number.isNaN(num) ? raw : num;
    }

    setLoading(true);
    try {
      const res = await predictionApi.predict({ inputs: payload });
      setResult(res.data);
    } catch (e2) {
      setError(e2.response?.data?.detail || 'Prediction failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageTitle title="Solar Performance Prediction" subtitle="Input environmental parameters to predict expected power output." />
      {error ? <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

      <form onSubmit={submit} className="card p-4">
        <div className="grid gap-3 md:grid-cols-2">
          {featureColumns.map((field) => (
            <div key={field}>
              <label className="mb-1 block text-sm font-semibold text-slate-600">{field}</label>
              <input
                className="input"
                value={form[field] ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))}
                placeholder={`Enter ${field}`}
                required
              />
            </div>
          ))}
        </div>
        <button disabled={loading} className="btn-primary mt-4">{loading ? 'Predicting...' : 'Predict Power Output'}</button>
      </form>

      {result ? (
        <div className="mt-4 card p-4">
          <h3 className="font-semibold text-ink">Prediction Result</h3>
          <p className="mt-2 text-lg font-bold text-brand-700">Predicted {targetColumn}: {result.predicted_output.toFixed(4)} W</p>
          <p className="text-sm text-slate-500">Model used: {result.model_name}</p>
          <p className="text-sm text-slate-500">Timestamp: {new Date(result.timestamp).toLocaleString()}</p>
          <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
            <p className="font-semibold">Input Summary</p>
            {Object.entries(result.inputs).map(([k, v]) => (
              <p key={k}>{k}: {String(v)}</p>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
