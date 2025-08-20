'use client';

import React, { useState } from 'react';
import { Input } from '@/components/ui/shadcn/input';
import { Button } from '@/components/ui/shadcn/button';
import { Label } from '@/components/ui/shadcn/label';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/shadcn/card';
import {
  Alert,
  AlertTitle,
  AlertDescription,
} from '@/components/ui/shadcn/alert';
import { apiClient } from '@/lib/api/client';
import { useRouter } from 'next/navigation';

export function CreateRequesterProfileContainer({
  userId,
}: {
  userId: string;
}) {
  const router = useRouter();
  // Step state
  const [step, setStep] = useState(1);

  // Form states
  const [companyName, setCompanyName] = useState('');
  const [companySize, setCompanySize] = useState<number | null>(null);
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [alert, setAlert] = useState<null | {
    type: 'success' | 'error';
    title: string;
    message: string;
  }>(null);

  // Validation for each step
  const isStepValid = (currentStep: number): boolean => {
    switch (currentStep) {
      case 1:
        return !!companyName.trim();
      case 2:
        return companySize !== null;
      case 3:
        return true; // website is optional
      default:
        return true;
    }
  };

  // Company size options with numeric values
  const companySizeOptions = [
    { label: '1-10 employees', value: 10 },
    { label: '11-50 employees', value: 50 },
    { label: '51-200 employees', value: 200 },
    { label: '201-500 employees', value: 500 },
    { label: '501-1000 employees', value: 1000 },
    { label: '1001-5000 employees', value: 5000 },
    { label: '5001+ employees', value: 10000 },
  ];

  // Step content
  const steps = [
    {
      label: 'Company Name',
      content: (
        <>
          <CardHeader>
            <CardTitle>What is your company name?</CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Company Name *</Label>
            <Input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Enter your company name"
              className="mt-2"
            />
            <p className="text-sm text-muted-foreground mt-2">
              This will be displayed on your profile and to potential
              contractors.
            </p>
          </CardContent>
        </>
      ),
    },
    {
      label: 'Company Size',
      content: (
        <>
          <CardHeader>
            <CardTitle>How many people work at your company?</CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Company Size *</Label>
            <select
              value={companySize || ''}
              onChange={(e) =>
                setCompanySize(e.target.value ? Number(e.target.value) : null)
              }
              className="mt-2 block w-full p-3 border border-gray-300 rounded-md"
            >
              <option value="">Select company size...</option>
              {companySizeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="text-sm text-muted-foreground mt-2">
              This helps contractors understand the scale of your organization.
            </p>
          </CardContent>
        </>
      ),
    },
    {
      label: 'Company Website',
      content: (
        <>
          <CardHeader>
            <CardTitle>What is your company website?</CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Company Website (Optional)</Label>
            <Input
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
              placeholder="https://www.yourcompany.com"
              className="mt-2"
            />
            <p className="text-sm text-muted-foreground mt-2">
              Adding your website helps contractors learn more about your
              company.
            </p>
          </CardContent>
        </>
      ),
    },
  ];

  // Navigation button labels
  const nextButtonLabels = [
    '', // index 0 unused
    'Next: Company Size',
    'Next: Company Website',
    'Submit Profile',
  ];

  // Handle submit (replace with your API call)
  const handleSubmit = async () => {
    setAlert(null);
    try {
      const requestData: {
        companyName: string;
        companyWebsite: string;
        companySize?: number;
      } = {
        companyName,
        companyWebsite,
      };

      // Only include companySize if it's not null
      if (companySize !== null) {
        requestData.companySize = companySize;
      }

      const response = await apiClient.post(
        `users/requesters/${userId}`,
        requestData
      );

      if (response.status !== 201 && response.status !== 200) {
        throw new Error('Failed to create profile');
      }

      setAlert({
        type: 'success',
        title: 'Profile Created!',
        message: 'Your requester profile has been created successfully.',
      });

      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        router.push('/requester/dashboard');
      }, 1000);
    } catch {
      setAlert({
        type: 'error',
        title: 'Error',
        message: 'Failed to create profile.',
      });
    }
  };

  return (
    <div className="flex flex-col justify-between bg-white">
      <div className="max-w-3xl mx-auto w-full py-8">
        {alert && (
          <div className="mb-6">
            <Alert
              variant={alert.type === 'success' ? 'success' : 'destructive'}
            >
              <AlertTitle>{alert.title}</AlertTitle>
              <AlertDescription>{alert.message}</AlertDescription>
            </Alert>
          </div>
        )}
        <div className="flex items-center mb-6">
          <span className="text-sm font-medium mr-2">{step}/3</span>
          <span className="text-sm text-muted-foreground">
            {steps[step - 1].label}
          </span>
        </div>
        <Card>{steps[step - 1].content}</Card>
      </div>
      <div className="flex justify-between max-w-3xl mx-auto w-full pb-8">
        <Button
          variant="outline"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1}
        >
          Back
        </Button>
        <Button
          onClick={() => {
            if (step === steps.length) handleSubmit();
            else setStep((s) => Math.min(steps.length, s + 1));
          }}
          disabled={!isStepValid(step)}
          className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {nextButtonLabels[step]}
        </Button>
      </div>
    </div>
  );
}
