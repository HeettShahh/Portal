import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  Users, 
  CheckCircle, 
  Share2, 
  Shield, 
  MapPin, 
  TrendingUp, 
  Award, 
  ImageIcon, 
  Send, 
  Pin, 
  MoreVertical, 
  Heart, 
  MessageSquare, 
  Calendar, 
  Clock 
} from 'lucide-react';

import { AnimatedSection } from '../../../components/common/AnimatedSection';
// UI Component Imports (assuming standard shadcn/ui paths)
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { Badge } from '../../../components/ui/badge';
import { Textarea } from '../../../components/ui/textarea';
import type { Page } from '../../../types';

type CommunityDetailPageProps = {
  onBack: () => void;
  onNavigate: (page: Page) => void;
};

const mockCommunity = {
  id: 'c1',
  name: 'Downtown Circle',
  type: 'neighborhood' as const,
  description: 'Connect with neighbors for local deliveries and ride shares',
  location: 'Downtown, San Francisco',
  memberCount: 1234,
  activeMembers: 456,
  verified: true,
  coverImage: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&h=300&fit=crop',
  admin: {
    name: 'Jessica Martinez',
    avatar: 'https://i.pravatar.cc/150?img=25',
  },
};

const mockPosts = [
  {
    id: 'post1',
    authorId: 'u1',
    authorName: 'Sarah Johnson',
    authorAvatar: 'https://i.pravatar.cc/150?img=1',
    authorRole: 'moderator' as const,
    content: 'Hey everyone! Looking to split the cost of a delivery from downtown to Sunset. Anyone interested? Package pickup is at 123 Market St.',
    timestamp: '2 hours ago',
    likes: 12,
    comments: 5,
    isLiked: false,
    isPinned: false,
    category: 'delivery',
  },
  {
    id: 'post2',
    authorId: 'u2',
    authorName: 'Mike Chen',
    authorAvatar: 'https://i.pravatar.cc/150?img=2',
    authorRole: 'member' as const,
    content: 'Just wanted to share - found an amazing carpool partner through this community! Saving $200/month on my commute. Thanks everyone!',
    timestamp: '5 hours ago',
    likes: 28,
    comments: 8,
    isLiked: true,
    isPinned: true,
    category: 'success-story',
    images: ['https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=400&h=300&fit=crop'],
  },
  {
    id: 'post3',
    authorId: 'u3',
    authorName: 'Emma Williams',
    authorAvatar: 'https://i.pravatar.cc/150?img=3',
    authorRole: 'admin' as const,
    content: 'Community Meetup this Saturday at 2 PM at Union Square! Come meet your neighbors, share delivery tips, and make new friends. Free coffee and snacks! 🎉',
    timestamp: '1 day ago',
    likes: 45,
    comments: 15,
    isLiked: true,
    isPinned: true,
    category: 'event',
  },
];

const mockMembers = [
  {
    id: 'm1',
    name: 'Jessica Martinez',
    avatar: 'https://i.pravatar.cc/150?img=25',
    role: 'admin' as const,
    joinedAt: '6 months ago',
    contributionScore: 892,
    badges: ['founder', 'top-contributor'],
  },
  {
    id: 'm2',
    name: 'Sarah Johnson',
    avatar: 'https://i.pravatar.cc/150?img=1',
    role: 'moderator' as const,
    joinedAt: '4 months ago',
    contributionScore: 567,
    badges: ['helpful', 'verified'],
  },
  {
    id: 'm3',
    name: 'Mike Chen',
    avatar: 'https://i.pravatar.cc/150?img=2',
    role: 'member' as const,
    joinedAt: '3 months ago',
    contributionScore: 234,
    badges: ['active'],
  },
];

const mockEvents = [
  {
    id: 'e1',
    title: 'Community Meetup',
    description: 'Meet your neighbors and share delivery tips',
    date: 'This Saturday, 2:00 PM',
    location: 'Union Square',
    attendees: 23,
    maxAttendees: 50,
  },
  {
    id: 'e2',
    title: 'Group Delivery Day',
    description: 'Bulk delivery coordination for the neighborhood',
    date: 'Next Tuesday, 10:00 AM',
    location: 'Various Locations',
    attendees: 15,
    maxAttendees: 30,
  },
];

