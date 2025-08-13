'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/shadcn/card';
import { Badge } from '@/components/ui/shadcn/badge';
import { Progress } from '@/components/ui/shadcn/progress';
import {
  Users,
  DollarSign,
  Star,
  TrendingUp,
  CheckCircle,
  Pause,
} from 'lucide-react';

interface HiringStatsProps {
  stats: {
    totalContracts: number;
    activeContracts: number;
    completedContracts: number;
    totalSpent: number;
    averageRating: number;
    onTimePercentage: number;
    onBudgetPercentage: number;
    totalWorkers: number;
    averageContractValue: number;
    averageContractDuration: number;
  };
}

export function HiringStats({ stats }: HiringStatsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDuration = (days: number) => {
    if (days < 30) {
      return `${days} days`;
    } else if (days < 365) {
      const months = Math.floor(days / 30);
      return `${months} month${months > 1 ? 's' : ''}`;
    } else {
      const years = Math.floor(days / 365);
      return `${years} year${years > 1 ? 's' : ''}`;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Total Contracts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Contracts</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalContracts}</div>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="secondary" className="text-xs">
              {stats.activeContracts} Active
            </Badge>
            <Badge variant="outline" className="text-xs">
              {stats.completedContracts} Completed
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Total Spent */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">
            {formatCurrency(stats.totalSpent)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Avg: {formatCurrency(stats.averageContractValue)} per contract
          </p>
        </CardContent>
      </Card>

      {/* Average Rating */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
          <Star className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {stats.averageRating.toFixed(1)}/5.0
          </div>
          <div className="flex items-center gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-3 w-3 ${
                  star <= Math.round(stats.averageRating)
                    ? 'text-yellow-500 fill-current'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Performance</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span>On Time</span>
                <span className="font-medium">{stats.onTimePercentage}%</span>
              </div>
              <Progress value={stats.onTimePercentage} className="h-2" />
            </div>
            <div>
              <div className="flex items-center justify-between text-sm mb-1">
                <span>On Budget</span>
                <span className="font-medium">{stats.onBudgetPercentage}%</span>
              </div>
              <Progress value={stats.onBudgetPercentage} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contract Status Breakdown */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="text-sm font-medium">
            Contract Status Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mx-auto mb-2">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-green-600">
                {stats.activeContracts}
              </div>
              <p className="text-xs text-muted-foreground">Active</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2">
                <CheckCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-600">
                {stats.completedContracts}
              </div>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-full mx-auto mb-2">
                <Pause className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="text-2xl font-bold text-yellow-600">
                {stats.totalContracts -
                  stats.activeContracts -
                  stats.completedContracts}
              </div>
              <p className="text-xs text-muted-foreground">Other</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full mx-auto mb-2">
                <Users className="h-6 w-6 text-gray-600" />
              </div>
              <div className="text-2xl font-bold text-gray-600">
                {stats.totalWorkers}
              </div>
              <p className="text-xs text-muted-foreground">Unique Workers</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Metrics */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="text-sm font-medium">
            Additional Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-lg font-semibold">
                {formatCurrency(stats.averageContractValue)}
              </div>
              <p className="text-xs text-muted-foreground">
                Average Contract Value
              </p>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold">
                {formatDuration(stats.averageContractDuration)}
              </div>
              <p className="text-xs text-muted-foreground">Average Duration</p>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold">
                {stats.totalWorkers > 0
                  ? (stats.totalContracts / stats.totalWorkers).toFixed(1)
                  : 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Contracts per Worker
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
