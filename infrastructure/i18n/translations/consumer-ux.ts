export const consumerUx = {
  providerProfile: {
    requestButton: "Contactar",
    requestHint: "Contale tu problema y coordinan el trabajo por chat.",
    opinionsTitle: "Opiniones",
    distributionNote: (count: number) =>
      count === 1 ? "Las barras muestran la única reseña publicada." : `Las barras muestran las ${count} reseñas publicadas.`,
    distributionLevel: (stars: number, count: number) =>
      `${stars} ${stars === 1 ? "estrella" : "estrellas"}: ${count} ${count === 1 ? "reseña" : "reseñas"}`,
    showMoreJobs: (count: number) => (count === 1 ? "Ver 1 trabajo más" : `Ver ${count} trabajos más`),
    backToSearch: "Volver a los resultados",
  },
  searchEmpty: {
    noCategory: {
      title: "Elegí un rubro para empezar",
      description: "Podés cambiar de rubro o contarnos qué necesitás para encontrar ayuda.",
    },
    noResults: {
      title: "Todavía no hay profesionales de este rubro en tu zona",
      description: "Pueden sumarse pronto. Mientras tanto, podés elegir otro rubro o contarle tu problema al asistente.",
    },
    navigationLabel: "Opciones para continuar",
    changeCategory: "Elegir otro rubro",
    goToAssistant: "Consultar al asistente",
  },
};
