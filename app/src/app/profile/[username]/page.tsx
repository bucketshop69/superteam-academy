import { RoutePlaceholder } from "@/components/layout/route-placeholder";

type PublicProfilePageProps = {
  params: {
    username: string;
  };
};

export default function PublicProfilePage({ params }: PublicProfilePageProps) {
  return (
    <RoutePlaceholder
      description={`Public profile for "${params.username}" will show credentials, achievements, and social links.`}
      title="Public Profile"
    />
  );
}
