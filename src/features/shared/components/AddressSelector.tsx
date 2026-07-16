import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Briefcase,
  Check,
  Home,
  Loader2,
  MapPin,
  Plus,
  Save,
  Search,
  Trash2
} from 'lucide-react';
import { useState } from "react";

import { toast } from 'sonner';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger
} from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { useSavedAddresses, type SavedAddress } from '../../user/hooks/useSavedAddresses'; // Removed .ts extension for cleaner import

// Import the updated component and type
import { GoogleAddressInput, type GoogleAddressResult } from './GoogleAddressInput';

// --- Types ---
export type SelectedAddressResult = {
  address: string;
  lat: number;
  lng: number;
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  name?: string; 
  phone?: string; 
  label?: string; 
};

type AddressSelectorProps = {
  label?: string;
  placeholder?: string;
  onSelectAddress: (result: SelectedAddressResult) => void;
  onManualEntry?: () => void;
  defaultValue?: string;
  type?: 'pickup' | 'dropoff'; 
  selectedAddress?: SavedAddress | null;
  className?: string;
};

export function AddressSelector({ 
  placeholder = "Search address...",
  onSelectAddress, 
  onManualEntry,
  label = 'Saved Locations', 
  className 
}: AddressSelectorProps) {
  const { 
    addresses, addAddress, deleteAddress, formatAddress, getDisplayLabel, recordAddressUse 
  } = useSavedAddresses();
  
  const [selectedId, setSelectedId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  
  // Modes
  const [isAdding, setIsAdding] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    label: 'home', customLabel: '', street: '', city: '', state: '', 
    zipCode: '', country: 'United States', contactName: '', contactPhone: '',
    lat: 0, lng: 0
  });

  const getIcon = (labelType: string) => {
    switch (labelType.toLowerCase()) {
      case 'home': return <Home className="w-4 h-4 text-blue-500" />;
      case 'work': return <Briefcase className="w-4 h-4 text-purple-500" />;
      default: return <MapPin className="w-4 h-4 text-primary" />;
    }
  };
  
  // --- Actions ---

  const handleSelect = (address: SavedAddress) => {
    if (isDeleteMode) {
      toggleDeletionSelect(address.id);
      return;
    }

    setSelectedId(address.id);
    recordAddressUse(address.id, address.useCount);
    
    onSelectAddress({
      address: formatAddress(address),
      name: address.contactName || '',
      phone: address.contactPhone || '',
      lat: address.lat,
      lng: address.lng,
      label: getDisplayLabel(address)
    });
    setIsOpen(false);
  };

  const handleSaveNew = async () => {
    if(!formData.street || !formData.city || !formData.zipCode) {
      toast.error("Please fill in Street, City and Zip");
      return;
    }
    setIsSaving(true);
    try {
      await addAddress({
        ...formData,
        isFavorite: false, isDefault: false,
      });
      setIsAdding(false);
      setFormData({
        label: 'home', customLabel: '', street: '', city: '', state: '', 
        zipCode: '', country: 'United States', contactName: '', contactPhone: '',
        lat: 0, lng: 0
      });
      toast.success("Address saved!");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save address");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleDeletionSelect = (id: string) => {
    setIdsToDelete(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (idsToDelete.length === filteredAddresses.length) {
      setIdsToDelete([]);
    } else {
      setIdsToDelete(filteredAddresses.map(a => a.id));
    }
  };

  const executeDelete = async () => {
    if (idsToDelete.length === 0) return;
    const confirm = window.confirm(`Delete ${idsToDelete.length} addresses?`);
    if (!confirm) return;

    for (const id of idsToDelete) {
      await deleteAddress(id);
    }
    toast.success(`Deleted ${idsToDelete.length} addresses`);
    setIsDeleteMode(false);
    setIdsToDelete([]);
  };

  const filteredAddresses = addresses.filter(addr => 
    addr.street.toLowerCase().includes(searchQuery.toLowerCase()) ||
    addr.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (addr.customLabel && addr.customLabel.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className={className}>
      <Dialog open={isOpen} onOpenChange={(val) => {
        setIsOpen(val);
        if(!val) { setIsAdding(false); setIsDeleteMode(false); setIdsToDelete([]); }
      }}>
        <DialogTrigger asChild>
          <Button 
            type="button" 
            variant="outline" 
            className="w-full h-12 justify-between rounded-full border-2 border-primary/10 hover:border-primary/40 bg-card/50 backdrop-blur-sm shadow-sm transition-all hover:bg-accent px-6"
          >
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="font-semibold uppercase tracking-tight text-xs">{label}</span>
            </div>
            <Plus className="w-4 h-4 opacity-50" />
          </Button>
        </DialogTrigger>

        <DialogContent className="max-w-2xl rounded-[2.5rem] border-2 shadow-2xl overflow-hidden p-0 bg-background">
          <div className="bg-primary/5 p-6 border-b">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold tracking-tight flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {(isAdding || isDeleteMode) && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 -ml-2 mr-1 rounded-full" onClick={() => { setIsAdding(false); setIsDeleteMode(false); }}>
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                  )}
                  {isAdding ? 'Add New Address' : isDeleteMode ? 'Delete Addresses' : 'Saved Locations'}
                </div>
                {isDeleteMode && (
                  <Button variant="ghost" size="sm" onClick={toggleSelectAll} className="text-xs h-8 rounded-full px-3">
                    {idsToDelete.length === filteredAddresses.length ? 'Deselect All' : 'Select All'}
                  </Button>
                )}
              </DialogTitle>
              <DialogDescription>
                {isAdding ? 'Enter address details below.' : isDeleteMode ? 'Select the addresses you want to remove.' : 'Choose a destination from your cloud.'}
              </DialogDescription>
            </DialogHeader>
            {!isAdding && (
              <div className="mt-4 relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  placeholder="Search addresses..." 
                  className="pl-9 bg-background/50 border-muted-foreground/20 focus-visible:ring-primary/20 rounded-2xl"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">
              {!isAdding ? (
                <motion.div 
                  key="list"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
                    {filteredAddresses.map((address) => {
                      const isSelectedForDelete = idsToDelete.includes(address.id);
                      return (
                        <button
                          key={address.id}
                          onClick={() => handleSelect(address)}
                          className={`
                            relative p-4 rounded-3xl border-2 text-left transition-all flex flex-col gap-2 group
                            ${isDeleteMode 
                               ? isSelectedForDelete 
                                  ? 'border-red-500 bg-red-50 dark:bg-red-950/20' 
                                  : 'border-dashed border-muted-foreground/30 opacity-70 hover:opacity-100 hover:border-red-200'
                               : selectedId === address.id 
                                  ? 'border-primary bg-primary/5 shadow-sm' 
                                  : 'border-muted bg-card hover:border-primary/40 hover:bg-primary/5'
                            }
                          `}
                        >
                          <div className="flex items-start justify-between w-full">
                              <div className="flex items-center gap-2">
                                  {getIcon(address.label)}
                                  <span className="font-semibold text-sm">{getDisplayLabel(address)}</span>
                                  {address.isDefault && !isDeleteMode && <Badge variant="secondary" className="text-[10px] h-5 px-1.5 rounded-full">Default</Badge>}
                              </div>
                              {isDeleteMode ? (
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${isSelectedForDelete ? 'bg-red-500 text-white' : 'bg-muted text-transparent border border-muted-foreground/30'}`}><Check className="w-3 h-3" strokeWidth={3} /></div>
                              ) : selectedId === address.id && (
                                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0"><Check className="w-3 h-3 text-white" strokeWidth={3} /></div>
                              )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed pl-6">{formatAddress(address)}</p>
                        </button>
                      );
                    })}
                    {filteredAddresses.length === 0 && (
                      <div className="col-span-full py-12 text-center opacity-50"><MapPin size={32} className="mx-auto mb-2 text-muted-foreground" /><p className="text-sm font-medium">No addresses found</p></div>
                    )}
                  </div>
                  <div className="flex gap-3 pt-2">
                    {isDeleteMode ? (
                      <>
                        <Button variant="outline" className="flex-1 h-12 rounded-full border-muted-foreground/20 hover:bg-muted" onClick={() => { setIsDeleteMode(false); setIdsToDelete([]); }}>Cancel</Button>
                        <Button variant="destructive" className="flex-1 h-12 rounded-full gap-2 font-medium bg-red-600 hover:bg-red-700 text-white" onClick={executeDelete} disabled={idsToDelete.length === 0}><Trash2 className="w-4 h-4" />Delete ({idsToDelete.length})</Button>
                      </>
                    ) : (
                      <>
                        <Button variant="outline" className="w-12 h-12 rounded-full border-2 p-0 flex items-center justify-center shrink-0 text-muted-foreground hover:text-destructive hover:border-destructive/30 hover:bg-destructive/5 transition-colors" onClick={() => setIsDeleteMode(true)} title="Delete Addresses"><Trash2 className="w-5 h-5" /></Button>
                        <Button variant="default" className="flex-1 h-12 rounded-full gap-2 font-medium shadow-md hover:shadow-lg transition-all" onClick={() => setIsAdding(true)}><Plus className="w-5 h-5" />Add New Address</Button>
                      </>
                    )}
                  </div>
                </motion.div>
              ) : (
                /* --- VIEW 2: ADD NEW FORM (UPDATED) --- */
                <motion.div 
                  key="add"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label>Label</Label>
                      <Select value={formData.label} onValueChange={(v) => setFormData({...formData, label: v})}>
                        <SelectTrigger className="rounded-xl h-11"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="home">Home</SelectItem>
                          <SelectItem value="work">Work</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {formData.label === 'other' && (
                      <div className="col-span-2">
                        <Label>Custom Name</Label>
                        <Input className="rounded-xl h-11" placeholder="e.g. Mom's House" value={formData.customLabel} onChange={e => setFormData({...formData, customLabel: e.target.value})} />
                      </div>
                    )}
                    
                    {/* --- REPLACED "STREET ADDRESS" INPUT WITH GOOGLE INPUT --- */}
                    <div className="col-span-2">
                      <Label>Street Address</Label>
                      <GoogleAddressInput
                        className="rounded-xl h-11"
                        placeholder="123 Main St"
                        defaultValue={formData.street}
                        // This makes it act like a normal input
                        onInputChange={(val) => setFormData(prev => ({ ...prev, street: val }))}
                        // This handles the Autocomplete selection
                        onAddressSelect={(details: GoogleAddressResult) => {
                          // ✅ FIX: Construct street manually if missing
                          const constructedStreet = details.streetNumber && details.route 
                            ? `${details.streetNumber} ${details.route}` 
                            : details.address.split(',')[0];

                          setFormData(prev => ({
                            ...prev,
                            street: constructedStreet, // ✅ Correct assignment
                            city: details.city || '',
                            state: details.state || '',
                            zipCode: details.zipCode || '',
                            country: details.country || 'United States',
                            lat: details.lat,
                            lng: details.lng
                          }));
                          toast.success("Address details autofilled!");
                        }}
                      />
                    </div>

                    <div>
                      <Label>City</Label>
                      <Input className="rounded-xl h-11" placeholder="New York" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
                    </div>
                    <div>
                      <Label>Zip Code</Label>
                      <Input className="rounded-xl h-11" placeholder="10001" value={formData.zipCode} onChange={e => setFormData({...formData, zipCode: e.target.value})} />
                    </div>
                     <div className="col-span-2 border-t pt-2 mt-2">
                         <Label className="text-xs uppercase text-muted-foreground font-bold mb-2 block">Location Contact (Optional)</Label>
                         <div className="grid grid-cols-2 gap-4">
                             <div>
                                <Label>Contact Name</Label>
                                <Input className="rounded-xl h-11" placeholder="e.g. Security Desk" value={formData.contactName} onChange={e => setFormData({...formData, contactName: e.target.value})} />
                             </div>
                             <div>
                                <Label>Phone</Label>
                                <Input className="rounded-xl h-11" placeholder="(555) 000-0000" value={formData.contactPhone} onChange={e => setFormData({...formData, contactPhone: e.target.value})} />
                             </div>
                         </div>
                     </div>
                  </div>
                  
                  <div className="pt-4 flex gap-3">
                    <Button variant="outline" className="flex-1 h-12 rounded-full" onClick={() => setIsAdding(false)}>Cancel</Button>
                    <Button className="flex-1 h-12 rounded-full font-medium" onClick={handleSaveNew} disabled={isSaving}>
                      {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4 mr-2"/> Save Address</>}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}