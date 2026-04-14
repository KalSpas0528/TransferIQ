'use client';

import { useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, X } from 'lucide-react';
import { US_STATES } from '@/lib/api';

interface SchoolSearchProps {
  onSearch: (query: string, state: string) => void;
  isLoading?: boolean;
}

export function SchoolSearch({ onSearch, isLoading }: SchoolSearchProps) {
  const [query, setQuery] = useState('');
  const [state, setState] = useState('');

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query, state);
  }, [query, state, onSearch]);

  const handleClear = useCallback(() => {
    setQuery('');
    setState('');
    onSearch('', '');
  }, [onSearch]);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search colleges by name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>
      
      <Select value={state} onValueChange={setState}>
        <SelectTrigger className="w-full sm:w-48">
          <SelectValue placeholder="All States" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All States</SelectItem>
          {US_STATES.map((s) => (
            <SelectItem key={s.code} value={s.code}>
              {s.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="flex gap-2">
        <Button type="submit" disabled={isLoading} className="flex-1 sm:flex-none">
          {isLoading ? 'Searching...' : 'Search'}
        </Button>
        {(query || state) && (
          <Button type="button" variant="outline" onClick={handleClear}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </form>
  );
}
