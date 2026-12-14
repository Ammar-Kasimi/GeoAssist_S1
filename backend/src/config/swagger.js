const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'GeoAssist API',
    version: '1.0.0',
    description: 'API REST de gestion et géolocalisation des interventions techniques de proximité',
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Serveur local',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      GeoPoint: {
        type: 'object',
        required: ['type', 'coordinates'],
        properties: {
          type: { type: 'string', example: 'Point' },
          coordinates: {
            type: 'array',
            items: { type: 'number' },
            example: [-7.5898, 33.5731],
          },
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: "Vérifier l'état de l'API",
        security: [],
        responses: { 200: { description: 'API opérationnelle' } },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Connexion utilisateur (retourne un JWT)',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'motDePasse'],
                properties: {
                  email: { type: 'string', example: 'client1@geoassist.ma' },
                  motDePasse: { type: 'string', example: 'Password123!' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Session créée avec token JWT' },
          401: { description: 'Identifiants invalides' },
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Profil du compte connecté',
        responses: {
          200: { description: 'Profil utilisateur' },
          401: { description: 'Token manquant ou invalide' },
        },
      },
    },
    '/api/secteurs': {
      get: {
        tags: ['Secteurs'],
        summary: 'Lister les secteurs (Client)',
        parameters: [
          {
            name: 'actif',
            in: 'query',
            schema: { type: 'boolean' },
            description: 'Filtrer sur les secteurs actifs (true/false)',
          },
        ],
        responses: { 200: { description: 'Liste des secteurs' } },
      },
    },
    '/api/sites': {
      get: {
        tags: ['Sites'],
        summary: 'Lister mes sites (Client)',
        responses: { 200: { description: 'Sites du client connecté' } },
      },
      post: {
        tags: ['Sites'],
        summary: 'Créer un site géolocalisé (Client)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nom', 'adresse', 'secteur', 'localisation'],
                properties: {
                  nom: { type: 'string', example: 'Entrepôt Maarif' },
                  adresse: { type: 'string', example: '12 Bd Zerktouni, Casablanca' },
                  secteur: { type: 'string', example: '660000000000000000000001' },
                  localisation: { $ref: '#/components/schemas/GeoPoint' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Site créé' },
          400: { description: 'Point GeoJSON ou secteur invalide/inactif' },
        },
      },
    },
    '/api/sites/{id}': {
      patch: {
        tags: ['Sites'],
        summary: 'Modifier un site (Client propriétaire)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  nom: { type: 'string' },
                  adresse: { type: 'string' },
                  secteur: { type: 'string' },
                  localisation: { $ref: '#/components/schemas/GeoPoint' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Site mis à jour' },
          403: { description: 'Accès interdit' },
          404: { description: 'Site introuvable' },
          409: { description: 'Secteur/position figés après 1er signalement' },
        },
      },
    },
    '/api/techniciens/me/disponibilite': {
      patch: {
        tags: ['Techniciens'],
        summary: 'Modifier sa disponibilité (Technicien)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['disponibilite'],
                properties: { disponibilite: { type: 'boolean', example: true } },
              },
            },
          },
        },
        responses: { 200: { description: 'Disponibilité mise à jour' } },
      },
    },
    '/api/techniciens/me/position': {
      patch: {
        tags: ['Techniciens'],
        summary: 'Enregistrer sa dernière position GeoJSON (Technicien)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['localisation'],
                properties: { localisation: { $ref: '#/components/schemas/GeoPoint' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Position et horodatage enregistrés' } },
      },
    },
    '/api/interventions': {
      get: {
        tags: ['Interventions'],
        summary: 'Lister ses interventions ou missions (filtres combinables)',
        parameters: [
          {
            name: 'statut',
            in: 'query',
            schema: {
              type: 'string',
              enum: ['a_prendre_en_charge', 'affectee', 'en_cours', 'terminee'],
            },
          },
          { name: 'secteur', in: 'query', schema: { type: 'string' } },
        ],
        responses: { 200: { description: 'Liste des interventions' } },
      },
      post: {
        tags: ['Interventions'],
        summary: 'Signaler une panne sur un site actif (Client)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['titre', 'description', 'site'],
                properties: {
                  titre: { type: 'string', example: 'Panne climatisation' },
                  description: { type: 'string', example: 'Température anormale en salle serveur' },
                  site: { type: 'string', example: '660000000000000000000010' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Intervention créée' },
          400: { description: 'Données invalides ou secteur inactif' },
          403: { description: 'Site appartenant à un autre client' },
        },
      },
    },
    '/api/interventions/proches': {
      get: {
        tags: ['Interventions'],
        summary: 'Rechercher jusqu’à 5 interventions ouvertes proches ($geoNear)',
        parameters: [
          {
            name: 'rayon',
            in: 'query',
            required: true,
            schema: { type: 'number', minimum: 0.1, maximum: 50, example: 10 },
          },
        ],
        responses: {
          200: { description: 'Jusqu’à 5 interventions triées par distance (km)' },
          400: { description: 'Rayon invalide ou position manquante' },
          409: { description: 'Technicien indisponible ou déjà occupé' },
        },
      },
    },
    '/api/interventions/{id}': {
      get: {
        tags: ['Interventions'],
        summary: "Consulter le détail, l'historique et les notes (Participant)",
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: "Détail complet de l'intervention" },
          403: { description: 'Accès interdit' },
          404: { description: 'Intervention introuvable' },
        },
      },
    },
    '/api/interventions/{id}/prise-en-charge': {
      patch: {
        tags: ['Interventions'],
        summary: 'Prendre en charge une intervention ouverte (Technicien éligible)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['rayon'],
                properties: { rayon: { type: 'number', example: 10 } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Intervention affectée' },
          400: { description: 'Hors du rayon choisi' },
          409: { description: 'Conflit concurrent ou technicien non éligible' },
        },
      },
    },
    '/api/interventions/{id}/statut': {
      patch: {
        tags: ['Interventions'],
        summary: 'Faire avancer le statut (en_cours ou terminee)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['statut'],
                properties: {
                  statut: { type: 'string', enum: ['en_cours', 'terminee'], example: 'en_cours' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Statut mis à jour' },
          403: { description: 'Non affecté à cette mission' },
          409: { description: 'Transition de statut invalide' },
        },
      },
    },
    '/api/interventions/{id}/notes': {
      post: {
        tags: ['Interventions'],
        summary: 'Ajouter une note avant clôture (Client ou Technicien affecté)',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['texte'],
                properties: { texte: { type: 'string', example: 'Diagnostic terminé sur site.' } },
              },
            },
          },
        },
        responses: {
          201: { description: 'Note ajoutée' },
          403: { description: 'Accès interdit' },
          409: { description: 'Intervention déjà clôturée' },
        },
      },
    },
    '/api/statistiques/secteurs': {
      get: {
        tags: ['Statistiques'],
        summary: 'Indicateurs par secteur et période (Client)',
        parameters: [
          { name: 'dateDebut', in: 'query', schema: { type: 'string', example: '2026-12-01' } },
          { name: 'dateFin', in: 'query', schema: { type: 'string', example: '2026-12-31' } },
        ],
        responses: { 200: { description: 'Statistiques agrégées par secteur' } },
      },
    },
  },
};

export default swaggerDocument;
