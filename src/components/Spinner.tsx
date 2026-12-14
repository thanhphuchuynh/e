export function Spinner({ label }: { label: string }) {
  return (
    <span className="dim">
      <span className="spin" />
      {label}
      <span className="cur" />
    </span>
  );
}
