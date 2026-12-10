import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Secteur from '../models/Secteur.js';
import Site from '../models/Site.js';
import Intervention from '../models/Intervention.js';

const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60 * 1000);

const seed = async () => {
  await connectDB();

  await Intervention.deleteMany({});
  await Site.deleteMany({});
  await Secteur.deleteMany({});
  await User.deleteMany({});

  const hashedPassword = await bcrypt.hash('Password123!', 10);

  const [client1, client2, tech1, tech2] = await User.insertMany([
    {
      nom: 'Amine Benali',
      email: 'client1@geoassist.ma',
      motDePasse: hashedPassword,
      role: 'client',
    },
    {
      nom: 'Sara Idrissi',
      email: 'client2@geoassist.ma',
      motDePasse: hashedPassword,
      role: 'client',
    },
    {
      nom: 'Youssef Tazi',
      email: 'tech1@geoassist.ma',
      motDePasse: hashedPassword,
      role: 'technicien',
      disponibilite: false,
    },
    {
      nom: 'Karim Mansouri',
      email: 'tech2@geoassist.ma',
      motDePasse: hashedPassword,
      role: 'technicien',
      disponibilite: false,
    },
  ]);

  const [secteurCasaNord, secteurCasaSud, secteurRabatInactif] =
    await Secteur.insertMany([
      { code: 'CASA-NORD', libelle: 'Casablanca Nord', actif: true },
      { code: 'CASA-SUD', libelle: 'Casablanca Sud', actif: true },
      { code: 'RABAT-OLD', libelle: 'Rabat Ancien', actif: false },
    ]);

  const [site1, site2, site3, site4, site5, site6] = await Site.insertMany([
    {
      nom: 'Centre Maarif',
      adresse: '14 Boulevard Zerktouni, Casablanca',
      client: client1._id,
      secteur: secteurCasaNord._id,
      localisation: { type: 'Point', coordinates: [-7.632, 33.585] },
    },
    {
      nom: 'Usine Ain Sebaa',
      adresse: 'Zone Industrielle Ain Sebaa, Casablanca',
      client: client1._id,
      secteur: secteurCasaNord._id,
      localisation: { type: 'Point', coordinates: [-7.54, 33.605] },
    },
    {
      nom: 'Entrepôt Bouskoura',
      adresse: 'Parc Logistique Bouskoura, Casablanca',
      client: client1._id,
      secteur: secteurCasaSud._id,
      localisation: { type: 'Point', coordinates: [-7.648, 33.448] },
    },
    {
      nom: 'Agence Rabat Agdal',
      adresse: 'Avenue Fal Ould Oumeir, Rabat',
      client: client1._id,
      secteur: secteurRabatInactif._id,
      localisation: { type: 'Point', coordinates: [-6.8498, 33.998] },
    },
    {
      nom: 'Clinique Anfa',
      adresse: '22 Rue de la Corniche, Casablanca',
      client: client2._id,
      secteur: secteurCasaNord._id,
      localisation: { type: 'Point', coordinates: [-7.615, 33.592] },
    },
    {
      nom: 'Atelier Sidi Bernoussi',
      adresse: 'Lot 8 Sidi Bernoussi, Casablanca',
      client: client2._id,
      secteur: secteurCasaSud._id,
      localisation: { type: 'Point', coordinates: [-7.505, 33.615] },
    },
  ]);

  await Intervention.insertMany([
    {
      titre: 'Panne climatisation salle serveur',
      description: 'Température anormale détectée dans la salle serveur.',
      client: client1._id,
      site: site1._id,
      secteur: site1.secteur,
      localisation: site1.localisation,
      statut: 'a_prendre_en_charge',
      dateCreation: minutesAgo(120),
      historique: [
        {
          statut: 'a_prendre_en_charge',
          acteur: client1._id,
          date: minutesAgo(120),
        },
      ],
    },
    {
      titre: 'Fuite compresseur ligne 2',
      description: 'Baisse de pression continue sur le compresseur principal.',
      client: client1._id,
      site: site2._id,
      secteur: site2.secteur,
      localisation: site2.localisation,
      statut: 'a_prendre_en_charge',
      dateCreation: minutesAgo(95),
      historique: [
        {
          statut: 'a_prendre_en_charge',
          acteur: client1._id,
          date: minutesAgo(95),
        },
      ],
    },
    {
      titre: 'Défaut groupe électrogène',
      description: 'Le groupe de secours ne démarre pas lors du test.',
      client: client1._id,
      site: site3._id,
      secteur: site3.secteur,
      localisation: site3.localisation,
      statut: 'a_prendre_en_charge',
      dateCreation: minutesAgo(80),
      historique: [
        {
          statut: 'a_prendre_en_charge',
          acteur: client1._id,
          date: minutesAgo(80),
        },
      ],
    },
    {
      titre: 'Coupure onduleur accueil',
      description: 'Onduleur hors service au niveau de la réception.',
      client: client2._id,
      site: site5._id,
      secteur: site5.secteur,
      localisation: site5.localisation,
      statut: 'a_prendre_en_charge',
      dateCreation: minutesAgo(70),
      historique: [
        {
          statut: 'a_prendre_en_charge',
          acteur: client2._id,
          date: minutesAgo(70),
        },
      ],
    },
    {
      titre: 'Arrêt convoyeur zone B',
      description: 'Moteur du convoyeur bloqué suite à une surcharge.',
      client: client2._id,
      site: site6._id,
      secteur: site6.secteur,
      localisation: site6.localisation,
      statut: 'a_prendre_en_charge',
      dateCreation: minutesAgo(60),
      historique: [
        {
          statut: 'a_prendre_en_charge',
          acteur: client2._id,
          date: minutesAgo(60),
        },
      ],
    },
    {
      titre: 'Alarme incendie secteur Rabat',
      description: 'Capteur de fumée en défaut permanent au premier étage.',
      client: client1._id,
      site: site4._id,
      secteur: site4.secteur,
      localisation: site4.localisation,
      statut: 'a_prendre_en_charge',
      dateCreation: minutesAgo(50),
      historique: [
        {
          statut: 'a_prendre_en_charge',
          acteur: client1._id,
          date: minutesAgo(50),
        },
      ],
    },
    {
      titre: 'Maintenance tableau électrique',
      description: 'Disjoncteur différentiel qui déclenche fréquemment.',
      client: client1._id,
      site: site1._id,
      secteur: site1.secteur,
      technicien: tech2._id,
      localisation: site1.localisation,
      statut: 'en_cours',
      dateCreation: minutesAgo(180),
      historique: [
        {
          statut: 'a_prendre_en_charge',
          acteur: client1._id,
          date: minutesAgo(180),
        },
        {
          statut: 'affectee',
          acteur: tech2._id,
          date: minutesAgo(160),
        },
        {
          statut: 'en_cours',
          acteur: tech2._id,
          date: minutesAgo(140),
        },
      ],
      notes: [
        {
          texte: 'Diagnostic en cours sur la ligne principale.',
          auteur: tech2._id,
          date: minutesAgo(135),
        },
      ],
    },
    {
      titre: 'Remplacement pompe hydraulique',
      description: 'Fuite importante sur le joint principal.',
      client: client1._id,
      site: site2._id,
      secteur: site2.secteur,
      technicien: tech1._id,
      localisation: site2.localisation,
      statut: 'terminee',
      dateCreation: minutesAgo(300),
      dateCloture: minutesAgo(270),
      historique: [
        {
          statut: 'a_prendre_en_charge',
          acteur: client1._id,
          date: minutesAgo(300),
        },
        {
          statut: 'affectee',
          acteur: tech1._id,
          date: minutesAgo(295),
        },
        {
          statut: 'en_cours',
          acteur: tech1._id,
          date: minutesAgo(290),
        },
        {
          statut: 'terminee',
          acteur: tech1._id,
          date: minutesAgo(270),
        },
      ],
      notes: [
        {
          texte: 'Pompe remplacée et testée avec succès.',
          auteur: tech1._id,
          date: minutesAgo(275),
        },
      ],
    },
    {
      titre: 'Réglage capteur thermique',
      description: 'Sonde de température décalée de plusieurs degrés.',
      client: client1._id,
      site: site1._id,
      secteur: site1.secteur,
      technicien: tech1._id,
      localisation: site1.localisation,
      statut: 'terminee',
      dateCreation: minutesAgo(450),
      dateCloture: minutesAgo(360),
      historique: [
        {
          statut: 'a_prendre_en_charge',
          acteur: client1._id,
          date: minutesAgo(450),
        },
        {
          statut: 'affectee',
          acteur: tech1._id,
          date: minutesAgo(430),
        },
        {
          statut: 'en_cours',
          acteur: tech1._id,
          date: minutesAgo(410),
        },
        {
          statut: 'terminee',
          acteur: tech1._id,
          date: minutesAgo(360),
        },
      ],
    },
    {
      titre: 'Vérification groupe froid',
      description: 'Bruit inhabituel sur le ventilateur extérieur.',
      client: client2._id,
      site: site5._id,
      secteur: site5.secteur,
      technicien: tech2._id,
      localisation: site5.localisation,
      statut: 'terminee',
      dateCreation: minutesAgo(500),
      dateCloture: minutesAgo(440),
      historique: [
        {
          statut: 'a_prendre_en_charge',
          acteur: client2._id,
          date: minutesAgo(500),
        },
        {
          statut: 'affectee',
          acteur: tech2._id,
          date: minutesAgo(490),
        },
        {
          statut: 'en_cours',
          acteur: tech2._id,
          date: minutesAgo(480),
        },
        {
          statut: 'terminee',
          acteur: tech2._id,
          date: minutesAgo(440),
        },
      ],
    },
  ]);

  await Intervention.syncIndexes();

  console.log('Seed terminé avec succès.');
  console.log('Comptes (mot de passe: Password123!):');
  console.log(' - Client 1: client1@geoassist.ma');
  console.log(' - Client 2: client2@geoassist.ma');
  console.log(' - Technicien 1 (libre): tech1@geoassist.ma');
  console.log(' - Technicien 2 (1 mission en_cours): tech2@geoassist.ma');

  await mongoose.disconnect();
};

seed().catch((error) => {
  console.error('Erreur lors du seed:', error.message);
  process.exit(1);
});
