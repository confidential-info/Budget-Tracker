import * as React from 'react';
import { useAuth } from '@clerk/clerk-react';
import { Outlet, useNavigate } from 'react-router-dom';
import Layout from '../routes/Layout';

export default function DashboardLayout() {
  const { userId, isLoaded } = useAuth()
  const navigate = useNavigate()
  const [isCollapsed, setIsCollapsed] = React.useState(false)

  React.useEffect(() => {
    if (isLoaded && !userId) {
      navigate('/sign-in')
    }
  }, [isLoaded, userId, navigate])

  if (!isLoaded || !userId) return 'Loading...'

  return(
    <Layout
      isCollapsed={isCollapsed}
      onToggleSideNav={() => setIsCollapsed((prev) => !prev)}
    >
      <Outlet />
    </Layout>
    )
}