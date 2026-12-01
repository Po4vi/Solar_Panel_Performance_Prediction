import { useEffect, useMemo, useState } from 'react';
import PageTitle from '../components/PageTitle';
import { predictionApi, reportApi, downloadBlob } from '../api';

export default function HistoryPage() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('desc');

  const load = async (term = '') => {
    const res = await predictionApi.history(term);
    setRows(res.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const sorted = useMemo(() => {
    const data = [...rows];
    data.sort((a, b) => {
      const x = new Date(a.created_at).getTime();
      const y = new Date(b.created_at).getTime();
      return sort === 'asc' ? x - y : y - x;
    });
    return data;
  }, [rows, sort]);

  const remove = async (id) => {
    await predictionApi.remove(id);
    await load(search);
  };

  const exportCsv = async () => {
    const res = await reportApi.csv();
    downloadBlob(res.data, 'prediction_history.csv');
  };

  return (
    <div>
      <PageTitle
        title="Prediction History"
        subtitle="Search, filter, sort, delete, and export all prediction records."
        actions={<button className="btn-secondary" onClick={exportCsv}>Export CSV</button>}
      />

      <div className="card p-4">
        <div className="mb-3 grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search model or inputs" />
          <button className="btn-secondary" onClick={() => load(search)}>Search</button>
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>

        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2">ID</th>
                <th>Model</th>
                <th>Predicted Output</th>
                <th>Date Time</th>
                <th>Inputs</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="py-2">{row.id}</td>
                  <td>{row.model_name}</td>
                  <td>{row.predicted_output.toFixed(4)} W</td>
                  <td>{new Date(row.created_at).toLocaleString()}</td>
                  <td className="max-w-xs truncate">{JSON.stringify(row.inputs)}</td>
                  <td><button className="text-red-600 hover:underline" onClick={() => remove(row.id)}>Delete</button></td>
                </tr>
              ))}
              {!sorted.length ? <tr><td colSpan={6} className="py-3 text-slate-500">No prediction history available.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
