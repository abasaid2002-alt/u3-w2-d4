import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import CommentArea from "../components/CommentArea"

describe("CommentArea", () => {
  it("renderizza correttamente il messaggio quando non c'è nessun libro selezionato", () => {
    // monto il componente senza libro selezionato
    render(<CommentArea asin={null} selectedBook={null} />)

    // controllo che vedo i testi base
    expect(screen.getByText(/recensioni/i)).toBeInTheDocument()
    expect(screen.getByText(/seleziona un libro/i)).toBeInTheDocument()
  })

  it("con asin mostra la sezione e carica i commenti (mock)", async () => {
    // fingo la fetch e ritorno una lista vuota
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => [],
    })

    // monto il componente con un asin e un libro finto
    render(<CommentArea asin="TEST_ASIN" selectedBook={{ asin: "TEST_ASIN", title: "Libro Test", img: "test.jpg" }} />)

    // aspetto che finisca la fetch e controllo il messaggio
    expect(await screen.findByText(/nessun commento/i)).toBeInTheDocument()

    // ripulisco i mock
    vi.restoreAllMocks()
  })
})
