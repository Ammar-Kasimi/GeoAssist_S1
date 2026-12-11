import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { getErrorMessage } from '../../utils/error';

function MissionsPage() {
  const [missions, setMissions] = useState([]);
  const [statutFilter, setStatutFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadMissions() {
    setLoading(true);
    setError('');
    try {
      const params = statutFilter ? { statut: statutFilter } : {};
      const { data } = await api.get('/interventions', { params });
      setMissions(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMissions();
  }, [statutFilter]);

  async function handleStatusChange(id, nextStatut) {
    setError('');
    setSuccess('');
    setUpdatingId(id);
    try {
      await api.patch(`/interventions/${id}/statut`, { statut: nextStatut });
      setSuccess(
        nextStatut === 'en_cours' ? 'Intervention démarrée.' : 'Intervention terminée et clôturée.'
      );
      await loadMissions();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mes missions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Suivez vos interventions affectées, démarrez-les et clôturez-les.
          </p>
        </div>

        <select
          value={statutFilter}
          onChange={(e) => setStatutFilter(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white self-start sm:self-center"
        >
          <option value="">Tous les statuts</option>
          <option value="affectee">Affectée</option>
          <option value="en_cours">En cours</option>
          <option value="terminee">Terminée</option>
        </select>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
        {loading ? (
          <p className="text-sm text-slate-500">Chargement de vos missions...</p>
        ) : missions.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune mission trouvée.</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {missions.map((mission) => (
              <div
                key={mission._id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-semibold text-slate-900">{mission.titre}</h2>
                    <StatusBadge statut={mission.statut} />
                  </div>
                  <p className="text-sm text-slate-600">
                    Site : <span className="font-medium">{mission.site?.nom}</span> ({mission.site?.adresse})
                  </p>
                  <p className="text-xs text-slate-500">
                    Secteur : {mission.secteur?.libelle} · Client : {mission.client?.nom}
                  </p>
                  <p className="text-xs text-slate-400">
                    Créée le {new Date(mission.dateCreation || mission.createdAt).toLocaleString('fr-FR')}
                    {mission.dateCloture
                      ? ` · Clôturée le ${new Date(mission.dateCloture).toLocaleString('fr-FR')}`
                      : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {mission.statut === 'affectee' && (
                    <button
                      type="button"
                      disabled={updatingId === mission._id}
                      onClick={() => handleStatusChange(mission._id, 'en_cours')}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                    >
                      Démarrer
                    </button>
                  )}

                  {mission.statut === 'en_cours' && (
                    <button
                      type="button"
                      disabled={updatingId === mission._id}
                      onClick={() => handleStatusChange(mission._id, 'terminee')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                    >
                      Terminer
                    </button>
                  )}

                  <Link
                    to={`/interventions/${mission._id}`}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
                  >
                    Détail &amp; journal
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MissionsPage;
