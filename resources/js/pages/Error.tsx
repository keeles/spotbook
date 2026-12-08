import { Link } from "@inertiajs/react";
import Layout from "@/layout";

interface Props {
  error: {
    status: number;
    message: string;
  };
}

export default function Error({ error }: Props) {
  return (
    <Layout>
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
        <p className="font-semibold text-6xl tracking-tight">{error.status}</p>
        <p className="mt-3 text-muted">{error.message}</p>
        <Link
          href="/"
          className="mt-8 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition hover:bg-ink/90"
        >
          {"Back to SpotBook"}
        </Link>
      </div>
    </Layout>
  );
}
