import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: trips, error } = await supabase
      .from('trips')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json(trips);
  } catch (error: any) {
    console.error('Error fetching trips:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch trips' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, destination, durationDays, tripData } = body;

    if (!title || !destination || !durationDays || !tripData) {
      return NextResponse.json(
        { error: 'Title, destination, durationDays, and tripData are required.' },
        { status: 400 }
      );
    }

    const { data: newTrip, error } = await supabase
      .from('trips')
      .insert({
        user_id: user.id,
        title,
        destination,
        duration_days: durationDays,
        trip_data: tripData,
        is_favorite: false,
        is_shared: false,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    return NextResponse.json(newTrip);
  } catch (error: any) {
    console.error('Error creating trip:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save trip' },
      { status: 500 }
    );
  }
}
