export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream-50">
      <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-forest-200 border-t-forest" />
      <p className="text-[11px] font-black uppercase tracking-[0.24em] text-forest-500">
        Freshmart is loading
      </p>
    </div>
  );
}
