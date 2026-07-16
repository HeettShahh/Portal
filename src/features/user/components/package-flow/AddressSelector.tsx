import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase, Clock,
  Home,
  MapPin,
  Navigation,
  Plus,
  Search,
  Star
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../../components/ui/badge';
import { Button } from '../../../../components/ui/button';
import { Card, CardContent } from '../../../../components/ui/card';
import { Input } from '../../../../components/ui/input';
import { SavedAddress, useSavedAddresses } from '../../hooks/useSavedAddresses';

type AddressSelectorProps = {
  type: 'pickup' | 'dropoff';
  onSelect: (address: SavedAddress) => void;
  onManualEntry: () => void;
  selectedAddress?: SavedAddress | null;
  className?: string;
};

export function AddressSelector({ type, onSelect, onManualEntry, selectedAddress, className }: AddressSelectorProps) {
  const {
    addresses,
    getFavorites,
    getDefault,
    toggleFavorite,
    recordAddressUse
  } = useSavedAddresses();

  const [searchQuery, setSearchQuery] = useState('');
  // Simplify tabs to just All/Favs if recent isn't fully implemented in backend yet, 
  // but we include the logic below just in case.
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');

  const handleSelectAddress = (address: SavedAddress) => {
    // Check if function exists before calling
    if (recordAddressUse) recordAddressUse(address.id, address.useCount || 0);
    onSelect(address);
  };

  const filteredAddresses = () => {
    let list: SavedAddress[] = [];

    switch (activeTab) {
      case 'favorites':
        list = getFavorites();
        break;
      default:
        list = addresses;
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(addr =>
        addr.label.toLowerCase().includes(q) ||
        addr.street.toLowerCase().includes(q) ||
        (addr.city && addr.city.toLowerCase().includes(q)) ||
        (addr.contactName && addr.contactName.toLowerCase().includes(q))
      );
    }

    return list;
  };

  const defaultAddress = getDefault();

  // Helper to handle Geolocation
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // You would typically reverse-geocode this here
        alert(`Location found: ${position.coords.latitude}, ${position.coords.longitude}`);
        // For now, we just alert. In a real app, you'd auto-fill the address.
      },
      () => {
        alert("Unable to retrieve your location");
      }
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`space-y-4 ${className || ''}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <MapPin className={`w-5 h-5 ${type === 'pickup' ? 'text-blue-500' : 'text-orange-500'}`} />
            {type === 'pickup' ? 'Pickup Location' : 'Delivery Location'}
          </h3>
          <p className="text-sm text-muted-foreground">
            Choose from saved addresses or enter a new one
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1 border-dashed"
          onClick={handleCurrentLocation}
        >
          <Navigation className="w-4 h-4 mr-2" />
          Current Location
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1 border-dashed"
          onClick={onManualEntry}
        >
          <Plus className="w-4 h-4 mr-2" />
          Enter New Address
        </Button>
      </div>

      {/* Default Address Quick Select Card */}
      {defaultAddress && !selectedAddress && !searchQuery && (
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <Card className="border-primary/20 bg-primary/5 overflow-hidden">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-full mt-1">
                    <Star className="w-4 h-4 text-primary fill-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">Default: {defaultAddress.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {defaultAddress.street}, {defaultAddress.city}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => handleSelectAddress(defaultAddress)}
                  size="sm"
                  className="ml-4 h-8"
                >
                  Use This
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search saved addresses..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-border/50 pb-1">
        <button
          className={`px-2 py-2 text-sm font-medium transition-colors relative ${
            activeTab === 'all' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
          }`}
          onClick={() => setActiveTab('all')}
        >
          All Locations ({addresses.length})
          {activeTab === 'all' && (
            <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>
        <button
          className={`px-2 py-2 text-sm font-medium transition-colors relative ${
            activeTab === 'favorites' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
          }`}
          onClick={() => setActiveTab('favorites')}
        >
          Favorites ({getFavorites().length})
          {activeTab === 'favorites' && (
            <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>
      </div>

      {/* Address List */}
      <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
        <AnimatePresence mode="popLayout">
          {filteredAddresses().length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MapPin className="w-10 h-10 mx-auto mb-2 opacity-20" />
              <p className="text-sm">No addresses found</p>
              <Button variant="link" size="sm" onClick={onManualEntry} className="mt-1">
                Add a new one
              </Button>
            </div>
          ) : (
            filteredAddresses().map((address, index) => (
              <motion.div
                key={address.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  className={`cursor-pointer transition-all border group hover:border-primary/50 ${
                    selectedAddress?.id === address.id
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-border/50 bg-card/50'
                  }`}
                  onClick={() => handleSelectAddress(address)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-start gap-3">
                      {/* Icon Box */}
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center border shadow-sm">
                        {address.label.toLowerCase() === 'home' ? (
                          <Home className="w-5 h-5 text-blue-500" />
                        ) : address.label.toLowerCase() === 'work' ? (
                          <Briefcase className="w-5 h-5 text-purple-500" />
                        ) : (
                          <MapPin className="w-5 h-5 text-orange-500" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">
                              {address.customLabel || address.label}
                            </span>
                            {address.isDefault && (
                              <Badge variant="secondary" className="text-[10px] h-5 px-1.5">Default</Badge>
                            )}
                          </div>
                          
                          {/* Favorite Star */}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-yellow-500"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(address.id, address.isFavorite);
                            }}
                          >
                            <Star className={`w-3.5 h-3.5 ${address.isFavorite ? 'fill-yellow-500 text-yellow-500' : ''}`} />
                          </Button>
                        </div>

                        <p className="text-xs text-muted-foreground truncate font-medium">
                          {address.street}
                        </p>
                        <p className="text-[10px] text-muted-foreground/70 truncate">
                          {address.city} {address.state ? `, ${address.state}` : ''}
                        </p>
                        
                        {/* Usage Stats (Optional) */}
                        <div className="flex items-center gap-2 mt-2">
                           <span className="flex items-center gap-1 text-[10px] text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded-md">
                             <Clock className="w-3 h-3" />
                             Used {address.useCount || 0} times
                           </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}