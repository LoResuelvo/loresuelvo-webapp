export function StatisticsLoading({ message, pending = true }: { readonly message: string; readonly pending?: boolean }) {
  return <p role="status" className="text-sm text-muted-foreground">{pending ? message : ""}</p>;
}
