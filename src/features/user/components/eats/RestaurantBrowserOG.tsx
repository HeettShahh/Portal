import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, ArrowLeft, Loader2, Clock, MapPin, Star, } from 'lucide-react';
import { Input } from '../../../../components/ui/input';
import { Button } from '../../../../components/ui/button';
import { Badge } from '../../../../components/ui/badge';
import { Card } from '../../../../components/ui/card';

// Firebase
import { collection, getDocs, query, where } from 'firebase/firestore';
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
  minimumOrder: number;
  image: string;
  cuisine: string[];
  featured?: boolean;
  distance?: string;
  isOpen?: boolean;
  priceRange?: string; // e.g. "$", "$$", "$$$"
};

// --- Constants ---
const CATEGORY_ICONS: Record<string, string> = {
  all: '🍽️', pizza: '🍕', asian: '🍜', 'fast-food': '🍔',
  mexican: '🌮', healthy: '🥗', desserts: '🍰', coffee: '☕', grocery: '🛒'
};

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'pizza', label: 'Pizza' },
  { id: 'asian', label: 'Asian' },
  { id: 'fast-food', label: 'Fast Food' },
  { id: 'mexican', label: 'Mexican' },
  { id: 'healthy', label: 'Healthy' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'coffee', label: 'Coffee' },
];

export function RestaurantBrowser() {
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // --- 1. Fetch Restaurants from Firebase ---
  useEffect(() => {
    const fetchRestaurants = async () => {
      setLoading(true);
      try {
        const ref = collection(db, 'restaurants');
        const snapshot = await getDocs(ref);
        
        // Map docs to Restaurant type
        const data = snapshot.docs.map(doc => ({ 
            id: doc.id, 
            ...doc.data() 
        })) as Restaurant[];
        
        setRestaurants(data);
      } catch (error) {
        console.error("Error fetching restaurants:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  // --- 2. Client-Side Filtering ---
  const filteredRestaurants = restaurants.filter(r => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = r.name.toLowerCase().includes(query) || 
                          r.cuisine?.some(c => c.toLowerCase().includes(query));
    const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* --- Header --- */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent">
                Portal Eats
              </h1>
              <p className="text-muted-foreground">Local flavors, delivered fast.</p>
            </div>
          </div>
        </div>

        {/* --- Search & Filter Bar --- */}
        <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-md py-4 -mx-4 px-4 md:mx-0 md:px-0 space-y-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input 
                placeholder="Search for sushi, burgers, pizza..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 rounded-xl bg-muted/50 border-transparent focus:bg-background focus:border-primary transition-all"
              />
            </div>
            <Button size="icon" variant="outline" className="h-12 w-12 rounded-xl shrink-0">
              <Filter className="w-5 h-5" />
            </Button>
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`
                  flex items-center gap-2 px-5 py-2.5 rounded-full whitespace-nowrap transition-all font-medium text-sm
                  ${selectedCategory === cat.id 
                    ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/25 scale-105' 
                    : 'bg-card border hover:border-amber-300 hover:bg-amber-50/50'
                  }
                `}
              >
                <span>{CATEGORY_ICONS[cat.id] || '🍽️'}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* --- Restaurant Grid --- */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
            {filteredRestaurants.map((restaurant) => (
              <RestaurantCard 
                key={restaurant.id} 
                data={restaurant} 
                onClick={() => navigate(`/restaurant/${restaurant.id}`)} 
              />
            ))}
            
            {filteredRestaurants.length === 0 && (
              <div className="col-span-full text-center py-20 text-muted-foreground">
                <p className="text-lg">No restaurants found matching "{searchQuery}"</p>
                <Button variant="link" onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}>
                    Clear Filters
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// --- Sub-component: Restaurant Card ---
function RestaurantCard({ data, onClick }: { data: Restaurant, onClick: () => void }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }} 
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group cursor-pointer bg-card rounded-2xl overflow-hidden border border-border/50 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300"
    >
      {/* Image Area */}
      <div className="relative h-48 overflow-hidden bg-gray-100">
        <img 
          src={data.image || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80"} 
          alt={data.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60" />
        
        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {data.featured && (
            <Badge className="bg-amber-500 hover:bg-amber-600 border-0 text-white">Featured</Badge>
          )}
        </div>

        {/* Bottom Badge */}
        <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold shadow-sm text-black flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {data.deliveryTime || '30-45'} min
        </div>
      </div>

      {/* Content Area */}
      <div className="p-4 space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-bold text-lg leading-tight group-hover:text-amber-600 transition-colors">
              {data.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
              {data.cuisine?.join(', ') || data.category} • {data.priceRange || '$$'}
            </p>
          </div>
          <div className="flex items-center gap-1 bg-green-50 px-1.5 py-0.5 rounded text-green-700 font-bold text-sm">
            <span>{data.rating || 'New'}</span>
            <Star className="w-3 h-3 fill-green-700" />
          </div>
        </div>
        
        <div className="pt-3 border-t flex items-center justify-between text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
               <span className="text-amber-600 font-bold">${data.deliveryFee?.toFixed(2) || '0.00'}</span> Delivery
            </span>
            <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {data.distance || '1.2 mi'}
            </span>
        </div>
      </div>
    </motion.div>
  );
}