import { useEffect, useState } from 'react';
import PageTitle from '../components/PageTitle';
import { datasetApi, downloadBlob } from '../api';

export default function DatasetPage() {
  const [summary, setSummary] = useState(null);
  const [preview, setPreview] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const downloadCleaned = async () => {
    const res = await datasetApi.downloadCleaned();
    downloadBlob(res.data, 'cleaned_dataset.csv');
  };

  useEffect(() => {
    let active = true;
    Promise.all([datasetApi.summary(), datasetApi.preview(15)])
      .then(([summaryResponse, previewResponse]) => {
        if (!active) return;
        setSummary(summaryResponse.data);
        setPreview(previewResponse.data.rows);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.detail || 'Could not load the bundled solar dataset.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <div>
      <PageTitle
        title="Project Dataset"
        subtitle="Using the 100,000-row synthetic dataset in dataset/sample_solar_data_100k_synthetic.csv."
        actions={summary ? <button onClick={downloadCleaned} className="btn-secondary">Download Cleaned Dataset</button> : null}
      />
      {loading ? <div className="card p-4 text-sm text-slate-500">Loading bundled dataset…</div> : null}
      {error ? <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

      {summary ? (
        <>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="card p-4 text-sm">
              <h3 className="font-semibold text-ink">Dataset Summary</h3>
              <p className="mt-2">Source: dataset/{summary.filename}</p>
              <p>Dimensions: {summary.shape[0]} rows x {summary.shape[1]} cols</p>
              <p>Inferred target column: {summary.inferred_target_column || 'N/A'}</p>
              <p>Duplicate rows: {summary.duplicate_rows}</p>
            </div>
            <div className="card p-4 text-sm">
              <h3 className="font-semibold text-ink">Missing Values</h3>
              <div className="mt-2 max-h-48 overflow-auto">
                {Object.entries(summary.missing_values).map(([k, v]) => (
                  <p key={k}>{k}: {v}</p>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 card p-4">
            <h3 className="font-semibold text-ink">Preview (Top 15 Rows)</h3>
            <div className="mt-3 overflow-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr>
                    {summary.columns.map((c) => (
                      <th key={c} className="border-b border-slate-200 px-2 py-2 text-left text-slate-500">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, idx) => (
                    <tr key={idx}>
                      {summary.columns.map((c) => (
                        <td key={`${idx}-${c}`} className="border-b border-slate-100 px-2 py-2">{String(row[c] ?? '')}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
