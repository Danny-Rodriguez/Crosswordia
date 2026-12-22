describe("Dictionary lookup", () => {
  beforeEach(() => {
    cy.resetDb()
    cy.testLogin()
  })

  it("stubs /dictionary and renders synonyms from the response", () => {
    cy.intercept("POST", "/dictionary", { fixture: "dictionary-response.json" }).as("dict")

    cy.visit("/create")
    cy.contains(".sizeButtons button", "5x5").click()
    cy.get("#thesaurus").should("not.have.class", "d-none")

    cy.get("#word").type("glad")
    cy.get("#dictSubmit").click()

    cy.wait("@dict").its("request.body").should("deep.equal", { word: "glad" })

    cy.get("#listDict li").should("have.length", 10)
    cy.get("#listDict li").first().should("have.text", "happy")
  })

  it("shows a lookup error and clears it after a successful retry", () => {
    cy.intercept("POST", "/dictionary", { fixture: "dictionary-response.json" }).as("dict")
    cy.intercept(
      { method: "POST", pathname: "/dictionary", times: 1 },
      { statusCode: 502 }
    ).as("dictFail")

    cy.visit("/create")
    cy.contains(".sizeButtons button", "5x5").click()
    cy.get("#word").type("glad")
    cy.get("#dictSubmit").click()
    cy.wait("@dictFail")
    cy.get("#dictionary-status").should("be.visible")
      .and("have.text", "Couldn't look up synonyms. Try again.")
    cy.get("#listDict").should("not.be.visible")

    cy.get("#word").type("{enter}")
    cy.wait("@dict")
    cy.get("#dictionary-status").should("be.empty")
    cy.get("#listDict li").first().should("be.visible").and("have.text", "happy")
  })
})
