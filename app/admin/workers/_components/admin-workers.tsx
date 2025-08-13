'use client';

import useAdminDashboardData from '@/lib/hooks/use-admin-dashboard-data';
import { useEffect } from 'react';
import { DataTable } from '@/components/ui/shadcn/data-table';
import { columns } from './columns';

export function AdminWorkers() {
  const { totalWorkers, isFetching, fetchAllData } = useAdminDashboardData();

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

  const workers = totalWorkers.workers;

  return (
    <div className="w-full">
      <DataTable data={workers} columns={columns} />
    </div>
  );
}
