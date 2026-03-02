import { RoutePlaceholder } from "@/components/layout/route-placeholder";

type CertificatePageProps = {
  params: {
    id: string;
  };
};

export default function CertificatePage({ params }: CertificatePageProps) {
  return (
    <RoutePlaceholder
      description={`Certificate "${params.id}" will include visual credential details and Solana explorer verification links.`}
      title="Certificate View"
    />
  );
}
