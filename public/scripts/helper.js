//@ Helper Functions and other reusable code blocks

function create_pLetter(pLetterText, button) {
  pLetterText.textContent = `${event.key.toUpperCase()}` || button.toUpperCase();
}

function forgotToFill() {
  GrowlNotification.notify({
    title: "Whoops!",
    description: "You forgot to fill out the whole crossword!",
    image: {
      visible: true,
      customImage: "../img/warning-outline.svg"
    },
    type: "warning",
    position: "top-center",
    closeTimeout: 3000
  });
  return;
}

//* Helper Function
function removeAllChildNodes(parent) {
  while (parent.firstChild) {
    parent.removeChild(parent.firstChild);
  }
}
function dictionary() {
  const form = document.getElementById("word-form");
  const word = document.getElementById("word");
  const dictSubmit = document.getElementById("dictSubmit");
  const status = document.getElementById("dictionary-status");
  const listDict = document.getElementById("listDict");
  listDict.style.setProperty("background", "aliceblue");
  listDict.style.setProperty("border", "1px solid");

  form.addEventListener("submit", async e => {
    e.preventDefault();
    dictSubmit.disabled = true;
    status.textContent = "";
    listDict.hidden = true;
    removeAllChildNodes(listDict);

    try {
      const response = await fetch("/dictionary", {
        method: "POST",
        body: JSON.stringify({ word: word.value }),
        headers: { "Content-Type": "application/json; charset=UTF-8" }
      });
      if (!response.ok) throw new Error(`Lookup failed (${response.status})`);

      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Invalid thesaurus response");
      const synonyms = data[0]?.meta?.syns?.flat().slice(0, 10) ?? [];
      for (const synonym of synonyms) {
        const li = document.createElement("li");
        li.textContent = synonym;
        listDict.appendChild(li);
      }
      listDict.hidden = synonyms.length === 0;
      if (listDict.hidden) status.textContent = "No synonyms found.";
    } catch (error) {
      status.textContent = "Couldn't look up synonyms. Try again.";
      console.warn("Thesaurus lookup failed.", error);
    } finally {
      dictSubmit.disabled = false;
    }
  });
}
