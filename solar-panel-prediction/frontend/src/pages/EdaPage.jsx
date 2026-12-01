import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import PageTitle from '../components/PageTitle';
import { analyticsApi, datasetApi } from '../api';

function findColumn(columns, keyword) {
  return columns.find((c) => c.toLowerCase().includes(keyword));
}

export default function EdaPage() {
  const [summary, setSummary] = useState(null);
  const [preview, setPreview] = useState([]);
  const [perf, setPerf] = useState(null);
  const [importance, setImportance] = useState([]);

  useEffect(() => {
    const load = async () => {
      const [s, p, per, imp] = await Promise.all([
        datasetApi.summary(),
        datasetApi.preview(120),
        analyticsApi.performance(),
        analyticsApi.featureImportance(),
      ]);
      setSummary(s.data);
      setPreview(p.data.rows);
      setPerf(per.data);
      setImportance(imp.data.feature_importance || []);
    };
    load().catch(() => {});
  }, []);

  const columns = summary?.columns || [];
  const target = perf?.target_column;
  const irr = findColumn(columns, 'irradi');
  const panelTemp = findColumn(columns, 'panel') || findColumn(columns, 'module');
  const humidity = findColumn(columns, 'humid');

  const scatterData = useMemo(() => {
    return preview.map((row) => ({
      irradiance: Number(row[irr]),
      panelTemp: Number(row[panelTemp]),
      humidity: Number(row[humidity]),
      target: Number(row[target]),
    }));
  }, [preview, irr, panelTemp, humidity, target]);

  return (
    <div>
      <PageTitle title="Exploratory Data Analysis" subtitle="Correlation, feature distributions, and environmental effect visualizations." />
      {!summary ? <div className="card p-4 text-sm text-slate-500">Bundled dataset profile unavailable. Check that the project CSV is present and the backend is running.</div> : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card p-4">
              <h3 className="mb-3 text-sm font-semibold text-slate-600">Correlation Heatmap</h3>
              <div className="overflow-auto">
                <table className="text-xs">
                  <thead>
                    <tr>
                      <th className="p-1"></th>
                      {(perf?.correlation?.columns || []).map((c) => <th key={c} className="p-1 text-slate-500">{c}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {(perf?.correlation?.matrix || []).map((row, i) => (
                      <tr key={i}>
                        <td className="p-1 text-slate-500">{perf.correlation.columns[i]}</td>
                        {row.map((v, j) => {
                          const n = Number(v);
                          const bg = `rgba(35, 75, 56, ${Math.min(Math.abs(n), 1)})`;
                          return <td key={j} className="p-1 text-center text-white" style={{ background: bg }}>{n.toFixed(2)}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="card h-80 p-4">
              <h3 className="mb-3 text-sm font-semibold text-slate-600">Feature Importance</h3>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={importance.slice(0, 10)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="feature" type="category" width={120} />
                  <Tooltip />
                  <Bar dataKey="importance" fill="#234B38" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {irr ? (
              <div className="card h-72 p-4">
                <h3 className="mb-2 text-sm font-semibold text-slate-600">Solar Irradiance vs Power</h3>
                <ResponsiveContainer width="100%" height="88%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="irradiance" name="Irradiance" />
                    <YAxis dataKey="target" name="Target" />
                    <Tooltip />
                    <Scatter data={scatterData} fill="#7FA68A" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            ) : null}
            {panelTemp ? (
              <div className="card h-72 p-4">
                <h3 className="mb-2 text-sm font-semibold text-slate-600">Temperature vs Power</h3>
                <ResponsiveContainer width="100%" height="88%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="panelTemp" name="Panel Temp" />
                    <YAxis dataKey="target" name="Target" />
                    <Tooltip />
                    <Scatter data={scatterData} fill="#234B38" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            ) : null}
            {humidity ? (
              <div className="card h-72 p-4">
                <h3 className="mb-2 text-sm font-semibold text-slate-600">Humidity vs Power</h3>
                <ResponsiveContainer width="100%" height="88%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="humidity" name="Humidity" />
                    <YAxis dataKey="target" name="Target" />
                    <Tooltip />
                    <Scatter data={scatterData} fill="#E5B95C" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
