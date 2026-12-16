import { RequestDetails } from "@/components/requests/request-details";

export default async function CustomerRequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:py-14"><RequestDetails requestId={id} /></main>;
}
