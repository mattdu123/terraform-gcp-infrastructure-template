'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/shadcn/card';
import useAdminDashboardData from '@/lib/hooks/use-admin-dashboard-data';
import { useEffect } from 'react';

// Admin Dashboard component
export function AdminDashboard() {
  const { totalWorkers, totalRequesters, isFetching, fetchAllData } =
    useAdminDashboardData();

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
  const requesters = totalRequesters.requesters;

  return (
    <div
      className={
        'grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3' +
        ' xl:grid-cols-4'
      }
    >
      <Card>
        <CardHeader>
          <Link href="/admin/workers" className="hover:underline">
            <CardTitle>Workers</CardTitle>
          </Link>

          <CardDescription>
            The number of workers that have been created.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className={'flex justify-between'}>
            <Figure>{workers.length}</Figure>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Link href="/admin/requesters" className="hover:underline">
            <CardTitle>Requesters</CardTitle>
          </Link>

          <CardDescription>
            The number of requesters that have been created.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className={'flex justify-between'}>
            <Figure>{requesters.length}</Figure>
          </div>
        </CardContent>
      </Card>

      {/* <Card>
        <CardHeader>
          <CardTitle>Paying Customers</CardTitle>
          <CardDescription>
            The number of paying customers with active subscriptions.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className={'flex justify-between'}>
            <Figure>{mockData.subscriptions}</Figure>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Trials</CardTitle>

          <CardDescription>
            The number of trial subscriptions currently active.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className={'flex justify-between'}>
            <Figure>{mockData.trials}</Figure>
          </div>
        </CardContent>
      </Card> */}
    </div>
  );
}

function Figure(props: React.PropsWithChildren) {
  return <div className={'text-3xl font-bold'}>{props.children}</div>;
}
