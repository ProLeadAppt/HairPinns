interface DraftReviewNoticeProps {
  approver: string;
  items: string[];
}

/**
 * Preview-only marker for copy that is waiting on client approval.
 * Rendered only when VITE_DRAFT_REVIEW is "1", which netlify.toml sets for
 * deploy previews and branch deploys. Production builds never set it.
 */
const DraftReviewNotice = ({ approver, items }: DraftReviewNoticeProps) => {
  if (import.meta.env.VITE_DRAFT_REVIEW !== "1") return null;
  return (
    <div
      role="note"
      data-draft-review=""
      className="border-b-2 border-amber-600 bg-amber-100 px-4 py-3 text-sm text-amber-950 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-[78rem]">
        <p className="font-semibold">DRAFT for {approver} to approve. Preview only, not for publishing.</p>
        <ul className="mt-1 list-disc pl-5">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default DraftReviewNotice;
