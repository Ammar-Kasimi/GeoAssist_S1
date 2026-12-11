import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import { getErrorMessage } from '../../utils/error';
import { STATUS_LABELS } from '../../utils/status';

function InterventionsPage() {
  const [interventions, setInterventions] = useState([]);
  const [sites, setSites] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [statutFilter, setStatutFilter] = useState('');
  const [secteurFilter, setSecteurFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      site: '',
      titre: '',
      description: '',
    },
  });

  useEffect(() => {
    async function loadReferences() {
      try {
        const [sitesRes, secteursRes] = await Promise.all([
          api.get('/sites'),
          api.get('/secteurs'),
        ]);
        setSites(sitesRes.data);
        setSecteurs(secteursRes.data);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    }

    loadReferences();
  }, []);

  async function loadInterventions() {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statutFilter) params.statut = statutFilter;
      if (secteurFilter) params.secteur = secteurFilter;
      const { data } = await api.get('/interventions', { params });
      setInterventions(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInterventions();
  }, [statutFilter, secteurFilter]);

  const activeSites = useMemo(
    () => sites.filter((site) => site.secteur?.actif),
    [sites]
  );

  async function onSubmit(data) {
    setError('');
    setSuccess('');
    try {
      await api.post('/interventions', {
        site: data.site,
        titre: data.titre.trim(),
        description: data.description.trim(),
      });
      setSuccess('Panne signalée avec succès.');
      reset({ site: '', titre: '', description: '' });
      await loadInterventions();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mes interventions</h1>
        <p className="text-sm text-slate-500 mt-1">
          Signalez une panne sur un de vos sites actifs et suivez l&apos;avancement.
        </p>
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
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Signaler une panne</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="site" className="block text-sm font-medium text-slate-700 mb-1">
              Site concerné (secteur actif)
            </label>
            <select
              id="site"
              {...register('site', { required: 'Veuillez choisir un site.' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="">-- Sélectionner un site --</option>
              {activeSites.map((site) => (
                <option key={site._id} value={site._id}>
                  {site.nom} — {site.secteur?.libelle}
                </option>
              ))}
            </select>
            {errors.site && <p className="mt-1 text-xs text-red-600">{errors.site.message}</p>}
          </div>

          <div>
            <label htmlFor="titre" className="block text-sm font-medium text-slate-700 mb-1">
              Titre de la panne
            </label>
            <input
              id="titre"
              type="text"
              placeholder="Panne climatisation salle serveur"
              {...register('titre', { required: 'Le titre est requis.' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            {errors.titre && <p className="mt-1 text-xs text-red-600">{errors.titre.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              rows={3}
              placeholder="Décrivez le problème constaté sur l'équipement..."
              {...register('description', { required: 'La description est requise.' })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Envoi...' : 'Signaler la panne'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">Liste des signalements</h2>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={statutFilter}
              onChange={(e) => setStatutFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="">Tous les statuts</option>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <select
              value={secteurFilter}
              onChange={(e) => setSecteurFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="">Tous les secteurs</option>
              {secteurs.map((sec) => (
                <option key={sec._id} value={sec._id}>
                  {sec.libelle} {!sec.actif ? '(inactif)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Chargement des interventions...</p>
        ) : interventions.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune intervention trouvée pour ces filtres.</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {interventions.map((item) => (
              <div
                key={item._id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium text-slate-900">{item.titre}</h3>
                    <StatusBadge statut={item.statut} />
                  </div>
                  <p className="text-sm text-slate-600">
                    Site : <span className="font-medium">{item.site?.nom}</span> · Secteur :{' '}
                    <span>{item.secteur?.libelle}</span>
                  </p>
                  <p className="text-xs text-slate-400">
                    Créée le {new Date(item.dateCreation || item.createdAt).toLocaleString('fr-FR')}
                    {item.technicien ? ` · Technicien : ${item.technicien.nom}` : ''}
                  </p>
                </div>

                <Link
                  to={`/interventions/${item._id}`}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 self-start sm:self-center"
                >
                  Détail &amp; journal
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default InterventionsPage;
