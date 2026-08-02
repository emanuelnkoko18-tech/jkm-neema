export interface FAQItem {
  question: string;
  answer: string;
}

export const faqs: FAQItem[] = [
  {
    question: "Comment dois-je préparer mes cheveux avant mon rendez-vous ?",
    answer:
      "Pour garantir un résultat optimal, merci de laver et démêler soigneusement vos cheveux. Sauf mention contraire, vos cheveux doivent être propres et secs pour le début de la prestation.",
  },
  {
    question: "Les mèches sont-elles fournies pour les tresses ?",
    answer:
      "Les mèches ne sont pas incluses de base dans le tarif affiché. Vous pouvez les acheter de votre côté ou me spécifier la couleur souhaitée via l'espace Contact pour que je les intègre (supplément à prévoir).",
  },
  {
    question: "Où se déroulent les prestations ?",
    answer:
      "Les prestations ont lieu directement à mon studio privé. L'adresse exacte et les informations d'accès vous seront envoyées par e-mail dès la validation manuelle de votre créneau de réservation.",
  },
  {
    question: "Puis-je annuler ou modifier mon rendez-vous ?",
    answer:
      "Oui, vous pouvez modifier ou annuler votre rendez-vous jusqu'à 48 heures à l'avance directement par e-mail ou via le formulaire de contact.",
  },
];