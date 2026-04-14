'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/header';
import { ComparisonTable } from '@/components/comparison-table';
import { PriorityWeightsEditor } from '@/components/priority-weights';
import { getComparisonIds, getSavedSchools, removeFromComparison, clearComparison, getPriorityWeights, getUserProfile } from '@/lib/storage';
import type { School, PriorityWeights, UserProfile } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, GitCompare, Star, Check, Minus } from 'lucide-react';
import Link from 'next/link';

export default function ComparePage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [weights, setWeights] = useState<PriorityWeights | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setWeights(getPriorityWeights());
    setProfile(getUserProfile());
    
    const comparisonIds = getComparisonIds();
    const savedSchools = getSavedSchools();
    
    const comparisonSchools = comparisonIds
      .map((id) => savedSchools.find((s) => s.schoolId === id)?.school)
      .filter((s): s is School => s !== undefined);
    
    setSchools(comparisonSchools);
  }, [refreshKey]);

  const handleRemove = useCallback((schoolId: string) => {
    removeFromComparison(schoolId);
    setRefreshKey((k) => k + 1);
  }, []);

  const handleClear = useCallback(() => {
    clearComparison();
    setRefreshKey((k) => k + 1);
  }, []);

  const handleWeightsChange = useCallback((newWeights: PriorityWeights) => {
    setWeights(newWeights);
  }, []);

  if (!isClient || !weights || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="mx-auto max-w-7xl px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 w-48 rounded bg-muted mb-4" />
            <div className="h-4 w-64 rounded bg-muted" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Compare Schools</h1>
            <p className="text-muted-foreground">
              Side-by-side comparison with 30+ metrics
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" asChild className="gap-2">
              <Link href="/">
                <Plus className="h-4 w-4" />
                Add Schools
              </Link>
            </Button>
            {schools.length > 0 && (
              <Button variant="outline" onClick={handleClear} className="gap-2 text-destructive hover:text-destructive">
                <Trash2 className="h-4 w-4" />
                Clear All
              </Button>
            )}
          </div>
        </div>

        {schools.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
                <GitCompare className="h-8 w-8 text-muted-foreground" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">No schools to compare</h2>
              <p className="mt-2 max-w-md text-muted-foreground">
                Add schools to your list and click the &quot;Compare&quot; button to add them here. You can compare up to 4 schools side-by-side.
              </p>
              <Button asChild className="mt-6">
                <Link href="/">Go to Schools</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
            {/* Comparison Table */}
            <div className="overflow-hidden">
              <ComparisonTable
                schools={schools}
                weights={weights}
                profile={profile}
                onRemove={handleRemove}
              />
            </div>

            {/* Priority Weights Sidebar */}
            <div className="xl:sticky xl:top-24 xl:h-fit">
              <PriorityWeightsEditor onChange={handleWeightsChange} />
            </div>
          </div>
        )}

        {/* Legend */}
        {schools.length > 0 && (
          <Card className="mt-6">
            <CardContent className="flex flex-wrap items-center gap-6 p-4">
              <span className="text-sm font-medium text-muted-foreground">Legend:</span>
              <div className="flex items-center gap-2">
                <div className="flex h-5 w-5 items-center justify-center rounded bg-emerald-100 dark:bg-emerald-900/50">
                  <Star className="h-3 w-3 text-emerald-600" />
                </div>
                <span className="text-sm text-muted-foreground">Best in category</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="h-5 w-5 text-emerald-600" />
                <span className="text-sm text-muted-foreground">Has feature</span>
              </div>
              <div className="flex items-center gap-2">
                <Minus className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Missing feature</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">—</span>
                <span className="text-sm text-muted-foreground">No data entered</span>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
