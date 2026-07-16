import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  Check,
  Repeat,
  TrendingDown,
  Zap
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../../components/ui/badge';
import { Button } from '../../../../components/ui/button';
import { Card, CardContent } from '../../../../components/ui/card';
import { Input } from '../../../../components/ui/input';
import { Label } from '../../../../components/ui/label';
import { Switch } from '../../../../components/ui/switch';

export type DeliveryTiming = 'immediate' | 'scheduled' | 'recurring';

export interface ScheduleDetails {
  timing: DeliveryTiming;
  scheduledDate?: string;
  scheduledTime?: string;
  flexibleWindow?: boolean;
  recurringDays?: string[];
  recurringTime?: string;
}

type Props = {
  onComplete: (schedule: ScheduleDetails) => void;
  initialSchedule?: ScheduleDetails;
};

const TIME_SLOTS = [
  { value: '08:00', label: '8:00 AM', available: true },
  { value: '09:00', label: '9:00 AM', available: true },
  { value: '10:00', label: '10:00 AM', available: true },
  { value: '11:00', label: '11:00 AM', available: true },
  { value: '12:00', label: '12:00 PM', available: true },
  { value: '13:00', label: '1:00 PM', available: true },
  { value: '14:00', label: '2:00 PM', available: true },
  { value: '15:00', label: '3:00 PM', available: true },
  { value: '16:00', label: '4:00 PM', available: true },
  { value: '17:00', label: '5:00 PM', available: false }, // Rush hour blocked
  { value: '18:00', label: '6:00 PM', available: false },
  { value: '19:00', label: '7:00 PM', available: true },
  { value: '20:00', label: '8:00 PM', available: true }
];

const DAYS_OF_WEEK = [
  { value: 'mon', label: 'Mon' },
  { value: 'tue', label: 'Tue' },
  { value: 'wed', label: 'Wed' },
  { value: 'thu', label: 'Thu' },
  { value: 'fri', label: 'Fri' },
  { value: 'sat', label: 'Sat' },
  { value: 'sun', label: 'Sun' }
];

