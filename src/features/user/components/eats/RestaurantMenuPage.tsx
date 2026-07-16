import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Star, Clock, MapPin, Plus, Minus, ShoppingBag, 
  Trash2, CreditCard, Wallet, AlertCircle, Info, Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

// --- UI Components ---
import { Button } from '../../../../components/ui/button';
import { Badge } from '../../../../components/ui/badge';
import { Card } from '../../../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/tabs';
import { ScrollArea } from '../../../../components/ui/scroll-area';
import { Separator } from '../../../../components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../../../../components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../../../components/ui/dialog';
import { Label } from '../../../../components/ui/label';
import { RadioGroup, RadioGroupItem } from '../../../../components/ui/radio-group';
import { Checkbox } from '../../../../components/ui/checkbox';
import { Textarea } from '../../../../components/ui/textarea';

// --- Firebase ---
import { collection, doc, getDoc, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../../firebaseConfig';

// --- Hooks ---
import { useWallet } from '../../hooks/useWallet';
import { useAuth } from '../../../../hooks/useAuth'; 

// --- Types ---
export type MenuItemOption = { id: string; name: string; price: number; };
export type MenuItemVariant = { id: string; name: string; required: boolean; multiSelect: boolean; options: MenuItemOption[]; };

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  category: string;
  popular?: boolean;
  calories?: number;
  ingredients?: string[];
  nutrition?: { protein: string; carbs: string; fat: string };
  variants?: MenuItemVariant[];
};

export type CartItem = {
  cartId: string;
  menuItem: MenuItem;
  quantity: number;
  selectedVariants: Record<string, MenuItemOption[]>;
  instructions: string;
  totalPrice: number;
};

