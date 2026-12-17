type TreeGuideType = 'vertical' | 'tee' | 'corner' | 'blank';

type BomTreeGuidesProps = {
  // One flag per ancestor branch: true while that ancestor still has siblings below.
  ancestorGuides: boolean[];
  isLast: boolean;
};

// Branch lines of the BOM tree; each SVG is 56px tall to match the h-14 rows, so the lines join
// up across rows.
export function BomTreeGuides({ ancestorGuides, isLast }: BomTreeGuidesProps) {
  const guides: TreeGuideType[] = [
    ...ancestorGuides.map(
      (hasMore): TreeGuideType => (hasMore ? 'vertical' : 'blank'),
    ),
    isLast ? 'corner' : 'tee',
  ];

  return (
    <div className="-my-2 flex shrink-0 items-center self-stretch">
      {guides.map((type, depth) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a guide is identified by its depth
        <TreeGuide key={depth} type={type} />
      ))}
    </div>
  );
}

function TreeGuide({ type }: { type: TreeGuideType }) {
  if (type === 'blank') {
    return <div className="w-5 shrink-0" aria-hidden="true" />;
  }

  return (
    <svg
      className="h-14 w-5 shrink-0 text-border"
      viewBox="0 0 20 56"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      {type === 'vertical' && (
        <line x1="10" y1="0" x2="10" y2="56" strokeWidth="1.5" />
      )}
      {type === 'tee' && (
        <>
          <line x1="10" y1="0" x2="10" y2="56" strokeWidth="1.5" />
          <path d="M10 28h10" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
      {type === 'corner' && (
        <path
          d="M10 0v20a8 8 0 0 0 8 8h2"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
