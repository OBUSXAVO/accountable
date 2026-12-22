// A quote or an invoice. Everything written by a person comes as data, never as part of this file,
// so it always shows as plain text.
#let doc = json(bytes(sys.inputs.document))

#let midnight = rgb("#073b4c")
#let muted = rgb("#5b7883")
#let tint = rgb("#f0f4f5")
#let mono(body) = text(font: "JetBrains Mono", size: 9pt, body)
#let small(body) = text(size: 9pt, fill: muted, body)

#set document(title: doc.title)
#set text(font: "Instrument Sans", size: 10pt, fill: midnight, lang: "es", hyphenate: false)
#set par(leading: 0.55em)
#set page(
  paper: "us-letter",
  margin: (x: 2cm, top: 2cm, bottom: 2.2cm),
  background: if doc.stamp != none {
    rotate(-35deg, text(size: 80pt, weight: 600, fill: rgb("#e3eaec"), doc.stamp))
  },
  footer: context align(center, small[Página #counter(page).display() de #counter(page).final().first()]),
)

#grid(
  columns: (1fr, auto),
  column-gutter: 1cm,
  {
    if doc.company.name != none { text(size: 13pt, weight: 600, doc.company.name) }
    for detail in doc.company.details {
      linebreak()
      small(detail)
    }
  },
  align(right, {
    text(size: 20pt, weight: 600, doc.title)
    if doc.number != none {
      linebreak()
      text(font: "JetBrains Mono", size: 12pt, doc.number)
    }
  }),
)

#v(0.8cm)

#grid(
  columns: (1fr, auto),
  column-gutter: 1cm,
  if doc.recipient.len() > 0 {
    small(doc.recipient_label)
    linebreak()
    text(weight: 600, doc.recipient.first())
    for detail in doc.recipient.slice(1) {
      linebreak()
      detail
    }
  },
  grid(
    columns: 2,
    column-gutter: 0.6cm,
    row-gutter: 0.25cm,
    align: (left, right),
    ..doc.facts.map(((label, value)) => (small(label), mono(value))).flatten(),
  ),
)

#v(0.6cm)

#table(
  columns: (1fr, auto, auto, auto),
  align: (left, right, right, right),
  inset: (x: 8pt, y: 7pt),
  stroke: none,
  table.header(
    ..("Descripción", "Cantidad", "Precio", "Importe").map(name => table.cell(fill: tint, text(
      size: 9pt,
      weight: 600,
      name,
    ))),
  ),
  ..doc
    .lines
    .map(line => (
      table.cell(breakable: false, line.description),
      mono(line.quantity),
      mono(line.price),
      mono(line.amount),
    ))
    .flatten(),
  table.hline(stroke: 0.6pt + rgb("#cdd8db")),
)

#block(breakable: false, width: 100%, align(right, grid(
  columns: 2,
  column-gutter: 0.8cm,
  row-gutter: 0.3cm,
  align: right,
  inset: (right: 8pt),
  [Subtotal], mono(doc.subtotal),
  doc.tax, mono(doc.tax_amount),
  text(size: 12pt, weight: 600)[Total], text(font: "JetBrains Mono", size: 12pt, doc.total),
)))
