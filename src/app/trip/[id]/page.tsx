import TripClientPage from './TripClientPage';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function TripPage({ params }: PageProps) {
  const { id } = await params;
  return <TripClientPage id={id} />;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;
