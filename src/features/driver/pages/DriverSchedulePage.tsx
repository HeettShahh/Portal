import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  CalendarX,
  CheckCircle,
  Clock,
  Coffee,
  Edit,
  History,
  Loader2,
  MapPin,
  Package,
  Play,
  Plus,
  Trash2
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../../../components/ui/select';

import { toast } from 'sonner';
import { AnimatedCard, AnimatedSection } from '../../../components/common/AnimatedSection';
import { ScheduledShift, useDriverSchedule } from '../hooks/useDriverSchedule';

type DriverSchedulePageProps = {
  onBack: () => void;
};

export function DriverSchedulePage({ onBack }: DriverSchedulePageProps) {
  // 1. Get Real Data
  const { shifts, addShift, editShift, deleteShift, startShift, endShift, loading } = useDriverSchedule();

  // 2. Local UI State
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newShift, setNewShift] = useState({ date: '', startTime: '', endTime: '', zone: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 3. Filter & Sort Real Data
  const activeShift = shifts.find(s => s.status === 'active');
  
  const upcomingShifts = shifts
    .filter(s => s.status === 'upcoming')
    .sort((a, b) => {
      const timeA = new Date(`${a.date}T${a.startTime}`).getTime();
      const timeB = new Date(`${b.date}T${b.startTime}`).getTime();
      // If time is NaN (invalid), treat it as 0 to prevent list crash
      return (isNaN(timeA) ? 0 : timeA) - (isNaN(timeB) ? 0 : timeB);
    });

  // ✅ FIX: Safe Sorting for Completed Shifts
  const completedShifts = shifts
    .filter(s => s.status === 'completed')
    .sort((a, b) => {
      const timeA = new Date(`${a.date}T${a.startTime}`).getTime();
      const timeB = new Date(`${b.date}T${b.startTime}`).getTime();
      return (isNaN(timeB) ? 0 : timeB) - (isNaN(timeA) ? 0 : timeA);
    });

  // 4. Calculate Real Stats for Header
  const stats = useMemo(() => {
    const totalEarnings = shifts.reduce((acc, s) => acc + (Number(s.estimatedEarnings) || 0), 0);
    const totalShifts = completedShifts.length + upcomingShifts.length + (activeShift ? 1 : 0);
    return {
      totalShifts,
      upcomingCount: upcomingShifts.length,
      completedCount: completedShifts.length,
      totalEarnings
    };
  }, [shifts, upcomingShifts.length, completedShifts.length, activeShift]);

  // 5. Theme-Aware Helpers
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <Badge className="bg-green-600 text-white hover:bg-green-700 border-none">Active Now</Badge>;
      case 'upcoming': return <Badge className="bg-blue-600 text-white hover:bg-blue-700 border-none">Upcoming</Badge>;
      case 'completed': return <Badge variant="secondary">Completed</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'upcoming': return <Clock className="w-5 h-5 text-blue-500" />;
      case 'completed': return <CheckCircle className="w-5 h-5 text-muted-foreground" />;
      default: return <Calendar className="w-5 h-5" />;
    }
  };

  const handleEditClick = (shift: ScheduledShift) => {
    setNewShift({
      date: shift.date,
      startTime: shift.startTime,
      endTime: shift.endTime,
      zone: shift.zone
    });
    setEditingId(shift.id);
    setShowAddModal(true);
  };

  const handleOpenAdd = () => {
    setNewShift({ date: '', startTime: '', endTime: '', zone: '' });
    setEditingId(null);
    setShowAddModal(true);
  };

  const handleAddSubmit = async () => {
    if (!newShift.date || !newShift.startTime || !newShift.endTime || !newShift.zone) {
      toast.error("Please fill in all fields");
      return;
    }

    const now = new Date();

    const selectedStart = new Date(`${newShift.date}T${newShift.startTime}`);
    
    if (selectedStart < now) {
      toast.error("Invalid Time", {
        description: "You cannot schedule a shift in the past."
      });
      return;
    }

    // 3. Prevent End Time before Start Time
    const selectedEnd = new Date(`${newShift.date}T${newShift.endTime}`);
    if (selectedEnd <= selectedStart) {
      toast.error("Invalid Duration", {
        description: "End time must be after start time."
      });
      return;
    }

    setIsSubmitting(true); // Move loading state start here

    try {
      if (editingId) {
        // ✅ EDIT MODE
        await editShift(editingId, {
          date: newShift.date,
          startTime: newShift.startTime,
          endTime: newShift.endTime,
          zone: newShift.zone
        });
      }else {
      // ✅ ADD MODE
        await addShift(newShift);
      }
      
      // Only close modal and reset if successful
      setShowAddModal(false);
      setNewShift({ date: '', startTime: '', endTime: '', zone: '' });
    } catch (error) {
      console.error("Error submitting shift:", error);
      // Optional: toast.error("Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    // Theme-aware container: uses bg-background and text-foreground
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-300">
      
      {/* --- HEADER (Gradient from snippet) --- */}
      <motion.div 
        className="bg-gradient-to-r bg-blue-600 text-white p-6 sticky top-0 z-40 shadow-lg"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={onBack} className="text-white hover:bg-white/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold">My Schedule</h1>
                <p className="text-blue-100">Manage your delivery shifts</p>
              </div>
            </div>
            {/* 'secondary' variant usually maps to white/gray on dark backgrounds in shadcn themes */}
            <Button variant="secondary" className="gap-2 font-bold shadow-md" onClick={() => setShowAddModal(true)}>
              <Plus className="w-4 h-4" /> Add Shift
            </Button>
          </div>
          
          {/* Quick Stats (Glassmorphism style from snippet) */}
          <div className="grid grid-cols-3 gap-4">
             <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white shadow-none">
                <CardContent className="pt-4">
                  <p className="text-sm text-blue-100">Upcoming</p>
                  <p className="text-2xl font-bold">{stats.upcomingCount} Shifts</p>
                </CardContent>
             </Card>
             <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white shadow-none">
                <CardContent className="pt-4">
                  <p className="text-sm text-blue-100">Completed</p>
                  <p className="text-2xl font-bold">{stats.completedCount} Shifts</p>
                </CardContent>
             </Card>
             <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white shadow-none">
                <CardContent className="pt-4">
                  <p className="text-sm text-blue-100">Est. Earnings</p>
                  <p className="text-2xl font-bold">${stats.totalEarnings}</p>
                </CardContent>
             </Card>
          </div>
        </div>
      </motion.div>

      <AnimatedSection className="p-6 max-w-7xl mx-auto space-y-8">
          
          {loading && (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {/* --- SECTION 1: ACTIVE SHIFT --- */}
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                <CheckCircle className="w-5 h-5" /> Current Status
            </h2>
            <AnimatedCard delay={0.1}>
              {activeShift ? (
                // Active Card: High contrast border to signify importance
                <Card className="border-l-4 border-l-green-500 bg-card shadow-lg">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="w-6 h-6" /> Active Shift
                      </CardTitle>
                      {getStatusBadge('active')}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-sm text-muted-foreground">Time</p>
                          <p className="font-medium text-lg">{activeShift.startTime} - {activeShift.endTime}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-primary" />
                        <div>
                          <p className="text-sm text-muted-foreground">Zone</p>
                          <p className="font-medium text-lg">{activeShift.zone}</p>
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="destructive"
                      className="w-full font-bold h-10 text-md shadow-sm mt-4" 
                      onClick={() => endShift(activeShift.id)}
                    >
                      End Shift
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                // Empty State: Styled to blend with background
                <Card className="border-dashed border-2 bg-muted/30">
                  <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="p-3 bg-muted rounded-full mb-3 shadow-sm">
                      <Coffee className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <h3 className="font-bold text-lg">Currently Off-Duty</h3>
                    <p className="text-sm text-muted-foreground">You have no active shift right now.</p>
                  </CardContent>
                </Card>
              )}
            </AnimatedCard>
          </div>

          {/* --- SECTION 2: UPCOMING SHIFTS --- */}
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                <Clock className="w-5 h-5" /> Upcoming Shifts
            </h2>
            
            <div className="space-y-4">
              {upcomingShifts.length > 0 ? (
                upcomingShifts.map((shift, i) => (
                  <AnimatedCard key={shift.id} delay={0.1 * i}>
                    {/* Upcoming Card: Clean white/dark card with blue accents from snippet style */}
                    <Card className="hover:shadow-lg transition-shadow border-l-4 border-l-blue-500 bg-card">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center gap-2 text-base font-bold">
                            {getStatusIcon(shift.status)}
                            {new Date(shift.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                          </CardTitle>
                          {getStatusBadge(shift.status)}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid gap-3 md:grid-cols-3 mb-4">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm font-medium">{shift.startTime} - {shift.endTime}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm font-medium">{shift.zone}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Package className="w-4 h-4 text-blue-500" />
                            <span className="text-sm text-blue-500 font-bold">${shift.estimatedEarnings} est.</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                           <Button 
                              size="sm" 
                              className="flex-1 font-bold bg-green-600 hover:bg-green-700 text-white" 
                              disabled={!!activeShift} 
                              onClick={() => startShift(shift.id)}
                            >
                                <Play className="w-4 h-4 mr-2" /> Start
                            </Button>
                            
                            {/* Visual-only Edit Button (disabled) to match look */}
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="text-slate-400 hover:text-white hover:bg-slate-800"
                              onClick={() => handleEditClick(shift)}
                              >
                              <Edit className="w-4 h-4 mr-2" /> Edit
                            </Button>

                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-destructive hover:bg-destructive/10" 
                              onClick={() => deleteShift(shift.id)}
                            >
                                <Trash2 className="w-4 h-4 mr-2" /> Cancel
                            </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </AnimatedCard>
                ))
              ) : (
                // Empty State
                <AnimatedCard delay={0.1}>
                  <Card className="border-dashed border-2 bg-muted/30">
                    <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                      <CalendarX className="w-10 h-10 text-muted-foreground mb-3 opacity-50" />
                      <h3 className="font-bold text-lg">No Upcoming Shifts</h3>
                      <p className="text-sm text-muted-foreground mb-4">Your schedule is clear.</p>
                      <Button variant="outline" onClick={() => setShowAddModal(true)} className="gap-2">
                        <Plus className="w-4 h-4" /> Add Shift
                      </Button>
                    </CardContent>
                  </Card>
                </AnimatedCard>
              )}
            </div>
          </div>

          {/* --- SECTION 3: COMPLETED SHIFTS --- */}
          <div>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
                <History className="w-5 h-5" /> Recent History
            </h2>
            <div className="space-y-4">
              {completedShifts.length > 0 ? (
                completedShifts.map((shift, i) => (
                  <AnimatedCard key={shift.id} delay={0.1 * i}>
                    {/* Completed Card: Slightly faded to indicate past state */}
                    <Card className="opacity-80 hover:opacity-100 transition-opacity bg-card">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            {getStatusIcon(shift.status)}
                            <div>
                              <p className="font-medium">{new Date(shift.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                              <p className="text-sm text-muted-foreground">{shift.startTime} - {shift.endTime} • {shift.zone}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-primary">${shift.estimatedEarnings}</p>
                            {getStatusBadge(shift.status)}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </AnimatedCard>
                ))
              ) : (
                // Empty State
                <AnimatedCard delay={0.1}>
                  <Card className="border-dashed border-2 bg-muted/30">
                    <CardContent className="py-8 text-center text-muted-foreground">
                      <p>No completed shifts found.</p>
                    </CardContent>
                  </Card>
                </AnimatedCard>
              )}
            </div>
          </div>
      </AnimatedSection>

      {/* --- ADD SHIFT DIALOG (Theme Aware) --- */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingId ? "Edit Shift" : "Schedule New Shift"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
               <Label>Date</Label>
               <Input 
                 type="date" 
                 value={newShift.date}
                 min={new Date().toISOString().split('T')[0]}
                 onChange={(e) => setNewShift({...newShift, date: e.target.value})}
               />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>Start Time</Label>
                    <Input 
                        type="time" 
                        value={newShift.startTime}
                        onChange={(e) => setNewShift({...newShift, startTime: e.target.value})}
                    />
                </div>
                <div className="space-y-2">
                    <Label>End Time</Label>
                    <Input 
                        type="time" 
                        value={newShift.endTime}
                        onChange={(e) => setNewShift({...newShift, endTime: e.target.value})}
                    />
                </div>
            </div>
            <div className="space-y-2">
                <Label>Zone</Label>
                <Select 
                    value={newShift.zone} 
                    onValueChange={(val) => setNewShift({...newShift, zone: val})}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Select Zone" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Downtown">Downtown</SelectItem>
                        <SelectItem value="Suburbs">Suburbs</SelectItem>
                        <SelectItem value="Airport">Airport Area</SelectItem>
                        <SelectItem value="Business District">Business District</SelectItem>
                    </SelectContent>
                </Select>
            </div>
          </div>
          <DialogFooter>
             <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
             <Button onClick={handleAddSubmit} disabled={isSubmitting} className="min-w-[100px]">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : (editingId ? "Update" : "Save Shift")}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}