import PageTitle from '../components/PageTitle';
import { reportApi, downloadBlob } from '../api';

export default function ReportsPage() {
  const downloadPdf = async () => {
    const res = await reportApi.pdf();
    downloadBlob(res.data, 'solar_prediction_report.pdf');
  };

  const downloadCsv = async () => {
    const res = await reportApi.csv();
    downloadBlob(res.data, 'solar_prediction_report.csv');
  };

  return (
    <div>
      <PageTitle title="Reports" subtitle="Generate downloadable project and prediction reports (PDF, CSV)." />
      <div className="card p-5">
        <p className="text-sm text-slate-600">Reports include project information, dataset summary, model information, and prediction records.</p>
        <div className="mt-4 flex gap-3">
          <button className="btn-primary" onClick={downloadPdf}>Download PDF Report</button>
          <button className="btn-secondary" onClick={downloadCsv}>Download CSV Report</button>
        </div>
      </div>
    </div>
  );
}
