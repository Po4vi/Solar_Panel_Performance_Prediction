import Navbar from './Navbar';
import { useLocation } from 'react-router-dom';

export default function MainLayout({ children }) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="w-full px-4 py-6 md:px-6">
        <div key={pathname} className="route-transition">{children}</div>
      </main>
    </div>
  );
}
