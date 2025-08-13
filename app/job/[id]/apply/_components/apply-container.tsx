'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/shadcn/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/shadcn/card';
import { Input } from '@/components/ui/shadcn/input';
import { Textarea } from '@/components/ui/shadcn/textarea';
import { Label } from '@/components/ui/shadcn/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/shadcn/radio-group';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormDescription,
  FormMessage,
} from '@/components/ui/shadcn/form';
import {
  Shield,
  HelpCircle,
  X,
  Paperclip,
  Plus,
  Calendar,
  CheckIcon,
  XCircleIcon,
} from 'lucide-react';
import { Project } from '@/lib/services/project-service';
import { JobDetail } from './job-detail';
import useProjects from '@/lib/hooks/use-projects';

interface ApplyContainerProps {
  projectId: string;
  job: Project | null;
}

interface Milestone {
  id: string;
  description: string;
  dueDate: string;
  amount: number;
}

// Form validation schemas
const hourlyFormSchema = z.object({
  hourlyRate: z.number().min(1, 'Hourly rate must be at least $1'),
  rateIncreaseFrequency: z.string().optional(),
  rateIncreaseAmount: z.string().optional(),
  coverLetter: z
    .string()
    .min(10, 'Cover letter must be at least 10 characters'),
});

const fixedPriceFormSchema = z
  .object({
    paymentMethod: z.enum(['milestone', 'project']),
    milestones: z
      .array(
        z.object({
          id: z.string(),
          description: z.string().min(1, 'Description is required'),
          dueDate: z.string().min(1, 'Due date is required'),
          amount: z.number().min(0.01, 'Amount must be greater than $0'),
        })
      )
      .optional(),
    budget: z.number().optional(),
    coverLetter: z
      .string()
      .min(10, 'Cover letter must be at least 10 characters'),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === 'project') {
      if (!data.budget || data.budget < 0.01) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Budget must be greater than $0 for project payment.',
          path: ['budget'],
        });
      }
    }
    if (data.paymentMethod === 'milestone') {
      if (!data.milestones || data.milestones.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'At least one milestone is required.',
          path: ['milestones'],
        });
      }
    }
  });

export type HourlyFormData = z.infer<typeof hourlyFormSchema>;
export type FixedPriceFormData = z.infer<typeof fixedPriceFormSchema>;

