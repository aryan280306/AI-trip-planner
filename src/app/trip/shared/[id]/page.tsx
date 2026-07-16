import SharedClientPage from './SharedClientPage';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function SharedTripPage({ params }: PageProps) {
  const { id } = await params;
  return <SharedClientPage id={id} />;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;
