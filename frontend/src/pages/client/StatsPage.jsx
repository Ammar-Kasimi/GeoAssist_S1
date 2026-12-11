import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import { getErrorMessage } from '../../utils/error';

function StatsPage() {
  const [stats, setStats] = useState([]);
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadStats(debut = dateDebut, fin = dateFin) {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (debut) params.dateDebut = debut;
      if (fin) params.dateFin = fin;
      const { data } = await api.get('/statistiques/secteurs', { params });
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats('', '');
  }, []);

  function handleFilter(e) {
    e.preventDefault();
    if (dateDebut && dateFin && dateDebut > dateFin) {
      setError('La date de début doit être antérieure à la date de fin.');
      return;
    }
    loadStats(dateDebut, dateFin);
  }

  function handleReset() {
    setDateDebut('');
    setDateFin('');
    loadStats('', '');
  }

  const summary = useMemo(() => {
    return stats.reduce(
      (acc, item) => ({
        total: acc.total + item.totalInterventions,
        terminees: acc.terminees + item.interventionsTerminees,
      }),
      { total: 0, terminees: 0 }
    );
  }, [stats]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tableau de bord — Statistiques</h1>
        <p className="text-sm text-slate-500 mt-1">
          Indicateurs de vos interventions par secteur sur la période choisie.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleFilter}
        className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 flex flex-wrap items-end gap-4"
      >
        <div>
          <label htmlFor="dateDebut" className="block text-xs font-medium text-slate-600 mb-1">
            Date début
          </label>
          <input
            id="dateDebut"
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <div>
          <label htmlFor="dateFin" className="block text-xs font-medium text-slate-600 mb-1">
            Date fin
          </label>
          <input
            id="dateFin"
            type="date"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <button
          type="submit"
          className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 cursor-pointer"
        >
          Filtrer
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
        >
          Réinitialiser
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
          <p className="text-xs font-medium text-slate-500 uppercase">Secteurs concernés</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
          <p className="text-xs font-medium text-slate-500 uppercase">Total interventions</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{summary.total}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
          <p className="text-xs font-medium text-slate-500 uppercase">Interventions terminées</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{summary.terminees}</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Chargement des statistiques...</p>
        ) : stats.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            Aucune intervention enregistrée sur cette période.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-6 py-3 font-medium">Secteur</th>
                  <th className="px-6 py-3 font-medium">Total</th>
                  <th className="px-6 py-3 font-medium">Terminées</th>
                  <th className="px-6 py-3 font-medium">Délai moyen de résolution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {stats.map((row) => (
                  <tr key={row.secteur._id}>
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-900">{row.secteur.libelle}</span>
                      <span className="ml-2 text-xs text-slate-400">{row.secteur.code}</span>
                      {!row.secteur.actif && (
                        <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600">
                          Inactif
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-700">{row.totalInterventions}</td>
                    <td className="px-6 py-4 text-emerald-700 font-medium">
                      {row.interventionsTerminees}
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {row.delaiMoyenMinutes !== null
                        ? `${Math.round(row.delaiMoyenMinutes)} min`
                        : 'Non renseignée'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default StatsPage;
