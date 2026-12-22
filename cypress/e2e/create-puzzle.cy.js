describe("Create puzzle", () => {
  beforeEach(() => {
    cy.resetDb()
    cy.testLogin()
  })

  it("renders the create page with size buttons", () => {
    cy.visit("/create")
    cy.contains("h1", "Choose your Crossword Size")
    cy.get(".sizeButtons button").should("have.length", 3)
    cy.contains(".sizeButtons button", "5x5")
    cy.contains(".sizeButtons button", "10x10")
    cy.contains(".sizeButtons button", "15x15")
  })

  it("clicking 5x5 renders a 25-cell grid", () => {
    cy.visit("/create")
    cy.contains(".sizeButtons button", "5x5").click()
    cy.get("#crossGrid").should("have.class", "gridSize5")
    cy.get("#crossGrid > .cell5").should("have.length", 25)
  })

  it("building a puzzle in the UI POSTs the expected payload to /crossword and redirects to /solve/:id", () => {
    cy.intercept("POST", "/crossword").as("createCrossword")
    cy.intercept("GET", "/solve/*", (req) => {
      delete req.headers["if-none-match"]
      delete req.headers["if-modified-since"]
    })

    cy.visit("/create")
    cy.contains(".sizeButtons button", "5x5").click()

    cy.get("#clickMode").click()
    cy.get("#crossGrid > [id='13']").click()
    cy.get("#clickMode").click()

    const typeFrom = (cellId, letters) => {
      cy.get(`#crossGrid > [id='${cellId}']`).click()
      cy.get("body").type(letters)
    }
    typeFrom(1, "ABCDE")
    typeFrom(6, "FGHIJ")
    typeFrom(11, "KL")
    typeFrom(14, "NO")
    typeFrom(16, "PQRST")
    typeFrom(21, "UVWXY")

    cy.get("#hintBtn").click()
    cy.get("#hints").should("not.have.class", "d-none")
    cy.get("#name").type("UI Test Puzzle")

    const across = [1, 6, 7, 8, 9, 11]
    const down = [1, 2, 3, 4, 5, 10]
    across.forEach((n) => cy.get(`#hints-input-across input[name='${n}:across']`).type(`Across ${n}`))
    down.forEach((n) => cy.get(`#hints-input-down input[name='${n}:down']`).type(`Down ${n}`))
    cy.get("#hints-input-across input").should("have.length", across.length)
    cy.get("#hints-input-down input").should("have.length", down.length)

    cy.get("#hintSubmit").click()

    cy.wait("@createCrossword").then(({ request, response }) => {
      expect(request.body).to.deep.equal({
        name: "UI Test Puzzle",
        size: 5,
        solution: "ABCDEFGHIJKL!NOPQRSTUVWXY",
        hints: {
          1: { cellId: 1, isWordDown: true, isWordAcross: true, acrossHint: "Across 1", downHint: "Down 1" },
          2: { cellId: 2, isWordDown: true, downHint: "Down 2" },
          3: { cellId: 3, isWordDown: true, downHint: "Down 3" },
          4: { cellId: 4, isWordDown: true, downHint: "Down 4" },
          5: { cellId: 5, isWordDown: true, downHint: "Down 5" },
          6: { cellId: 6, isWordAcross: true, acrossHint: "Across 6" },
          7: { cellId: 11, isWordAcross: true, acrossHint: "Across 7" },
          8: { cellId: 14, isWordAcross: true, acrossHint: "Across 8" },
          9: { cellId: 16, isWordAcross: true, acrossHint: "Across 9" },
          10: { cellId: 18, isWordDown: true, downHint: "Down 10" },
          11: { cellId: 21, isWordAcross: true, acrossHint: "Across 11" }
        }
      })
      expect(response.statusCode).to.eq(302)
      expect(response.headers.location).to.match(/^\/solve\/[a-f0-9]{24}$/)
      cy.location("pathname").should("eq", response.headers.location)
    })

    cy.contains("UI Test Puzzle")
    cy.get("#crossGrid > .cell5").should("have.length", 25)
    cy.get("#hints-across #A7").should("have.text", "7 - Across 7")
  })

})
