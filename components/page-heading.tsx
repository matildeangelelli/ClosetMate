type PageHeadingProps = {
  title: string;
  detail: string;
};

export function PageHeading({ title, detail }: PageHeadingProps) {
  return (
    <header>
      <h1
        suppressHydrationWarning
        className="font-display text-[34px] font-semibold leading-none tracking-[-0.02em] text-ink"
      >
        {title}
      </h1>
      <p suppressHydrationWarning className="mt-2 text-[15px] leading-6 text-muted">
        {detail}
      </p>
    </header>
  );
}
