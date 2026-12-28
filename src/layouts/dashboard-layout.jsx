import * as React from 'react';
import { useAuth } from '@clerk/clerk-react';
import { Outlet, useNavigate } from 'react-router-dom';
import Layout from '../routes/Layout';
import { useUserSync } from '../context/UserContext';
import { getApiErrorMessage } from '../utils/api';

export default function DashboardLayout() {
  const { userId, isLoaded } = useAuth()
  const navigate = useNavigate()
  const { dbUser, syncError, syncLoading, retrySync } = useUserSync()
  const [isCollapsed, setIsCollapsed] = React.useState(false)

  React.useEffect(() => {
    if (isLoaded && !userId) {
      navigate('/sign-in')
    }
  }, [isLoaded, userId, navigate])

  if (!isLoaded || !userId) return 'Loading...'

  if (syncError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-primary p-6 text-content-primary">
        <div className="w-full max-w-md rounded-lg border border-line-primary bg-surface-card p-6 text-center shadow-sm">
          <h2 className="text-lg font-semibold">
            Unable to prepare your account
          </h2>
          <p className="mt-2 text-sm text-content-secondary">
            {getApiErrorMessage(syncError)}
          </p>
          <button
            type="button"
            onClick={retrySync}
            className="mt-4 rounded-md bg-button-default px-4 py-2 text-sm font-medium text-button-default-text hover:bg-button-default-hover focus:outline-none focus:ring-2 focus:ring-focus"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  // Do not mount the dashboard pages until the local user row exists.
  if (syncLoading || !dbUser) return 'Loading...'

  return(
    <Layout
      isCollapsed={isCollapsed}
      onToggleSideNav={() => setIsCollapsed((prev) => !prev)}
    >
      <Outlet />
    </Layout>
    )
}
