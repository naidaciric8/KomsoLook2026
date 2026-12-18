import { Outlet, ScrollRestoration, useNavigation } from 'react-router';
import Footer from './Footer';
import Navbar from './Navbar';

export default function Layout() {
  const navigation = useNavigation();
  const isBusy = navigation.state !== 'idle';

  return (
    <div className="app">
      {/* thin loading bar on top while a loader/action is running */}
      <div className={`route-progress ${isBusy ? 'route-progress--active' : ''}`} />
      <Navbar />
      <main className="main">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  );
}
