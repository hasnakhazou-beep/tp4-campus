
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const budgetInitial = 200;

const donneesInitiales: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>(donneesInitiales);
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');
  const [erreur, setErreur] = useState('');
  const [idEdition, setIdEdition] = useState<number | null>(null);
  const [prochainId, setProchainId] = useState(5);

  // Calcul des statistiques
  const total = depenses.reduce((s, d) => s + d.montant, 0);

  const montantValide = depenses
    .filter(d => d.validee)
    .reduce((s, d) => s + d.montant, 0);

  const montantAttente = depenses
    .filter(d => !d.validee)
    .reduce((s, d) => s + d.montant, 0);

  const budgetRestant = budgetInitial - total;

  // Filtrage des dépenses
  const depensesAffichees = depenses.filter(d =>
    filtre === 'Toutes' ? true : !d.validee
  );

  // Réinitialiser le formulaire
  const reinitialiser = () => {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setIdEdition(null);
    setErreur('');
  };

  // Ajouter ou modifier une dépense
  const enregistrer = () => {
    const nom = libelle.trim();
    const valeur = montant.trim();

    if (nom === '') {
      setErreur('Veuillez saisir un libellé.');
      return;
    }

    if (!/^\d+([.,]\d{1,2})?$/.test(valeur)) {
      setErreur('Montant invalide : maximum deux décimales.');
      return;
    }

    const prix = Number(valeur.replace(',', '.'));

    if (!Number.isFinite(prix) || prix <= 0) {
      setErreur('Le montant doit être supérieur à zéro.');
      return;
    }

    if (idEdition !== null) {
      setDepenses(avant =>
        avant.map(d =>
          d.id === idEdition
            ? { ...d, libelle: nom, montant: prix, categorie }
            : d
        )
      );
    } else {
      const nouvelleDepense: Depense = {
        id: prochainId,
        libelle: nom,
        montant: prix,
        categorie,
        validee: false,
      };

      setDepenses(avant => [...avant, nouvelleDepense]);
      setProchainId(avant => avant + 1);
    }

    reinitialiser();
  };

  // Changer le statut
  const changerStatut = (id: number) => {
    setDepenses(avant =>
      avant.map(d =>
        d.id === id ? { ...d, validee: !d.validee } : d
      )
    );
  };

  // Supprimer une dépense
  const supprimer = (id: number) => {
    setDepenses(avant => avant.filter(d => d.id !== id));

    if (idEdition === id) {
      reinitialiser();
    }
  };

  // Préparer la modification
  const modifier = (d: Depense) => {
    setIdEdition(d.id);
    setLibelle(d.libelle);
    setMontant(String(d.montant));
    setCategorie(d.categorie);
    setErreur('');
  };

  // Afficher une dépense
  const afficherDepense = ({ item }: { item: Depense }) => (
    <View style={styles.carte}>
      <View style={styles.ligne}>
        <Text style={styles.nom}>{item.libelle}</Text>
        <Text style={styles.prix}>{item.montant.toFixed(2)} MAD</Text>
      </View>

      <Text style={styles.info}>
        {item.categorie} | {item.validee ? 'Validée' : 'En attente'}
      </Text>

      <View style={styles.actions}>
        <Pressable
          style={[styles.bouton, { backgroundColor: '#16865D' }]}
          onPress={() => changerStatut(item.id)}
        >
          <Text style={styles.texteBouton}>
            {item.validee ? 'En attente' : 'Valider'}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.bouton, { backgroundColor: '#D68A20' }]}
          onPress={() => modifier(item)}
        >
          <Text style={styles.texteBouton}>Modifier</Text>
        </Pressable>

        <Pressable
          style={[styles.bouton, { backgroundColor: '#D64545' }]}
          onPress={() => supprimer(item.id)}
        >
          <Text style={styles.texteBouton}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>CampusBudget</Text>
      <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>

      {/* Statistiques */}
      <View style={styles.statistiques}>
        <Text style={styles.total}>
          Total : {total.toFixed(2)} MAD
        </Text>

        <Text style={styles.stat}>
          Nombre de dépenses : {depenses.length}
        </Text>

        <Text style={styles.stat}>
          Validé : {montantValide.toFixed(2)} MAD
        </Text>

        <Text style={styles.stat}>
          En attente : {montantAttente.toFixed(2)} MAD
        </Text>

        <Text
          style={[
            styles.budget,
            { color: budgetRestant >= 0 ? '#16865D' : '#D64545' },
          ]}
        >
          {budgetRestant >= 0
            ? `Budget restant : ${budgetRestant.toFixed(2)} MAD`
            : `Budget dépassé de ${Math.abs(budgetRestant).toFixed(2)} MAD`}
        </Text>
      </View>

      {/* Formulaire */}
      <View style={styles.formulaire}>
        <Text style={styles.titreSection}>
          {idEdition !== null ? 'Modifier une dépense' : 'Nouvelle dépense'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Libellé de la dépense"
          value={libelle}
          onChangeText={setLibelle}
        />

        <TextInput
          style={styles.input}
          placeholder="Montant en MAD"
          value={montant}
          onChangeText={setMontant}
          keyboardType="decimal-pad"
        />

        <Text style={styles.label}>Catégorie :</Text>

        <View style={styles.categories}>
          {(['Cours', 'Transport', 'Vie'] as Categorie[]).map(c => (
            <Pressable
              key={c}
              onPress={() => setCategorie(c)}
              style={[
                styles.categorie,
                categorie === c && styles.categorieActive,
              ]}
            >
              <Text
                style={[
                  styles.texteCategorie,
                  categorie === c && styles.texteCategorieActive,
                ]}
              >
                {c}
              </Text>
            </Pressable>
          ))}
        </View>

        {erreur !== '' && (
          <Text style={styles.erreur}>{erreur}</Text>
        )}

        <Pressable style={styles.boutonPrincipal} onPress={enregistrer}>
          <Text style={styles.textePrincipal}>
            {idEdition !== null ? 'Enregistrer' : 'Ajouter'}
          </Text>
        </Pressable>

        {idEdition !== null && (
          <Pressable style={styles.boutonAnnuler} onPress={reinitialiser}>
            <Text style={styles.texteAnnuler}>Annuler</Text>
          </Pressable>
        )}
      </View>

      {/* Filtres */}
      <View style={styles.filtres}>
        {(['Toutes', 'En attente'] as const).map(f => (
          <Pressable
            key={f}
            onPress={() => setFiltre(f)}
            style={[
              styles.filtre,
              filtre === f && styles.filtreActif,
            ]}
          >
            <Text
              style={[
                styles.texteFiltre,
                filtre === f && styles.texteFiltreActif,
              ]}
            >
              {f}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Liste des dépenses */}
      <FlatList
        data={depensesAffichees}
        renderItem={afficherDepense}
        keyExtractor={item => item.id.toString()}
        ListEmptyComponent={
          <Text style={styles.vide}>
            Aucune dépense disponible.
          </Text>
        }
        contentContainerStyle={{ paddingBottom: 30 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5FB',
    padding: 18,
    paddingTop: 35,
    width: '100%',
    maxWidth: 650,
    alignSelf: 'center',
  },
  titre: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#073477',
    textAlign: 'center',
  },
  sousTitre: {
    fontSize: 16,
    color: '#60738D',
    textAlign: 'center',
    marginBottom: 18,
  },
  statistiques: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
    gap: 8,
  },
  total: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#073477',
  },
  stat: {
    fontSize: 15,
    color: '#34445A',
  },
  budget: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  formulaire: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 14,
  },
  titreSection: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#073477',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CAD5E5',
    borderRadius: 9,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#FAFCFF',
    fontSize: 15,
  },
  label: {
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#34445A',
  },
  categories: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  categorie: {
    flex: 1,
    padding: 11,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#073477',
    alignItems: 'center',
  },
  categorieActive: {
    backgroundColor: '#073477',
  },
  texteCategorie: {
    color: '#073477',
    fontWeight: 'bold',
  },
  texteCategorieActive: {
    color: '#FFFFFF',
  },
  erreur: {
    color: '#D64545',
    marginBottom: 10,
    fontWeight: 'bold',
  },
  boutonPrincipal: {
    backgroundColor: '#073477',
    padding: 14,
    borderRadius: 9,
    alignItems: 'center',
  },
  textePrincipal: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  boutonAnnuler: {
    padding: 10,
    alignItems: 'center',
  },
  texteAnnuler: {
    color: '#D64545',
    fontWeight: 'bold',
  },
  filtres: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  filtre: {
    flex: 1,
    padding: 12,
    borderRadius: 9,
    backgroundColor: '#DCE5F2',
    alignItems: 'center',
  },
  filtreActif: {
    backgroundColor: '#073477',
  },
  texteFiltre: {
    color: '#073477',
    fontWeight: 'bold',
  },
  texteFiltreActif: {
    color: '#FFFFFF',
  },
  carte: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#16865D',
  },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  nom: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#073477',
  },
  prix: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#16865D',
  },
  info: {
    color: '#60738D',
    marginTop: 6,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  bouton: {
    flexGrow: 1,
    padding: 9,
    borderRadius: 7,
    alignItems: 'center',
  },
  texteBouton: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  vide: {
    textAlign: 'center',
    color: '#60738D',
    padding: 25,
    fontSize: 16,
  },
});

