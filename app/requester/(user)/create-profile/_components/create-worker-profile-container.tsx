'use client';

import React, { useState } from 'react';
import { Input } from '@/components/ui/shadcn/input';
import { Button } from '@/components/ui/shadcn/button';
import { Badge } from '@/components/ui/shadcn/badge';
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

export function CreateRequesterProfileContainer() {
  // Step state
  const [step, setStep] = useState(1);

  // Form states
  const [category, setCategory] = useState('');
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [title, setTitle] = useState('');
  const [education, setEducation] = useState('');
  const [languages, setLanguages] = useState<{ lang: string; level: string }[]>(
    []
  );
  const [bio, setBio] = useState('');
  const [rate, setRate] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [location, setLocation] = useState({
    country: '',
    city: '',
    address: '',
    state: '',
    zip: '',
    phone: '',
    dob: '',
  });
  const [alert, setAlert] = useState<null | {
    type: 'success' | 'error';
    title: string;
    message: string;
  }>(null);

  // Validation for each step
  const isStepValid = (currentStep: number): boolean => {
    switch (currentStep) {
      case 1:
        return !!category && specialties.length > 0;
      case 2:
        return skills.length > 0;
      case 3:
        return !!title;
      case 4:
        return true; // education is optional
      case 5:
        return languages.length > 0;
      case 6:
        return bio.length >= 100;
      case 7:
        return !!rate && !isNaN(Number(rate)) && Number(rate) > 0;
      case 8:
        return (
          !!photo &&
          !!location.dob &&
          !!location.country &&
          !!location.city &&
          !!location.address &&
          !!location.state &&
          !!location.zip &&
          !!location.phone
        );
      case 9:
        return true; // review step
      default:
        return true;
    }
  };

  // Step content
  const steps = [
    {
      label: 'Category & Specialties',
      content: (
        <>
          <CardHeader>
            <CardTitle>What kind of work are you here to do?</CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Select a category</Label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mb-4 block w-full"
            >
              <option value="">Select...</option>
              <option value="Web, Mobile & Software Dev">
                Web, Mobile & Software Dev
              </option>
              {/* Add more categories as needed */}
            </select>
            <Label>Select 1 to 3 specialties</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {[
                'AI Apps & Integration',
                'Web Development',
                'Mobile Development',
              ].map((s) => (
                <Badge
                  key={s}
                  className={`cursor-pointer ${specialties.includes(s) ? 'bg-green-600 text-white' : ''}`}
                  onClick={() => {
                    if (specialties.includes(s))
                      setSpecialties(specialties.filter((sp) => sp !== s));
                    else if (specialties.length < 3)
                      setSpecialties([...specialties, s]);
                  }}
                >
                  {s}
                </Badge>
              ))}
            </div>
          </CardContent>
        </>
      ),
    },
    {
      label: 'Skills',
      content: (
        <>
          <CardHeader>
            <CardTitle>What work are you here to do?</CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Add your skills (max 15)</Label>
            <Input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="Type a skill and press Enter"
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' &&
                  skillInput.trim() &&
                  skills.length < 15
                ) {
                  const value = skillInput.trim();
                  if (!skills.includes(value)) setSkills([...skills, value]);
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
                  onClick={() =>
                    setSkills(skills.filter((_, idx) => idx !== i))
                  }
                  variant="secondary"
                >
                  {skill} &times;
                </Badge>
              ))}
            </div>
          </CardContent>
        </>
      ),
    },
    {
      label: 'Profile Title',
      content: (
        <>
          <CardHeader>
            <CardTitle>Add a title to tell the world what you do</CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Your professional role</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Full stack and AI engineer"
            />
          </CardContent>
        </>
      ),
    },
    {
      label: 'Education',
      content: (
        <>
          <CardHeader>
            <CardTitle>Add your education</CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Education (optional)</Label>
            <Input
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              placeholder="e.g. BSc in Computer Science"
            />
          </CardContent>
        </>
      ),
    },
    {
      label: 'Languages',
      content: (
        <>
          <CardHeader>
            <CardTitle>Tell us which languages you speak</CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Add a language</Label>
            <div className="flex gap-2 mb-2">
              <Input placeholder="Language" id="lang" className="w-1/2" />
              <select id="level" className="w-1/2">
                <option value="">Proficiency</option>
                <option value="Basic">Basic</option>
                <option value="Conversational">Conversational</option>
                <option value="Fluent">Fluent</option>
                <option value="Native or Bilingual">Native or Bilingual</option>
              </select>
              <Button
                type="button"
                onClick={() => {
                  const lang = (
                    document.getElementById('lang') as HTMLInputElement
                  ).value;
                  const level = (
                    document.getElementById('level') as HTMLSelectElement
                  ).value;
                  if (
                    lang &&
                    level &&
                    !languages.some((l) => l.lang === lang)
                  ) {
                    setLanguages([...languages, { lang, level }]);
                    (
                      document.getElementById('lang') as HTMLInputElement
                    ).value = '';
                    (
                      document.getElementById('level') as HTMLSelectElement
                    ).value = '';
                  }
                }}
              >
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {languages.map((l, i) => (
                <Badge
                  key={i}
                  className="cursor-pointer"
                  onClick={() =>
                    setLanguages(languages.filter((_, idx) => idx !== i))
                  }
                >
                  {l.lang} ({l.level}) &times;
                </Badge>
              ))}
            </div>
          </CardContent>
        </>
      ),
    },
    {
      label: 'Bio',
      content: (
        <>
          <CardHeader>
            <CardTitle>Write a bio to tell the world about yourself</CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Overview (min 100 characters)</Label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell clients what you do best, your experience, and why they should hire you."
              className="w-full min-h-[120px] p-3 border border-gray-300 rounded-md"
            />
            {bio.length < 100 && (
              <div className="text-red-500 text-sm">
                Too short. An effective overview needs to be at least 100
                characters.
              </div>
            )}
          </CardContent>
        </>
      ),
    },
    {
      label: 'Hourly Rate',
      content: (
        <>
          <CardHeader>
            <CardTitle>Set your hourly rate</CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Hourly rate ($/hr)</Label>
            <Input
              type="number"
              min="1"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
            {rate && !isNaN(Number(rate)) && Number(rate) > 0 && (
              <div className="mt-2 text-sm text-muted-foreground">
                Service fee: ${(Number(rate) * 0.1).toFixed(2)}
                <br />
                You'll get: ${(Number(rate) * 0.9).toFixed(2)} /hr
              </div>
            )}
          </CardContent>
        </>
      ),
    },
    {
      label: 'Photo & Location',
      content: (
        <>
          <CardHeader>
            <CardTitle>Add your photo and location</CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Photo</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            />
            <Label>Date of Birth</Label>
            <Input
              type="date"
              value={location.dob}
              onChange={(e) =>
                setLocation({ ...location, dob: e.target.value })
              }
            />
            <Label>Country</Label>
            <Input
              value={location.country}
              onChange={(e) =>
                setLocation({ ...location, country: e.target.value })
              }
            />
            <Label>Street address</Label>
            <Input
              value={location.address}
              onChange={(e) =>
                setLocation({ ...location, address: e.target.value })
              }
            />
            <Label>City</Label>
            <Input
              value={location.city}
              onChange={(e) =>
                setLocation({ ...location, city: e.target.value })
              }
            />
            <Label>State/Province</Label>
            <Input
              value={location.state}
              onChange={(e) =>
                setLocation({ ...location, state: e.target.value })
              }
            />
            <Label>ZIP/Postal code</Label>
            <Input
              value={location.zip}
              onChange={(e) =>
                setLocation({ ...location, zip: e.target.value })
              }
            />
            <Label>Phone</Label>
            <Input
              value={location.phone}
              onChange={(e) =>
                setLocation({ ...location, phone: e.target.value })
              }
            />
          </CardContent>
        </>
      ),
    },
    {
      label: 'Review',
      content: (
        <>
          <CardHeader>
            <CardTitle>Preview Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <strong>Category:</strong> {category}
              <br />
              <strong>Specialties:</strong> {specialties.join(', ')}
              <br />
              <strong>Skills:</strong> {skills.join(', ')}
              <br />
              <strong>Title:</strong> {title}
              <br />
              <strong>Education:</strong> {education}
              <br />
              <strong>Languages:</strong>{' '}
              {languages.map((l) => `${l.lang} (${l.level})`).join(', ')}
              <br />
              <strong>Bio:</strong> {bio}
              <br />
              <strong>Rate:</strong> ${rate}/hr
              <br />
              <strong>Location:</strong> {location.country}, {location.city},{' '}
              {location.address}, {location.state}, {location.zip},{' '}
              {location.phone}, DOB: {location.dob}
              <br />
              <strong>Photo:</strong> {photo ? photo.name : 'Not uploaded'}
            </div>
          </CardContent>
        </>
      ),
    },
  ];

  // Navigation button labels
  const nextButtonLabels = [
    '', // index 0 unused
    'Next: Skills',
    'Next: Profile Title',
    'Next: Education',
    'Next: Languages',
    'Next: Bio',
    'Next: Hourly Rate',
    'Next: Photo & Location',
    'Submit Profile',
  ];

  // Handle submit (replace with your API call)
  const handleSubmit = async () => {
    setAlert(null);
    try {
      // TODO: API call to submit profile
      setAlert({
        type: 'success',
        title: 'Profile Created!',
        message: 'Your profile has been created successfully.',
      });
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
          <span className="text-sm font-medium mr-2">{step}/9</span>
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
