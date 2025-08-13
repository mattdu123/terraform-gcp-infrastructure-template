'use client';

import React, { useState } from 'react';
import {
  X,
  Video,
  Calendar,
  ExternalLink,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  ChevronDown,
  ChevronUp,
  User,
  FileText,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/shadcn/button';

interface UserProfileSidebarProps {
  activeUser?: {
    id: string;
    name: string;
    avatar?: string;
    title?: string;
    timezone?: string;
    isOnline: boolean;
    lastSeen?: string;
  };
  onClose?: () => void;
}

interface ActivityItem {
  id: string;
  type: 'proposal' | 'contract' | 'message' | 'milestone';
  title: string;
  description?: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'in-progress' | 'cancelled';
}

export function UserProfileSidebar({
  activeUser,
  onClose,
}: UserProfileSidebarProps) {
  const [expandedSections, setExpandedSections] = useState({
    activity: true,
    contract: true,
    proposal: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Mock data - replace with real data
  const user = activeUser || {
    id: '1',
    name: 'Yahia Tamime',
    title: 'Building an auction platform marketplace in Japanese',
    timezone: '4:22 AM EDT (13 h behind)',
    isOnline: false,
    lastSeen: '2 hours ago',
  };

  const activities: ActivityItem[] = [
    {
      id: '1',
      type: 'proposal',
      title: 'Proposal submitted',
      timestamp: 'July 9',
      status: 'completed',
    },
    {
      id: '2',
      type: 'contract',
      title: 'Contract offer',
      description: 'Awaiting offer from client',
      timestamp: 'July 8',
      status: 'pending',
    },
    {
      id: '3',
      type: 'contract',
      title: 'Accept contract',
      timestamp: 'July 7',
      status: 'pending',
    },
    {
      id: '4',
      type: 'contract',
      title: 'Contract starts',
      timestamp: 'July 6',
      status: 'pending',
    },
  ];

  const getStatusIcon = (status: ActivityItem['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="text-green-500" size={16} />;
      case 'in-progress':
        return <Clock className="text-blue-500" size={16} />;
      case 'pending':
        return <AlertCircle className="text-yellow-500" size={16} />;
      case 'cancelled':
        return <XCircle className="text-red-500" size={16} />;
      default:
        return <Clock className="text-gray-400" size={16} />;
    }
  };

  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'proposal':
        return <FileText className="text-blue-500" size={16} />;
      case 'contract':
        return <CheckCircle className="text-green-500" size={16} />;
      case 'message':
        return <MessageSquare className="text-purple-500" size={16} />;
      case 'milestone':
        return <AlertCircle className="text-orange-500" size={16} />;
      default:
        return <Clock className="text-gray-400" size={16} />;
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
            <span className="text-white font-medium text-sm">YT</span>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-gray-900">{user.name}</h2>
            <div className="flex items-center gap-1">
              <div
                className={`w-2 h-2 rounded-full ${user.isOnline ? 'bg-green-500' : 'bg-gray-300'}`}
              ></div>
              <span className="text-xs text-gray-500">
                {user.isOnline ? 'Online' : user.lastSeen}
              </span>
            </div>
          </div>
        </div>
        <Button
          onClick={onClose}
          className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
        >
          <X size={16} />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* User Info */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center">
              <span className="text-white font-medium">YT</span>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">{user.name}</h3>
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <User size={12} />
                <span>Yahia Tamime</span>
              </div>
              {user.timezone && (
                <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                  <Clock size={12} />
                  <span>{user.timezone}</span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="ghost"
              className="flex flex-col items-center gap-1 p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Video size={16} className="text-gray-600" />
              <span className="text-xs text-gray-600">Video</span>
            </Button>
            <Button
              variant="ghost"
              className="flex flex-col items-center gap-1 p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Calendar size={16} className="text-gray-600" />
              <span className="text-xs text-gray-600">Schedule</span>
            </Button>
            <Button
              variant="ghost"
              className="flex flex-col items-center gap-1 p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <ExternalLink size={16} className="text-gray-600" />
              <span className="text-xs text-gray-600">Profile</span>
            </Button>
          </div>

          {/* Project Info */}
          {user.title && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-1">
                Current Project
              </h4>
              <p className="text-sm text-gray-600">{user.title}</p>
            </div>
          )}

          {/* View Proposal Button */}
          <Button className="w-full mt-3 py-2 px-4 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
            View proposal
          </Button>
        </div>

        {/* Activity Timeline */}
        <div className="border-b border-gray-200">
          <Button
            onClick={() => toggleSection('activity')}
            className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50"
          >
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-gray-500" />
              <span className="font-medium text-gray-900">
                Activity timeline
              </span>
            </div>
            {expandedSections.activity ? (
              <ChevronUp size={16} className="text-gray-500" />
            ) : (
              <ChevronDown size={16} className="text-gray-500" />
            )}
          </Button>

          {expandedSections.activity && (
            <div className="px-4 pb-4">
              <div className="space-y-3">
                {activities.map((activity, index) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      {getActivityIcon(activity.type)}
                      {index < activities.length - 1 && (
                        <div className="w-px h-6 bg-gray-200 mt-2"></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(activity.status)}
                        <span className="text-sm font-medium text-gray-900">
                          {activity.title}
                        </span>
                      </div>
                      {activity.description && (
                        <p className="text-xs text-gray-500 mt-1">
                          {activity.description}
                        </p>
                      )}
                      <span className="text-xs text-gray-400">
                        {activity.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Contract Section */}
        <div className="border-b border-gray-200">
          <Button
            onClick={() => toggleSection('contract')}
            className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50"
          >
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-gray-500" />
              <span className="font-medium text-gray-900">
                Contract details
              </span>
            </div>
            {expandedSections.contract ? (
              <ChevronUp size={16} className="text-gray-500" />
            ) : (
              <ChevronDown size={16} className="text-gray-500" />
            )}
          </Button>

          {expandedSections.contract && (
            <div className="px-4 pb-4 space-y-3">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="text-green-500" size={16} />
                  <span className="text-sm font-medium">
                    Proposal submitted
                  </span>
                </div>
                <p className="text-xs text-gray-600">July 9</p>
              </div>

              <div className="p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="text-yellow-500" size={16} />
                  <span className="text-sm font-medium">Contract offer</span>
                </div>
                <p className="text-xs text-gray-600">
                  Awaiting offer from client
                </p>
              </div>

              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="text-gray-400" size={16} />
                  <span className="text-sm font-medium">Accept contract</span>
                </div>
              </div>

              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="text-gray-400" size={16} />
                  <span className="text-sm font-medium">Contract starts</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Search Messages */}
        <div className="p-4">
          <Button
            variant="ghost"
            className="w-full flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <Search size={16} className="text-gray-500" />
            <span className="text-sm text-gray-600">Search messages</span>
            <ChevronDown size={16} className="text-gray-500 ml-auto" />
          </Button>
        </div>

        {/* Client Profile */}
        <div className="p-4">
          <Button
            variant="ghost"
            className="w-full flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <User size={16} className="text-gray-500" />
            <span className="text-sm text-gray-600">Client profile</span>
            <ChevronDown size={16} className="text-gray-500 ml-auto" />
          </Button>
        </div>
      </div>
    </div>
  );
}