export function DeliveryScheduler({ onComplete, initialSchedule }: Props) {
  const [timing, setTiming] = useState<DeliveryTiming>(
    initialSchedule?.timing || 'immediate'
  );
  
  // State for Scheduled
  const [scheduledDate, setScheduledDate] = useState<string>(
    initialSchedule?.scheduledDate || ''
  );
  const [scheduledTime, setScheduledTime] = useState<string>(
    initialSchedule?.scheduledTime || ''
  );
  const [flexibleWindow, setFlexibleWindow] = useState(
    initialSchedule?.flexibleWindow || false
  );

  // State for Recurring
  const [recurringDays, setRecurringDays] = useState<string[]>(
    initialSchedule?.recurringDays || []
  );
  const [recurringTime, setRecurringTime] = useState<string>(
    initialSchedule?.recurringTime || ''
  );

  const today = new Date().toISOString().split('T')[0];

  const toggleRecurringDay = (day: string) => {
    setRecurringDays(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day) 
        : [...prev, day]
    );
  };

  const isValid = () => {
    if (timing === 'immediate') return true;
    if (timing === 'scheduled') return scheduledDate && scheduledTime;
    if (timing === 'recurring') return recurringDays.length > 0 && recurringTime;
    return false;
  };

  const handleSubmit = () => {
    const schedule: ScheduleDetails = {
      timing,
      ...(timing === 'scheduled' && {
        scheduledDate,
        scheduledTime,
        flexibleWindow
      }),
      ...(timing === 'recurring' && {
        recurringDays,
        recurringTime: recurringTime
      })
    };
    onComplete(schedule);
  };

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold">When should we deliver?</h3>
      
      {/* Timing Selection Cards */}
      <div className="space-y-3">
        {/* Immediate */}
        <div 
          onClick={() => setTiming('immediate')}
          className={`
            relative p-4 border-2 rounded-xl flex items-start gap-4 cursor-pointer transition-all
            hover:border-primary/50
            ${timing === 'immediate' ? 'border-primary bg-primary/5' : 'border-border bg-card'}
          `}
        >
          <div className={`p-2 rounded-full ${timing === 'immediate' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
            <Zap className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold">Immediate Delivery</span>
              <Badge variant="destructive" className="text-[10px]">+50% Fee</Badge>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Get matched with a driver right now (~15 min)
            </div>
          </div>
          {timing === 'immediate' && (
            <div className="absolute top-4 right-4 text-primary">
              <Check className="w-5 h-5" />
            </div>
          )}
        </div>
        
        {/* Scheduled */}
        <div 
          onClick={() => setTiming('scheduled')}
          className={`
            relative p-4 border-2 rounded-xl flex items-start gap-4 cursor-pointer transition-all
            hover:border-primary/50
            ${timing === 'scheduled' ? 'border-primary bg-primary/5' : 'border-border bg-card'}
          `}
        >
          <div className={`p-2 rounded-full ${timing === 'scheduled' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
            <Calendar className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold">Schedule for Later</span>
              <Badge className="text-[10px] bg-green-600 hover:bg-green-700">
                <TrendingDown className="w-3 h-3 mr-1" /> 10% Off
              </Badge>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Choose a specific date and time for pickup
            </div>
          </div>
          {timing === 'scheduled' && (
            <div className="absolute top-4 right-4 text-primary">
              <Check className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Recurring */}
        <div 
          onClick={() => setTiming('recurring')}
          className={`
            relative p-4 border-2 rounded-xl flex items-start gap-4 cursor-pointer transition-all
            hover:border-primary/50
            ${timing === 'recurring' ? 'border-primary bg-primary/5' : 'border-border bg-card'}
          `}
        >
          <div className={`p-2 rounded-full ${timing === 'recurring' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
            <Repeat className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold">Recurring Delivery</span>
              <Badge variant="outline" className="text-[10px]">Pro Feature</Badge>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Set up regular deliveries (Daily, Weekly)
            </div>
          </div>
          {timing === 'recurring' && (
            <div className="absolute top-4 right-4 text-primary">
              <Check className="w-5 h-5" />
            </div>
          )}
        </div>
      </div>

      {/* --- EXPANDED SECTIONS --- */}

      {/* SCHEDULED OPTIONS */}
      <AnimatePresence>
        {timing === 'scheduled' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="border-primary/20">
              <CardContent className="p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <Label>Date</Label>
                     <Input 
                       type="date" 
                       min={today}
                       value={scheduledDate} 
                       onChange={e => setScheduledDate(e.target.value)} 
                       className="bg-background"
                     />
                  </div>
                  <div className="space-y-2">
                     <Label>Time</Label>
                     <select 
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                     >
                       <option value="">Select Time</option>
                       {TIME_SLOTS.map(slot => (
                         <option key={slot.value} value={slot.value} disabled={!slot.available}>
                           {slot.label} {slot.available ? '' : '(Full)'}
                         </option>
                       ))}
                     </select>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
                  <div>
                    <p className="font-medium text-sm">Flexible Window (±1 hr)</p>
                    <p className="text-xs text-muted-foreground">Save an extra 5%</p>
                  </div>
                  <Switch 
                    checked={flexibleWindow}
                    onCheckedChange={setFlexibleWindow}
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RECURRING OPTIONS */}
      <AnimatePresence>
        {timing === 'recurring' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="border-primary/20">
              <CardContent className="p-4 space-y-4">
                <div className="space-y-2">
                  <Label>Select Days</Label>
                  <div className="flex gap-2 flex-wrap">
                    {DAYS_OF_WEEK.map(day => (
                      <Button
                        key={day.value}
                        variant={recurringDays.includes(day.value) ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => toggleRecurringDay(day.value)}
                        className="flex-1 min-w-[3rem]"
                      >
                        {day.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Delivery Time</Label>
                  <select 
                     value={recurringTime}
                     onChange={(e) => setRecurringTime(e.target.value)}
                     className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  >
                    <option value="">Select Time</option>
                    {TIME_SLOTS.map(slot => (
                      <option key={slot.value} value={slot.value} disabled={!slot.available}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 rounded-md text-sm">
                  <AlertCircle className="w-4 h-4 mt-0.5" />
                  <p className="text-xs">Recurring deliveries are charged per delivery. You can manage or cancel them in your dashboard.</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Button 
        className="w-full" 
        size="lg" 
        onClick={handleSubmit}
        disabled={!isValid()}
      >
        Continue to Review
      </Button>
    </div>
  );
}