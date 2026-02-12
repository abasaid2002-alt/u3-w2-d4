import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import BookList from "../components/BookList"
import fantasyBooks from "../data/fantasy.json"

describe("BookList", () => {
  beforeEach(() => {
    // qui blocco le fetch reali
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => [],
    })
  })

  afterEach(() => {
    // qui ripulisco i mock
    vi.restoreAllMocks()
  })

  it("renderizza tante card quanti libri nel JSON", () => {
    // qui monto la lista libri
    render(<BookList books={fantasyBooks} />)

    // qui controllo quante card vedo
    const prezzi = screen.getAllByText(/prezzo:/i)
    expect(prezzi).toHaveLength(fantasyBooks.length)
  })

  it("filtra i libri scrivendo nella barra di ricerca", async () => {
    // qui preparo l'utente finto
    const user = userEvent.setup()
    render(<BookList books={fantasyBooks} />)

    // qui prendo l'input della ricerca
    const input = screen.getByPlaceholderText(/cerca un libro/i)

    // qui scrivo il titolo del primo libro
    const query = fantasyBooks[0].title
    await user.type(input, query)

    // qui calcolo quanti libri dovrebbero restare
    const expected = fantasyBooks.filter((b) => b.title.toLowerCase().includes(query.toLowerCase())).length

    // qui controllo che le card siano quelle giuste
    expect(screen.getAllByText(/prezzo:/i)).toHaveLength(expected)
  })

  it("cliccando su un libro, il bordo cambia colore (rosso)", async () => {
    const user = userEvent.setup()
    render(<BookList books={fantasyBooks} />)

    // qui prendo le card in modo sicuro usando "Prezzo:"
    const cards = screen
      .getAllByText(/prezzo:/i)
      .map((el) => el.closest(".card"))
      .filter(Boolean)

    const card1 = cards[0]

    // qui clicco sul primo libro
    await user.click(card1)

    // qui controllo che il bordo diventa rosso
    expect(card1.style.border).toMatch(/3px solid/i)
    expect(card1.style.border).toMatch(/red|rgb\(255,\s*0,\s*0\)/i)
  })

  it("cliccando un secondo libro, il primo torna normale", async () => {
    const user = userEvent.setup()
    render(<BookList books={fantasyBooks} />)

    // qui prendo le prime due card
    const cards = screen
      .getAllByText(/prezzo:/i)
      .map((el) => el.closest(".card"))
      .filter(Boolean)

    const card1 = cards[0]
    const card2 = cards[1]

    // qui clicco prima sul primo e poi sul secondo
    await user.click(card1)
    await user.click(card2)

    // qui controllo che il secondo è selezionato
    expect(card2.style.border).toMatch(/3px solid/i)
    expect(card2.style.border).toMatch(/red|rgb\(255,\s*0,\s*0\)/i)

    // qui controllo che il primo torna normale
    expect(card1.style.border).toMatch(/1px solid/i)
    expect(card1.style.border).toMatch(/#dee2e6|rgb\(222,\s*226,\s*230\)/i)
  })

  it("all'avvio, senza click, NON ci sono componenti SingleComment nel DOM", () => {
    // qui monto la lista senza cliccare nulla
    render(<BookList books={fantasyBooks} />)

    // qui controllo che non vedo nessun voto/commento
    expect(screen.queryByText(/voto:/i)).not.toBeInTheDocument()
  })

  it("cliccando un libro, i commenti vengono caricati e mostrati nel DOM (mock)", async () => {
    const user = userEvent.setup()

    // qui preparo una fetch con un commento finto
    globalThis.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [{ _id: "c1", comment: "Fantastico!", rate: 5, elementId: fantasyBooks[0].asin }],
    })

    render(<BookList books={fantasyBooks} />)

    // qui clicco sulla card del primo libro
    const card1 = screen.getByText(fantasyBooks[0].title).closest(".card")
    await user.click(card1)

    // qui controllo che il commento appare
    expect(await screen.findByText(/fantastico!/i)).toBeInTheDocument()
    expect(screen.getByText(/voto:/i)).toBeInTheDocument()
  })
})
