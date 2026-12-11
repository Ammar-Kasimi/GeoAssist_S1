import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { getErrorMessage } from '../utils/error';

function InterventionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [intervention, setIntervention] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { texte: '' },
  });

  async function loadIntervention() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/interventions/${id}`);
      setIntervention(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIntervention();
  }, [id]);

  async function handleStatusChange(nextStatut) {
    setError('');
    setSuccess('');
    setUpdatingStatus(true);
    try {
      const { data } = await api.patch(`/interventions/${id}/statut`, { statut: nextStatut });
      setIntervention(data);
      setSuccess(
        nextStatut === 'en_cours' ? 'Intervention démarrée.' : 'Intervention clôturée avec succès.'
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function onAddNote(data) {
    setError('');
    setSuccess('');
    try {
      const res = await api.post(`/interventions/${id}/notes`, {
        texte: data.texte.trim(),
      });
      setIntervention(res.data);
      reset({ texte: '' });
      setSuccess('Note ajoutée au journal.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const backLink = user?.role === 'client' ? '/client/interventions' : '/technicien/missions';

  if (loading) {
    return <p className="text-sm text-slate-500">Chargement de l&apos;intervention...</p>;
  }

  if (!intervention) {
    return (
      <div className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}
        <Link to={backLink} className="text-sm font-medium text-slate-700 hover:underline">
          ← Retour à la liste
        </Link>
      </div>
    );
  }

  const isClosed = intervention.statut === 'terminee';
  const isTech = user?.role === 'technicien';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link to={backLink} className="text-xs font-medium text-slate-500 hover:text-slate-900">
            ← Retour
          </Link>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900">{intervention.titre}</h1>
            <StatusBadge statut={intervention.statut} />
          </div>
        </div>

        {isTech && !isClosed && (
          <div className="flex items-center gap-2">
            {intervention.statut === 'affectee' && (
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleStatusChange('en_cours')}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
              >
                Démarrer l&apos;intervention
              </button>
            )}
            {intervention.statut === 'en_cours' && (
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleStatusChange('terminee')}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                Terminer l&apos;intervention
              </button>
            )}
          </div>
        )}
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

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
        <p className="text-slate-700 text-sm whitespace-pre-line">{intervention.description}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-200 text-sm">
          <div>
            <p className="text-xs text-slate-500">Site</p>
            <p className="font-medium text-slate-900">{intervention.site?.nom}</p>
            <p className="text-xs text-slate-500">{intervention.site?.adresse}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Secteur</p>
            <p className="font-medium text-slate-900">{intervention.secteur?.libelle}</p>
            <p className="text-xs text-slate-500">{intervention.secteur?.code}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Client / Technicien</p>
            <p className="font-medium text-slate-900">{intervention.client?.nom}</p>
            <p className="text-xs text-slate-500">
              Tech : {intervention.technicien ? intervention.technicien.nom : 'Non affecté'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Dates</p>
            <p className="text-xs text-slate-700">
              Créée : {new Date(intervention.dateCreation || intervention.createdAt).toLocaleString('fr-FR')}
            </p>
            {intervention.dateCloture && (
              <p className="text-xs text-emerald-700 mt-0.5">
                Clôturée : {new Date(intervention.dateCloture).toLocaleString('fr-FR')}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Historique des statuts</h2>
          {intervention.historique?.length === 0 ? (
            <p className="text-sm text-slate-500">Aucun historique enregistré.</p>
          ) : (
            <ul className="space-y-3">
              {intervention.historique.map((entry, index) => (
                <li
                  key={entry._id || index}
                  className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-2.5">
                    <StatusBadge statut={entry.statut} />
                    <span className="text-sm text-slate-700">{entry.acteur?.nom || 'Système'}</span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(entry.date).toLocaleString('fr-FR')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Journal des notes</h2>

          {intervention.notes?.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune note pour le moment.</p>
          ) : (
            <ul className="space-y-3">
              {intervention.notes.map((note, index) => (
                <li
                  key={note._id || index}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-200"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span className="font-medium text-slate-700">{note.auteur?.nom}</span>
                    <span>{new Date(note.date).toLocaleString('fr-FR')}</span>
                  </div>
                  <p className="text-sm text-slate-800 whitespace-pre-line">{note.texte}</p>
                </li>
              ))}
            </ul>
          )}

          {isClosed ? (
            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
              Intervention clôturée : le journal reste consultable mais l&apos;ajout de notes est
              désactivé.
            </p>
          ) : (
            <form onSubmit={handleSubmit(onAddNote)} className="space-y-3 pt-2 border-t border-slate-200">
              <div>
                <label htmlFor="texte" className="block text-sm font-medium text-slate-700 mb-1">
                  Ajouter une observation
                </label>
                <textarea
                  id="texte"
                  rows={3}
                  placeholder="Saisissez une observation (1 à 1000 caractères)..."
                  {...register('texte', {
                    required: 'Veuillez saisir une note.',
                    validate: (value) => value.trim().length > 0 || 'Veuillez saisir une note.',
                    maxLength: {
                      value: 1000,
                      message: 'La note ne doit pas dépasser 1000 caractères.',
                    },
                  })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
                {errors.texte && (
                  <p className="mt-1 text-xs text-red-600">{errors.texte.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? 'Ajout...' : 'Ajouter la note'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default InterventionDetailPage;
