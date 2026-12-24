import { createBrowserRouter, redirect } from 'react-router';
import Layout from './components/Layout';
import { resetDemoData } from './data/api';
import { getRole } from './data/session';
import About from './pages/About';
import ErrorPage from './pages/ErrorPage';
import Home from './pages/Home';
import IssueDetail from './pages/IssueDetail';
import Issues from './pages/Issues';
import MapPage from './pages/MapPage';
import NewPetition from './pages/NewPetition';
import OfficialDashboard from './pages/OfficialDashboard';
import PetitionDetail from './pages/PetitionDetail';
import Petitions from './pages/Petitions';
import PriorityBoard from './pages/PriorityBoard';
import ReportIssue from './pages/ReportIssue';
import Welcome from './pages/Welcome';
import { loader as homeLoader } from './loaders/home';
import { action as commentAction, loader as issueLoader, supportAction } from './loaders/issueDetail';
import { loader as issuesLoader } from './loaders/issues';
import { loader as mapLoader } from './loaders/map';
import { action as newPetitionAction, loader as newPetitionLoader } from './loaders/newPetition';
import { loader as officialLoader, statusAction } from './loaders/official';
import { action as signAction, loader as petitionLoader } from './loaders/petitionDetail';
import { loader as petitionsLoader } from './loaders/petitions';
import { loader as priorityLoader } from './loaders/priority';
import { action as reportAction, loader as reportLoader } from './loaders/report';
import { action as welcomeAction } from './loaders/welcome';

export const router = createBrowserRouter([
  // first screen: "Citizen or Official?"
  { path: '/welcome', element: <Welcome />, action: welcomeAction, errorElement: <ErrorPage /> },
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorPage />,
    // nobody enters the app before choosing a role
    loader: ({ request }) => {
      if (getRole()) return null;
      // remember the page, so a shared link still opens it after the choice
      const { pathname, search } = new URL(request.url);
      throw redirect(pathname === '/' ? '/welcome' : `/welcome?next=${encodeURIComponent(pathname + search)}`);
    },
    children: [
      { index: true, element: <Home />, loader: homeLoader },
      { path: 'issues', element: <Issues />, loader: issuesLoader },
      { path: 'issues/:issueId', element: <IssueDetail />, loader: issueLoader, action: commentAction },
      { path: 'issues/:issueId/support', action: supportAction },
      { path: 'report', element: <ReportIssue />, loader: reportLoader, action: reportAction },
      { path: 'priority', element: <PriorityBoard />, loader: priorityLoader },
      { path: 'map', element: <MapPage />, loader: mapLoader },
      { path: 'mapa', loader: () => redirect('/map') }, // old address still works
      { path: 'petitions', element: <Petitions />, loader: petitionsLoader },
      { path: 'petitions/new', element: <NewPetition />, loader: newPetitionLoader, action: newPetitionAction },
      { path: 'petitions/:petitionId', element: <PetitionDetail />, loader: petitionLoader, action: signAction },
      { path: 'about', element: <About /> },
      { path: 'official', element: <OfficialDashboard />, loader: officialLoader },
      { path: 'official/:issueId/status', action: statusAction },
      {
        path: 'reset',
        action: async () => {
          await resetDemoData();
          return redirect('/');
        },
      },
      { path: '*', loader: () => { throw new Response('Page not found', { status: 404 }); } },
    ],
  },
]);
