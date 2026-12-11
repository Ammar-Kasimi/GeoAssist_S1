import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import LocationPickerMap from '../../components/LocationPickerMap';
import { getErrorMessage } from '../../utils/error';

function SitesPage() {
  const [sites, setSites] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingSite, setEditingSite] = useState(null);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [positionError, setPositionError] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      nom: '',
      adresse: '',
      secteur: '',
    },
  });

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [sitesRes, secteursRes] = await Promise.all([
        api.get('/sites'),
        api.get('/secteurs?actif=true'),
      ]);
      setSites(sitesRes.data);
      setSecteurs(secteursRes.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function startEdit(site) {
    setEditingSite(site);
    setError('');
    setSuccess('');
    setPositionError('');
    reset({
      nom: site.nom,
      adresse: site.adresse,
      secteur: site.secteur?._id || '',
    });
    const [lng, lat] = site.localisation.coordinates;
    setSelectedPosition({ lat, lng });
  }

  function cancelEdit() {
    setEditingSite(null);
    setSelectedPosition(null);
    setPositionError('');
    setError('');
    reset({ nom: '', adresse: '', secteur: '' });
  }

  function handleSelectPosition(pos) {
    setSelectedPosition(pos);
    setPositionError('');
  }

  async function onSubmit(data) {
    setError('');
    setSuccess('');

    if (!selectedPosition) {
      setPositionError('Veuillez cliquer sur la carte pour placer le site.');
      return;
    }

    try {
      if (editingSite) {
        const payload = {
          nom: data.nom.trim(),
          adresse: data.adresse.trim(),
        };

        if (data.secteur !== editingSite.secteur?._id) {
          payload.secteur = data.secteur;
        }

        const [oldLng, oldLat] = editingSite.localisation.coordinates;
        if (selectedPosition.lat !== oldLat || selectedPosition.lng !== oldLng) {
          payload.localisation = {
            type: 'Point',
            coordinates: [selectedPosition.lng, selectedPosition.lat],
          };
        }

        await api.patch(`/sites/${editingSite._id}`, payload);
        setSuccess('Site mis à jour avec succès.');
        cancelEdit();
      } else {
        await api.post('/sites', {
          nom: data.nom.trim(),
          adresse: data.adresse.trim(),
          secteur: data.secteur,
          localisation: {
            type: 'Point',
            coordinates: [selectedPosition.lng, selectedPosition.lat],
          },
        });
        setSuccess('Site créé avec succès.');
        reset({ nom: '', adresse: '', secteur: '' });
        setSelectedPosition(null);
      }

      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const mapMarkers = sites
    .filter((site) => !editingSite || site._id !== editingSite._id)
    .map((site) => ({
      id: site._id,
      lat: site.localisation.coordinates[1],
      lng: site.localisation.coordinates[0],
      title: site.nom,
      subtitle: site.secteur?.libelle,
    }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mes sites</h1>
        <p className="text-sm text-slate-500 mt-1">
          Créez et gérez vos sites géolocalisés dans les secteurs actifs.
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingSite ? `Modifier : ${editingSite.nom}` : 'Ajouter un site'}
            </h2>
            {editingSite && (
              <button
                type="button"
                onClick={cancelEdit}
                className="text-sm text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Annuler
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="nom" className="block text-sm font-medium text-slate-700 mb-1">
                Nom du site
              </label>
              <input
                id="nom"
                type="text"
                placeholder="Entrepôt Casablanca Nord"
                {...register('nom', { required: 'Le nom est requis.' })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
              {errors.nom && <p className="mt-1 text-xs text-red-600">{errors.nom.message}</p>}
            </div>

            <div>
              <label htmlFor="adresse" className="block text-sm font-medium text-slate-700 mb-1">
                Adresse
              </label>
              <input
                id="adresse"
                type="text"
                placeholder="12 Boulevard Zerktouni, Casablanca"
                {...register('adresse', { required: "L'adresse est requise." })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
              {errors.adresse && (
                <p className="mt-1 text-xs text-red-600">{errors.adresse.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="secteur" className="block text-sm font-medium text-slate-700 mb-1">
                Secteur actif
              </label>
              <select
                id="secteur"
                {...register('secteur', { required: 'Veuillez choisir un secteur actif.' })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <option value="">-- Sélectionner un secteur --</option>
                {editingSite?.secteur && !editingSite.secteur.actif && (
                  <option value={editingSite.secteur._id}>
                    {editingSite.secteur.libelle} ({editingSite.secteur.code}) — inactif
                  </option>
                )}
                {secteurs.map((sec) => (
                  <option key={sec._id} value={sec._id}>
                    {sec.libelle} ({sec.code})
                  </option>
                ))}
              </select>
              {errors.secteur && (
                <p className="mt-1 text-xs text-red-600">{errors.secteur.message}</p>
              )}
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm">
              {selectedPosition ? (
                <p className="text-slate-700">
                  Position sélectionnée :{' '}
                  <span className="font-mono font-medium">
                    {selectedPosition.lat.toFixed(5)}, {selectedPosition.lng.toFixed(5)}
                  </span>
                </p>
              ) : (
                <p className="text-slate-500">
                  Cliquez sur la carte à droite pour définir la position du site.
                </p>
              )}
              {positionError && <p className="mt-1 text-xs text-red-600">{positionError}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting
                ? 'Enregistrement...'
                : editingSite
                  ? 'Enregistrer les modifications'
                  : 'Créer le site'}
            </button>
          </form>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-3">Carte des sites</h2>
          <p className="text-xs text-slate-500 mb-3">
            Cliquez sur la carte pour placer ou déplacer la position du site.
          </p>
          <LocationPickerMap
            selectedPosition={selectedPosition}
            onSelect={handleSelectPosition}
            markers={mapMarkers}
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Liste de mes sites</h2>

        {loading ? (
          <p className="text-sm text-slate-500">Chargement des sites...</p>
        ) : sites.length === 0 ? (
          <p className="text-sm text-slate-500">Aucun site enregistré pour le moment.</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {sites.map((site) => (
              <div
                key={site._id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-slate-900">{site.nom}</h3>
                    <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700">
                      {site.secteur?.libelle}
                    </span>
                    {site.secteur && !site.secteur.actif && (
                      <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700">
                        Secteur inactif
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{site.adresse}</p>
                  <p className="text-xs text-slate-400 font-mono mt-1">
                    lat: {site.localisation.coordinates[1].toFixed(4)} · lng:{' '}
                    {site.localisation.coordinates[0].toFixed(4)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => startEdit(site)}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer self-start sm:self-center"
                >
                  Modifier
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SitesPage;