export function RestaurantMenuPage() {
  const navigate = useNavigate();
  const { id: restaurantId } = useParams();
  const { authUser: user } = useAuth();
  const { balance, deductFunds, getFormattedBalance } = useWallet();

  // --- State ---
  const [restaurant, setRestaurant] = useState<any>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("All");

  // Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  // Item Detail Modal State
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [itemQuantity, setItemQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, MenuItemOption[]>>({});
  const [instructions, setInstructions] = useState("");

  // Checkout State
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'card'>('wallet');
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- 1. Fetch Restaurant & Menu Data ---
  useEffect(() => {
    if (!restaurantId) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch Restaurant Details
        const restDoc = await getDoc(doc(db, 'restaurants', restaurantId));
        if (restDoc.exists()) {
          setRestaurant({ id: restDoc.id, ...restDoc.data() });
        } else {
          toast.error("Restaurant not found");
          navigate('/eats-browse');
          return;
        }

        // Fetch Menu Items
        const menuRef = collection(db, 'restaurants', restaurantId, 'menu');
        const snapshot = await getDocs(menuRef);
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem));
        setMenuItems(items);
        
      } catch (error) {
        console.error("Error fetching menu:", error);
        toast.error("Failed to load menu");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [restaurantId, navigate]);

  // --- Derived Data ---
  const categories = useMemo(() => {
    const cats = new Set(menuItems.map(i => i.category));
    return ["All", ...Array.from(cats)];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    if (activeCategory === "All") return menuItems;
    return menuItems.filter(i => i.category === activeCategory);
  }, [activeCategory, menuItems]);

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.totalPrice, 0);
  }, [cart]);

  const deliveryFee = restaurant?.deliveryFee || 2.99;
  const serviceFee = (cartTotal * 0.10); 
  const finalTotal = cartTotal + deliveryFee + serviceFee;
  const hasSufficientFunds = balance >= finalTotal;

  // --- Handlers ---
  const openItemModal = (item: MenuItem) => {
    setSelectedItem(item);
    setItemQuantity(1);
    setSelectedVariants({});
    setInstructions("");
  };

  const handleVariantToggle = (variantId: string, option: MenuItemOption, isMulti: boolean) => {
    setSelectedVariants(prev => {
      const current = prev[variantId] || [];
      if (isMulti) {
        const exists = current.find(o => o.id === option.id);
        if (exists) return { ...prev, [variantId]: current.filter(o => o.id !== option.id) };
        return { ...prev, [variantId]: [...current, option] };
      }
      return { ...prev, [variantId]: [option] };
    });
  };

  const calculateItemPrice = (item: MenuItem, qty: number, variants: Record<string, MenuItemOption[]>) => {
    let unitPrice = item.price;
    Object.values(variants).forEach(options => {
      options.forEach(opt => unitPrice += opt.price);
    });
    return unitPrice * qty;
  };

  const addToCart = () => {
    if (!selectedItem) return;

    if (selectedItem.variants) {
      for (const variant of selectedItem.variants) {
        if (variant.required && (!selectedVariants[variant.id] || selectedVariants[variant.id].length === 0)) {
          toast.error(`Please select a ${variant.name}`);
          return;
        }
      }
    }

    const newItem: CartItem = {
      cartId: Math.random().toString(36).substr(2, 9),
      menuItem: selectedItem,
      quantity: itemQuantity,
      selectedVariants: selectedVariants,
      instructions: instructions,
      totalPrice: calculateItemPrice(selectedItem, itemQuantity, selectedVariants)
    };

    setCart(prev => [...prev, newItem]);
    setSelectedItem(null);
    toast.success(`Added ${itemQuantity}x ${selectedItem.name} to cart`);
  };

  const removeFromCart = (cartId: string) => {
    setCart(prev => prev.filter(item => item.cartId !== cartId));
    toast.success("Item removed");
  };

  const handlePlaceOrder = async () => {
    if (!user) return toast.error("Please login to place an order");
    if (cart.length === 0) return;
    if (paymentMethod === 'wallet' && !hasSufficientFunds) return toast.error("Insufficient wallet balance");

    setIsSubmitting(true);
    try {
      if (paymentMethod === 'wallet') {
        const success = await deductFunds(finalTotal, `Order from ${restaurant?.name}`);
        if (!success) throw new Error("Payment failed");
      }

      const orderPayload = {
        userId: user.id,
        restaurantId: restaurantId,
        restaurantName: restaurant?.name,
        restaurantImage: restaurant?.image,
        items: cart,
        subtotal: cartTotal,
        deliveryFee,
        serviceFee,
        total: finalTotal,
        status: 'preparing', 
        paymentMethod,
        deliveryInstructions,
        createdAt: serverTimestamp(),
        deliveryAddress: "123 Main St" // TODO: Add real address selector later
      };

      const docRef = await addDoc(collection(db, 'foodOrders'), orderPayload);

      setCart([]);
      setIsCheckoutOpen(false);
      toast.success("Order placed successfully!");
      navigate(`/tracking/${docRef.id}`); 

    } catch (error: any) {
      toast.error(error.message || "Failed to place order");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-amber-500" />
        <p className="text-muted-foreground animate-pulse">Loading menu...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* --- HERO HEADER --- */}
      <div className="relative h-64 md:h-80 bg-muted">
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10" />
        <img 
          src={restaurant?.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80"} 
          alt={restaurant?.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 left-4 z-20">
            <Button variant="secondary" size="sm" onClick={() => navigate('/eats-browse')} className="rounded-full shadow-lg">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 z-20 text-white">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl font-bold mb-3">{restaurant?.name}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm font-medium">
              <span className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-lg">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> {restaurant?.rating} ({restaurant?.reviews})
              </span>
              <span className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-lg">
                <Clock className="w-4 h-4" /> {restaurant?.deliveryTime} min
              </span>
              <span className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-lg">
                <MapPin className="w-4 h-4" /> {restaurant?.distance || '1.2 mi'}
              </span>
            </div>
            <p className="mt-3 text-gray-300 text-sm max-w-2xl line-clamp-2">
              {restaurant?.fullAddress} • {restaurant?.cuisine?.join(', ')}
            </p>
          </div>
        </div>
      </div>

      {/* --- MENU CONTENT --- */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {menuItems.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed border-border mt-8">
             <Info className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
             <h2 className="text-xl font-bold mb-2">Menu Not Available</h2>
             <p className="text-muted-foreground">This restaurant hasn't uploaded their menu yet.</p>
             <Button variant="outline" className="mt-6" onClick={() => navigate('/eats-browse')}>
               Browse other restaurants
             </Button>
          </div>
        ) : (
          <>
            {/* Categories */}
            <div className="flex overflow-x-auto pb-4 gap-2 scrollbar-hide mb-6 sticky top-0 z-30 bg-background/95 backdrop-blur py-3 -mx-4 px-4 md:mx-0 md:px-0">
                {categories.map(cat => (
                    <Button 
                        key={cat} 
                        variant={activeCategory === cat ? "default" : "outline"}
                        onClick={() => setActiveCategory(cat)}
                        className={`rounded-full whitespace-nowrap transition-all ${activeCategory === cat ? 'bg-amber-500 text-white hover:bg-amber-600' : ''}`}
                    >
                        {cat}
                    </Button>
                ))}
            </div>

            {/* Menu Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map(item => (
                    <motion.div 
                        layout 
                        key={item.id} 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }}
                        className="group cursor-pointer h-full"
                        onClick={() => openItemModal(item)}
                    >
                        <Card className="h-full hover:shadow-lg hover:border-amber-200 transition-all overflow-hidden bg-card flex flex-col justify-between">
                            <div className="flex h-full p-4 gap-4">
                                <div className="flex-1 flex flex-col">
                                    <div>
                                        <h3 className="font-bold text-lg mb-1 group-hover:text-amber-600 transition-colors leading-tight">{item.name}</h3>
                                        <p className="text-sm text-muted-foreground line-clamp-2 leading-snug">{item.description}</p>
                                    </div>
                                    <div className="mt-auto pt-4 flex items-center gap-3">
                                        <span className="font-bold text-lg text-foreground">
                                          ${Number(item.price).toFixed(2)}
                                        </span>
                                        {item.calories && (
                                          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                                            {item.calories} Cal
                                          </span>
                                        )}
                                    </div>
                                </div>
                                <div className="w-28 h-28 shrink-0 bg-muted rounded-xl overflow-hidden relative shadow-sm">
                                    <img src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80"} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    <div className="absolute bottom-1 right-1 bg-white/90 backdrop-blur rounded-full p-1.5 shadow-sm text-black">
                                        <Plus className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>
                        </Card>
                    </motion.div>
                ))}
            </div>
          </>
        )}
      </div>

      {/* --- CART FLOATING BAR --- */}
      <AnimatePresence>
        {cart.length > 0 && (
            <motion.div 
                initial={{ y: 100 }} 
                animate={{ y: 0 }} 
                exit={{ y: 100 }}
                className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t z-40 shadow-[0_-10px_40px_rgba(0,0,0,0.1)]"
            >
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="bg-amber-500 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-inner">
                            {cart.reduce((acc, i) => acc + i.quantity, 0)}
                        </div>
                        <div>
                            <p className="font-black text-xl text-foreground">${cartTotal.toFixed(2)}</p>
                            <p className="text-xs text-muted-foreground font-medium">Plus taxes & fees</p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" size="lg" className="hidden sm:flex" onClick={() => setIsCheckoutOpen(true)}>
                          View Cart
                        </Button>
                        <Button size="lg" className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-8 shadow-lg shadow-amber-500/20" onClick={() => setIsCheckoutOpen(true)}>
                          Checkout
                        </Button>
                    </div>
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      {/* --- ITEM DETAILS DIALOG --- */}
      <Dialog open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-hidden p-0 gap-0 flex flex-col bg-background rounded-2xl">
            <ScrollArea className="flex-1">
              <div className="relative h-56 w-full bg-muted shrink-0">
                  <img src={selectedItem?.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80"} className="w-full h-full object-cover" alt={selectedItem?.name} />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
              </div>
              <div className="p-6 pt-2">
                  <DialogHeader className="mb-4">
                      <div className="flex justify-between items-start gap-4">
                        <DialogTitle className="text-2xl font-bold leading-tight">{selectedItem?.name}</DialogTitle>
                        <span className="text-xl font-bold">${Number(selectedItem?.price).toFixed(2)}</span>
                      </div>
                      <p className="text-muted-foreground leading-relaxed mt-2">{selectedItem?.description}</p>
                      
                      {/* Nutrition Tags (If generated by script) */}
                      {selectedItem?.calories && (
                        <div className="flex items-center gap-3 mt-4 text-xs font-medium">
                          <span className="bg-orange-100 text-orange-800 px-2.5 py-1 rounded-md flex items-center gap-1">
                            🔥 {selectedItem.calories} Cal
                          </span>
                        </div>
                      )}
                  </DialogHeader>

                  {/* Variants / Options (If they exist) */}
                  {selectedItem?.variants && selectedItem.variants.length > 0 && (
                    <div className="space-y-6 mb-6">
                        {selectedItem.variants.map(variant => (
                            <div key={variant.id} className="space-y-3 bg-muted/30 p-4 rounded-xl border border-border/50">
                                <div className="flex justify-between items-center mb-1">
                                    <Label className="text-base font-bold">{variant.name}</Label>
                                    {variant.required && <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-0 text-[10px] uppercase font-bold tracking-wider">Required</Badge>}
                                </div>
                                
                                {variant.multiSelect ? (
                                    <div className="space-y-2">
                                        {variant.options.map(opt => {
                                            const isChecked = selectedVariants[variant.id]?.some(o => o.id === opt.id);
                                            return (
                                                <div key={opt.id} className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:border-amber-300 transition-colors bg-card"
                                                    onClick={() => handleVariantToggle(variant.id, opt, true)}>
                                                    <div className="flex items-center gap-3">
                                                        <Checkbox checked={isChecked} />
                                                        <span className="font-medium">{opt.name}</span>
                                                    </div>
                                                    {opt.price > 0 && <span className="text-muted-foreground text-sm">+${opt.price.toFixed(2)}</span>}
                                                </div>
                                            )
                                        })}
                                    </div>
                                ) : (
                                    <RadioGroup value={selectedVariants[variant.id]?.[0]?.id} onValueChange={(val) => {
                                        const opt = variant.options.find(o => o.id === val);
                                        if(opt) handleVariantToggle(variant.id, opt, false);
                                    }}>
                                        {variant.options.map(opt => (
                                            <div key={opt.id} className="flex items-center justify-between p-3 border rounded-lg hover:border-amber-300 transition-colors bg-card cursor-pointer">
                                                <div className="flex items-center gap-3">
                                                    <RadioGroupItem value={opt.id} id={opt.id} />
                                                    <Label htmlFor={opt.id} className="cursor-pointer font-medium">{opt.name}</Label>
                                                </div>
                                                {opt.price > 0 && <span className="text-muted-foreground text-sm">+${opt.price.toFixed(2)}</span>}
                                            </div>
                                        ))}
                                    </RadioGroup>
                                )}
                            </div>
                        ))}
                    </div>
                  )}

                  {/* Special Instructions */}
                  <div className="mb-6 pt-4">
                      <Label className="mb-2 block font-bold">Special Instructions</Label>
                      <Textarea 
                          placeholder="e.g. No onions, sauce on the side..." 
                          value={instructions} 
                          onChange={(e) => setInstructions(e.target.value)}
                          className="resize-none bg-muted/30 focus:bg-background transition-colors"
                      />
                  </div>
              </div>
            </ScrollArea>

            {/* Sticky Footer */}
            <div className="p-4 border-t bg-background shrink-0 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-4 bg-muted rounded-xl p-1.5 h-14">
                        <Button variant="ghost" size="icon" className="h-full w-10 hover:bg-background rounded-lg" onClick={() => setItemQuantity(Math.max(1, itemQuantity - 1))}><Minus className="w-4 h-4"/></Button>
                        <span className="w-4 text-center font-bold text-lg">{itemQuantity}</span>
                        <Button variant="ghost" size="icon" className="h-full w-10 hover:bg-background rounded-lg" onClick={() => setItemQuantity(itemQuantity + 1)}><Plus className="w-4 h-4"/></Button>
                    </div>
                    <Button className="flex-1 h-14 text-lg font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-500/20" onClick={addToCart}>
                        Add • ${(selectedItem ? calculateItemPrice(selectedItem, itemQuantity, selectedVariants) : 0).toFixed(2)}
                    </Button>
                </div>
            </div>
        </DialogContent>
      </Dialog>

      {/* --- CHECKOUT SHEET --- */}
      <Sheet open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <SheetContent className="w-full sm:max-w-lg flex flex-col h-full p-0">
            <SheetHeader className="p-6 pb-4 border-b">
                <SheetTitle className="text-2xl font-bold">Checkout</SheetTitle>
            </SheetHeader>
            
            <ScrollArea className="flex-1 p-6">
                <div className="space-y-8">
                    {/* Items Review */}
                    <section>
                        <h3 className="font-bold flex items-center gap-2 mb-4 text-lg"><ShoppingBag className="w-5 h-5 text-amber-500"/> Order Summary</h3>
                        <div className="space-y-4">
                          {cart.map(item => (
                              <div key={item.cartId} className="flex justify-between group">
                                  <div className="flex gap-4">
                                      <div className="font-bold bg-muted text-muted-foreground w-8 h-8 rounded-lg flex items-center justify-center shrink-0">
                                        {item.quantity}
                                      </div>
                                      <div>
                                          <p className="font-bold text-foreground">{item.menuItem.name}</p>
                                          <div className="text-muted-foreground text-sm space-y-1 mt-1">
                                              {Object.values(item.selectedVariants).flat().map(v => (
                                                  <p key={v.id}>+ {v.name}</p>
                                              ))}
                                          </div>
                                          {item.instructions && <p className="text-sm italic text-amber-600 mt-1.5 bg-amber-50 dark:bg-amber-950/30 p-2 rounded-md border border-amber-200/50">"{item.instructions}"</p>}
                                      </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-bold">${item.totalPrice.toFixed(2)}</p>
                                    <button 
                                      onClick={() => removeFromCart(item.cartId)}
                                      className="text-xs text-red-500 opacity-0 group-hover:opacity-100 transition-opacity mt-1 hover:underline"
                                    >
                                      Remove
                                    </button>
                                  </div>
                              </div>
                          ))}
                        </div>
                    </section>

                    <Separator />

                    {/* Delivery Details */}
                    <section className="space-y-4">
                        <h3 className="font-bold flex items-center gap-2 text-lg"><MapPin className="w-5 h-5 text-amber-500"/> Delivery Details</h3>
                        <div className="p-4 border rounded-xl bg-card hover:border-amber-300 transition-colors cursor-pointer">
                            <p className="font-bold text-foreground">Home</p>
                            <p className="text-sm text-muted-foreground mt-0.5">123 Main St, Apt 4B, Birmingham, AL</p>
                        </div>
                        <Textarea 
                            placeholder="Add delivery instructions (e.g. Gate code, leave at door)..." 
                            value={deliveryInstructions}
                            onChange={(e) => setDeliveryInstructions(e.target.value)}
                            className="bg-muted/50 border-transparent focus:border-amber-500 transition-colors"
                        />
                    </section>

                    <Separator />

                    {/* Payment */}
                    <section className="space-y-4">
                        <h3 className="font-bold flex items-center gap-2 text-lg"><CreditCard className="w-5 h-5 text-amber-500"/> Payment</h3>
                        <Tabs value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as any)} className="w-full">
                            <TabsList className="grid w-full grid-cols-2 p-1 bg-muted rounded-xl h-12">
                                <TabsTrigger value="wallet" className="rounded-lg font-medium">Wallet</TabsTrigger>
                                <TabsTrigger value="card" className="rounded-lg font-medium">Credit Card</TabsTrigger>
                            </TabsList>
                            <TabsContent value="wallet" className="mt-4">
                                <div className={`p-5 rounded-xl border-2 transition-all ${paymentMethod === 'wallet' ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/20' : 'border-border'}`}>
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold flex items-center gap-2 text-foreground">
                                          <Wallet className="w-5 h-5 text-amber-500" /> Portal Balance
                                        </span>
                                        <span className="font-black text-lg">{getFormattedBalance()}</span>
                                    </div>
                                    {!hasSufficientFunds && (
                                        <div className="mt-4 text-sm text-red-600 flex items-center gap-2 bg-red-50 dark:bg-red-950/30 p-3 rounded-lg border border-red-200">
                                            <AlertCircle className="w-4 h-4 shrink-0" /> 
                                            Insufficient funds. Please add ${(finalTotal - balance).toFixed(2)} to your wallet.
                                        </div>
                                    )}
                                </div>
                            </TabsContent>
                            <TabsContent value="card" className="mt-4">
                                <div className="p-6 border rounded-xl bg-muted/30 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                                    <CreditCard className="w-8 h-8 opacity-50" />
                                    Secure card processing via Stripe will be available here.
                                </div>
                            </TabsContent>
                        </Tabs>
                    </section>
                </div>
            </ScrollArea>

            {/* Checkout Footer */}
            <div className="p-6 border-t bg-background shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
                <div className="space-y-2 text-sm mb-6 text-muted-foreground font-medium">
                    <div className="flex justify-between"><span>Subtotal</span><span className="text-foreground">${cartTotal.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span>Delivery Fee</span><span className="text-foreground">${deliveryFee.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span>Taxes & Fees</span><span className="text-foreground">${serviceFee.toFixed(2)}</span></div>
                    <div className="flex justify-between font-black text-xl pt-3 border-t mt-3 text-foreground">
                      <span>Total</span>
                      <span>${finalTotal.toFixed(2)}</span>
                    </div>
                </div>
                <Button 
                  className="w-full h-14 text-lg font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/25" 
                  onClick={handlePlaceOrder} 
                  disabled={isSubmitting || (paymentMethod === 'wallet' && !hasSufficientFunds)}
                >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2"><Loader2 className="w-5 h-5 animate-spin" /> Processing...</span>
                    ) : (
                      `Place Order • $${finalTotal.toFixed(2)}`
                    )}
                </Button>
            </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}