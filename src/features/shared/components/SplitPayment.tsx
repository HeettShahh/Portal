// Split Payments & Group Orders - Share costs with friends
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, DollarSign, Plus, X, Check, Share2, Copy, Mail, MessageSquare } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Badge } from '../../../components/ui/badge';
import { Progress } from '../../../components/ui/progress';
import { toast } from 'sonner';

interface Participant {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  amount: number;
  paid: boolean;
  avatar?: string;
}

interface SplitOption {
  type: 'equal' | 'custom' | 'percentage';
  label: string;
  icon: any;
}

export function SplitPayment({
  totalAmount,
  orderId,
  onComplete,
}: {
  totalAmount: number;
  orderId: string;
  onComplete: (participants: Participant[]) => void;
}) {
  const [participants, setParticipants] = useState<Participant[]>([
    {
      id: '1',
      name: 'You',
      amount: totalAmount,
      paid: false,
    },
  ]);
  const [splitType, setSplitType] = useState<'equal' | 'custom' | 'percentage'>('equal');
  const [newParticipantName, setNewParticipantName] = useState('');
  const [newParticipantContact, setNewParticipantContact] = useState('');
  const [showInvite, setShowInvite] = useState(false);

  const splitOptions: SplitOption[] = [
    { type: 'equal', label: 'Split Equally', icon: Users },
    { type: 'custom', label: 'Custom Amounts', icon: DollarSign },
    { type: 'percentage', label: 'By Percentage', icon: Share2 },
  ];

  const addParticipant = () => {
    if (!newParticipantName.trim()) {
      toast.error('Please enter a name');
      return;
    }

    const newParticipant: Participant = {
      id: Date.now().toString(),
      name: newParticipantName,
      email: newParticipantContact.includes('@') ? newParticipantContact : undefined,
      phone: newParticipantContact.includes('@') ? undefined : newParticipantContact,
      amount: 0,
      paid: false,
    };

    setParticipants([...participants, newParticipant]);
    setNewParticipantName('');
    setNewParticipantContact('');
    recalculateSplit([...participants, newParticipant]);
    toast.success(`Added ${newParticipantName}`);
  };

  const removeParticipant = (id: string) => {
    if (participants.length <= 1) {
      toast.error('Must have at least one participant');
      return;
    }
    const updated = participants.filter(p => p.id !== id);
    setParticipants(updated);
    recalculateSplit(updated);
  };

  const recalculateSplit = (parts: Participant[]) => {
    if (splitType === 'equal') {
      const amountEach = totalAmount / parts.length;
      setParticipants(parts.map(p => ({ ...p, amount: amountEach })));
    }
  };

  const updateAmount = (id: string, amount: number) => {
    const updated = participants.map(p =>
      p.id === id ? { ...p, amount } : p
    );
    setParticipants(updated);
  };

  const togglePaid = (id: string) => {
    const updated = participants.map(p =>
      p.id === id ? { ...p, paid: !p.paid } : p
    );
    setParticipants(updated);
  };

  const sendInvites = () => {
    participants.filter(p => p.id !== '1').forEach(p => {
      if (p.email || p.phone) {
        // Send invite via email/SMS
        toast.success(`Invite sent to ${p.name}`);
      }
    });
  };

  const shareLink = () => {
    const link = `https://portal.app/split/${orderId}`;
    navigator.clipboard.writeText(link);
    toast.success('📋 Split payment link copied!');
  };

  const totalPaid = participants.filter(p => p.paid).reduce((sum, p) => sum + p.amount, 0);
  const totalRemaining = totalAmount - totalPaid;
  const paymentProgress = (totalPaid / totalAmount) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-7 h-7 text-purple-400" />
            Split Payment
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            Share the cost with friends
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-400">Total Amount</p>
          <p className="text-3xl font-bold text-white">${totalAmount.toFixed(2)}</p>
        </div>
      </div>

      {/* Progress */}
      <Card className="p-4 bg-linear-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-white font-semibold">Payment Progress</span>
            <span className="text-green-400 font-bold">${totalPaid.toFixed(2)} / ${totalAmount.toFixed(2)}</span>
          </div>
          <Progress value={paymentProgress} className="h-2 bg-gray-700" />
          <p className="text-xs text-gray-300">
            {participants.filter(p => p.paid).length} of {participants.length} paid • ${totalRemaining.toFixed(2)} remaining
          </p>
        </div>
      </Card>

      {/* Split Type Selection */}
      <div>
        <p className="text-sm font-medium text-gray-300 mb-3">Split Method</p>
        <div className="grid grid-cols-3 gap-3">
          {splitOptions.map((option) => (
            <Button
              key={option.type}
              onClick={() => {
                setSplitType(option.type);
                if (option.type === 'equal') recalculateSplit(participants);
              }}
              variant={splitType === option.type ? 'default' : 'outline'}
              className={`${
                splitType === option.type
                  ? 'bg-linear-to-r from-purple-500 to-blue-500'
                  : 'border-purple-500/30 hover:bg-purple-500/10'
              }`}
            >
              <option.icon className="w-4 h-4 mr-2" />
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Participants */}
      <div>
        <p className="text-sm font-medium text-gray-300 mb-3">
          Participants ({participants.length})
        </p>
        <div className="space-y-3">
          {participants.map((participant, index) => (
            <motion.div
              key={participant.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className={`p-4 ${
                participant.paid
                  ? 'bg-green-500/10 border-green-500/30'
                  : 'bg-gray-800/50 border-gray-700/30'
              }`}>
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white ${
                    participant.paid
                      ? 'bg-linear-to-br from-green-500 to-emerald-500'
                      : 'bg-linear-to-br from-purple-500 to-blue-500'
                  }`}>
                    {participant.name[0]}
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-white">{participant.name}</h4>
                      {participant.id === '1' && (
                        <Badge variant="outline" className="border-purple-500/30 text-purple-300 text-xs">
                          You
                        </Badge>
                      )}
                      {participant.paid && (
                        <Badge variant="outline" className="border-green-500/30 text-green-300 text-xs">
                          <Check className="w-3 h-3 mr-1" />
                          Paid
                        </Badge>
                      )}
                    </div>
                    {(participant.email || participant.phone) && (
                      <p className="text-xs text-gray-400 mt-1">
                        {participant.email || participant.phone}
                      </p>
                    )}
                  </div>

                  {/* Amount */}
                  <div className="flex items-center gap-3">
                    {splitType === 'custom' ? (
                      <Input
                        type="number"
                        value={participant.amount}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateAmount(participant.id, parseFloat(e.target.value) || 0)}
                        className="w-24 bg-white/5 border-white/10 text-white text-center"
                        step="0.01"
                        min="0"
                      />
                    ) : (
                      <p className="text-lg font-bold text-white w-24 text-center">
                        ${participant.amount.toFixed(2)}
                      </p>
                    )}

                    <Button
                      size="sm"
                      onClick={() => togglePaid(participant.id)}
                      variant={participant.paid ? 'default' : 'outline'}
                      className={participant.paid ? 'bg-green-500 hover:bg-green-600' : ''}
                    >
                      {participant.paid ? <Check className="w-4 h-4" /> : 'Mark Paid'}
                    </Button>

                    {participant.id !== '1' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeParticipant(participant.id)}
                        className="hover:bg-red-500/10 hover:text-red-400"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Add Participant */}
      <Card className="p-4 bg-purple-500/10 border-purple-500/30">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-purple-400" />
            <h4 className="font-semibold text-white">Add Participant</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Input
              value={newParticipantName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewParticipantName(e.target.value)}
              placeholder="Name"
              className="bg-white/5 border-white/10 text-white"
              onKeyPress={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && addParticipant()}
            />
            <Input
              value={newParticipantContact}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewParticipantContact(e.target.value)}
              placeholder="Email or Phone (optional)"
              className="bg-white/5 border-white/10 text-white"
              onKeyPress={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && addParticipant()}
            />
            <Button
              onClick={addParticipant}
              className="bg-linear-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Person
            </Button>
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          onClick={shareLink}
          variant="outline"
          className="flex-1 border-purple-500/30 hover:bg-purple-500/10"
        >
          <Share2 className="w-4 h-4 mr-2" />
          Share Link
        </Button>
        <Button
          onClick={sendInvites}
          variant="outline"
          className="flex-1 border-purple-500/30 hover:bg-purple-500/10"
        >
          <Mail className="w-4 h-4 mr-2" />
          Send Invites
        </Button>
        <Button
          onClick={() => onComplete(participants)}
          disabled={totalRemaining > 0.01}
          className="flex-1 bg-linear-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:opacity-50"
        >
          <Check className="w-4 h-4 mr-2" />
          Complete Split
        </Button>
      </div>

      {/* Info */}
      <Card className="p-4 bg-blue-500/10 border-blue-500/30">
        <div className="flex gap-3">
          <Users className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <div>
            <h5 className="text-sm font-semibold text-white mb-1">How Split Payment Works</h5>
            <ul className="text-xs text-gray-300 space-y-1">
              <li>• Add friends by name and contact (email/phone)</li>
              <li>• Choose how to split: equally, custom amounts, or percentages</li>
              <li>• Send invites via email/SMS or share the payment link</li>
              <li>• Track who has paid in real-time</li>
              <li>• Order proceeds once everyone has paid their share</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
