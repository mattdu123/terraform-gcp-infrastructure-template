'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/shadcn/card';
import { Input } from '@/components/ui/shadcn/input';
import { Button } from '@/components/ui/shadcn/button';
import { Badge } from '@/components/ui/shadcn/badge';
import {
  RadioGroup,
  RadioGroupItem,
  RadioGroupItemLabel,
} from '@/components/ui/shadcn/radio-group';
import { Label } from '@/components/ui/shadcn/label';
import {
  Alert,
  AlertTitle,
  AlertDescription,
} from '@/components/ui/shadcn/alert';
import { apiClient } from '@/lib/api/client';

const exampleTitles = [
  'Build responsive WordPress site with booking/payment functionality',
  'AR experience needed for virtual product demos (ARCore)',
  'Developer needed to update Android app UI for new OS/device specs',
];

const popularSkills = [
  'Microsoft Excel',
  'Google Sheets',
  'Google Docs',
  'Accuracy Verification',
];

export function JobPostContainer() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [scope, setScope] = useState<'MEDIUM' | 'LARGE' | 'SMALL'>();
  const [level, setLevel] = useState<'Entry' | 'Intermediate' | 'Expert'>();
  const [budgetType, setBudgetType] = useState<'HOURLY' | 'FIXED'>();
  const [hourlyFrom, setHourlyFrom] = useState<string>('');
  const [hourlyTo, setHourlyTo] = useState<string>('');
  const [fixedPrice, setFixedPrice] = useState<string>('');
  const [skipRate, setSkipRate] = useState<boolean>(false);
  const [skillInput, setSkillInput] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [alert, setAlert] = useState<{
    type: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation functions for each step
  const isStepValid = (currentStep: number): boolean => {
    switch (currentStep) {
      case 1:
        return title.trim().length > 0;
      case 2:
        return skills.length > 0;
      case 3:
        return scope !== undefined;
      case 4:
        if (skipRate) return true;
        if (budgetType === 'HOURLY') {
          return (
            hourlyFrom.trim() !== '' &&
            hourlyTo.trim() !== '' &&
            !isNaN(Number(hourlyFrom)) &&
            !isNaN(Number(hourlyTo)) &&
            Number(hourlyFrom) > 0 &&
            Number(hourlyTo) > 0 &&
            Number(hourlyFrom) <= Number(hourlyTo)
          );
        } else if (budgetType === 'FIXED') {
          return (
            fixedPrice.trim() !== '' &&
            !isNaN(Number(fixedPrice)) &&
            Number(fixedPrice) > 0
          );
        }
        return false;
      case 5:
        return level !== undefined;
      case 6:
        return description.trim().length > 0;
      case 7:
        return description.trim().length > 0;
      default:
        return true;
    }
  };

  const handlePostJob = async () => {
    setIsSubmitting(true);
    setAlert(null);

    try {
      const response = await apiClient.post('projects/create', {
        title,
        description,
        requiredSkills: skills,
        scope,
        level,
        budgetType,
        hourlyFrom: hourlyFrom ? Number(hourlyFrom) : undefined,
        hourlyTo: hourlyTo ? Number(hourlyTo) : undefined,
        budget: fixedPrice ? Number(fixedPrice) : undefined,
      });

      if (response.status !== 201 && response.status !== 200) {
        throw new Error('Failed to post job');
      }

      const data = response.data;
      console.log('Job posted successfully:', data);

      // Show success alert
      setAlert({
        type: 'success',
        title: 'Job Posted Successfully!',
        message:
          'Your job has been created and is now live. Redirecting to dashboard...',
      });

      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        router.push('/requester/dashboard');
      }, 1000);
    } catch (error) {
      console.error('Error posting job:', error);

      // Show error alert
      setAlert({
        type: 'error',
        title: 'Failed to Post Job',
        message: 'There was an error creating your job post. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Step 1: Job Title
  const StepOne = (
    <>
      <CardHeader>
        <CardTitle>Let's start with a strong title.</CardTitle>
        <p className="text-muted-foreground mt-2">
          This helps your job post stand out to the right candidates. It's the
          first thing they'll see, so make it count!
        </p>
      </CardHeader>
      <CardContent>
        <Label className="block mb-2 font-medium">
          Write a title for your job post
        </Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Data Entry Specialist Needed"
          className="mb-4"
        />
        <div>
          <span className="font-semibold">Example titles</span>
          <ul className="list-disc ml-6 mt-2 text-sm text-muted-foreground">
            {exampleTitles.map((ex, i) => (
              <li key={i}>{ex}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </>
  );

  // Step 2: Skills
  const StepTwo = (
    <>
      <CardHeader>
        <CardTitle>What are the main skills required for your work?</CardTitle>
      </CardHeader>
      <CardContent>
        <Label className="block mb-2 font-medium">
          Search skills or add your own
        </Label>
        <Input
          value={skillInput}
          onChange={(e) => setSkillInput(e.target.value)}
          placeholder="Type a skill and press Enter"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && skillInput.trim()) {
              const value = skillInput.trim();
              if (value && !skills.includes(value)) {
                setSkills([...skills, value]);
              }
              setSkillInput('');
            }
          }}
          className="mb-4"
        />
        <div className="mb-2 flex flex-wrap gap-2">
          {skills.map((skill, i) => (
            <Badge
              key={i}
              className="cursor-pointer"
              onClick={() => setSkills(skills.filter((_, idx) => idx !== i))}
              variant="secondary"
            >
              {skill} &times;
            </Badge>
          ))}
        </div>
        <div>
          <span className="font-semibold">Popular skills for Data Entry</span>
          <div className="flex flex-wrap gap-2 mt-2">
            {popularSkills.map((skill, i) => (
              <Badge
                key={i}
                className="cursor-pointer"
                onClick={() =>
                  !skills.includes(skill) && setSkills([...skills, skill])
                }
              >
                {skill} +
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </>
  );

  const StepThree = (
    <>
      <CardHeader>
        <CardTitle>What is the scope of your job?</CardTitle>
      </CardHeader>
      <CardContent>
        <Label className="block mb-2 font-medium">
          Select the scope of your job
        </Label>
        <RadioGroup
          value={scope}
          onValueChange={(value) =>
            setScope(value as 'MEDIUM' | 'LARGE' | 'SMALL')
          }
          className="gap-2"
        >
          <RadioGroupItemLabel selected={scope === 'LARGE'}>
            <RadioGroupItem value="LARGE" id="scope-large" />
            <span className="font-semibold ml-2">Large</span>
            <span className="text-muted-foreground text-xs ml-2">
              Longer term or complex initiatives (ex. setup day-to-day processes
              to manage projects and operations)
            </span>
          </RadioGroupItemLabel>
          <RadioGroupItemLabel selected={scope === 'MEDIUM'}>
            <RadioGroupItem value="MEDIUM" id="scope-medium" />
            <span className="font-semibold ml-2">Medium</span>
            <span className="text-muted-foreground text-xs ml-2">
              3 to 6 months
            </span>
          </RadioGroupItemLabel>
          <RadioGroupItemLabel selected={scope === 'SMALL'}>
            <RadioGroupItem value="SMALL" id="scope-small" />
            <span className="font-semibold ml-2">Small</span>
            <span className="text-muted-foreground text-xs ml-2">
              Short term or quick tasks
            </span>
          </RadioGroupItemLabel>
        </RadioGroup>
      </CardContent>
    </>
  );

  const StepFour = (
    <>
      <CardHeader>
        <CardTitle>What is the budget for your job?</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-6 mb-4">
          <RadioGroup
            value={budgetType}
            onValueChange={(value) => {
              setBudgetType(value as 'HOURLY' | 'FIXED');
              setSkipRate(false);
            }}
            className="flex gap-4"
          >
            <RadioGroupItemLabel selected={budgetType === 'HOURLY'}>
              <RadioGroupItem value="HOURLY" id="budget-hourly" />
              <span className="font-semibold ml-2">Hourly rate</span>
            </RadioGroupItemLabel>
            <RadioGroupItemLabel selected={budgetType === 'FIXED'}>
              <RadioGroupItem value="FIXED" id="budget-fixed" />
              <span className="font-semibold ml-2">Fixed price</span>
            </RadioGroupItemLabel>
          </RadioGroup>
        </div>
        {budgetType === 'HOURLY' && (
          <div className="flex items-center gap-2 mb-2">
            <Label htmlFor="hourly-from" className="mr-2">
              From
            </Label>
            <Input
              id="hourly-from"
              type="number"
              min="0"
              value={hourlyFrom}
              onChange={(e) => {
                setHourlyFrom(e.target.value);
                setSkipRate(false);
              }}
              placeholder=""
              className="w-24"
            />
            <span>/hr</span>
            <Label htmlFor="hourly-to" className="ml-4 mr-2">
              To
            </Label>
            <Input
              id="hourly-to"
              type="number"
              min="0"
              value={hourlyTo}
              onChange={(e) => {
                setHourlyTo(e.target.value);
                setSkipRate(false);
              }}
              placeholder=""
              className="w-24"
            />
            <span>/hr</span>
          </div>
        )}
        {budgetType === 'FIXED' && (
          <div className="flex items-center gap-2 mb-2">
            <Label htmlFor="fixed-price" className="mr-2">
              Amount
            </Label>
            <Input
              id="fixed-price"
              type="number"
              min="0"
              value={fixedPrice}
              onChange={(e) => {
                setFixedPrice(e.target.value);
                setSkipRate(false);
              }}
              placeholder="Enter amount"
              className="w-32"
            />
          </div>
        )}
        <Button
          variant="link"
          className="text-green-600 hover:underline text-sm mt-2 mb-2"
          onClick={() => {
            setSkipRate(true);
            setHourlyFrom('');
            setHourlyTo('');
            setFixedPrice('');
          }}
          tabIndex={0}
        >
          Not ready to set an hourly rate?
        </Button>
      </CardContent>
    </>
  );

  const StepFive = (
    <>
      <CardHeader>
        <CardTitle>What level of experience will it need?</CardTitle>
      </CardHeader>
      <CardContent>
        <Label className="block mb-2 font-medium">
          Select the experience level
        </Label>
        <RadioGroup
          value={level}
          onValueChange={(value) =>
            setLevel(value as 'Entry' | 'Intermediate' | 'Expert')
          }
          className="gap-2 border rounded-md p-4"
        >
          <RadioGroupItemLabel selected={level === 'Entry'}>
            <RadioGroupItem value="Entry" id="exp-entry" />
            <span className="ml-2">
              <span className="font-semibold block">Entry</span>
              <span className="text-muted-foreground text-xs block">
                Looking for someone relatively new to this field
              </span>
            </span>
          </RadioGroupItemLabel>
          <RadioGroupItemLabel selected={level === 'Intermediate'}>
            <RadioGroupItem value="Intermediate" id="exp-intermediate" />
            <span className="ml-2">
              <span className="font-semibold block">Intermediate</span>
              <span className="text-muted-foreground text-xs block">
                Looking for substantial experience in this field
              </span>
            </span>
          </RadioGroupItemLabel>
          <RadioGroupItemLabel selected={level === 'Expert'}>
            <RadioGroupItem value="Expert" id="exp-expert" />
            <span className="ml-2">
              <span className="font-semibold block">Expert</span>
              <span className="text-muted-foreground text-xs block">
                Looking for comprehensive and deep expertise in this field
              </span>
            </span>
          </RadioGroupItemLabel>
        </RadioGroup>
      </CardContent>
    </>
  );

  const StepSix = (
    <>
      <CardHeader>
        <CardTitle>Describe your job</CardTitle>
        <p className="text-muted-foreground mt-2">
          Provide a detailed description of what you need done. Be specific
          about requirements, deliverables, and any important details.
        </p>
      </CardHeader>
      <CardContent>
        <Label className="block mb-2 font-medium">Job description</Label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the work you need done, including requirements, deliverables, timeline, and any other important details..."
          className="w-full min-h-[200px] p-3 border border-gray-300 rounded-md resize-vertical focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
        />
      </CardContent>
    </>
  );

  const StepSeven = (
    <>
      <CardHeader>
        <CardTitle>Review your job post</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <Label className="font-semibold">Title:</Label>
            <p className="text-muted-foreground">{title}</p>
          </div>
          <div>
            <Label className="font-semibold">Skills:</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {skills.map((skill, i) => (
                <Badge key={i} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <Label className="font-semibold">Scope:</Label>
            <p className="text-muted-foreground">{scope}</p>
          </div>
          <div>
            <Label className="font-semibold">Budget:</Label>
            <p className="text-muted-foreground">
              {skipRate
                ? 'Not set'
                : budgetType === 'HOURLY'
                  ? hourlyFrom && hourlyTo
                    ? `$${hourlyFrom} - $${hourlyTo} /hr`
                    : 'Hourly rate not set'
                  : budgetType === 'FIXED'
                    ? fixedPrice
                      ? `$${fixedPrice}`
                      : 'Fixed price not set'
                    : 'Not set'}
            </p>
          </div>
          <div>
            <Label className="font-semibold">Experience Level:</Label>
            <p className="text-muted-foreground">{level}</p>
          </div>
          <div>
            <Label className="font-semibold">Description:</Label>
            <p className="text-muted-foreground">{description}</p>
          </div>
        </div>
      </CardContent>
    </>
  );

  // Step content array
  const steps = [
    { label: 'Title', content: StepOne },
    { label: 'Skills', content: StepTwo },
    { label: 'Scope', content: StepThree },
    { label: 'Budget', content: StepFour },
    { label: 'Experience', content: StepFive },
    { label: 'Description', content: StepSix },
    { label: 'Review', content: StepSeven },
  ];

  const nextButtonLabels = [
    '', // index 0 unused
    'Next: Skills',
    'Next: Scope',
    'Next: Budget',
    'Next: Experience',
    'Next: Description',
    'Next: Review',
    'Post Job',
  ];

  return (
    <div className="flex flex-col justify-between bg-white">
      <div className="max-w-3xl mx-auto w-full py-8">
        {/* Alert Display */}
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

        {/* Step Indicator */}
        <div className="flex items-center mb-6">
          <span className="text-sm font-medium mr-2">{step}/7</span>
          <span className="text-sm text-muted-foreground">
            {steps[step - 1].label}
          </span>
        </div>
        {/* Card Content */}
        <Card>{steps[step - 1].content}</Card>
      </div>
      {/* Navigation Buttons */}
      <div className="flex justify-between max-w-3xl mx-auto w-full pb-8">
        <Button
          variant="outline"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          disabled={step === 1 || isSubmitting}
        >
          Back
        </Button>
        <Button
          onClick={() => {
            if (step === steps.length) {
              handlePostJob();
            } else {
              setStep((s) => Math.min(steps.length, s + 1));
            }
          }}
          disabled={!isStepValid(step) || isSubmitting}
          className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Posting...' : nextButtonLabels[step]}
        </Button>
      </div>
    </div>
  );
}
