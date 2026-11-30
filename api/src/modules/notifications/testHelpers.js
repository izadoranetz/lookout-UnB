/** Ocorrências de exemplo (perto do ICC da UnB) para os testes. */
function makeOccurrences() {
  return {
    1: { id: "1", type: "infraestrutura", status: "aberta", lat: -15.7633, lng: -47.87, userId: "autor" },
    2: { id: "2", type: "acidente", status: "aberta", lat: -15.765, lng: -47.871, userId: "autor" },
    3: { id: "3", type: "infraestrutura", status: "aberta", lat: -15.7633, lng: -47.87, userId: "autor", deleted: true },
    // ~13 km de distância das outras
    4: { id: "4", type: "infraestrutura", status: "aberta", lat: -15.85, lng: -47.95, userId: "autor" },
  };
}

function makeLookup(occurrences = makeOccurrences()) {
  return { occurrences, getOccurrence: async (id) => occurrences[String(id)] || null };
}

module.exports = { makeOccurrences, makeLookup };
