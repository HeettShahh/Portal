import { motion } from 'framer-motion';
import { ArrowLeft, Briefcase, Edit2, Home, MapPin, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../../components/ui/alert-dialog';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import type { SavedAddress } from '../hooks/useSavedAddresses';
import { useSavedAddresses } from '../hooks/useSavedAddresses';

export type { SavedAddress };

type SavedAddressesPageProps = {
  userId: string;
  onBack: () => void;
};

export function SavedAddressesPage({ onBack }: SavedAddressesPageProps) {
  const { 
    addresses, 
    addAddress, 
    updateAddress, 
    deleteAddress: deleteSavedAddress,
    formatAddress,
    getDisplayLabel
  } = useSavedAddresses();

  const [isAddEditDialogOpen, setIsAddEditDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
  const [deleteConfirmAddress, setDeleteConfirmAddress] = useState<SavedAddress | null>(null);

  const [formData, setFormData] = useState<Partial<SavedAddress>>({
    label: 'home',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
    contactName: '',
    contactPhone: '',
    customLabel: '',
  });

  const handleInputChange = (field: keyof SavedAddress, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddNew = () => {
    setEditingAddress(null);
    setFormData({
      label: 'home',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States',
      contactName: '',
      contactPhone: '',
      customLabel: '',
    });
    setIsAddEditDialogOpen(true);
  };

  const handleEdit = (address: SavedAddress) => {
    setEditingAddress(address);
    setFormData(address);
    setIsAddEditDialogOpen(true);
  };

  const handleDelete = (address: SavedAddress) => {
    setDeleteConfirmAddress(address);
  };

  const confirmDelete = () => {
    if (deleteConfirmAddress) {
      deleteSavedAddress(deleteConfirmAddress.id);
      toast.success('Address deleted successfully');
      setDeleteConfirmAddress(null);
    }
  };

  const handleSaveAddress = () => {
    // Validation
    if (!formData.street || !formData.city || !formData.state || !formData.zipCode) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.label === 'other' && !formData.customLabel) {
      toast.error('Please provide a custom label for this address');
      return;
    }

    if (editingAddress) {
      // Update existing address
      updateAddress(editingAddress.id, formData);
      toast.success('Address updated successfully');
    } else {
      // Add new address
      addAddress(formData as Omit<SavedAddress, 'id'>);
      toast.success('Address added successfully');
    }

    setIsAddEditDialogOpen(false);
    setEditingAddress(null);
  };

  const getAddressIcon = (label: string) => {
    switch (label) {
      case 'home':
        return <Home className="w-5 h-5 text-blue-600" />;
      case 'work':
        return <Briefcase className="w-5 h-5 text-purple-600" />;
      default:
        return <MapPin className="w-5 h-5 text-green-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button variant="ghost" onClick={onBack} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </motion.div>

        <AnimatedSection>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl mb-2">Saved Addresses</h1>
              <p className="text-muted-foreground">
                Manage your frequently used addresses for faster checkout
              </p>
            </div>
            <Button onClick={handleAddNew} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Address
            </Button>
          </div>
        </AnimatedSection>

        {/* Addresses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {addresses.length === 0 ? (
            <AnimatedSection className="col-span-full">
              <Card className="text-center py-12">
                <CardContent>
                  <MapPin className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl mb-2">No saved addresses yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Add your frequently used addresses to save time on future deliveries
                  </p>
                  <Button onClick={handleAddNew} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Add Your First Address
                  </Button>
                </CardContent>
              </Card>
            </AnimatedSection>
          ) : (
            addresses.map((address, index) => (
              <AnimatedSection key={address.id} delay={index * 0.1}>
                <motion.div
                  whileHover={{ y: -5 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <Card className="h-full relative overflow-hidden group">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          {getAddressIcon(address.label)}
                          <div>
                            <CardTitle className="text-lg">
                              {getDisplayLabel(address)}
                            </CardTitle>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-muted-foreground">
                            {formatAddress(address)}
                          </p>
                          {address.country && (
                            <p className="text-sm text-muted-foreground">
                              {address.country}
                            </p>
                          )}
                        </div>

                        {(address.contactName || address.contactPhone) && (
                          <div className="pt-3 border-t">
                            {address.contactName && (
                              <p className="text-sm text-muted-foreground">
                                {address.contactName}
                              </p>
                            )}
                            {address.contactPhone && (
                              <p className="text-sm text-muted-foreground">
                                {address.contactPhone}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex gap-2 pt-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(address)}
                            className="flex-1 gap-2"
                          >
                            <Edit2 className="w-3 h-3" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(address)}
                            className="flex-1 gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatedSection>
            ))
          )}
        </div>

        {/* Add/Edit Dialog */}
        <Dialog open={isAddEditDialogOpen} onOpenChange={setIsAddEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingAddress ? 'Edit Address' : 'Add New Address'}
              </DialogTitle>
              <DialogDescription>
                {editingAddress
                  ? 'Update the details of your saved address'
                  : 'Add a new address to your saved locations'}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {/* Label Selection */}
              <div>
                <Label htmlFor="label">Address Type *</Label>
                <Select
                  value={formData.label}
                  onValueChange={(value) => handleInputChange('label', value as 'home' | 'work' | 'other')}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home">
                      <div className="flex items-center gap-2">
                        <Home className="w-4 h-4" />
                        Home
                      </div>
                    </SelectItem>
                    <SelectItem value="work">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4" />
                        Work
                      </div>
                    </SelectItem>
                    <SelectItem value="other">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Other
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Custom Label (only for 'other') */}
              {formData.label === 'other' && (
                <div>
                  <Label htmlFor="customLabel">Custom Label *</Label>
                  <Input
                    id="customLabel"
                    placeholder="e.g., Mom's House, Gym, Office 2"
                    value={formData.customLabel || ''}
                    onChange={(e) => handleInputChange('customLabel', e.target.value)}
                  />
                </div>
              )}

              {/* Street Address */}
              <div>
                <Label htmlFor="street">Street Address *</Label>
                <Input
                  id="street"
                  placeholder="123 Main Street, Apt 4B"
                  value={formData.street || ''}
                  onChange={(e) => handleInputChange('street', e.target.value)}
                />
              </div>

              {/* City, State, ZIP */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    placeholder="San Francisco"
                    value={formData.city || ''}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="state">State *</Label>
                  <Input
                    id="state"
                    placeholder="CA"
                    value={formData.state || ''}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="zipCode">ZIP Code *</Label>
                  <Input
                    id="zipCode"
                    placeholder="94102"
                    value={formData.zipCode || ''}
                    onChange={(e) => handleInputChange('zipCode', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="country">Country *</Label>
                  <Input
                    id="country"
                    placeholder="United States"
                    value={formData.country || ''}
                    onChange={(e) => handleInputChange('country', e.target.value)}
                  />
                </div>
              </div>

              {/* Optional Contact Info */}
              <div className="pt-4 border-t">
                <h4 className="mb-3 text-sm">Contact Information (Optional)</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="contactName">Contact Name</Label>
                    <Input
                      id="contactName"
                      placeholder="John Doe"
                      value={formData.contactName || ''}
                      onChange={(e) => handleInputChange('contactName', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactPhone">Contact Phone</Label>
                    <Input
                      id="contactPhone"
                      placeholder="(555) 123-4567"
                      value={formData.contactPhone || ''}
                      onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveAddress}>
                {editingAddress ? 'Update Address' : 'Add Address'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog
          open={!!deleteConfirmAddress}
          onOpenChange={(open) => !open && setDeleteConfirmAddress(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Address</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{deleteConfirmAddress && getDisplayLabel(deleteConfirmAddress)}"? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
