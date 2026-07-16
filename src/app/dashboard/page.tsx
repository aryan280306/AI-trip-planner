'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Heart, Share2, Copy, Trash2, Plus, Calendar, Compass, ArrowRight, Star } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Dialog } from '@/components/ui/Dialog';
import { formatDate } from '@/utils/helpers';

interface Trip {
  id: string;
  title: string;
  destination: string;
  duration_days: number;
  is_favorite: boolean;
  is_shared: boolean;
  created_at: string;
  trip_data: any;
}

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');
  
  // Share Modal State
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  // Fetch Trips
  const { data: trips = [], isLoading, error } = useQuery<Trip[]>({
    queryKey: ['trips'],
    queryFn: async () => {
      const res = await fetch('/api/trips');
      if (!res.ok) {
        throw new Error('Failed to fetch trips');
      }
      return res.json();
    },
  });

  // Favorite Mutation
  const toggleFavoriteMutation = useMutation({
    mutationFn: async ({ id, isFavorite }: { id: string; isFavorite: boolean }) => {
      const res = await fetch(`/api/trips/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFavorite }),
      });
      if (!res.ok) throw new Error('Failed to update favorite status');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
    },
  });

  // Share Mutation
  const toggleShareMutation = useMutation({
    mutationFn: async ({ id, isShared }: { id: string; isShared: boolean }) => {
      const res = await fetch(`/api/trips/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isShared }),
      });
      if (!res.ok) throw new Error('Failed to update share status');
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      if (data.is_shared) {
        setShareUrl(`${window.location.origin}/trip/shared/${data.id}`);
        setShareOpen(true);
      }
    },
  });

  // Duplicate Mutation
  const duplicateMutation = useMutation({
    mutationFn: async (trip: Trip) => {
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `Copy of ${trip.title}`,
          destination: trip.destination,
          durationDays: trip.duration_days,
          tripData: trip.trip_data,
        }),
      });
      if (!res.ok) throw new Error('Failed to duplicate trip');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/trips/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete trip');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] });
    },
  });

  // Filter & Search Logic
  const filteredTrips = trips.filter((trip) => {
    const matchesSearch =
      trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.destination.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === 'favorites') {
      return matchesSearch && trip.is_favorite;
    }
    return matchesSearch;
  });

  const copyShareUrl = () => {
    navigator.clipboard.writeText(shareUrl);
    alert('Public trip link copied to clipboard!');
  };

  return (
    <div className="flex bg-slate-50/50 min-h-screen">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Space */}
      <main className="flex-1 p-8 overflow-y-auto max-h-screen">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">Your Journeys</h1>
            <p className="text-xs text-slate-400 font-medium">Create, manage, and duplicate your travel plans</p>
          </div>
          
          <Link href="/chat">
            <Button className="shadow-sm">
              <Plus className="h-4.5 w-4.5" /> Plan New Trip
            </Button>
          </Link>
        </header>

        {/* Filters and Search Bar */}
        <section className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8 bg-white border border-slate-100 p-4 rounded-2xl shadow-sm">
          {/* Tabs */}
          <div className="flex bg-slate-50 p-1.5 rounded-xl self-start md:self-auto shrink-0 border border-slate-100">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                activeTab === 'all'
                  ? 'bg-white text-slate-800 shadow-sm border border-slate-100/50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All Trips
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === 'favorites'
                  ? 'bg-white text-slate-800 shadow-sm border border-slate-100/50'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Heart className="h-3.5 w-3.5 fill-red-500 text-red-500" /> Favorites
            </button>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search destination or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 w-full rounded-xl border border-slate-100 bg-slate-50 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:bg-white transition-all placeholder:text-slate-400"
            />
          </div>
        </section>

        {/* Load Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="border-slate-100 p-6 space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="flex gap-4">
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-8 w-16" />
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-xl text-sm font-medium">
            Failed to load trips. Please try refreshing the page.
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filteredTrips.length === 0 && (
          <Card className="border-dashed border-slate-200 bg-white/40 flex flex-col items-center justify-center p-12 text-center max-w-lg mx-auto mt-12">
            <CardContent className="p-0 space-y-4">
              <div className="bg-sky-50 h-12 w-12 rounded-2xl flex items-center justify-center text-primary border border-sky-100 mx-auto">
                <Compass className="h-6 w-6 text-primary animate-spin" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">No journeys found</h3>
                <p className="text-xs text-slate-400">
                  {searchQuery
                    ? 'No trips matched your search. Try another query.'
                    : 'Start your adventure by planning a custom trip with AI.'}
                </p>
              </div>
              {!searchQuery && (
                <Link href="/chat" className="inline-block mt-2">
                  <Button size="sm">Plan Your First Trip</Button>
                </Link>
              )}
            </CardContent>
          </Card>
        )}

        {/* Trips Grid */}
        {!isLoading && filteredTrips.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrips.map((trip) => (
              <Card
                key={trip.id}
                className="group border-slate-100 bg-white hover:border-sky-100 hover:shadow-lg transition-all duration-300 relative overflow-hidden flex flex-col justify-between"
              >
                {/* Accent top border hover effect */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300" />
                
                <CardContent className="p-6 space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <Link href={`/trip/${trip.id}`} className="hover:underline flex-1">
                      <h3 className="font-extrabold text-slate-800 text-base leading-snug truncate">
                        {trip.title}
                      </h3>
                    </Link>
                    <button
                      onClick={() =>
                        toggleFavoriteMutation.mutate({
                          id: trip.id,
                          isFavorite: !trip.is_favorite,
                        })
                      }
                      className="text-slate-300 hover:text-red-500 transition-colors p-1"
                    >
                      <Heart
                        className={`h-4.5 w-4.5 ${
                          trip.is_favorite ? 'fill-red-500 text-red-500' : 'text-current'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="space-y-2 text-xs text-slate-400 font-semibold">
                    <p className="flex items-center gap-1.5 text-slate-500">
                      <Compass className="h-4 w-4 text-slate-400 shrink-0" />
                      {trip.destination}
                    </p>
                    <p className="flex items-center gap-1.5" suppressHydrationWarning>
                      <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                      {trip.duration_days} Days • Generated {formatDate(trip.created_at)}
                    </p>
                  </div>
                </CardContent>

                {/* Footer Actions */}
                <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        toggleShareMutation.mutate({
                          id: trip.id,
                          isShared: !trip.is_shared,
                        })
                      }
                      className={`p-2 rounded-lg border transition ${
                        trip.is_shared
                          ? 'bg-sky-50 border-sky-100 text-primary'
                          : 'bg-white border-slate-100 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                      }`}
                      title={trip.is_shared ? 'Publicly shared' : 'Share trip'}
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => duplicateMutation.mutate(trip)}
                      className="p-2 rounded-lg bg-white border border-slate-100 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition"
                      title="Duplicate plan"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex gap-2 items-center">
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this trip?')) {
                          deleteMutation.mutate(trip.id);
                        }
                      }}
                      className="p-2 rounded-lg bg-white border border-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50/40 transition"
                      title="Delete plan"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    
                    <Link href={`/trip/${trip.id}`}>
                      <Button size="sm" variant="ghost" className="h-8 px-3 text-xs gap-1">
                        Open <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Share Modal popup */}
      <Dialog
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Trip shared successfully"
        description="Anyone with this link can now view your trip without needing an account."
      >
        <div className="space-y-4">
          <div className="flex items-center bg-slate-50 border border-slate-100 p-2.5 rounded-xl gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className="bg-transparent text-xs text-slate-600 font-medium flex-1 focus:outline-none overflow-hidden select-all"
            />
            <Button size="sm" className="h-8 px-3 text-xs" onClick={copyShareUrl}>
              Copy Link
            </Button>
          </div>
          <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
            Note: Sourced hotels, restaurants, map routes, and live weather will all be renderable for guests instantly.
          </p>
        </div>
      </Dialog>
    </div>
  );
}
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
