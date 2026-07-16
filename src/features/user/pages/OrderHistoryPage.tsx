import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';
import { useWallet } from '../hooks/useWallet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { Textarea } from '../../../components/ui/textarea';
import { useOrderHistory, type Order, type OrderStatus } from '../hooks/useOrderHistory';
import {
  ArrowLeft,
  Search,
  Package,
  MapPin,
  Clock,
  DollarSign,
  Phone,
  User,
  Star,
  Download,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  XCircle,
  Truck,
  Filter,
  MessageSquare,
  Calendar,
  CheckCheck,
  Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import { toast } from 'sonner';

type OrderHistoryPageProps = {
  onBack: () => void;
  userId?: string;
};

// Draft key matches PackageRequestForm
const DRAFT_KEY = 'portal_package_draft';

export function OrderHistoryPage({ onBack, userId }: OrderHistoryPageProps) {
  const {
    orders,
    loading,
    rateOrder,
    cancelOrder,
    getTransportModeLabel,
    getStatusLabel,
    getStatusColor,
  } = useOrderHistory(userId);
  
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingOrderId, setRatingOrderId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'price' | 'status'>('date');

  // ✅ FIXED: Get wallet functions for driver earnings
  const { addDriverEarning, addTip } = useWallet();

  // ✅ FIXED: When delivery completes, create earning transaction
  const handleDeliveryComplete = async (delivery: Order): Promise<void> => {
    try {
      // Calculate earning (base + distance bonus)
      const baseEarning = 5.00;
      const distanceBonus = (delivery.distance || 0) * 0.25;
      const totalEarning = baseEarning + distanceBonus;
      
      // Record base earning in wallet
      const success = await addDriverEarning(
        totalEarning,
        `Delivery: ${delivery.pickupAddress} → ${delivery.dropoffAddress}`,
        delivery.id
      );
      
      if (success) {
        console.log(`✅ Earned $${totalEarning.toFixed(2)} for delivery ${delivery.id}`);
      }
      
      // If there's a tip, add it too
      if (delivery.price && delivery.price > 0) { // Assuming price field may contain tip info
        await addTip(
          delivery.price * 0.1, // Example: 10% of delivery price as tip estimation
          `Tip from customer for delivery ${delivery.trackingNumber}`,
          delivery.id
        );
      }
    } catch (error) {
      console.error('Error creating driver earning:', error);
      toast.error('Failed to record earning');
    }
  };

  // Filter Logic
  const filteredOrders = orders
    .filter((order) => {
      const matchesSearch =
        searchQuery === '' ||
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.pickupAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.dropoffAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.packageDescription.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return (
          new Date(b.date || 0).getTime() -
          new Date(a.date || 0).getTime()
        );
      }
      if (sortBy === 'price') return b.price - a.price;
      return a.status.localeCompare(b.status);
    });
  

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading history...</div>;
  }
  
  const handleRateOrder = (orderId: string) => {
    setRatingOrderId(orderId);
    const order = orders.find((o) => o.id === orderId);
    if (order?.rating) {
      setRating(order.rating);
      setReview(order.review || '');
    }
    setShowRatingModal(true);
  };

  const handleSubmitRating = async () => {
    if (!ratingOrderId || rating === 0) return;

    try {
      await rateOrder(ratingOrderId, rating, review);
      toast.success('Rating submitted successfully!');
      setShowRatingModal(false);
      setRatingOrderId(null);
      setRating(0);
      setReview('');
    } catch {
      toast.error('Failed to submit rating');
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await cancelOrder(orderId);
      toast.success('Order cancelled successfully');
    } catch {
      toast.error('Failed to cancel order');
    }
  };

  // ✅ REORDER LOGIC: Maps old order to form draft and redirects
  const handleReorder = (order: Order) => {
    const draftData = {
      pickupAddress: order.pickupAddress,
      pickupName: order.pickupName || "",
      pickupPhone: order.pickupPhone || "",
      dropoffAddress: order.dropoffAddress,
      dropoffName: order.dropoffName || "",
      dropoffPhone: order.dropoffPhone || "",
      packageDescription: order.packageDescription,
      packageWeight: order.packageWeight || "light",
      packageSize: order.packageSize || "small",
      packageValue: order.packageValue || "",
    };

    localStorage.setItem(DRAFT_KEY, JSON.stringify(draftData));
    toast.success('Order details copied! Starting new request...');
    navigate('/request'); 
  };

  // ✅ RECEIPT LOGIC: Opens a print window (User can Save as PDF)
  const handleDownloadReceipt = (order: Order) => {
    const receiptWindow = window.open('', '', 'width=600,height=800');
    if (receiptWindow) {
      const receiptContent = `
        <html>
          <head>
            <title>Receipt - ${order.trackingNumber}</title>
            <style>
              body { font-family: sans-serif; padding: 40px; }
              h1 { border-bottom: 2px solid #333; padding-bottom: 10px; }
              .row { display: flex; justify-content: space-between; margin-bottom: 10px; }
              .bold { font-weight: bold; }
              .footer { margin-top: 40px; font-size: 12px; color: #666; text-align: center; }
            </style>
          </head>
          <body>
            <h1>OFFICIAL RECEIPT</h1>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
            <p><strong>Tracking #:</strong> ${order.trackingNumber}</p>
            <hr />
            <div class="row"><span>Base Fare:</span> <span>$${order.price.toFixed(2)}</span></div>
            ${order.insuranceFee ? `<div class="row"><span>Insurance:</span> <span>$${order.insuranceFee.toFixed(2)}</span></div>` : ''}
            <div class="row bold"><span>TOTAL PAID:</span> <span>$${(order.price + (order.insuranceFee || 0)).toFixed(2)}</span></div>
            <hr />
            <h3>Route Details</h3>
            <p><strong>From:</strong> ${order.pickupAddress}</p>
            <p><strong>To:</strong> ${order.dropoffAddress}</p>
            <div class="footer">Thank you for your business!</div>
            <script>window.print();</script>
          </body>
        </html>
      `;
      receiptWindow.document.write(receiptContent);
      receiptWindow.document.close();
    } else {
        toast.error("Pop-up blocked. Please allow pop-ups to print receipt.");
    }
  };

  const handleContactSupport = (order: Order) => {
    toast.success(`Opening support for ${order.trackingNumber}`);
    navigate('/messages');
  };

  // ✅ UPDATED: Handle ALL statuses including Scheduled/Completed
  const statusCounts = {
    all: orders.length,
    active: orders.filter(o => ['pending', 'driver-assigned', 'picked-up', 'in-transit'].includes(o.status)).length,
    scheduled: orders.filter(o => o.status === 'scheduled').length,
    completed: orders.filter(o => ['delivered', 'completed'].includes(o.status)).length,
  };

  // ✅ UPDATED: Map icons for new statuses
  const getStatusIcon = (status: OrderStatus) => {
    const icons: Record<string, any> = {
      pending: Clock,
      scheduled: Calendar,
      'driver-assigned': User,
      'picked-up': Package,
      'in-transit': Truck,
      delivered: CheckCircle,
      completed: CheckCheck,
      cancelled: XCircle,
    };
    const Icon = icons[status] || AlertCircle;
    return <Icon className="w-4 h-4" />;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.nav
        className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-40"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16 gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-xl">Order History</h1>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatedSection>
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-4 mb-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Orders</p>
                      <p className="text-2xl">{orders.length}</p>
                    </div>
                    <Package className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Completed</p>
                      <p className="text-2xl">{statusCounts.completed}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Active & Scheduled</p>
                      <p className="text-2xl">
                        {statusCounts.active + statusCounts.scheduled}
                      </p>
                    </div>
                    <Truck className="w-8 h-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Spent</p>
                      <p className="text-2xl">
                        ${orders.reduce((sum, o) => sum + o.price, 0).toFixed(2)}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Search and Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by order ID, tracking number, address..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select
                  value={selectedStatus}
                  onValueChange={(value) => setSelectedStatus(value as OrderStatus | 'all')}
                >
                  <SelectTrigger className="w-full md:w-[200px]">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="driver-assigned">Driver Assigned</SelectItem>
                    <SelectItem value="picked-up">Picked Up</SelectItem>
                    <SelectItem value="in-transit">In Transit</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
                  <SelectTrigger className="w-full md:w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">Sort by Date</SelectItem>
                    <SelectItem value="price">Sort by Price</SelectItem>
                    <SelectItem value="status">Sort by Status</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Orders List */}
          <div className="space-y-4">
            <AnimatePresence>
              {filteredOrders.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No orders found</p>
                      <p className="text-sm text-muted-foreground">
                        Try adjusting your search or filters
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                filteredOrders.map((order, index) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          {/* Header */}
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <Badge
                                className={`${getStatusColor(order.status)} text-white`}
                              >
                                {getStatusIcon(order.status)}
                                <span className="ml-1">{getStatusLabel(order.status)}</span>
                              </Badge>
                              {order.type === 'scheduled' && (
                                <Badge variant="outline" className="border-blue-200 text-blue-700 bg-blue-50">
                                  Scheduled
                                </Badge>
                              )}
                              <span className="text-sm font-mono text-muted-foreground">{order.trackingNumber}</span>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl">${order.price.toFixed(2)}</p>
                              <span className="text-xs text-muted-foreground">
                                {new Date(order.date).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                          </div>
                          
                          <Separator />
                          {/* Route */}
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <div className="flex items-start gap-2">
                                <MapPin className="w-4 h-4 text-green-600 mt-1 flex-shrink-0" />
                                <div>
                                  <p className="text-xs text-muted-foreground">Pickup</p>
                                  <p className="text-sm">{order.pickupAddress}</p>
                                  {(order.pickupName || order.pickupPhone) && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {order.pickupName} • {order.pickupPhone}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-start gap-2">
                                <MapPin className="w-4 h-4 text-red-600 mt-1 flex-shrink-0" />
                                <div>
                                  <p className="text-xs text-muted-foreground">Dropoff</p>
                                  <p className="text-sm">{order.dropoffAddress}</p>
                                  {(order.dropoffName || order.dropoffPhone) && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {order.dropoffName} • {order.dropoffPhone}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Details */}
                          <div className="flex flex-wrap gap-4 text-sm">
                            <div className="flex items-center gap-1">
                              <Package className="w-4 h-4 text-muted-foreground" />
                              <span>{order.packageDescription} ({order.packageSize})</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Truck className="w-4 h-4 text-muted-foreground" />
                              <span>{getTransportModeLabel(order.transportMode)}</span>
                            </div>
                            {order.insurance && (
                              <div className="flex items-center gap-1">
                                <Shield className="w-4 h-4 text-blue-600" />
                                <span>Insured</span>
                              </div>
                            )}
                          </div>

                          {/* Driver Info */}
                          {order.driverName && (
                            <>
                              <Separator />
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <User className="w-8 h-8 p-1.5 bg-muted rounded-full" />
                                  <div>
                                    <p className="text-sm">{order.driverName}</p>
                                    <div className="flex items-center gap-2">
                                      <Phone className="w-3 h-3 text-muted-foreground" />
                                      <p className="text-xs text-muted-foreground">
                                        {order.driverPhone}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                                {order.driverRating && (
                                  <div className="flex items-center gap-1">
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    <span className="text-sm">{order.driverRating}</span>
                                  </div>
                                )}
                              </div>
                            </>
                          )}

                          {/* Actions */}
                          <Separator />
                          <div className="flex flex-wrap gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedOrder(order)}
                            >
                              <AlertCircle className="w-4 h-4 mr-2" />
                              Details
                            </Button>
                            
                            {(order.status === 'delivered' || order.status === 'completed') && (
                              <>
                                {/* Receipt Button */}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDownloadReceipt(order)}
                                >
                                  <Download className="w-4 h-4 mr-2" />
                                  Receipt
                                </Button>
                                
                                {/* Reorder Button */}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleReorder(order)}
                                >
                                  <RefreshCw className="w-4 h-4 mr-2" />
                                  Reorder
                                </Button>
                                
                                {/* Rate Button */}
                                {!order.rating && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleRateOrder(order.id)}
                                  >
                                    <Star className="w-4 h-4 mr-2" />
                                    Rate
                                  </Button>
                                )}
                                
                                {/* ✅ NEW: Create Driver Earning Button */}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeliveryComplete(order)}
                                  className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                                >
                                  💰 Record Earning
                                </Button>
                              </>
                            )}
                            
                            {(order.status === 'pending' || order.status === 'scheduled') && (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleCancelOrder(order.id)}
                              >
                                <XCircle className="w-4 h-4 mr-2" />
                                Cancel
                              </Button>
                            )}
                            
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleContactSupport(order)}
                            >
                              <MessageSquare className="w-4 h-4 mr-2" />
                              Support
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </AnimatedSection>
      </div>

      {/* Order Details Modal */}
      <Dialog open={selectedOrder !== null} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>Full details for {selectedOrder?.trackingNumber}</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Tracking Number</Label>
                  <p className="text-sm font-mono">{selectedOrder.trackingNumber}</p>
                </div>
                <div>
                  <Label>Type</Label>
                  <p className="text-sm capitalize">{selectedOrder.type}</p>
                </div>
                <div>
                  <Label>Date</Label>
                  <p className="text-sm">
                    {new Date(selectedOrder.date).toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label>Status</Label>
                  <Badge className={`${getStatusColor(selectedOrder.status)} text-white mt-1`}>
                    {getStatusLabel(selectedOrder.status)}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div>
                <Label>Addresses</Label>
                <div className="mt-2 space-y-3 text-sm">
                    <div>
                        <p className="font-semibold text-green-600">Pickup:</p>
                        <p>{selectedOrder.pickupAddress}</p>
                    </div>
                    <div>
                        <p className="font-semibold text-red-600">Dropoff:</p>
                        <p>{selectedOrder.dropoffAddress}</p>
                    </div>
                </div>
              </div>
              <Separator />
              <div>
                <Label>Package Details</Label>
                <div className="mt-2 space-y-2 text-sm">
                  <p>Content: {selectedOrder.packageDescription}</p>
                  <p>Weight: {selectedOrder.packageWeight} lbs</p>
                  <p>Size: {selectedOrder.packageSize}</p>
                  <p>Declared Value: ${selectedOrder.packageValue}</p>
                </div>
              </div>
              <Separator />
              <div>
                <Label>Route & Cost</Label>
                <div className="mt-2 space-y-2 text-sm">
                  <p>Distance: {selectedOrder.distance} miles</p>
                  <p>Vehicle: {getTransportModeLabel(selectedOrder.transportMode)}</p>
                  <p>Est. Time: {selectedOrder.estimatedTime}</p>
                  <div className="font-semibold mt-2">
                    Total: ${(selectedOrder.price + (selectedOrder.insuranceFee || 0)).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Rating Modal */}
      <Dialog open={showRatingModal} onOpenChange={setShowRatingModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rate Your Delivery</DialogTitle>
            <DialogDescription>
              How was your experience with this delivery?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Rating</Label>
              <div className="flex gap-2 mt-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-muted-foreground'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Review (Optional)</Label>
              <Textarea
                placeholder="Share your experience..."
                value={review}
                onChange={(e) => setReview(e.target.value)}
                className="mt-2"
                rows={4}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowRatingModal(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmitRating} disabled={rating === 0}>
                Submit Rating
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}