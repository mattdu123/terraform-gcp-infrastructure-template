'use client';

import React, { useState, useEffect } from 'react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/shadcn/tabs';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/shadcn/card';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';

import {
  Zap,
  Edit,
  CheckCircle,
  Clock,
  DollarSign,
  Users,
  Calendar,
  Star,
  TrendingUp,
  FileText,
} from 'lucide-react';
import { projectService } from '@/lib/services/project-service';
import {
  WorkerProposalsOffers,
  WorkerProposal,
  WorkerOffer,
} from '@/lib/types/proposals-offers.types';

export function ProposalsAndOffersContainer() {
  const [data, setData] = useState<WorkerProposalsOffers | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const result = await projectService.getWorkerProposalsAndOffers();

        setData(result);
      } catch (error) {
        console.error('Error fetching proposals and offers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'ACCEPTED':
        return 'bg-green-100 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      case 'WITHDRAWN':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const ProposalCard = ({ proposal }: { proposal: WorkerProposal }) => (
    <Card className="mb-4 hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm text-gray-500">
                Received {formatDate(proposal.appliedAt)} • {proposal.daysAgo}{' '}
                days ago
              </span>
            </div>

            {proposal.isBoosted && (
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-yellow-500" />
                <span className="text-sm font-medium text-yellow-700">
                  {proposal.boostStatus}
                </span>
              </div>
            )}

            <h3 className="text-lg font-semibold text-green-600 mb-2">
              {proposal.projectTitle}
            </h3>

            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>General Profile</span>
              <Badge
                variant="outline"
                className={getStatusColor(proposal.status)}
              >
                {proposal.status}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {proposal.isAvailableNow && (
              <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                <Zap className="w-3 h-3 mr-1" />
                Available now
              </Badge>
            )}
            <Button variant="ghost" size="sm">
              <Edit className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              About the client
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              <span>{formatCurrency(proposal.requester.totalSpent)} spent</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{proposal.requester.totalHires} hires</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Payment verified</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const OfferCard = ({ offer }: { offer: WorkerOffer }) => (
    <Card className="mb-4 hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm text-gray-500">
                Received {formatDate(offer.offeredAt)} • {offer.daysAgo} days
                ago
              </span>
            </div>

            <h3 className="text-lg font-semibold text-green-600 mb-2">
              {offer.projectTitle}
            </h3>

            <div className="flex items-center gap-4">
              <Button className="bg-blue-600 hover:bg-blue-700">
                Free to apply
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {offer.isAvailableNow && (
              <Badge className="bg-purple-100 text-purple-800 border-purple-200">
                <Zap className="w-3 h-3 mr-1" />
                Available now
              </Badge>
            )}
            <Button variant="ghost" size="sm">
              <Edit className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              About the client
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              <span>{formatCurrency(offer.requester.totalSpent)} spent</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>{offer.requester.totalHires} hires</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Payment verified</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Failed to load proposals and offers</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          Proposals and Offers
        </h1>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="referrals">Referrals</TabsTrigger>
          <TabsTrigger value="archived">Archived</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          {/* Offers Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Offers ({data.offers.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.offers.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No offers yet</p>
                </div>
              ) : (
                data.offers.map((offer) => (
                  <OfferCard key={offer.id} offer={offer} />
                ))
              )}
            </CardContent>
          </Card>

          {/* Interview Invitations Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>
                  Invitation to interview ({data.interviewInvitations.length})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.interviewInvitations.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No interview invitations yet</p>
                </div>
              ) : (
                data.interviewInvitations.map((proposal) => (
                  <ProposalCard key={proposal.id} proposal={proposal} />
                ))
              )}
            </CardContent>
          </Card>

          {/* Active Proposals Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Active proposals ({data.activeProposals.length})</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.activeProposals.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No active proposals yet</p>
                </div>
              ) : (
                data.activeProposals.map((proposal) => (
                  <ProposalCard key={proposal.id} proposal={proposal} />
                ))
              )}
            </CardContent>
          </Card>

          {/* Submitted proposals Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>
                  Submitted proposals ({data.submittedProposals.length})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.submittedProposals.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Star className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No submitted proposals yet</p>
                </div>
              ) : (
                data.submittedProposals.map((proposal) => (
                  <ProposalCard key={proposal.id} proposal={proposal} />
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="referrals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Referrals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>No referrals yet</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="archived" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>
                  Archived proposals ({data.archivedProposals.length})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.archivedProposals.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No archived proposals yet</p>
                </div>
              ) : (
                data.archivedProposals.map((proposal) => (
                  <ProposalCard key={proposal.id} proposal={proposal} />
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
