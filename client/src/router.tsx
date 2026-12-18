import { createBrowserRouter, redirect } from 'react-router';
import Layout from './components/Layout';
import { resetDemoData } from './data/api';
import { getRole } from './data/session';
import About from './pages/About';
import ErrorPage from './pages/ErrorPage';
import Home, { loader as homeLoader } from './pages/Home';
import IssueDetail, { action as commentAction, loader as issueLoader, supportAction } from './pages/IssueDetail';
import Issues, { loader as issuesLoader } from './pages/Issues';
import NewPetition, { action as newPetitionAction, loader as newPetitionLoader } from './pages/NewPetition';
import PetitionDetail, { action as signAction, loader as petitionLoader } from './pages/PetitionDetail';
import Petitions, { loader as petitionsLoader } from './pages/Petitions';
import OfficialDashboard, { loader as officialLoader, statusAction } from './pages/OfficialDashboard';
import PriorityBoard, { loader as priorityLoader } from './pages/PriorityBoard';
import ReportIssue, { action as reportAction } from './pages/ReportIssue';
import Welcome, { action as welcomeAction } from './pages/Welcome';

export const router = createBrowserRouter([
  // first screen: "Citizen or Official?"
  { path: '/welcome', element: <Welcome />, action: welcomeAction, errorElement: <ErrorPage /> },
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorPage />,
    // nobody enters the app before choosing a role
    loader: () => {
      if (!getRole()) throw redirect('/welcome');
      return null;
    },
    children: [
      { index: true, element: <Home />, loader: homeLoader },
      { path: 'issues', element: <Issues />, loader: issuesLoader },
      { path: 'issues/:issueId', element: <IssueDetail />, loader: issueLoader, action: commentAction },
      { path: 'issues/:issueId/support', action: supportAction },
      { path: 'report', element: <ReportIssue />, action: reportAction },
      { path: 'priority', element: <PriorityBoard />, loader: priorityLoader },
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
