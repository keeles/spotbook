import Hello from "@/welcome/hello";

interface Props {
  laravelVersion: string;
}

export default function Welcome({ laravelVersion }: Props) {
  return <Hello laravelVersion={laravelVersion} />;
}
