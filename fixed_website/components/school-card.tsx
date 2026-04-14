'use client';

import Link from 'next/link';
import type { School } from '@/lib/types';
import { formatCurrency, formatPercent, formatNumber } from '@/lib/scoring';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, 
  Users, 
  DollarSign, 
  GraduationCap, 
  Bookmark, 
  BookmarkCheck,
  GitCompare,
  ExternalLink
} from 'lucide-react';
import { isSchoolSaved, saveSchool, removeSavedSchool, addToComparison, getComparisonIds, removeFromComparison } from '@/lib/storage';
import { useState, useEffect } from 'react';

interface SchoolCardProps {
  school: School;
  onSaveChange?: () => void;
}

export function SchoolCard({ school, onSaveChange }: SchoolCardProps) {
  const [saved, setSaved] = useState(false);
  const [inComparison, setInComparison] = useState(false);

  useEffect(() => {
    setSaved(isSchoolSaved(school.id));
    setInComparison(getComparisonIds().includes(school.id));
  }, [school.id]);

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (saved) {
      removeSavedSchool(school.id);
      setSaved(false);
    } else {
      saveSchool(school);
      setSaved(true);
    }
    onSaveChange?.();
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inComparison) {
      removeFromComparison(school.id);
      setInComparison(false);
    } else {
      const added = addToComparison(school.id);
      if (added) {
        if (!saved) {
          saveSchool(school);
          setSaved(true);
        }
        setInComparison(true);
      }
    }
    onSaveChange?.();
  };

  return (
    <Card className="group relative transition-shadow hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <Link 
              href={`/schools/${school.id}`}
              className="block"
            >
              <h3 className="truncate text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                {school.name}
              </h3>
            </Link>
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{school.city}, {school.state}</span>
              {/* Display the school type instead of the deprecated ownership field. */}
              <Badge variant="outline" className="ml-1 text-xs">
                {school.type === 'public'
                  ? 'Public'
                  : school.type === 'private-nonprofit'
                  ? 'Private (Nonprofit)'
                  : 'Private (For‑Profit)'}
              </Badge>
            </div>
          </div>
          
          <div className="flex gap-1">
            <Button
              variant={inComparison ? 'default' : 'ghost'}
              size="icon"
              className="h-8 w-8"
              onClick={handleCompare}
              title={inComparison ? 'Remove from comparison' : 'Add to comparison'}
            >
              <GitCompare className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handleSave}
              title={saved ? 'Remove from saved' : 'Save school'}
            >
              {saved ? (
                <BookmarkCheck className="h-4 w-4 text-primary" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {/* Net price metric */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-secondary">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Net Price</p>
              <p className="text-sm font-medium">{formatCurrency(school.avgNetPrice)}</p>
            </div>
          </div>
          
          {/* Graduation/completion rate: use the best available rate (4-year or 6-year) */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-secondary">
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Grad Rate</p>
              <p className="text-sm font-medium">
                {formatPercent(
                  (school.graduationRate4Year ?? school.graduationRate6Year) as number | null
                )}
              </p>
            </div>
          </div>
          
          {/* Student population */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-secondary">
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Students</p>
              <p className="text-sm font-medium">
                {formatNumber(school.studentPopulation as number | null)}
              </p>
            </div>
          </div>
          
          {/* Acceptance rate */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-secondary">
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Accept Rate</p>
              <p className="text-sm font-medium">
                {formatPercent(school.overallAcceptanceRate)}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
