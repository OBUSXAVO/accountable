import type { Preview } from '../api/documents'

/** The pages of a document, just like its PDF. As images, so nothing inside them can run. */
export function DocumentPreview({ preview, error }: { preview: Preview | null; error: string | null }) {
  return (
    <section className="document-preview" aria-label="Vista previa">
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {!preview && !error && <p className="muted">La vista previa aparecerá aquí.</p>}
      {preview?.pages.map((page, index) => (
        <img
          key={index}
          src={`data:image/svg+xml,${encodeURIComponent(page)}`}
          alt={`Vista previa, página ${index + 1} de ${preview.pages.length}`}
        />
      ))}
    </section>
  )
}
