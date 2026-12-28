/* La lingua della pagina, da <html lang>. Le finestre usano le etichette vere dell'app:
 * vengono da messages_en.properties e messages_fr.properties di deer-client. */
export const lingua = ['en', 'fr'].includes(document.documentElement.lang) ? document.documentElement.lang : 'it';

/* Chiave: il testo italiano. Se manca una traduzione resta l'italiano. */
const TESTI = {
  en: {
    // base
    'Tabelle (5)': 'Tables (5)', Esegui: 'Run', Piano: 'Plan',
    // scrivi
    "La colonna cty non c'è in customers": 'Column cty does not exist in customers',
    'Ancora nessun risultato': 'No results yet', 'Esegui una query per vedere i risultati': 'Run a query to see results',
    '10 righe': '10 rows', '16 righe': '16 rows', '200 righe': '200 rows', '1 riga': '1 row',
    '1 errore, 0 avvisi': '1 error, 0 warnings', '0 errori, 1 avviso': '0 errors, 1 warning',
    // esplora
    Applica: 'Apply', Salva: 'Save', 'Chiave: id': 'Key: id',
    Copia: 'Copy', 'Copia con intestazione': 'Copy with header', Filtra: 'Filter', 'Genera SQL': 'Generate SQL',
    'Imposta NULL': 'Set NULL', 'Duplica riga': 'Duplicate row', 'Elimina riga': 'Delete row',
    'Mostra SQL': 'Show SQL', 'Le istruzioni che il salvataggio eseguirà su orders': 'The statements that saving will run on orders',
    "Apri nell'editor SQL": 'Open in SQL editor', Chiudi: 'Close',
    'Modifiche salvate': 'Changes saved', '1 riga modificata.': '1 row changed.',
    'altre disponibili': 'more available', 'filtri: 1': 'filters: 1', '1 modifica': '1 change',
    // segui
    Tabella: 'Table', Riferimenti: 'References', 'Doppio clic: apre la riga': 'Double click: opens the row', Apri: 'Open',
    'Chiavi esterne che puntano qui: 1': 'Foreign keys pointing here: 1', 'Scegli una riga.': 'Pick a row.',
    // vedi
    '(predefinito)': '(default)', 'Confronto di schemi': 'Schema compare', Adatta: 'Fit',
    'Disposizione automatica': 'Automatic layout', Sorgente: 'Source', Destinazione: 'Target', Confronta: 'Compare',
    'Scegli i due schemi e premi «Confronta».': 'Choose the two schemas and press "Compare".',
    '0 aggiunte, 0 tolte, 2 cambiate, 3 uguali': '0 added, 0 removed, 2 changed, 3 equal',
    'DDL della sorgente': 'Source DDL', 'DDL della destinazione': 'Target DDL',
    'Script di migrazione (destinazione → sorgente)': 'Migration script (target → source)',
    'Lo script cambia: Shop (staging) · shop.db': 'The script changes: Shop (staging) · shop.db',
    // proteggi
    'DELETE senza WHERE: cambia tutte le righe': 'DELETE without WHERE: changes every row',
    Risultati: 'Results', Output: 'Output', '200 righe (altre disponibili)': '200 rows (more available)',
    'non eseguita': 'not executed', "Confermi l'esecuzione?": 'Run this statement?',
    'Connessione «Shop (production)» (PROD), database «shop.db».': 'Connection «Shop (production)» (PROD), database «shop.db».',
    "L'istruzione può cancellare dati o oggetti (DROP, TRUNCATE, DELETE o UPDATE senza WHERE).": 'The statement can delete data or objects (DROP, TRUNCATE, DELETE or UPDATE without WHERE).',
    Annulla: 'Cancel',
    // chiedi
    "Correggi con l'AI": 'Fix with AI',
    "Manda l'istruzione, il messaggio d'errore e la struttura delle tabelle citate. La correzione arriva come differenza da accettare.": 'Sends the statement, the error message and the structure of the referenced tables. The fix arrives as a diff to accept.',
    'Testo esatto che verrà inviato al provider': 'Exact text that will be sent to the provider', Risposta: 'Answer',
    "Mostra nell'editor": 'Show in editor', Invia: 'Send', 'Correzione proposta': 'Proposed fix',
    'Tab accetta, Esc rifiuta. Niente viene eseguito.': 'Tab accepts, Esc rejects. Nothing is executed.',
    'Rifiuta (Esc)': 'Reject (Esc)', 'Accetta (Tab)': 'Accept (Tab)', 'Richiesta in corso…': 'Request in progress…',
    'La colonna si chiama name, non nme.': 'The column is called name, not nme.',
    // pagina
    Copiato: 'Copied', 'Non riuscito': 'Failed',
  },
  fr: {
    'Tabelle (5)': 'Tables (5)', Esegui: 'Exécuter', Piano: 'Plan',
    "La colonna cty non c'è in customers": "La colonne cty n'existe pas dans customers",
    'Ancora nessun risultato': 'Pas encore de résultats', 'Esegui una query per vedere i risultati': 'Exécutez une requête pour voir les résultats',
    '10 righe': '10 lignes', '16 righe': '16 lignes', '200 righe': '200 lignes', '1 riga': '1 ligne',
    '1 errore, 0 avvisi': '1 erreur, 0 avertissements', '0 errori, 1 avviso': '0 erreurs, 1 avertissement',
    Applica: 'Appliquer', Salva: 'Enregistrer', 'Chiave: id': 'Clé : id',
    Copia: 'Copier', 'Copia con intestazione': "Copier avec l'en-tête", Filtra: 'Filtrer', 'Genera SQL': 'Générer le SQL',
    'Imposta NULL': 'Définir à NULL', 'Duplica riga': 'Dupliquer la ligne', 'Elimina riga': 'Supprimer la ligne',
    'Mostra SQL': 'Afficher le SQL', 'Le istruzioni che il salvataggio eseguirà su orders': "Les instructions que l'enregistrement exécutera sur orders",
    "Apri nell'editor SQL": "Ouvrir dans l'éditeur SQL", Chiudi: 'Fermer',
    'Modifiche salvate': 'Modifications enregistrées', '1 riga modificata.': '1 ligne modifiée.',
    'altre disponibili': "d'autres disponibles", 'filtri: 1': 'filtres : 1', '1 modifica': '1 modification',
    Tabella: 'Table', Riferimenti: 'Références', 'Doppio clic: apre la riga': 'Double-clic : ouvre la ligne', Apri: 'Ouvrir',
    'Chiavi esterne che puntano qui: 1': 'Clés étrangères qui pointent ici : 1', 'Scegli una riga.': 'Choisissez une ligne.',
    '(predefinito)': '(par défaut)', 'Confronto di schemi': 'Comparaison de schémas', Adatta: 'Ajuster',
    'Disposizione automatica': 'Disposition automatique', Sorgente: 'Source', Destinazione: 'Cible', Confronta: 'Comparer',
    'Scegli i due schemi e premi «Confronta».': 'Choisissez les deux schémas et appuyez sur « Comparer ».',
    '0 aggiunte, 0 tolte, 2 cambiate, 3 uguali': '0 ajoutées, 0 supprimées, 2 modifiées, 3 identiques',
    'DDL della sorgente': 'DDL source', 'DDL della destinazione': 'DDL cible',
    'Script di migrazione (destinazione → sorgente)': 'Script de migration (cible → source)',
    'Lo script cambia: Shop (staging) · shop.db': 'Le script modifie : Shop (staging) · shop.db',
    'DELETE senza WHERE: cambia tutte le righe': 'DELETE sans WHERE : modifie toutes les lignes',
    Risultati: 'Résultats', Output: 'Sortie', '200 righe (altre disponibili)': "200 lignes (d'autres disponibles)",
    'non eseguita': 'non exécutée', "Confermi l'esecuzione?": 'Exécuter cette instruction ?',
    'Connessione «Shop (production)» (PROD), database «shop.db».': 'Connexion « Shop (production) » (PROD), base de données « shop.db ».',
    "L'istruzione può cancellare dati o oggetti (DROP, TRUNCATE, DELETE o UPDATE senza WHERE).": "L'instruction peut effacer des données ou des objets (DROP, TRUNCATE, DELETE ou UPDATE sans WHERE).",
    Annulla: 'Annuler',
    "Correggi con l'AI": "Corriger avec l'IA",
    "Manda l'istruzione, il messaggio d'errore e la struttura delle tabelle citate. La correzione arriva come differenza da accettare.": "Envoie l'instruction, le message d'erreur et la structure des tables référencées. La correction arrive sous forme de diff à accepter.",
    'Testo esatto che verrà inviato al provider': 'Texte exact qui sera envoyé au fournisseur', Risposta: 'Réponse',
    "Mostra nell'editor": "Afficher dans l'éditeur", Invia: 'Envoyer', 'Correzione proposta': 'Correction proposée',
    'Tab accetta, Esc rifiuta. Niente viene eseguito.': "Tab accepte, Échap rejette. Rien n'est exécuté.",
    'Rifiuta (Esc)': 'Rejeter (Échap)', 'Accetta (Tab)': 'Accepter (Tab)', 'Richiesta in corso…': 'Demande en cours…',
    'La colonna si chiama name, non nme.': "La colonne s'appelle name, pas nme.",
    Copiato: 'Copié', 'Non riuscito': 'Échec',
  },
};

/** Il testo nella lingua della pagina. */
export const tr = (it) => TESTI[lingua]?.[it] ?? it;
