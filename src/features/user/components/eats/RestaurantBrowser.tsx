import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, ArrowLeft, Loader2, Clock, MapPin, Star, DollarSign } from 'lucide-react';
import { toast } from 'sonner';

// --- UI Components ---
import { Input } from '../../../../components/ui/input';
import { Button } from '../../../../components/ui/button';
import { Badge } from '../../../../components/ui/badge';
import { User } from '../../../../types';

// --- Firebase ---
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../../../firebaseConfig';

// --- Types ---
export type Restaurant = {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviews: number;
  deliveryTime: string;
  deliveryFee: number;
  minimumOrder?: number;
  image: string;
  cuisine: string[];
  featured: boolean;
  distance: string;
  isOpen: boolean;
  priceRange?: string;
};

type Props = {
  onSelectRestaurant?: (restaurant: Restaurant) => void;
  onBack?: () => void;
  user?: User;
  requestAuth?: (suggestedType?: 'user' | 'driver') => void;
};

const CATEGORIES = [
  { id: 'all', label: 'All', icon: '🍽️' },
  { id: 'pizza', label: 'Pizza', icon: '🍕' },
  { id: 'asian', label: 'Asian', icon: '🍜' },
  { id: 'fast food', label: 'Fast Food', icon: '🍔' },
  { id: 'mexican', label: 'Mexican', icon: '🌮' },
  { id: 'healthy', label: 'Healthy', icon: '🥗' },
  { id: 'desserts', label: 'Desserts', icon: '🍰' },
  { id: 'coffee', label: 'Coffee', icon: '☕' },
  { id: 'grocery', label: 'Grocery', icon: '🛒' },
];

