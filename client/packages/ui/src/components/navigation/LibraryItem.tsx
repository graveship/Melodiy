type LibraryItemProps = {
  title: string;
  subtitle: string;
  src: string;
};

function LibraryItem({ title, subtitle, src }: LibraryItemProps) {
  return (
    <div className="flex flex-row gap-x-3 rounded-3xl px-3 py-2.5 hover:bg-surface cursor-pointer">
      <img
        alt=""
        className="size-10 shrink-0 rounded-md object-cover"
        decoding="async"
        draggable={false}
        src={src}
      />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-y-0.5">
        <p className="truncate text-label-lg">{title}</p>
        <span className="truncate text-caption text-subtle">{subtitle}</span>
      </div>
    </div>
  );
}

export { LibraryItem };
