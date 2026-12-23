//React-Rouder-Dom Imports
import './App.css';
import { RouterProvider, createBrowserRouter } from 'react-router-dom'

// Import the layouts
import RootLayout from './layouts/root-layout'
import DashboardLayout from './layouts/dashboard-layout'
import { ThemeProvider } from './context/ThemeContext';

// Import the components
import IndexPage from './routes'
import SignInPage from './routes/sign-in'
import SignUpPage from './routes/sign-up'
import DashboardPage from './routes/dashboard'
import ExpensesScreen from './routes/ExpensesScreen';
import ExpensesPage from './routes/ExpensesPage';
import Upgrades from './routes/Upgrades';
import BudgetsPage from './routes/Budgets';

//Routes Definition
const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <IndexPage /> },
      { path: '/sign-in/*', element: <SignInPage /> },
      { path: '/sign-up/*', element: <SignUpPage /> },
      {
        element: <DashboardLayout />,
        path: 'dashboard',
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'budgets', element: <BudgetsPage />},
          { path:'expenses', element: <ExpensesPage />},
          { path: 'expenses/:id', element: <ExpensesScreen />},
          { path: 'upgrade', element: <Upgrades />}
        ],
      },
      {
        path: '*',
        element: (
          <div className="p-10 text-center text-content-primary">
            Page not found.
          </div>
        ),
      },
    ],
  },
]);

function App() {
  return (
    <ThemeProvider>
      <div className="App">
        <RouterProvider router={router} />
      </div>
    </ThemeProvider>
  );
}

export default App;