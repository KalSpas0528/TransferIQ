'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, X, ThumbsUp, ThumbsDown, Save } from 'lucide-react';
import {
  getSavedSchool,
  updateSchoolNotes,
  updateSchoolProsCons,
  updateSchoolData,
} from '@/lib/storage';
import type { SavedSchool } from '@/lib/types';

interface NotesEditorProps {
  /**
   * Identifier of the saved school. This is the same slug used
   * throughout the app and corresponds to ``SavedSchool.schoolId``. It
   * may contain non‑numeric characters; therefore it is typed as a
   * string rather than a number. Passing a number here could lead
   * to mismatches when comparing against stored IDs.
   */
  schoolId: string;
  onUpdate?: () => void;
}

export function NotesEditor({ schoolId, onUpdate }: NotesEditorProps) {
  const [savedSchool, setSavedSchool] = useState<SavedSchool | null>(null);
  const [notes, setNotes] = useState('');
  const [pros, setPros] = useState<string[]>([]);
  const [cons, setCons] = useState<string[]>([]);
  const [newPro, setNewPro] = useState('');
  const [newCon, setNewCon] = useState('');
  const [transferRate, setTransferRate] = useState('');
  const [creditPolicy, setCreditPolicy] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    const school = getSavedSchool(schoolId);
    if (school) {
      setSavedSchool(school);
      setNotes(school.notes);
      setPros(school.pros);
      setCons(school.cons);
      // Populate the transfer rate and credit policy from the stored school
      // data. We coerce undefined/null to an empty string for editing.
      const tr = school.school.transferAcceptanceRate;
      setTransferRate(tr != null ? String(tr) : '');
      setCreditPolicy(school.school.articulationNotes || '');
    }
  }, [schoolId]);

  const handleSave = () => {
    if (!savedSchool) return;
    // Persist notes and pros/cons
    updateSchoolNotes(schoolId, notes);
    updateSchoolProsCons(schoolId, pros, cons);
    // Parse the user‑entered transfer acceptance rate. Accept values
    // like "25" or "25%". If parsing fails, store null to indicate
    // that the value is unknown.
    let parsedRate: number | null = null;
    const rateString = transferRate.trim();
    if (rateString) {
      const match = rateString.match(/([0-9]+(\.[0-9]+)?)/);
      if (match) {
        parsedRate = parseFloat(match[1]);
      }
    }
    // Update the underlying School data with the custom values
    updateSchoolData(schoolId, {
      transferAcceptanceRate: parsedRate,
      articulationNotes: creditPolicy,
    });
    setHasChanges(false);
    onUpdate?.();
  };

  const addPro = () => {
    if (newPro.trim()) {
      setPros([...pros, newPro.trim()]);
      setNewPro('');
      setHasChanges(true);
    }
  };

  const addCon = () => {
    if (newCon.trim()) {
      setCons([...cons, newCon.trim()]);
      setNewCon('');
      setHasChanges(true);
    }
  };

  const removePro = (index: number) => {
    setPros(pros.filter((_, i) => i !== index));
    setHasChanges(true);
  };

  const removeCon = (index: number) => {
    setCons(cons.filter((_, i) => i !== index));
    setHasChanges(true);
  };

  if (!savedSchool) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Save this school to add notes and track your research.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Transfer-Specific Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transfer-Specific Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">
              Transfer Acceptance Rate (if known)
            </label>
            <Input
              placeholder="e.g., 25% or Unknown"
              value={transferRate}
              onChange={(e) => {
                setTransferRate(e.target.value);
                setHasChanges(true);
              }}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Research this on the school&apos;s website or Common Data Set
            </p>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">
              Credit Transfer Policy
            </label>
            <Textarea
              placeholder="Notes about how credits transfer, articulation agreements, etc."
              value={creditPolicy}
              onChange={(e) => {
                setCreditPolicy(e.target.value);
                setHasChanges(true);
              }}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Pros & Cons */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ThumbsUp className="h-4 w-4 text-emerald-600" />
              Pros
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pros.map((pro, index) => (
              <div key={index} className="flex items-center gap-2 rounded-md bg-emerald-50 p-2 text-sm dark:bg-emerald-950/30">
                <span className="flex-1">{pro}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => removePro(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
            <div className="flex gap-2">
              <Input
                placeholder="Add a pro..."
                value={newPro}
                onChange={(e) => setNewPro(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addPro()}
                className="flex-1"
              />
              <Button size="icon" variant="outline" onClick={addPro}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ThumbsDown className="h-4 w-4 text-red-600" />
              Cons
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {cons.map((con, index) => (
              <div key={index} className="flex items-center gap-2 rounded-md bg-red-50 p-2 text-sm dark:bg-red-950/30">
                <span className="flex-1">{con}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => removeCon(index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
            <div className="flex gap-2">
              <Input
                placeholder="Add a con..."
                value={newCon}
                onChange={(e) => setNewCon(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCon()}
                className="flex-1"
              />
              <Button size="icon" variant="outline" onClick={addCon}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* General Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Personal Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Your thoughts, research findings, questions to ask..."
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setHasChanges(true);
            }}
            rows={6}
          />
        </CardContent>
      </Card>

      {/* Save Button */}
      {hasChanges && (
        <div className="flex justify-end">
          <Button onClick={handleSave} className="gap-2">
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        </div>
      )}
    </div>
  );
}
