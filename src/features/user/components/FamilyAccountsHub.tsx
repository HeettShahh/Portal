import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Users, Plus, DollarSign, TrendingDown, Settings, Download, Eye, Shield } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Switch } from '../../../components/ui/switch';
import { Label } from '../../../components/ui/label';
import { Progress } from '../../../components/ui/progress';
import { toast } from 'sonner';

export function FamilyAccountsHub({ onBack }: { onBack: () => void }) {
  const [subAccounts, setSubAccounts] = useState([
    { id: '1', name: 'Sarah (Daughter)', email: 'sarah@family.com', limit: 100, spent: 45, active: true },
    { id: '2', name: 'John (Son)', email: 'john@family.com', limit: 75, spent: 20, active: true },
    { id: '3', name: 'Assistant', email: 'assistant@business.com', limit: 500, spent: 320, active: true }
  ]);

  return (
    <div className="min-h-screen bg-background">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-indigo-600 via-purple-600 to-pink-600 text-white p-6"
      >
        <div className="max-w-7xl mx-auto">
          <Button onClick={onBack} variant="ghost" className="text-white hover:bg-white/20 mb-4">← Back</Button>
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Family & Business Accounts</h1>
          </div>
          <p className="text-white/90">Manage sub-accounts with spending limits and unified billing</p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center">
            <Users className="w-8 h-8 mx-auto mb-2 text-indigo-600" />
            <div className="text-2xl font-bold">{subAccounts.length}</div>
            <div className="text-sm text-muted-foreground">Sub-Accounts</div>
          </Card>
          <Card className="p-4 text-center">
            <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-600" />
            <div className="text-2xl font-bold">${subAccounts.reduce((sum, a) => sum + a.spent, 0)}</div>
            <div className="text-sm text-muted-foreground">Total Spent</div>
          </Card>
          <Card className="p-4 text-center">
            <TrendingDown className="w-8 h-8 mx-auto mb-2 text-blue-600" />
            <div className="text-2xl font-bold">${subAccounts.reduce((sum, a) => sum + a.limit - a.spent, 0)}</div>
            <div className="text-sm text-muted-foreground">Remaining Budget</div>
          </Card>
          <Card className="p-4 text-center">
            <Shield className="w-8 h-8 mx-auto mb-2 text-purple-600" />
            <div className="text-2xl font-bold">100%</div>
            <div className="text-sm text-muted-foreground">Tracking</div>
          </Card>
        </div>

        <Tabs defaultValue="accounts" className="space-y-6">
          <TabsList className="grid grid-cols-3 w-full max-w-2xl">
            <TabsTrigger value="accounts">Sub-Accounts</TabsTrigger>
            <TabsTrigger value="spending">Spending</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="accounts" className="space-y-4">
            <Button className="w-full md:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Add Sub-Account
            </Button>

            {subAccounts.map((account) => (
              <Card key={account.id} className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-bold">{account.name}</h4>
                    <p className="text-sm text-muted-foreground">{account.email}</p>
                  </div>
                  <Badge className={account.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                    {account.active ? 'Active' : 'Paused'}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Spent: ${account.spent} / ${account.limit}</span>
                    <span className="font-semibold">{((account.spent / account.limit) * 100).toFixed(0)}%</span>
                  </div>
                  <Progress value={(account.spent / account.limit) * 100} />
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" variant="outline">
                      <Settings className="w-3 h-3 mr-1" />
                      Edit Limit
                    </Button>
                    <Button size="sm" variant="outline">
                      <Eye className="w-3 h-3 mr-1" />
                      View Activity
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="spending" className="space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Monthly Spending Report</h3>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </div>
              <div className="space-y-3">
                {subAccounts.map(account => (
                  <div key={account.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-semibold">{account.name}</span>
                    <span className="text-xl font-bold">${account.spent}</span>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-bold mb-4">Account Settings</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="text-base">Require Approval for Orders Over $50</Label>
                    <p className="text-sm text-muted-foreground">Sub-accounts need approval for high-value orders</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="text-base">Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">Get notified of all sub-account activity</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="text-base">Weekly Spending Reports</Label>
                    <p className="text-sm text-muted-foreground">Receive detailed reports every week</p>
                  </div>
                  <Switch />
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
