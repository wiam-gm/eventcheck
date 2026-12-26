export function Spinner({ label = 'Loading...', fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="relative h-10 w-10">
        <div className="h-10 w-10 rounded-full border-[3px] border-navy/15" />
        <div className="absolute inset-0 h-10 w-10 animate-spin rounded-full border-[3px] border-transparent border-t-pink border-r-navy" />
      </div>
      {label && <p className="font-display text-xs font-semibold text-navy-soft">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-cream p-6">
        {content}
      </div>
    );
  }
  return <div className="flex w-full items-center justify-center py-12">{content}</div>;
}
