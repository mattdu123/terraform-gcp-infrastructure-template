'use client';

import useAdminDashboardData from '@/lib/hooks/use-admin-dashboard-data';
import { useEffect } from 'react';
import { DataTable } from '@/components/ui/shadcn/data-table';
import { RequesterColumns } from './requester-column';

export function AdminRequesters() {
  const { totalRequesters, isFetching, fetchAllData } = useAdminDashboardData();

  useEffect(() => {
    fetchAllData();
  }, []);

  if (isFetching) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-lg">Loading dashboard data...</div>
      </div>
    );
  }

  const requesters = totalRequesters.requesters;

  return <DataTable data={requesters} columns={RequesterColumns} />;
}
