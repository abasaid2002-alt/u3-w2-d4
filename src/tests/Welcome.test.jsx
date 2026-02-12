import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import Welcome from "../components/Welcome"

describe("Welcome", () => {
  it("viene montato correttamente", () => {
    // monto il componente con un sottotitolo di prova
    render(<Welcome subtitle="Sottotitolo di prova" />)

    // controllo che vedo il titolo principale
    expect(screen.getByText(/benvenuti in epibooks/i)).toBeInTheDocument()

    // controllo che vedo anche il sottotitolo
    expect(screen.getByText(/sottotitolo di prova/i)).toBeInTheDocument()
  })
})