export function ApplyContainer({ projectId, job }: ApplyContainerProps) {
  const [jobData, setJobData] = useState<Project | null>(job);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isClient, setIsClient] = useState(false);
  const { applyForProject } = useProjects();
  const router = useRouter();
  // Initialize form based on job type
  const isHourly = jobData?.budgetType === 'HOURLY';

  const hourlyForm = useForm<HourlyFormData>({
    resolver: zodResolver(hourlyFormSchema),
    defaultValues: {
      hourlyRate: 57.0,
      rateIncreaseFrequency: '',
      rateIncreaseAmount: '',
      coverLetter: '',
    },
  });

  const fixedPriceForm = useForm<FixedPriceFormData>({
    resolver: zodResolver(fixedPriceFormSchema),
    defaultValues: {
      paymentMethod: 'milestone',
      milestones: [{ id: '1', description: '', dueDate: '', amount: 0 }],
      budget: job?.budget || 0,
      coverLetter: '',
    },
  });

  // Use the appropriate form based on job type
  const form = isHourly ? hourlyForm : fixedPriceForm;

  // Watch form values for dynamic calculations
  const watchedValues = form.watch();

  // Calculate dynamic values
  const serviceFeeRate = 0.1; // 10% for hourly
  const serviceFeeFixed = 0.05; // 5% for fixed price

  // Handle hourly calculations
  const hourlyRate = isHourly
    ? (watchedValues as HourlyFormData).hourlyRate || 0
    : 0;
  const receivedHourlyRate = hourlyRate * (1 - serviceFeeRate);

  // Handle fixed price calculations
  const milestones = isHourly
    ? []
    : (watchedValues as FixedPriceFormData).milestones || [];

  // For "by project", ensure we have at least one milestone
  // const paymentMethod = (watchedValues as FixedPriceFormData).paymentMethod;
  // const isProjectPayment = paymentMethod === 'project';

  // Calculate total amount - for project payment, use the budget field if no milestones

  // const serviceFee = totalAmount * serviceFeeFixed;
  // const youReceive = totalAmount - serviceFee;

  // Ensure client-side hydration
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Update jobData when job prop changes
  useEffect(() => {
    if (!job && typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const jobDataParam = urlParams.get('jobData');
      if (jobDataParam) {
        try {
          const parsedJobData = JSON.parse(decodeURIComponent(jobDataParam));
          setJobData(parsedJobData);
        } catch (error) {
          console.error('Error parsing job data:', error);
        }
      }
    }
  }, [job]);

  useEffect(() => {
    if ((watchedValues as FixedPriceFormData).paymentMethod === 'project') {
      fixedPriceForm.setValue('milestones', []);
    }
  }, [(watchedValues as FixedPriceFormData).paymentMethod]);

  const addMilestone = () => {
    if (!isHourly) {
      const currentMilestones = fixedPriceForm.getValues('milestones') || [];
      const newId = (currentMilestones.length + 1).toString();
      const newMilestones = [
        ...currentMilestones,
        { id: newId, description: '', dueDate: '', amount: 0 },
      ];
      fixedPriceForm.setValue('milestones', newMilestones);
    }
  };

  const removeMilestone = (id: string) => {
    if (!isHourly) {
      const currentMilestones = fixedPriceForm.getValues('milestones') || [];
      if (currentMilestones.length > 1) {
        const newMilestones = currentMilestones.filter((m) => m.id !== id);
        fixedPriceForm.setValue('milestones', newMilestones);
      }
    }
  };

  const handleFileAttach = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length + attachedFiles.length <= 10) {
      setAttachedFiles([...attachedFiles, ...files]);
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles(attachedFiles.filter((_, i) => i !== index));
  };

  const [alert, setAlert] = useState<{
    type: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const onSubmit = async (data: HourlyFormData | FixedPriceFormData) => {
    console.log('Applying for job:', {
      projectId,
      ...data,
      attachedFiles,
    });

    try {
      await applyForProject(projectId, data);

      // Show success message
      setAlert({
        type: 'success',
        title: 'Application Submitted Successfully!',
        message:
          'Your proposal has been sent to the client. You will be notified when they review your application.',
      });

      // Redirect after 3 seconds
      setTimeout(() => {
        router.push('/worker/best-match');
      }, 3000);
    } catch (error) {
      console.error('Failed to apply for project:', error);
      setAlert({
        type: 'error',
        title: 'Application Failed',
        message:
          'There was an error submitting your application. Please try again.',
      });
    }
  };

  const handleCancel = () => {
    window.close();
  };

  // Show loading state if job data is not available
  if (!jobData) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading job details...</p>
          </div>
        </div>
      </div>
    );
  }

  // In your render, show success screen if submitted (only after client hydration)
  if (alert && isClient) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div
              className={`w-16 h-16 ${alert.type === 'success' ? 'bg-green-100' : 'bg-red-100'} rounded-full flex items-center justify-center mx-auto mb-4`}
            >
              {alert.type === 'success' ? (
                <CheckIcon className="w-8 h-8 text-green-600" />
              ) : (
                <XCircleIcon className="w-8 h-8 text-red-600" />
              )}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {alert.title}
            </h2>
            <p className="text-gray-600 mb-6">{alert.message}</p>
            <Button onClick={() => window.close()}>Close Window</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Submit a Proposal</h1>
        <Button variant="ghost" size="icon" onClick={handleCancel}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      {/* Job Details Card */}
      <JobDetail jobData={jobData} />

      {/* Terms Card */}
      <Card>
        <CardHeader>
          <CardTitle>Terms</CardTitle>
          {/* Promotional Banner */}
          <div className="bg-blue-50 p-4 rounded-lg relative">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 h-6 w-6"
            >
              <X className="w-4 h-4" />
            </Button>
            <p className="text-sm text-blue-800 pr-8">
              Upgrade to BCM Plus. Get Connects, tools and view other bids.
              Subscribers on average have a 50% higher chance of being hired.
            </p>
            <Button variant="link" className="p-0 h-auto text-blue-600">
              Upgrade plan
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {jobData?.budgetType === 'HOURLY' ? (
            <Form {...hourlyForm}>
              <form
                onSubmit={hourlyForm.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                {/* Hourly Rate Section */}
                <div>
                  <FormField
                    control={hourlyForm.control}
                    name="hourlyRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">
                          What is the rate you'd like to bid for this job?
                        </FormLabel>
                        <div className="mt-4 space-y-4">
                          {/* Profile Rate and Client Budget */}
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-600">
                              Your profile rate: $57.00/hr
                            </p>
                            <div className="flex items-center gap-2">
                              <p className="text-sm text-gray-600">
                                Client's budget: ${jobData?.hourlyFrom} - $
                                {jobData?.hourlyTo}
                              </p>
                              <HelpCircle className="w-4 h-4 text-gray-400" />
                            </div>
                          </div>

                          {/* Hourly Rate Input */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div>
                                <FormLabel className="text-sm font-medium">
                                  Hourly rate
                                </FormLabel>
                                <FormDescription>
                                  Total amount the client will see on your
                                  proposal.
                                </FormDescription>
                              </div>
                              <div className="relative">
                                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                                  $
                                </span>
                                <FormControl>
                                  <Input
                                    type="number"
                                    placeholder="57.00"
                                    className="w-32 pl-8"
                                    {...field}
                                    onChange={(e) =>
                                      field.onChange(
                                        parseFloat(e.target.value) || 0
                                      )
                                    }
                                  />
                                </FormControl>
                                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                                  /hr
                                </span>
                              </div>
                            </div>
                            <FormMessage />

                            {/* Service Fee */}
                            <div className="flex items-center justify-between">
                              <div>
                                <FormLabel className="text-sm font-medium">
                                  10% Freelancer Service Fee
                                </FormLabel>
                                <FormDescription>
                                  This fee is fixed for the life of the
                                  contract.
                                </FormDescription>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-medium text-red-500">
                                  -${(hourlyRate * serviceFeeRate).toFixed(2)}{' '}
                                  /hr
                                </p>
                              </div>
                            </div>

                            {/* You'll Receive */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <FormLabel className="text-sm font-medium">
                                  You'll receive
                                </FormLabel>
                                <HelpCircle className="w-4 h-4 text-muted-foreground" />
                              </div>
                              <div className="text-right">
                                <FormDescription>
                                  The estimated amount you'll receive after
                                  service fees
                                </FormDescription>
                                <div className="relative">
                                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                                    $
                                  </span>
                                  <Input
                                    type="text"
                                    value={receivedHourlyRate.toFixed(2)}
                                    readOnly
                                    className="w-32 pl-8 bg-gray-50"
                                  />
                                  <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                                    /hr
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Upwork Hourly Protection */}
                          <div className="flex items-start space-x-3">
                            <Shield className="w-6 h-6 text-yellow-500 mt-1" />
                            <div>
                              <p className="text-sm font-medium">
                                Includes Upwork Hourly Protection.
                              </p>
                              <Button
                                variant="link"
                                className="p-0 h-auto text-green-600"
                              >
                                Learn more
                              </Button>
                            </div>
                          </div>
                        </div>
                      </FormItem>
                    )}
                  />

                  {/* Rate Increase Section */}
                  <div className="pt-6 border-t">
                    <FormLabel className="text-base font-medium">
                      Schedule a rate increase.
                    </FormLabel>
                    <FormDescription>
                      Propose an optional rate increase. If approved by your
                      client, your rate will increase automatically over the
                      contract's lifetime. This term can't be changed once you
                      accept an offer from your client.
                    </FormDescription>

                    <div className="mt-4 space-y-4">
                      {/* Frequency */}
                      <FormField
                        control={hourlyForm.control}
                        name="rateIncreaseFrequency"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">
                              How often do you want a rate increase?
                            </FormLabel>
                            <FormControl>
                              <select
                                className="mt-2 w-full p-3 border border-gray-300 rounded-lg bg-white"
                                {...field}
                              >
                                <option value="">Select a frequency</option>
                                <option value="monthly">Monthly</option>
                                <option value="quarterly">Quarterly</option>
                                <option value="annually">Annually</option>
                              </select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Increase Amount */}
                      <FormField
                        control={hourlyForm.control}
                        name="rateIncreaseAmount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">
                              How much of an increase do you want?
                            </FormLabel>
                            <FormControl>
                              <select
                                className="mt-2 w-full p-3 border border-gray-300 rounded-lg bg-white"
                                {...field}
                              >
                                <option value="">Select a percent</option>
                                <option value="5">5%</option>
                                <option value="10">10%</option>
                                <option value="15">15%</option>
                                <option value="20">20%</option>
                              </select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>

                {/* Additional Details Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>Additional details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Cover Letter */}
                    <div>
                      <FormField
                        control={hourlyForm.control}
                        name="coverLetter"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-medium">
                              Cover Letter
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Write your cover letter here..."
                                className="mt-2 min-h-[200px] resize-y"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Attachments */}
                    <div>
                      <FormLabel className="text-base font-medium">
                        Attachments
                      </FormLabel>
                      <FormDescription>
                        Add work samples to strengthen your proposal. Please
                        remove any contact details, as sharing these before a
                        contract is against our policy.
                      </FormDescription>
                      <p className="text-sm text-muted-foreground mt-1">
                        Up to 10 files (max 25 MB each)
                      </p>

                      {/* File List */}
                      {attachedFiles.length > 0 && (
                        <div className="mt-4 space-y-2">
                          {attachedFiles.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                            >
                              <div className="flex items-center space-x-3">
                                <Paperclip className="w-4 h-4 text-muted-foreground" />
                                <span className="text-sm">{file.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  ({(file.size / 1024 / 1024).toFixed(2)} MB)
                                </span>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeFile(index)}
                                className="h-6 w-6"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-4">
                        <Input
                          type="file"
                          multiple
                          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                          onChange={handleFileAttach}
                          className="hidden"
                          id="file-upload"
                        />
                        <Label
                          htmlFor="file-upload"
                          className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg cursor-pointer hover:bg-green-700 transition-colors"
                        >
                          <Paperclip className="w-4 h-4 mr-2" />
                          Attach files
                        </Label>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-6 border-t">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleCancel}
                    className="text-green-600"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white px-8"
                    disabled={jobData?.isApplied}
                  >
                    {jobData?.isApplied ? 'Already Applied' : 'Apply'}
                  </Button>
                </div>
              </form>
            </Form>
          ) : (
            <Form {...fixedPriceForm}>
              <form
                onSubmit={fixedPriceForm.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                {/* Fixed Price Section */}
                <div>
                  {/* Payment Method Selection */}
                  <FormField
                    control={fixedPriceForm.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">
                          How do you want to be paid?
                        </FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="mt-3 space-y-3"
                          >
                            <div className="flex items-start space-x-3">
                              <RadioGroupItem
                                value="milestone"
                                id="milestone"
                              />
                              <div className="flex-1">
                                <FormLabel
                                  htmlFor="milestone"
                                  className="font-medium"
                                >
                                  By milestone
                                </FormLabel>
                                <FormDescription>
                                  Divide the project into smaller segments,
                                  called milestones. You'll be paid for
                                  milestones as they are completed and approved.
                                </FormDescription>
                              </div>
                            </div>
                            <div className="flex items-start space-x-3">
                              <RadioGroupItem value="project" id="project" />
                              <div className="flex-1">
                                <FormLabel
                                  htmlFor="project"
                                  className="font-medium"
                                >
                                  By project
                                </FormLabel>
                                <FormDescription>
                                  Get your entire payment at the end, when all
                                  work has been delivered.
                                </FormDescription>
                              </div>
                            </div>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Fixed Project Card */}
                  {(watchedValues as FixedPriceFormData).paymentMethod ===
                    'project' && (
                    <div className="border rounded-lg p-6 my-6 bg-white">
                      <div className="mb-4">
                        <FormLabel className="text-base font-medium mb-2 block">
                          What is the full amount you'd like to bid for this
                          job?
                        </FormLabel>
                        <div className="flex items-center space-x-4">
                          <span className="text-gray-500 text-lg font-medium">
                            Bid
                          </span>
                          <FormField
                            control={fixedPriceForm.control}
                            name="budget"
                            render={({ field }) => (
                              <FormItem className="flex-1">
                                <FormControl>
                                  <Input
                                    type="number"
                                    className="border rounded-lg px-4 py-2 w-full text-lg font-bold text-green-700 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-200"
                                    placeholder="$0.0"
                                    {...field}
                                    onChange={(e) => {
                                      field.onChange(
                                        parseFloat(e.target.value) || 0
                                      );
                                    }}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                      {/* Live summary using watched value */}
                      {(() => {
                        // Always use the latest watched value for budget or milestones.0.amount
                        const watchedBudget = fixedPriceForm.watch('budget');
                        const watchedMilestones =
                          fixedPriceForm.watch('milestones');
                        let liveTotal = 0;
                        if (watchedMilestones && watchedMilestones.length > 0) {
                          liveTotal = watchedMilestones.reduce(
                            (sum: number, milestone: Milestone) =>
                              sum + (milestone.amount || 0),
                            0
                          );
                        } else if (watchedBudget) {
                          liveTotal = watchedBudget;
                        } else {
                          liveTotal = jobData?.budget || 0;
                        }
                        const liveServiceFee = liveTotal * serviceFeeFixed;
                        const liveYouReceive = liveTotal - liveServiceFee;
                        return (
                          <div className="flex flex-col space-y-2 mb-2">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-700 font-medium">
                                Total price of project
                              </span>
                              <span className="text-green-600 font-bold text-lg">
                                ${liveTotal.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">
                                {serviceFeeFixed * 100}% Freelancer Service Fee
                              </span>
                              <span className="text-red-500 font-semibold">
                                -${liveServiceFee.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-700 font-medium">
                                You'll Receive
                              </span>
                              <span className="text-green-600 font-bold text-lg">
                                ${liveYouReceive.toFixed(2)}
                              </span>
                            </div>
                            <span className="text-xs text-gray-400">
                              The estimated amount you'll receive after service
                              fees
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Milestone Details */}
                  {(watchedValues as FixedPriceFormData).paymentMethod ===
                    'milestone' && (
                    <div>
                      <FormLabel className="text-base font-medium">
                        How many milestones do you want to include?
                      </FormLabel>
                      <div className="mt-4 space-y-4">
                        {milestones.map((milestone, index) => (
                          <div
                            key={milestone.id}
                            className="grid grid-cols-12 gap-4 items-center"
                          >
                            <div className="col-span-1 flex items-center justify-center">
                              <span className="text-sm font-medium">
                                {milestone.id}
                              </span>
                            </div>
                            <div className="col-span-4">
                              <FormField
                                control={fixedPriceForm.control}
                                name={`milestones.${index}.description`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input
                                        placeholder="Description"
                                        {...field}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            <div className="col-span-3">
                              <FormField
                                control={fixedPriceForm.control}
                                name={`milestones.${index}.dueDate`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <div className="relative">
                                        <Input type="date" {...field} />
                                        <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                      </div>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            <div className="col-span-3">
                              <FormField
                                control={fixedPriceForm.control}
                                name={`milestones.${index}.amount`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <div className="relative">
                                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                                          $
                                        </span>
                                        <Input
                                          type="number"
                                          placeholder="0.00"
                                          className="pl-8"
                                          {...field}
                                          onChange={(e) =>
                                            field.onChange(
                                              parseFloat(e.target.value) || 0
                                            )
                                          }
                                        />
                                      </div>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            <div className="col-span-1">
                              {milestones.length > 1 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => removeMilestone(milestone.id)}
                                  className="h-8 w-8"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={addMilestone}
                          className="text-green-600 border-green-600 hover:bg-green-50"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Add milestone
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Payment Summary */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="flex items-start space-x-3">
                      <Shield className="w-6 h-6 text-yellow-500 mt-1" />
                      <div>
                        <p className="text-sm font-medium">
                          Includes BCM Fixed-Price Protection
                        </p>
                        <Button
                          variant="link"
                          className="p-0 h-auto text-green-600"
                        >
                          Learn more
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium">
                          Total price of project
                        </p>
                        <FormDescription>
                          This includes all milestones, and is the amount your
                          client will see.
                        </FormDescription>
                        {(() => {
                          // Always use the latest watched value for budget or milestones.0.amount
                          const watchedBudget = fixedPriceForm.watch('budget');
                          const watchedMilestones =
                            fixedPriceForm.watch('milestones');
                          let liveTotal = 0;
                          if (
                            watchedMilestones &&
                            watchedMilestones.length > 0
                          ) {
                            liveTotal = watchedMilestones.reduce(
                              (sum: number, milestone: Milestone) =>
                                sum + (milestone.amount || 0),
                              0
                            );
                          } else if (watchedBudget) {
                            liveTotal = watchedBudget;
                          } else {
                            liveTotal = jobData?.budget || 0;
                          }
                          const liveServiceFee = liveTotal * serviceFeeFixed;
                          const liveYouReceive = liveTotal - liveServiceFee;
                          return (
                            <>
                              <p
                                className={`text-lg font-bold ${!Number.isFinite(liveTotal) || liveTotal === 0 ? 'text-red-500' : 'text-green-600'}`}
                              >
                                $
                                {Number.isFinite(liveTotal)
                                  ? liveTotal.toFixed(2)
                                  : '0.00'}
                              </p>
                              <p className="text-lg font-bold text-red-500">
                                ${liveServiceFee.toFixed(2)}
                              </p>
                              <p className="text-lg font-bold text-green-600">
                                ${liveYouReceive.toFixed(2)}
                              </p>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Details Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>Additional details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Cover Letter */}
                    <div>
                      <FormField
                        control={fixedPriceForm.control}
                        name="coverLetter"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-base font-medium">
                              Cover Letter
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Write your cover letter here..."
                                className="mt-2 min-h-[200px] resize-y"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Attachments */}
                    <div>
                      <FormLabel className="text-base font-medium">
                        Attachments
                      </FormLabel>
                      <FormDescription>
                        Add work samples to strengthen your proposal. Please
                        remove any contact details, as sharing these before a
                        contract is against our policy.
                      </FormDescription>
                      <p className="text-sm text-muted-foreground mt-1">
                        Up to 10 files (max 25 MB each)
                      </p>

                      {/* File List */}
                      {attachedFiles.length > 0 && (
                        <div className="mt-4 space-y-2">
                          {attachedFiles.map((file, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                            >
                              <div className="flex items-center space-x-3">
                                <Paperclip className="w-4 h-4 text-muted-foreground" />
                                <span className="text-sm">{file.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  ({(file.size / 1024 / 1024).toFixed(2)} MB)
                                </span>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeFile(index)}
                                className="h-6 w-6"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-4">
                        <Input
                          type="file"
                          multiple
                          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                          onChange={handleFileAttach}
                          className="hidden"
                          id="file-upload"
                        />
                        <Label
                          htmlFor="file-upload"
                          className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg cursor-pointer hover:bg-green-700 transition-colors"
                        >
                          <Paperclip className="w-4 h-4 mr-2" />
                          Attach files
                        </Label>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-6 border-t">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleCancel}
                    className="text-green-600"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white px-8"
                    disabled={jobData?.isApplied}
                  >
                    {jobData?.isApplied ? 'Already Applied' : 'Apply'}
                  </Button>
                </div>
              </form>
            </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
