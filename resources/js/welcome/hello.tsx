interface Props {
  laravelVersion: string;
}

export default function Hello({ laravelVersion }: Props) {
  return <div>Hello from Laravel rust version {laravelVersion}!</div>;
}
