// Réponse 405 pour une méthode HTTP non prévue sur une route (vu en classe : router.route().all()).
// L'en-tête Allow indique au client les méthodes acceptées.
//    router.route('/').get(...).post(...).all(methodeNonPermise('GET, POST'));
export function methodeNonPermise(methodes) {
  return (req, res) => {
    res.set('Allow', methodes);
    res.status(405).json({ erreur: 'Méthode non permise.' });
  };
}
