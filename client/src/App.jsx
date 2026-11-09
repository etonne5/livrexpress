import { useEffect, useState } from 'react';

function App() {
  const [livraisons, setLivraisons] = useState([]);
  const [compteur, setCompteur] = useState(0);
  const [estEnLigne, setEstEnLigne] = useState(navigator.onLine);

  // 1. Au chargement, on récupère les données du serveur ET le compteur sauvegardé
  useEffect(() => {
    // Écouter les changements de réseau
    window.addEventListener('online', () => setEstEnLigne(true));
    window.addEventListener('offline', () => setEstEnLigne(false));

    // Récupérer le compteur depuis le LocalStorage (ou 0 s'il n'existe pas)
    const compteurSauvegarde = localStorage.getItem('compteurLivraisons');
    if (compteurSauvegarde) setCompteur(parseInt(compteurSauvegarde));

    // Récupérer les livraisons depuis l'API
    fetch('http://localhost:5000/api/livraisons')
      .then(res => res.json())
      .then(data => setLivraisons(data))
      .catch(err => console.error("Erreur de chargement", err));
  }, []);

  // 2. La fonction quand on clique sur "Marquer comme livré"
  const marquerCommeLivre = async (id) => {
    // On incrémente le compteur et on le sauvegarde
    const nouveauCompteur = compteur + 1;
    setCompteur(nouveauCompteur);
    localStorage.setItem('compteurLivraisons', nouveauCompteur);

    // On met à jour l'interface visuellement
    setLivraisons(livraisons.map(liv =>
      liv.id === id ? { ...liv, statut: 'LIVRE' } : liv
    ));

    // Si on est en ligne, on envoie au serveur
    if (estEnLigne) {
      try {
        await fetch(`http://localhost:5000/api/livraisons/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ statut: 'LIVRE' })
        });
      } catch (error) {
        console.error("Erreur de synchronisation", error);
      }
    } else {
      // Si on est hors-ligne, on sauvegarde l'action en attente
      const actionsEnAttente = JSON.parse(localStorage.getItem('actionsEnAttente') || '[]');
      actionsEnAttente.push(id);
      localStorage.setItem('actionsEnAttente', JSON.stringify(actionsEnAttente));
      console.log("Hors-ligne : Action sauvegardée localement.");
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>📦 LivrExpress - Espace Livreur</h1>

      <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#2c3e50', color: 'white', borderRadius: '5px' }}>
        <h2>Compteur du jour : {compteur} colis livrés</h2>
        <p>Statut réseau :
          <strong style={{ color: estEnLigne ? '#2ecc71' : '#e74c3c', marginLeft: '5px' }}>
            {estEnLigne ? 'En ligne' : 'Hors connexion'}
          </strong>
        </p>
      </div>

      <h3>Mes livraisons :</h3>
      <ul style={{ listStyleType: 'none', padding: 0 }}>
        {livraisons.map(livraison => (
          <li key={livraison.id} style={{ marginBottom: '10px', padding: '15px', border: '1px solid #7f8c8d', borderRadius: '5px' }}>
            <strong>{livraison.clientNom}</strong> - {livraison.adresse}
            <br />
            Statut : <span style={{ color: livraison.statut === 'LIVRE' ? 'green' : 'orange' }}>{livraison.statut}</span>
            <br />
            {livraison.statut !== 'LIVRE' && (
              <button
                onClick={() => marquerCommeLivre(livraison.id)}
                style={{ marginTop: '10px', padding: '8px 15px', cursor: 'pointer', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '3px' }}
              >
                Marquer comme livré
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;