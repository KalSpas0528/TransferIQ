'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { getSavedSchool, updateApplicationStatus, updateDeadline, updateMaterials } from '@/lib/storage';
import type { SavedSchool, ApplicationStatus, MaterialItem } from '@/lib/types';
import { Calendar, Plus, X, Clock } from 'lucide-react';
import Link from 'next/link';

interface ProgressTrackerProps {
  schoolId: string;
  onUpdate?: () => void;
}

const statusOptions: { value: ApplicationStatus; label: string; color: string }[] = [
  { value: 'researching', label: 'Researching', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
  { value: 'interested', label: 'Interested', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300' },
  { value: 'preparing', label: 'Preparing Application', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' },
  { value: 'submitted', label: 'Submitted', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300' },
  { value: 'waitlisted', label: 'Waitlisted', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300' },
  { value: 'accepted', label: 'Accepted', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' },
  { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' },
  { value: 'committed', label: 'Committed', color: 'bg-primary/10 text-primary' },
];

export function ProgressTracker({ schoolId, onUpdate }: ProgressTrackerProps) {
  const [savedSchool, setSavedSchool] = useState<SavedSchool | null>(null);
  const [newMaterial, setNewMaterial] = useState('');

  useEffect(() => {
    setSavedSchool(getSavedSchool(schoolId));
  }, [schoolId]);

  if (!savedSchool) return null;

  const handleStatusChange = (status: ApplicationStatus) => {
    updateApplicationStatus(schoolId, status);
    setSavedSchool({ ...savedSchool, applicationStatus: status });
    onUpdate?.();
  };

  const handleDeadlineChange = (deadline: string) => {
    updateDeadline(schoolId, deadline || null);
    setSavedSchool({ ...savedSchool, deadline: deadline || null });
    onUpdate?.();
  };

  const handleMaterialToggle = (materialId: string) => {
    const updatedMaterials = savedSchool.materials.map((m) =>
      m.id === materialId ? { ...m, completed: !m.completed } : m
    );
    updateMaterials(schoolId, updatedMaterials);
    setSavedSchool({ ...savedSchool, materials: updatedMaterials });
    onUpdate?.();
  };

  const handleAddMaterial = () => {
    if (!newMaterial.trim()) return;
    const newItem: MaterialItem = {
      id: Date.now().toString(),
      name: newMaterial.trim(),
      completed: false,
    };
    const updatedMaterials = [...savedSchool.materials, newItem];
    updateMaterials(schoolId, updatedMaterials);
    setSavedSchool({ ...savedSchool, materials: updatedMaterials });
    setNewMaterial('');
    onUpdate?.();
  };

  const handleRemoveMaterial = (materialId: string) => {
    const updatedMaterials = savedSchool.materials.filter((m) => m.id !== materialId);
    updateMaterials(schoolId, updatedMaterials);
    setSavedSchool({ ...savedSchool, materials: updatedMaterials });
    onUpdate?.();
  };

  const currentStatus = statusOptions.find((s) => s.value === savedSchool.applicationStatus);
  const completedMaterials = savedSchool.materials.filter((m) => m.completed).length;
  const totalMaterials = savedSchool.materials.length;

  // Calculate days until deadline
  const daysUntilDeadline = savedSchool.deadline
    ? Math.ceil((new Date(savedSchool.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Link href={`/schools/${schoolId}`}>
            <CardTitle className="text-base hover:text-primary transition-colors">
              {savedSchool.school.name}
            </CardTitle>
          </Link>
          <Badge className={currentStatus?.color}>
            {currentStatus?.label}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {savedSchool.school.city}, {savedSchool.school.state}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status Select */}
        <div>
          <label className="mb-2 block text-sm font-medium">Application Status</label>
          <Select
            value={savedSchool.applicationStatus}
            onValueChange={(value) => handleStatusChange(value as ApplicationStatus)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Deadline */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-medium">
            <Calendar className="h-4 w-4" />
            Application Deadline
          </label>
          <Input
            type="date"
            value={savedSchool.deadline || ''}
            onChange={(e) => handleDeadlineChange(e.target.value)}
          />
          {daysUntilDeadline !== null && (
            <p
              className={`mt-1 flex items-center gap-1 text-sm ${
                daysUntilDeadline < 0
                  ? 'text-red-600'
                  : daysUntilDeadline <= 7
                  ? 'text-amber-600'
                  : 'text-muted-foreground'
              }`}
            >
              <Clock className="h-3 w-3" />
              {daysUntilDeadline < 0
                ? `${Math.abs(daysUntilDeadline)} days overdue`
                : daysUntilDeadline === 0
                ? 'Due today!'
                : `${daysUntilDeadline} days remaining`}
            </p>
          )}
        </div>

        {/* Materials Checklist */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium">Materials Checklist</label>
            <span className="text-xs text-muted-foreground">
              {completedMaterials}/{totalMaterials} complete
            </span>
          </div>
          <div className="space-y-2">
            {savedSchool.materials.map((material) => (
              <div
                key={material.id}
                className="flex items-center gap-2 rounded-md border border-border p-2"
              >
                <Checkbox
                  id={material.id}
                  checked={material.completed}
                  onCheckedChange={() => handleMaterialToggle(material.id)}
                />
                <label
                  htmlFor={material.id}
                  className={`flex-1 text-sm ${material.completed ? 'text-muted-foreground line-through' : ''}`}
                >
                  {material.name}
                </label>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => handleRemoveMaterial(material.id)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <Input
              placeholder="Add material..."
              value={newMaterial}
              onChange={(e) => setNewMaterial(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddMaterial()}
              className="flex-1"
            />
            <Button size="icon" variant="outline" onClick={handleAddMaterial}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
