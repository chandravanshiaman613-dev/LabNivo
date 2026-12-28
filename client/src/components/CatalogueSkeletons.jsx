import './CatalogueSkeletons.css'

export default function CatalogueSkeletons({ kind = 'test', count = 6 }) {
  return <div className={`catalogue-skeleton-grid ${kind}-skeleton-grid`} role="status" aria-label={`Loading ${kind} catalogue`} aria-busy="true">
    {Array.from({ length: count }, (_, index) => <article className="catalogue-card-skeleton" key={index} aria-hidden="true">
      <i className="skeleton-image" />
      <i className="skeleton-line skeleton-line-short" />
      <i className="skeleton-line skeleton-line-title" />
      <i className="skeleton-line" />
      <i className="skeleton-line skeleton-line-price" />
      <i className="skeleton-button" />
    </article>)}
  </div>
}
