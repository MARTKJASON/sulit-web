/**
 * Per-navigation template — remounts on each route change inside (app),
 * so the `.reveal` fade-up runs as a smooth page transition.
 */
export default function AppTemplate({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  return <div className="reveal">{children}</div>;
}
