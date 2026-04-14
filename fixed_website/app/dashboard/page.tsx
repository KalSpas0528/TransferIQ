'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/header';
import { ProgressTracker } from '@/components/progress-tracker';
import { PriorityWeightsEditor } from '@/components/priority-weights';
import { getSavedSchools, removeSavedSchool, exportData, importData, clearAllData, getPriorityWeights, getUserProfile } from '@/lib/storage';
import { calculateScore, getScoreColor } from '@/lib/scoring';
import type { SavedSchool, PriorityWeights, UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  LayoutDashboard,
  Calendar,
  Download,
  Upload,
  Trash2,
  Clock,
  School,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [savedSchools, setSavedSchools] = useState<SavedSchool[]>([]);
  const [weights, setWeights] = useState<PriorityWeights | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setSavedSchools(getSavedSchools());
    setWeights(getPriorityWeights());
    setProfile(getUserProfile());
  }, [refreshKey]);

  const refresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleExport = useCallback(() => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transfer-compare-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (importData(content)) {
          refresh();
        } else {
          alert('Invalid backup file');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [refresh]);

  const handleClearAll = useCallback(() => {
    clearAllData();
    refresh();
  }, [refresh]);

  if (!isClient || !weights || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="mx-auto max-w-6xl px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 w-48 rounded bg-muted mb-4" />
            <div className="h-4 w-64 rounded bg-muted" />
          </div>
        </main>
      </div>
    );
  }

  // Sort schools by deadline (soonest first), then by status
  const sortedSchools = [...savedSchools].sort((a, b) => {
    if (a.deadline && b.deadline) {
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return 0;
  });

  // Get upcoming deadlines (next 14 days)
  const upcomingDeadlines = sortedSchools.filter((s) => {
    if (!s.deadline) return false;
    const daysUntil = Math.ceil((new Date(s.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysUntil >= 0 && daysUntil <= 14;
  });

  // Stats
  const stats = {
    total: savedSchools.length,
    accepted: savedSchools.filter((s) => s.applicationStatus === 'accepted').length,
    submitted: savedSchools.filter((s) => s.applicationStatus === 'submitted').length,
    rejected: savedSchools.filter((s) => s.applicationStatus === 'rejected').length,
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Your Dashboard</h1>
            <p className="text-muted-foreground">
              Track your college applications and research
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={handleExport} className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
            <Button variant="outline" size="sm" onClick={handleImport} className="gap-2">
              <Upload className="h-4 w-4" />
              Import
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 text-destructive hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                  Clear All
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear all data?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete all your saved schools, notes, and preferences. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearAll} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete Everything
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {savedSchools.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
                <LayoutDashboard className="h-8 w-8 text-muted-foreground" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">No saved schools yet</h2>
              <p className="mt-2 max-w-md text-muted-foreground">
                Add schools to track your applications, add notes, and compare your options.
              </p>
              <Button asChild className="mt-6">
                <Link href="/">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Schools
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <School className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.total}</p>
                    <p className="text-sm text-muted-foreground">Schools Tracked</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
                    <Clock className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.submitted}</p>
                    <p className="text-sm text-muted-foreground">Submitted</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.accepted}</p>
                    <p className="text-sm text-muted-foreground">Accepted</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                    <XCircle className="h-5 w-5 text-red-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.rejected}</p>
                    <p className="text-sm text-muted-foreground">Rejected</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Deadlines Alert */}
            {upcomingDeadlines.length > 0 && (
              <Card className="mb-8 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base text-amber-800 dark:text-amber-200">
                    <AlertCircle className="h-5 w-5" />
                    Upcoming Deadlines
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {upcomingDeadlines.map((school) => {
                      const daysUntil = Math.ceil(
                        (new Date(school.deadline!).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                      );
                      return (
                        <li key={school.schoolId} className="flex items-center justify-between">
                          <Link
                            href={`/schools/${school.schoolId}`}
                            className="text-sm font-medium text-amber-900 hover:underline dark:text-amber-100"
                          >
                            {school.school.name}
                          </Link>
                          <Badge
                            variant="outline"
                            className={
                              daysUntil <= 3
                                ? 'border-red-300 bg-red-100 text-red-700'
                                : 'border-amber-300 bg-amber-100 text-amber-700'
                            }
                          >
                            {daysUntil === 0 ? 'Today!' : `${daysUntil} days`}
                          </Badge>
                        </li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Main Content */}
            <Tabs defaultValue="schools" className="space-y-6">
              <TabsList>
                <TabsTrigger value="schools" className="gap-2">
                  <Calendar className="h-4 w-4" />
                  Application Tracker
                </TabsTrigger>
                <TabsTrigger value="rankings">
                  Your Rankings
                </TabsTrigger>
              </TabsList>

              <TabsContent value="schools">
                <div className="grid gap-4 lg:grid-cols-2">
                  {sortedSchools.map((school) => (
                    <ProgressTracker
                      key={school.schoolId}
                      schoolId={school.schoolId}
                      onUpdate={refresh}
                    />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="rankings">
                <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
                  {/* Rankings List */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Schools Ranked by Your Priorities</CardTitle>
                      <CardDescription>
                        Adjust your priority weights to see how rankings change
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {[...savedSchools]
                          .map((s) => ({
                            ...s,
                            score: calculateScore(s.school, weights, profile),
                          }))
                          .sort((a, b) => b.score - a.score)
                          .map((school, index) => (
                            <div
                              key={school.schoolId}
                              className="flex items-center gap-4 rounded-lg border border-border p-3"
                            >
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-sm font-bold">
                                {index + 1}
                              </div>
                              <div className="flex-1 min-w-0">
                                <Link
                                  href={`/schools/${school.schoolId}`}
                                  className="block truncate font-medium hover:text-primary transition-colors"
                                >
                                  {school.school.name}
                                </Link>
                                <p className="text-sm text-muted-foreground truncate">
                                  {school.school.city}, {school.school.state}
                                </p>
                              </div>
                              <div
                                className={`text-2xl font-bold ${getScoreColor(school.score)}`}
                              >
                                {school.score}
                              </div>
                            </div>
                          ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Weights Editor */}
                  <div className="lg:sticky lg:top-24 lg:h-fit">
                    <PriorityWeightsEditor
                      onChange={(newWeights) => setWeights(newWeights)}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </>
        )}

        {/* Data Attribution */}
        <footer className="mt-16 border-t border-border pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            All data is self-curated from official sources. 
            Use Export to back up your research.
          </p>
        </footer>
      </main>
    </div>
  );
}
