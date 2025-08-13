'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/shadcn/card';
import { Clock, DollarSign, Calendar } from 'lucide-react';
import { Project } from '@/lib/services/project-service';

export function JobDetail({ jobData }: { jobData: Project }) {
  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Job details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Job Title */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {jobData?.title}
              </h2>
              <div className="flex items-center gap-2 mt-2">
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                  {jobData?.budgetType === 'HOURLY' ? 'Hourly' : 'Fixed-price'}
                </span>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                  Posted{' '}
                  {jobData?.createdAt
                    ? new Date(jobData.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'Recently'}
                </span>
              </div>
            </div>

            {/* Job Description */}
            <div>
              <div className="flex items-start gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <p className="font-medium text-gray-900">Job Description:</p>
                  <p className="text-gray-700 mt-1 leading-relaxed">
                    {jobData?.description && jobData.description.length > 200
                      ? `${jobData.description.substring(0, 200)}...`
                      : jobData?.description}
                  </p>
                  {jobData?.description && jobData.description.length > 200 && (
                    <button className="text-green-600 underline text-sm mt-1">
                      more
                    </button>
                  )}
                </div>
              </div>
              <button className="text-green-600 underline text-sm mt-2">
                View job posting
              </button>
            </div>

            {/* Project Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="font-medium text-gray-900">{jobData?.level}</p>
                  <p className="text-sm text-gray-500">Experience level</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="font-medium text-gray-900">
                    $
                    {jobData?.budgetType === 'HOURLY'
                      ? `${jobData.hourlyFrom || 0}-${jobData.hourlyTo || 0}/hr`
                      : jobData?.budget || 0}
                  </p>
                  <p className="text-sm text-gray-500">
                    {jobData?.budgetType === 'HOURLY'
                      ? 'Hourly'
                      : 'Fixed-price'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="font-medium text-gray-900">
                    {jobData?.deadline
                      ? Math.ceil(
                          (new Date(jobData.deadline).getTime() -
                            new Date().getTime()) /
                            (1000 * 60 * 60 * 24)
                        ) <= 30
                        ? 'Less than 1 month'
                        : Math.ceil(
                              (new Date(jobData.deadline).getTime() -
                                new Date().getTime()) /
                                (1000 * 60 * 60 * 24)
                            ) <= 90
                          ? '1 to 3 months'
                          : '3+ months'
                      : 'Flexible'}
                  </p>
                  <p className="text-sm text-gray-500">Project length</p>
                </div>
              </div>
            </div>

            {/* Skills and Expertise */}
            <div className="mt-6">
              <h3 className="font-semibold text-lg mb-3">
                Skills and expertise
              </h3>
              <div className="flex flex-wrap gap-2">
                {jobData?.requiredSkills?.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
