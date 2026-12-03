/** Static blueprint background for the whole page: pure CSS, zero JS, nothing animates. */
export function SceneLayer() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <div className="page-bg absolute inset-0" />
      <div className="page-grid absolute inset-0" />
    </div>
  )
}
