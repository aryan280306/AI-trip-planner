import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { data: trip, error } = await supabase
      .from('trips')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !trip) {
      return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
    }

    // Allow access if it is shared, or if the requester is the owner
    if (!trip.is_shared && (!user || trip.user_id !== user.id)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    return NextResponse.json(trip);
  } catch (error: any) {
    console.error('Error fetching trip:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch trip' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // First check ownership
    const { data: existingTrip, error: checkError } = await supabase
      .from('trips')
      .select('user_id')
      .eq('id', id)
      .single();

    if (checkError || !existingTrip) {
      return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
    }

    if (existingTrip.user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await req.json();
    const { title, isFavorite, isShared, tripData } = body;

    const updateFields: any = {};
    if (title !== undefined) updateFields.title = title;
    if (isFavorite !== undefined) updateFields.is_favorite = isFavorite;
    if (isShared !== undefined) updateFields.is_shared = isShared;
    if (tripData !== undefined) {
      updateFields.trip_data = tripData;
      // sync destination and duration if they changed in tripData
      if (tripData.destination) updateFields.destination = tripData.destination;
      if (tripData.durationDays) updateFields.duration_days = tripData.durationDays;
    }
    updateFields.updated_at = new Date().toISOString();

    const { data: updatedTrip, error: updateError } = await supabase
      .from('trips')
      .update(updateFields)
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json(updatedTrip);
  } catch (error: any) {
    console.error('Error updating trip:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update trip' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // First check ownership
    const { data: existingTrip, error: checkError } = await supabase
      .from('trips')
      .select('user_id')
      .eq('id', id)
      .single();

    if (checkError || !existingTrip) {
      return NextResponse.json({ error: 'Trip not found' }, { status: 404 });
    }

    if (existingTrip.user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { error: deleteError } = await supabase
      .from('trips')
      .delete()
      .eq('id', id);

    if (deleteError) {
      throw deleteError;
    }

    return NextResponse.json({ success: true, message: 'Trip deleted successfully' });
  } catch (error: any) {
    console.error('Error deleting trip:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete trip' },
      { status: 500 }
    );
  }
}
