'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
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
import { Textarea } from '@/components/ui/shadcn/textarea';
import {
  Select,
  SelectContent,
  SelectValue,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/shadcn/select';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/shadcn/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/shadcn/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import { apiClient } from '@/lib/api/client';

export function CreateWorkerProfileContainer({ userId }: { userId: string }) {
  const router = useRouter();
  // Step state
  const [step, setStep] = useState(1);

  // Form states
  const [category, setCategory] = useState<string[]>([]);
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [title, setTitle] = useState('');
  const [education, setEducation] = useState('');
  const [languages, setLanguages] = useState<{ name: string; level: string }[]>(
    []
  );
  const [langInput, setLangInput] = useState('');
  const [langLevel, setLangLevel] = useState('');
  const [openLanguageCombobox, setOpenLanguageCombobox] = useState(false);
  const [bio, setBio] = useState('');
  const [rate, setRate] = useState<string>('');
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

  // Add this after the useState for skillInput
  const suggestedSkills = [
    'Artificial Intelligence',
    'Integral Calculus',
    'Mobile App',
    'International Development',
    'Product Development',
    'Web Application',
    'Web Development',
    // Add more as needed
  ];

  // Available languages for selection (most common languages)
  const availableLanguages = [
    'ENGLISH',
    'SPANISH',
    'FRENCH',
    'GERMAN',
    'ITALIAN',
    'PORTUGUESE',
    'RUSSIAN',
    'CHINESE',
    'JAPANESE',
  ];

  const filteredSuggestions = skillInput.trim()
    ? suggestedSkills.filter(
        (s) =>
          s.toLowerCase().includes(skillInput.trim().toLowerCase()) &&
          !skills.includes(s)
      )
    : suggestedSkills.filter((s) => !skills.includes(s));

  // Helper function to add a language
  const handleAddLanguage = () => {
    if (
      langInput.trim() &&
      langLevel &&
      !languages.some(
        (l) => l.name.toLowerCase() === langInput.trim().toLowerCase()
      )
    ) {
      setLanguages([
        ...languages,
        { name: langInput.trim(), level: langLevel },
      ]);
      setLangInput('');
      setLangLevel('');
      setOpenLanguageCombobox(false);
    }
  };

  // Validation for each step
  const isStepValid = (currentStep: number): boolean => {
    switch (currentStep) {
      case 1:
        return category.length > 0 && specialties.length > 0;
      case 2:
        return skills.length > 0;
      case 3:
        return !!title;
      case 4:
        return true; // Experience is optional
      case 5:
        return true; // Education is optional
      case 6:
        return languages.length > 0;
      case 7:
        return bio.length >= 100;
      case 8:
        return !!rate && !isNaN(Number(rate)) && Number(rate) >= 1;
      case 9:
        return (
          !!location.dob &&
          !!location.country &&
          !!location.city &&
          !!location.address &&
          !!location.state &&
          !!location.zip &&
          !!location.phone
        );
      case 10:
        return true; // review step
      default:
        return true;
    }
  };

  // Define specialties for each category
  const categorySpecialties: Record<string, string[]> = {
    'Data Science & Analytics': [
      'Machine Learning',
      'Data Visualization',
      'Statistical Analysis',
      'Big Data',
      'Data Engineering',
      'Deep Learning',
      'Natural Language Processing',
      'Computer Vision',
      'Data Mining',
      'Business Intelligence',
      'Predictive Analytics',
      'AI Apps & Integration',
    ],
    'Web, Mobile & Software Dev': [
      'AI Apps & Integration',
      'Web Development',
      'Mobile Development',
      'Desktop Application Development',
      'Scripts & Utilities',
      'QA Testing',
      'Product Management & Scrum',
      'Blockchain, NFT & Cryptocurrency',
    ],
    // Add other categories and their specialties as needed
  };

  // Step content
  const steps = [
    {
      label: 'Category & Specialties',
      content: (
        <>
          <CardHeader>
            <CardTitle>
              Great, so what kind of work are you here to do?
            </CardTitle>
            <div className="text-muted-foreground text-sm">
              Don't worry, you can change these choices later on.
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-8">
              {/* Category List */}
              <div className="flex-1">
                <Label className="mb-2 block">Select categories (1-3)</Label>
                <div className="flex flex-col gap-2">
                  {Object.keys(categorySpecialties).map((cat) => (
                    <label
                      key={cat}
                      className={`flex items-center gap-2 cursor-pointer px-3 py-2 rounded border ${category.includes(cat) ? 'border-green-600 bg-green-50 text-green-800 font-semibold' : 'border-gray-200 bg-white'}`}
                    >
                      <input
                        type="checkbox"
                        checked={category.includes(cat)}
                        onChange={() => {
                          if (category.includes(cat)) {
                            setCategory(category.filter((c) => c !== cat));
                            // Remove specialties from this category
                            setSpecialties(
                              specialties.filter(
                                (s) => !categorySpecialties[cat].includes(s)
                              )
                            );
                          } else if (category.length < 3) {
                            setCategory([...category, cat]);
                          }
                        }}
                        disabled={
                          !category.includes(cat) && category.length >= 3
                        }
                        className="mr-2"
                      />
                      <span className="flex-1">{cat}</span>
                      {category.includes(cat) && (
                        <span className="text-green-700 font-semibold">
                          (
                          {
                            specialties.filter((s) =>
                              categorySpecialties[cat].includes(s)
                            ).length
                          }
                          )
                        </span>
                      )}
                    </label>
                  ))}
                </div>
                {category.length > 0 && (
                  <button
                    type="button"
                    className="mt-2 text-green-700 font-medium flex items-center gap-1 hover:underline"
                    onClick={() => {
                      setCategory([]);
                      setSpecialties([]);
                    }}
                  >
                    <span className="text-lg">✕</span> Clear all categories
                  </button>
                )}
                <div className="mt-2 text-xs text-muted-foreground">
                  {category.length === 0 && (
                    <span>Select at least 1 category.</span>
                  )}
                  {category.length > 3 && (
                    <span className="text-red-500">
                      You can select up to 3 categories.
                    </span>
                  )}
                </div>
              </div>
              {/* Specialties List */}
              <div className="flex-1">
                <Label className="mb-2 block">
                  Now, select 1 to 3 specialties
                </Label>
                <div className="flex flex-col gap-4">
                  {category.length > 0 ? (
                    category.map((cat) => (
                      <div
                        key={cat}
                        className="border-l-2 border-green-200 pl-3"
                      >
                        <div className="text-sm font-medium text-gray-700 mb-2">
                          {cat} Specialties
                        </div>
                        <div className="flex flex-col gap-1">
                          {(categorySpecialties[cat] || []).map((s) => (
                            <label
                              key={s}
                              className={`flex items-center gap-2 cursor-pointer px-2 py-1 rounded ${specialties.includes(s) ? 'bg-green-100' : ''}`}
                            >
                              <input
                                type="checkbox"
                                checked={specialties.includes(s)}
                                onChange={() => {
                                  if (specialties.includes(s)) {
                                    setSpecialties(
                                      specialties.filter((sp) => sp !== s)
                                    );
                                  } else if (specialties.length < 3) {
                                    setSpecialties([...specialties, s]);
                                  }
                                }}
                                disabled={
                                  !specialties.includes(s) &&
                                  specialties.length >= 3
                                }
                              />
                              <span>{s}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-muted-foreground text-sm">
                      Select at least one category to see available specialties.
                    </div>
                  )}
                </div>
                {specialties.length > 0 && (
                  <button
                    type="button"
                    className="mt-2 text-green-700 font-medium flex items-center gap-1 hover:underline"
                    onClick={() => setSpecialties([])}
                  >
                    <span className="text-lg">✕</span> Clear selections
                  </button>
                )}
                <div className="mt-2 text-xs text-muted-foreground">
                  {specialties.length === 0 && (
                    <span>Select at least 1 specialty.</span>
                  )}
                  {specialties.length > 3 && (
                    <span className="text-red-500">
                      You can select up to 3 specialties.
                    </span>
                  )}
                </div>
              </div>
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
              value={skillInput || ''}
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
            {/* Suggested skills section */}
            <div className="mb-4">
              <Label className="block mb-1">Suggested skills</Label>
              <div className="flex flex-wrap gap-2">
                {filteredSuggestions.length > 0 ? (
                  filteredSuggestions.map((s, i) => (
                    <Badge
                      key={i}
                      className="cursor-pointer"
                      variant="outline"
                      onClick={() => {
                        if (!skills.includes(s) && skills.length < 15) {
                          setSkills([...skills, s]);
                          setSkillInput('');
                        }
                      }}
                    >
                      + {s}
                    </Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground text-xs">
                    No suggestions
                  </span>
                )}
              </div>
            </div>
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
              value={title || ''}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Full stack and AI engineer"
            />
          </CardContent>
        </>
      ),
    },
    // Add Experience step before Education
    {
      label: 'Experience',
      content: (
        <>
          <CardHeader>
            <CardTitle>
              If you have relevant work experience, add it here.
            </CardTitle>
            <div className="text-muted-foreground text-sm">
              Freelancers who add their experience are twice as likely to win
              work. But if you're just starting out, you can still create a
              great profile. Just head on to the next page.
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center min-h-[200px]">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center w-full max-w-md cursor-pointer hover:border-green-500 transition">
                <span className="text-4xl text-green-600 mb-2">+</span>
                <span className="text-lg font-medium text-gray-700">
                  Add experience
                </span>
              </div>
            </div>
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
              value={education || ''}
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
            <div className="flex gap-2 mb-4">
              <Popover
                open={openLanguageCombobox}
                onOpenChange={setOpenLanguageCombobox}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openLanguageCombobox}
                    className="flex-1 justify-between"
                  >
                    {langInput || 'Search language...'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Search language..." />
                    <CommandList>
                      <CommandEmpty>No language found.</CommandEmpty>
                      <CommandGroup>
                        {availableLanguages
                          .filter(
                            (lang) => !languages.some((l) => l.name === lang)
                          )
                          .map((language) => (
                            <CommandItem
                              key={language}
                              value={language || ''}
                              onSelect={(currentValue) => {
                                setLangInput(currentValue);
                                setOpenLanguageCombobox(false);
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${
                                  langInput === language
                                    ? 'opacity-100'
                                    : 'opacity-0'
                                }`}
                              />
                              {language}
                            </CommandItem>
                          ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>

              <Select value={langLevel || ''} onValueChange={setLangLevel}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BASIC">Basic</SelectItem>
                  <SelectItem value="CONVERSATIONAL">Conversational</SelectItem>
                  <SelectItem value="FLUENT">Fluent</SelectItem>
                  <SelectItem value="NATIVE_OR_BILINGUAL">
                    Native or Bilingual
                  </SelectItem>
                </SelectContent>
              </Select>

              <Button
                type="button"
                onClick={handleAddLanguage}
                disabled={!langInput.trim() || !langLevel}
                className="px-6"
              >
                Add
              </Button>
            </div>

            {languages.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Your languages</Label>
                <div className="flex flex-wrap gap-2">
                  {languages.map((l, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors"
                      onClick={() =>
                        setLanguages(languages.filter((_, idx) => idx !== i))
                      }
                    >
                      {l.name} ({l.level})
                      <span className="ml-1 text-xs">×</span>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {languages.length === 0 && (
              <div className="text-sm text-muted-foreground">
                Add at least one language to continue.
              </div>
            )}
          </CardContent>
        </>
      ),
    },
    {
      label: 'Write an Overview',
      content: (
        <>
          <CardHeader>
            <CardTitle>
              Write an overview to tell the world about yourself
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Label>Overview (min 100 characters)</Label>
            <Textarea
              value={bio || ''}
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
              id="hourly-rate"
              type="number"
              min="0"
              value={rate}
              placeholder="Enter your hourly rate"
              onChange={(e) => setRate(e.target.value)}
            />
            {rate && !isNaN(Number(rate)) && Number(rate) >= 1 && (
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
            {/* <Label>Photo</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files?.[0] || null)}
            /> */}
            <Label>Date of Birth</Label>
            <Input
              type="date"
              value={location.dob || ''}
              onChange={(e) =>
                setLocation({ ...location, dob: e.target.value })
              }
            />
            <Label>Country</Label>
            <Input
              value={location.country || ''}
              onChange={(e) =>
                setLocation({ ...location, country: e.target.value })
              }
            />
            <Label>Street address</Label>
            <Input
              value={location.address || ''}
              onChange={(e) =>
                setLocation({ ...location, address: e.target.value })
              }
            />
            <Label>City</Label>
            <Input
              value={location.city || ''}
              onChange={(e) =>
                setLocation({ ...location, city: e.target.value })
              }
            />
            <Label>State/Province</Label>
            <Input
              value={location.state || ''}
              onChange={(e) =>
                setLocation({ ...location, state: e.target.value })
              }
            />
            <Label>ZIP/Postal code</Label>
            <Input
              value={location.zip || ''}
              onChange={(e) =>
                setLocation({ ...location, zip: e.target.value })
              }
            />
            <Label>Phone</Label>
            <Input
              value={location.phone || ''}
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
              <strong>Categories:</strong> {category.join(', ')}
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
              {languages.map((l) => `${l.name} (${l.level})`).join(', ')}
              <br />
              <strong>Bio:</strong> {bio}
              <br />
              <strong>Rate:</strong> ${rate}/hr
              <br />
              <strong>Location:</strong> {location.country}, {location.city},{' '}
              {location.address}, {location.state}, {location.zip},{' '}
              {location.phone}, DOB: {location.dob}
              <br />
            </div>
          </CardContent>
        </>
      ),
    },
  ];

  // Update navigation button labels (add Experience step)
  const nextButtonLabels = [
    '', // index 0 unused
    'Next: Skills',
    'Next: Profile Title',
    'Next: Experience',
    'Next: Education',
    'Next: Languages',
    'Next: Write an Overview',
    'Next: Hourly Rate',
    'Next: Photo & Location',
    'Review Profile',
    'Submit Profile',
  ];

  // Handle submit (replace with your API call)
  const handleSubmit = async () => {
    setAlert(null);
    try {
      const response = await apiClient.post(`users/workers/${userId}`, {
        title,
        overview: bio,
        skills,
        category,
        speciality: specialties,
        education,
        languages,
        hourlyRate: rate,
        country: location.country,
        city: location.city,
        address: location.address,
        state: location.state,
        zipCode: location.zip,
        phone: location.phone,
      });

      if (response.status !== 201 && response.status !== 200) {
        throw new Error('Failed to create profile');
      }

      setAlert({
        type: 'success',
        title: 'Profile Created!',
        message: 'Your profile has been created successfully.',
      });

      // Redirect to best-match route after successful profile creation
      setTimeout(() => {
        router.push('/worker/best-match');
      }, 1500);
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
          <span className="text-sm font-medium mr-2">{step}/10</span>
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
        <div className="flex gap-2">
          {/* Show 'Skip for now' only on Experience (step 4) and Education (step 5) steps */}
          {(step === 4 || step === 5) && (
            <Button
              variant="outline"
              onClick={() => setStep((s) => Math.min(steps.length, s + 1))}
              className="border-green-600 text-green-700 hover:bg-green-50"
            >
              Skip for now
            </Button>
          )}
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
    </div>
  );
}