export function CommunityDetailPage({ onBack, onNavigate }: CommunityDetailPageProps) {
  const [newPost, setNewPost] = useState('');
  const [isJoined, setIsJoined] = useState(true);

  const handleLike = (postId: string) => {
    toast.success('Post liked!');
  };

  const handleJoinCommunity = () => {
    setIsJoined(!isJoined);
    toast.success(isJoined ? 'Left community' : 'Joined community!');
  };

  const handleCreatePost = () => {
    if (newPost.trim()) {
      toast.success('Post created!');
      setNewPost('');
    }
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
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-500" />
                <h1 className="text-xl">{mockCommunity.name}</h1>
                {mockCommunity.verified && (
                  <CheckCircle className="w-5 h-5 text-blue-500" />
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" className="gap-2">
                <Share2 className="w-4 h-4" />
                Share
              </Button>
              <Button
                variant={isJoined ? 'outline' : 'default'}
                onClick={handleJoinCommunity}
              >
                {isJoined ? 'Leave' : 'Join Community'}
              </Button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Cover Image */}
      <div
        className="h-48 bg-cover bg-center relative"
        style={{ backgroundImage: `url(${mockCommunity.coverImage})` }}
      >
        <div className="absolute inset-0 bg-linear-to-t from-background to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Community Info */}
        <AnimatedSection className="mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-2xl font-bold">{mockCommunity.name}</h2>
                    {mockCommunity.verified && (
                      <Shield className="w-5 h-5 text-blue-500" />
                    )}
                  </div>
                  <p className="text-muted-foreground mb-3">
                    {mockCommunity.description}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {mockCommunity.location}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {mockCommunity.memberCount.toLocaleString()} members
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                      {mockCommunity.activeMembers} active today
                    </div>
                  </div>
                </div>
                <Avatar className="w-16 h-16">
                  <AvatarImage src={mockCommunity.admin.avatar} />
                  <AvatarFallback>
                    {mockCommunity.admin.name.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
              </div>

              <div className="flex gap-2">
                <Badge variant="secondary">
                  {mockCommunity.type}
                </Badge>
                <Badge variant="outline">Verified</Badge>
                <Badge variant="outline" className="gap-1">
                  <Award className="w-3 h-3" />
                  Top Community
                </Badge>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Create Post */}
            {isJoined && (
              <AnimatedSection>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      <Avatar>
                        <AvatarFallback>ME</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-3">
                        <Textarea
                          placeholder="Share something with the community..."
                          value={newPost}
                          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNewPost(e.target.value)}
                          className="min-h-20"
                        />
                        <div className="flex items-center justify-between">
                          <Button variant="outline" size="sm" className="gap-2">
                            <ImageIcon className="w-4 h-4" />
                            Add Photo
                          </Button>
                          <Button
                            size="sm"
                            onClick={handleCreatePost}
                            disabled={!newPost.trim()}
                            className="gap-2"
                          >
                            <Send className="w-4 h-4" />
                            Post
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </AnimatedSection>
            )}

            {/* Posts Feed */}
            <div className="space-y-4">
              {mockPosts.map((post, index) => (
                <AnimatedSection key={post.id} delay={index * 0.1}>
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      {/* Post Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex gap-3">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={post.authorAvatar} />
                            <AvatarFallback>
                              {post.authorName.substring(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold">{post.authorName}</p>
                              {post.authorRole !== 'member' && (
                                <Badge variant="outline" className="text-xs">
                                  {post.authorRole}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {post.timestamp}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {post.isPinned && (
                            <Pin className="w-4 h-4 text-orange-500" />
                          )}
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Post Content */}
                      <div className="mb-4">
                        <p className="mb-3">{post.content}</p>
                        {post.images && post.images.length > 0 && (
                          <div className="grid gap-2">
                            {post.images.map((img, idx) => (
                              <img
                                key={idx}
                                src={img}
                                alt="Post attachment"
                                className="rounded-lg w-full object-cover max-h-96"
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      <Badge variant="secondary" className="mb-4">
                        {post.category}
                      </Badge>

                      {/* Post Actions */}
                      <div className="flex items-center gap-6 pt-3 border-t">
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`gap-2 ${post.isLiked ? 'text-red-500' : ''}`}
                          onClick={() => handleLike(post.id)}
                        >
                          <Heart
                            className={`w-4 h-4 ${post.isLiked ? 'fill-current' : ''}`}
                          />
                          {post.likes}
                        </Button>
                        <Button variant="ghost" size="sm" className="gap-2">
                          <MessageSquare className="w-4 h-4" />
                          {post.comments}
                        </Button>
                        <Button variant="ghost" size="sm" className="gap-2">
                          <Share2 className="w-4 h-4" />
                          Share
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </AnimatedSection>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Upcoming Events */}
            <AnimatedSection>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-500" />
                    Upcoming Events
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {mockEvents.map((event) => (
                    <div
                      key={event.id}
                      className="p-3 border rounded-lg hover:bg-accent/50 transition-colors cursor-pointer"
                    >
                      <h4 className="font-semibold mb-1">{event.title}</h4>
                      <p className="text-sm text-muted-foreground mb-2">
                        {event.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                        <Clock className="w-3 h-3" />
                        {event.date}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin className="w-3 h-3" />
                        {event.location}
                      </div>
                      <div className="mt-2 pt-2 border-t flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          {event.attendees}/{event.maxAttendees} attending
                        </span>
                        <Button size="sm" variant="outline">
                          RSVP
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </AnimatedSection>

            {/* Top Members */}
            <AnimatedSection delay={0.1}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-yellow-500" />
                    Top Members
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {mockMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-2 hover:bg-accent/50 rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={member.avatar} />
                          <AvatarFallback>
                            {member.name.substring(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">{member.name}</p>
                            {member.role !== 'member' && (
                              <Badge variant="outline" className="text-xs">
                                {member.role}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {member.contributionScore} points
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </AnimatedSection>

            {/* Community Stats */}
            <AnimatedSection delay={0.2}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                    Activity
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Posts Today</span>
                    <span className="font-semibold">23</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">New Members</span>
                    <span className="font-semibold text-green-500">+12</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Events This Month</span>
                    <span className="font-semibold">5</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Active Members</span>
                    <span className="font-semibold">{mockCommunity.activeMembers}</span>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </div>
      </div>
    </div>
  );
}