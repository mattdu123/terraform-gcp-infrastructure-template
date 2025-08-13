'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@/components/ui/shadcn/popover';
import { Input } from '@/components/ui/shadcn/input';
import { Button } from '@/components/ui/shadcn/button';
import { ChevronDown, SearchIcon } from 'lucide-react';

const categories = ['Talent', 'Projects'];

export function SearchWithCategoryDropdown() {
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleSearch = () => {
    if (!searchQuery.trim()) return;

    const category = selectedCategory.toLowerCase();
    const query = encodeURIComponent(searchQuery.trim());

    // Navigate to the appropriate search URL based on category
    if (category === 'talent') {
      router.push(`/worker/search/${category}/?nbs=1&q=${query}`);
    } else if (category === 'projects') {
      router.push(`/worker/search/${category}/?nbs=1&q=${query}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setOpen(false);
    // Focus back to input after category change
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  return (
    <div className="flex items-center max-w-md w-full mx-4 rounded-full border border-gray-300 bg-white">
      <div className="relative flex-1">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        <Input
          ref={inputRef}
          type="text"
          placeholder={`Search ${selectedCategory.toLowerCase()}`}
          className="w-full pl-10 pr-3 py-2 rounded-full border-0 focus:ring-0 bg-white text-sm"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            className="flex items-center px-4 py-2 rounded-l-full text-gray-700 hover:bg-gray-100 focus:outline-none"
            onClick={() => setOpen(!open)}
            type="button"
          >
            {selectedCategory}
            <ChevronDown className="ml-2 w-4 h-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-32 p-0 mt-2">
          <ul>
            {categories.map((cat) => (
              <li
                key={cat}
                className={`px-4 py-2 hover:bg-gray-100 cursor-pointer ${
                  cat === selectedCategory ? 'font-semibold' : ''
                }`}
                onMouseDown={() => handleCategoryChange(cat)}
              >
                {cat}
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  );
}
