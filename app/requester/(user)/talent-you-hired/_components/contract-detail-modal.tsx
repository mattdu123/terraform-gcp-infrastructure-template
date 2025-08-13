'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/shadcn/dialog';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/shadcn/card';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/shadcn/avatar';
import { Progress } from '@/components/ui/shadcn/progress';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/shadcn/tabs';
import {
  Star,
  CheckCircle,
  AlertCircle,
  Pause,
  XCircle,
  MessageSquare,
  FileText,
  Download,
  Eye,
} from 'lucide-react';
import { format } from 'date-fns';
import {
  ContractResponseDto,
  MilestoneResponseDto,
  ContractPaymentResponseDto,
} from '@/lib/types/contract';

interface ContractDetailModalProps {
  contract: ContractResponseDto;
  isOpen: boolean;
  onClose: () => void;
}

export function ContractDetailModal({
  contract,
  isOpen,
  onClose,
}: ContractDetailModalProps) {
  const [activeTab, setActiveTab] = useState('overview');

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

  const calculateProgress = () => {
    if (contract.totalBudget) {
      return (contract.totalPaid / contract.totalBudget) * 100;
    }
    return 0;
  };

  const getMilestoneProgress = () => {
    const total = contract.milestones.length;
    const completed = contract.milestones.filter(
      (m: MilestoneResponseDto) => m.status === 'APPROVED'
    ).length;
    return total > 0 ? (completed / total) * 100 : 0;
  };

  if (!contract) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Contract Details
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="milestones">Milestones</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Contract Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={contract.worker.pictureUrl} />
                      <AvatarFallback>
                        {contract.worker.firstName[0]}
                        {contract.worker.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h2 className="text-2xl font-bold">{contract.title}</h2>
                      <p className="text-gray-600 mt-1">
                        {contract.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={getStatusColor(contract.status)}>
                          {getStatusIcon(contract.status)}
                          <span className="ml-1">{contract.status}</span>
                        </Badge>
                        <Badge variant="outline">{contract.contractType}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      <MessageSquare className="h-4 w-4 mr-1" />
                      Message Worker
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Worker Information */}
            <Card>
              <CardHeader>
                <CardTitle>Worker Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Name
                      </label>
                      <p className="text-lg font-semibold">
                        {contract.worker.firstName} {contract.worker.lastName}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Title
                      </label>
                      <p className="text-lg">{contract.worker.title}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Email
                      </label>
                      <p className="text-lg">{contract.worker.email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Country
                      </label>
                      <p className="text-lg">{contract.worker.country}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Rating
                      </label>
                      <div className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-500 fill-current" />
                        <span className="text-lg font-semibold">
                          {contract.worker.rating?.toFixed(1) || 'N/A'}/5.0
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Hourly Rate
                      </label>
                      <p className="text-lg font-semibold">
                        {contract.worker.hourlyRate
                          ? formatCurrency(contract.worker.hourlyRate)
                          : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Contract Start
                      </label>
                      <p className="text-lg">
                        {format(new Date(contract.startDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    {contract.endDate && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">
                          Contract End
                        </label>
                        <p className="text-lg">
                          {format(new Date(contract.endDate), 'MMM dd, yyyy')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Financial Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Financial Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {formatCurrency(contract.totalPaid)}
                    </div>
                    <p className="text-sm text-gray-600">Total Paid</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {contract.totalBudget
                        ? formatCurrency(contract.totalBudget)
                        : 'N/A'}
                    </div>
                    <p className="text-sm text-gray-600">Total Budget</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {calculateProgress().toFixed(1)}%
                    </div>
                    <p className="text-sm text-gray-600">Progress</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Progress value={calculateProgress()} className="h-3" />
                </div>
              </CardContent>
            </Card>

            {/* Project Details */}
            <Card>
              <CardHeader>
                <CardTitle>Project Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {contract.project.title}
                    </h3>
                    <p className="text-gray-600 mt-1">
                      {contract.project.description}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">
                      Required Skills
                    </label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {contract.project.requiredSkills.map(
                        (skill: string, index: number) => (
                          <Badge key={index} variant="secondary">
                            {skill}
                          </Badge>
                        )
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Budget Type
                      </label>
                      <p className="text-lg">{contract.project.budgetType}</p>
                    </div>
                    {contract.project.budget && (
                      <div>
                        <label className="text-sm font-medium text-gray-500">
                          Budget
                        </label>
                        <p className="text-lg font-semibold">
                          {formatCurrency(contract.project.budget)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="milestones" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Milestones</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">
                      {getMilestoneProgress().toFixed(0)}% Complete
                    </span>
                    <Progress
                      value={getMilestoneProgress()}
                      className="w-24 h-2"
                    />
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {contract.milestones.map(
                    (milestone: MilestoneResponseDto) => (
                      <div key={milestone.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold">
                                {milestone.title}
                              </h4>
                              <Badge
                                variant={
                                  milestone.status === 'APPROVED'
                                    ? 'default'
                                    : milestone.status === 'SUBMITTED'
                                      ? 'secondary'
                                      : 'outline'
                                }
                              >
                                {milestone.status}
                              </Badge>
                            </div>
                            <p className="text-gray-600 text-sm mb-2">
                              {milestone.description}
                            </p>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <span className="text-gray-500">Amount:</span>
                                <p className="font-medium">
                                  {formatCurrency(milestone.amount)}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-500">Due Date:</span>
                                <p className="font-medium">
                                  {format(
                                    new Date(milestone.dueDate),
                                    'MMM dd, yyyy'
                                  )}
                                </p>
                              </div>
                              {milestone.submittedAt && (
                                <div>
                                  <span className="text-gray-500">
                                    Submitted:
                                  </span>
                                  <p className="font-medium">
                                    {format(
                                      new Date(milestone.submittedAt),
                                      'MMM dd, yyyy'
                                    )}
                                  </p>
                                </div>
                              )}
                              {milestone.approvedAt && (
                                <div>
                                  <span className="text-gray-500">
                                    Approved:
                                  </span>
                                  <p className="font-medium">
                                    {format(
                                      new Date(milestone.approvedAt),
                                      'MMM dd, yyyy'
                                    )}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {contract.payments.map(
                    (payment: ContractPaymentResponseDto) => (
                      <div key={payment.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold">
                                {formatCurrency(
                                  payment.amount,
                                  payment.currency
                                )}
                              </h4>
                              <Badge
                                variant={
                                  payment.status === 'COMPLETED'
                                    ? 'default'
                                    : payment.status === 'PENDING'
                                      ? 'secondary'
                                      : 'outline'
                                }
                              >
                                {payment.status}
                              </Badge>
                            </div>
                            <p className="text-gray-600 text-sm">
                              {payment.description}
                            </p>
                            {payment.paymentDate && (
                              <p className="text-sm text-gray-500 mt-1">
                                Paid on{' '}
                                {format(
                                  new Date(payment.paymentDate),
                                  'MMM dd, yyyy'
                                )}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm">
                              <Download className="h-4 w-4 mr-1" />
                              Receipt
                            </Button>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-semibold">Ratings</h4>
                    {contract.overallRating && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Overall Rating</span>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="font-medium">
                              {contract.overallRating.toFixed(1)}/5.0
                            </span>
                          </div>
                        </div>
                        {contract.qualityRating && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Quality</span>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-yellow-500 fill-current" />
                              <span className="font-medium">
                                {contract.qualityRating.toFixed(1)}/5.0
                              </span>
                            </div>
                          </div>
                        )}
                        {contract.communicationRating && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Communication</span>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-yellow-500 fill-current" />
                              <span className="font-medium">
                                {contract.communicationRating.toFixed(1)}/5.0
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-semibold">Project Status</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">On Time</span>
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
                      <div className="flex items-center justify-between">
                        <span className="text-sm">On Budget</span>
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
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Milestone Progress</span>
                        <span className="font-medium">
                          {getMilestoneProgress().toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
