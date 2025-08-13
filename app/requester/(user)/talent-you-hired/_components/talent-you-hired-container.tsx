'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/shadcn/card';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { Input } from '@/components/ui/shadcn/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/shadcn/select';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/shadcn/avatar';
import { Progress } from '@/components/ui/shadcn/progress';
import { Separator } from '@/components/ui/shadcn/separator';
import {
  Calendar,
  Star,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageSquare,
  FileText,
  CheckCircle,
  AlertCircle,
  Pause,
  XCircle,
} from 'lucide-react';
import { format } from 'date-fns';
import useHiredTalents from '@/lib/hooks/use-hired-talents';
import {
  ContractResponseDto,
  MilestoneResponseDto,
} from '@/lib/types/contract';
export function TalentYouHiredContainer() {
  const { hiredTalents, loading, error, fetchHiredTalents } = useHiredTalents();
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    status: 'all',
    workerName: '',
  });

  // Separate search state for smooth typing
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Debounced search effect
  useEffect(() => {
    setIsSearching(true);
    const timeoutId = setTimeout(() => {
      setFilters((prev) => ({ ...prev, workerName: searchTerm, page: 1 }));
      setIsSearching(false);
    }, 500); // 500ms delay

    return () => {
      clearTimeout(timeoutId);
      setIsSearching(false);
    };
  }, [searchTerm]);

  useEffect(() => {
    // Convert 'all' to empty string for the API call
    const apiFilters = {
      ...filters,
      status: filters.status === 'all' ? '' : filters.status,
    };
    fetchHiredTalents(apiFilters);
  }, [filters]);

  // Clear search function
  const clearSearch = useCallback(() => {
    setSearchTerm('');
    setFilters({ page: 1, limit: 10, status: 'all', workerName: '' });
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'PAUSED':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      case 'CANCELLED':
      case 'TERMINATED':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800';
      case 'PAUSED':
        return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED':
      case 'TERMINATED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const calculateProgress = (contract: ContractResponseDto) => {
    if (contract.totalBudget) {
      return (contract.totalPaid / contract.totalBudget) * 100;
    }
    return 0;
  };

  const getMilestoneProgress = (milestones: MilestoneResponseDto[]) => {
    const total = milestones.length;
    const completed = milestones.filter((m) => m.status === 'APPROVED').length;
    return total > 0 ? (completed / total) * 100 : 0;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Error Loading Data</h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={() => fetchHiredTalents(filters)}>
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Talent You've Hired</h1>
          <p className="text-gray-600 mt-2">
            Track your hiring history and manage ongoing contracts
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="text-sm">
            {hiredTalents?.total || 0} Total Contracts
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by worker name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-10"
              />
              {isSearching && (
                <div className="absolute right-3 top-3">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                </div>
              )}
              {searchTerm && !isSearching && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-4 w-4" />
                </button>
              )}
            </div>
            <Select
              value={filters.status}
              onValueChange={(value) =>
                setFilters((prev) => ({ ...prev, status: value, page: 1 }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
                <SelectItem value="PAUSED">Paused</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
                <SelectItem value="TERMINATED">Terminated</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={filters.limit.toString()}
              onValueChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  limit: parseInt(value),
                  page: 1,
                }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Items per page" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 per page</SelectItem>
                <SelectItem value="10">10 per page</SelectItem>
                <SelectItem value="20">20 per page</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={clearSearch}>
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Contracts List */}
      {searchTerm && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          {isSearching ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span>Searching for "{searchTerm}"...</span>
            </>
          ) : (
            <span>
              {hiredTalents?.total || 0} result
              {hiredTalents?.total !== 1 ? 's' : ''} for "{searchTerm}"
            </span>
          )}
        </div>
      )}

      <div className="space-y-4">
        {hiredTalents?.contracts.map((contract) => (
          <Card key={contract.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={contract.worker.pictureUrl} />
                    <AvatarFallback>
                      {contract.worker.firstName[0]}
                      {contract.worker.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold">
                        {contract.title}
                      </h3>
                      <Badge className={getStatusColor(contract.status)}>
                        {getStatusIcon(contract.status)}
                        <span className="ml-1">{contract.status}</span>
                      </Badge>
                    </div>
                    <p className="text-gray-600 text-sm mb-2">
                      {contract.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>
                          Started{' '}
                          {format(new Date(contract.startDate), 'MMM dd, yyyy')}
                        </span>
                      </div>
                      {contract.endDate && (
                        <div className="flex items-center gap-1">
                          <CheckCircle className="h-4 w-4" />
                          <span>
                            Completed{' '}
                            {format(new Date(contract.endDate), 'MMM dd, yyyy')}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                  <Button variant="outline" size="sm">
                    <MessageSquare className="h-4 w-4 mr-1" />
                    Message
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Worker Info */}
                <div>
                  <h4 className="font-semibold mb-2">Worker</h4>
                  <div className="space-y-2">
                    <p className="text-sm">
                      <span className="font-medium">
                        {contract.worker.firstName} {contract.worker.lastName}
                      </span>
                    </p>
                    <p className="text-sm text-gray-600">
                      {contract.worker.title}
                    </p>
                    <p className="text-sm text-gray-600">
                      {contract.worker.country}
                    </p>
                    {contract.worker.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm">
                          {contract.worker.rating.toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Financial Info */}
                <div>
                  <h4 className="font-semibold mb-2">Financial</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Total Budget:</span>
                      <span className="font-medium">
                        {contract.totalBudget
                          ? formatCurrency(contract.totalBudget)
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Total Paid:</span>
                      <span className="font-medium text-green-600">
                        {formatCurrency(contract.totalPaid)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Progress:</span>
                      <span className="font-medium">
                        {calculateProgress(contract).toFixed(1)}%
                      </span>
                    </div>
                    <Progress
                      value={calculateProgress(contract)}
                      className="h-2"
                    />
                  </div>
                </div>

                {/* Project Details */}
                <div>
                  <h4 className="font-semibold mb-2">Project</h4>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">
                      {contract.project.title}
                    </p>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {contract.project.description}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {contract.project.requiredSkills
                        .slice(0, 3)
                        .map((skill, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="text-xs"
                          >
                            {skill}
                          </Badge>
                        ))}
                      {contract.project.requiredSkills.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{contract.project.requiredSkills.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Performance */}
                <div>
                  <h4 className="font-semibold mb-2">Performance</h4>
                  <div className="space-y-2">
                    {contract.overallRating && (
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium">
                          {contract.overallRating.toFixed(1)}/5.0
                        </span>
                      </div>
                    )}
                    <div className="text-sm">
                      <div className="flex justify-between">
                        <span>On Time:</span>
                        <span
                          className={
                            contract.isOnTime
                              ? 'text-green-600'
                              : 'text-red-600'
                          }
                        >
                          {contract.isOnTime ? 'Yes' : 'No'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>On Budget:</span>
                        <span
                          className={
                            contract.isOnBudget
                              ? 'text-green-600'
                              : 'text-red-600'
                          }
                        >
                          {contract.isOnBudget ? 'Yes' : 'No'}
                        </span>
                      </div>
                    </div>
                    {contract.milestones.length > 0 && (
                      <div className="text-sm">
                        <div className="flex justify-between">
                          <span>Milestones:</span>
                          <span>
                            {getMilestoneProgress(contract.milestones).toFixed(
                              0
                            )}
                            %
                          </span>
                        </div>
                        <Progress
                          value={getMilestoneProgress(contract.milestones)}
                          className="h-2"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Payments */}
              {contract.payments.length > 0 && (
                <div className="mt-6">
                  <Separator className="mb-4" />
                  <h4 className="font-semibold mb-3">Recent Payments</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {contract.payments.slice(0, 3).map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <p className="font-medium">
                            {formatCurrency(payment.amount, payment.currency)}
                          </p>
                          <p className="text-sm text-gray-600">
                            {payment.paymentDate
                              ? format(
                                  new Date(payment.paymentDate),
                                  'MMM dd, yyyy'
                                )
                              : 'Pending'}
                          </p>
                        </div>
                        <Badge
                          variant={
                            payment.status === 'COMPLETED'
                              ? 'default'
                              : 'secondary'
                          }
                        >
                          {payment.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {hiredTalents && hiredTalents.totalPages > 1 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {(filters.page - 1) * filters.limit + 1} to{' '}
                {Math.min(filters.page * filters.limit, hiredTalents.total)} of{' '}
                {hiredTalents.total} contracts
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, page: prev.page - 1 }))
                  }
                  disabled={filters.page <= 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <div className="flex items-center space-x-1">
                  {Array.from(
                    { length: hiredTalents.totalPages },
                    (_, i) => i + 1
                  ).map((page) => (
                    <Button
                      key={page}
                      variant={page === filters.page ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFilters((prev) => ({ ...prev, page }))}
                    >
                      {page}
                    </Button>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, page: prev.page + 1 }))
                  }
                  disabled={filters.page >= hiredTalents.totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {hiredTalents?.contracts.length === 0 && !loading && (
        <Card>
          <CardContent className="pt-12 pb-12">
            <div className="text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              {searchTerm ? (
                <>
                  <h3 className="text-lg font-semibold mb-2">
                    No Results Found
                  </h3>
                  <p className="text-gray-600 mb-4">
                    No contracts found for "{searchTerm}". Try adjusting your
                    search terms or filters.
                  </p>
                  <Button
                    onClick={clearSearch}
                    variant="outline"
                    className="mr-2"
                  >
                    Clear Search
                  </Button>
                  <Button>Post a Project</Button>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-semibold mb-2">
                    No Hired Talent Yet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    You haven't hired any talent yet. Start by posting a project
                    and reviewing proposals.
                  </p>
                  <Button>Post a Project</Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
