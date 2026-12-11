import { expect } from 'chai';
import interventionService from '../services/interventionService.js';

describe('InterventionService - Règles métier', () => {
  it("prépare la mise à jour du statut, du technicien et de l'historique lors d'une prise en charge valide", () => {
    const technicienId = '507f1f77bcf86cd799439011';
    const fixedDate = new Date('2026-12-10T10:00:00.000Z');

    const update = interventionService.buildClaimUpdate(technicienId, fixedDate);

    expect(update.$set).to.deep.equal({
      statut: 'affectee',
      technicien: technicienId,
    });
    expect(update.$push.historique).to.deep.equal({
      statut: 'affectee',
      acteur: technicienId,
      date: fixedDate,
    });
  });

  const ineligibleCases = [
    {
      label: 'indisponible',
      technicien: {
        disponibilite: false,
        localisation: { type: 'Point', coordinates: [-7.5898, 33.5731] },
      },
      hasActiveMission: false,
    },
    {
      label: 'déjà occupé par une mission active',
      technicien: {
        disponibilite: true,
        localisation: { type: 'Point', coordinates: [-7.5898, 33.5731] },
      },
      hasActiveMission: true,
    },
  ];

  ineligibleCases.forEach(({ label, technicien, hasActiveMission }) => {
    it(`refuse la prise en charge pour un technicien ${label}`, () => {
      let caughtError = null;
      try {
        interventionService.checkTechnicienEligibility(technicien, hasActiveMission);
      } catch (error) {
        caughtError = error;
      }

      expect(caughtError).to.not.equal(null);
      expect(caughtError.statusCode).to.equal(409);
    });
  });

  it("refuse la clôture d'une intervention encore au statut affectee", () => {
    let caughtError = null;
    try {
      interventionService.validateStatusTransition('affectee', 'terminee');
    } catch (error) {
      caughtError = error;
    }

    expect(caughtError).to.not.equal(null);
    expect(caughtError.statusCode).to.equal(409);
  });

  it('autorise les transitions valides affectee -> en_cours -> terminee', () => {
    expect(() =>
      interventionService.validateStatusTransition('affectee', 'en_cours')
    ).to.not.throw();
    expect(() =>
      interventionService.validateStatusTransition('en_cours', 'terminee')
    ).to.not.throw();
  });
});