export function RestaurantBrowser({ onSelectRestaurant, onBack, user, requestAuth }: Props) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // New State for Real Data
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  // --- FETCH FROM FIREBASE ---
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        const snapshot = await getDocs(collection(db, 'restaurants'));
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Restaurant[];
        setRestaurants(data);
      } catch (error) {
        console.error("Error fetching restaurants:", error);
        toast.error("Failed to load restaurants");
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  const handleBack = () => {
    if (onBack) onBack();
    else navigate('/');
  };

  // --- DYNAMIC FILTERING ---
  const filteredRestaurants = restaurants.filter(restaurant => {
    const safeName = restaurant.name || "";
    const safeCuisine = restaurant.cuisine || [];
    const safeCategory = restaurant.category || "";

    const matchesSearch = safeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          safeCuisine.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
                          
    const matchesCategory = selectedCategory === 'all' || 
                            safeCategory.toLowerCase().includes(selectedCategory.toLowerCase());

    return matchesSearch && matchesCategory;
  });

  const featuredRestaurants = filteredRestaurants.filter(r => r.featured);
  const otherRestaurants = filteredRestaurants.filter(r => !r.featured);

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* --- Header --- */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleBack} className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
                Portal Eats
              </h1>
              <p className="text-muted-foreground text-sm">Local flavors, delivered fast.</p>
            </div>
          </div>
        </div>

        {/* --- Search & Filter Bar --- */}
        <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md py-4 -mx-4 px-4 md:mx-0 md:px-0 space-y-4 border-b border-border/40">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search sushi, burgers, pizza..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 rounded-xl bg-muted/50 border-transparent focus:bg-background focus:border-amber-500 transition-all shadow-sm"
              />
            </div>
            <Button size="icon" variant="outline" className="h-12 w-12 rounded-xl shrink-0">
              <Filter className="w-5 h-5" />
            </Button>
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`
                  flex items-center gap-2 px-5 py-2.5 rounded-full whitespace-nowrap transition-all font-medium text-sm
                  ${selectedCategory === category.id
                    ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/25 scale-105'
                    : 'bg-card border border-border hover:border-amber-300 hover:bg-amber-50/50'
                  }
                `}
              >
                <span>{category.icon}</span>
                <span>{category.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* --- Grid Content --- */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-amber-500" />
            <p className="text-muted-foreground animate-pulse">Finding the best spots near you...</p>
          </div>
        ) : (
          <div className="space-y-10 pb-20">
            {/* Featured Section */}
            {featuredRestaurants.length > 0 && selectedCategory === 'all' && !searchQuery && (
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
                    Featured in Birmingham
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {featuredRestaurants.map((restaurant) => (
                    <RestaurantCard
                      key={restaurant.id}
                      data={restaurant}
                      onClick={() => {
                        if (onSelectRestaurant) onSelectRestaurant(restaurant);
                        else navigate(`/eats-restaurant/${restaurant.id}`);
                      }}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Main List */}
            <section>
              <h2 className="text-xl font-bold mb-4">
                {selectedCategory === 'all' ? 'All Restaurants' : `${CATEGORIES.find(c => c.id === selectedCategory)?.label} Selection`}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {otherRestaurants.map((restaurant) => (
                  <RestaurantCard
                    key={restaurant.id}
                    data={restaurant}
                    onClick={() => {
                      if (onSelectRestaurant) onSelectRestaurant(restaurant);
                      else navigate(`/eats-restaurant/${restaurant.id}`);
                    }}
                  />
                ))}
              </div>

              {filteredRestaurants.length === 0 && (
                <div className="text-center py-20 text-muted-foreground">
                  <div className="text-4xl mb-4">🔍</div>
                  <p className="text-lg">No restaurants found matching "{searchQuery}"</p>
                  <Button 
                    variant="link" 
                    className="text-amber-600"
                    onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                  >
                    Clear all filters
                  </Button>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Dynamic Image Helper ---
function getDynamicImage(category: string, cuisine: string[]) {
  const searchStr = `${category} ${cuisine?.join(' ')}`.toLowerCase();

  if (searchStr.includes('pizza') || searchStr.includes('italian')) 
    return 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80';
  if (searchStr.includes('asian') || searchStr.includes('sushi') || searchStr.includes('chinese') || searchStr.includes('thai')) 
    return 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800&q=80';
  if (searchStr.includes('fast food') || searchStr.includes('burger') || searchStr.includes('american')) 
    return 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800&q=80';
  if (searchStr.includes('mexican') || searchStr.includes('taco')) 
    return 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80';
  if (searchStr.includes('healthy') || searchStr.includes('salad') || searchStr.includes('vegan') || searchStr.includes('vegetarian')) 
    return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80';
  if (searchStr.includes('dessert') || searchStr.includes('ice cream') || searchStr.includes('sweet') || searchStr.includes('bakery')) 
    return 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&q=80';
  if (searchStr.includes('coffee') || searchStr.includes('cafe') || searchStr.includes('breakfast') || searchStr.includes('sandwich')) 
    return 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80';
  if (searchStr.includes('seafood')) 
    return 'https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?w=800&q=80';
  if (searchStr.includes('bbq') || searchStr.includes('barbecue') || searchStr.includes('steak')) 
    return 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=800&q=80';

  // Fallback: Generic nice restaurant interior
  return 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80';
}


// --- Sub-component: Restaurant Card ---
function RestaurantCard({ data, onClick }: { data: Restaurant; onClick: () => void }) {
  // Defensive fallbacks for CSV data
  const rating = data.rating ? Number(data.rating).toFixed(1) : 'New';
  const reviews = data.reviews ? data.reviews : 0;
  const deliveryFee = data.deliveryFee ? Number(data.deliveryFee).toFixed(2) : '0.00';
  const priceRange = data.priceRange || '$$';

  // Apply the dynamic image matcher
  const displayImage = getDynamicImage(data.category || '', data.cuisine || []);

  return (
    <motion.div
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group cursor-pointer bg-card rounded-2xl overflow-hidden border border-border/50 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300 flex flex-col h-full"
    >
      {/* Image Area */}
      <div className="relative h-48 overflow-hidden bg-muted shrink-0">
        <img
          src={displayImage}
          alt={data.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
        
        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {data.featured && (
            <Badge className="bg-amber-500 hover:bg-amber-600 border-0 text-white shadow-md">Featured</Badge>
          )}
          {!data.isOpen && (
            <Badge variant="destructive" className="shadow-md">Closed</Badge>
          )}
        </div>

        {/* Delivery Time Badge */}
        <div className="absolute bottom-3 right-3 bg-white/95 dark:bg-black/80 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1.5 text-foreground">
          <Clock className="w-3 h-3 text-amber-600" />
          <span>{data.deliveryTime || '25-40'} min</span>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="flex justify-between items-start gap-3">
          <div className="flex-1">
            <h3 className="font-bold text-lg leading-tight group-hover:text-amber-600 transition-colors line-clamp-1">
              {data.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
              {data.cuisine && data.cuisine.length > 0 ? data.cuisine.join(', ') : data.category} • {priceRange}
            </p>
          </div>
          <div className="flex items-center gap-1 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded text-green-700 dark:text-green-400 font-bold text-sm shrink-0">
            <span>{rating}</span>
            <Star className="w-3 h-3 fill-current" />
            {reviews > 0 && <span className="text-[10px] ml-0.5 opacity-70 font-medium">({reviews})</span>}
          </div>
        </div>
        
        <div className="pt-3 border-t border-border/50 flex items-center justify-between text-sm mt-auto">
          <div className="flex items-center gap-1 text-muted-foreground">
            <DollarSign className="w-3.5 h-3.5 text-amber-600" />
            <span className="font-bold text-foreground">${deliveryFee}</span>
            <span className="text-[10px] uppercase font-bold tracking-wider">delivery</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground font-medium">
            <MapPin className="w-3.5 h-3.5" />
            <span>{data.distance || 'Nearby'}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}