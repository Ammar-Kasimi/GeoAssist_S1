import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../utils/error';

const DEFAULT_CENTER = [33.5731, -7.5898];

function PositionClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center[0], center[1]]);
  return null;
}

function ProximitePage() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [rayon, setRayon] = useState('10');
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingPosition, setUpdatingPosition] = useState(false);
  const [claimingId, setClaimingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const techCoords = user?.localisation?.coordinates;
  const techPosition = techCoords ? { lat: techCoords[1], lng: techCoords[0] } : null;
  const mapCenter = techPosition ? [techPosition.lat, techPosition.lng] : DEFAULT_CENTER;

  async function handleToggleDisponibilite() {
    setError('');
    setSuccess('');
    setUpdatingStatus(true);
    try {
      const { data } = await api.patch('/techniciens/me/disponibilite', {
        disponibilite: !user.disponibilite,
      });
      setUser(data);
      setSuccess(
        data.disponibilite
          ? 'Vous êtes maintenant disponible.'
          : 'Vous êtes maintenant indisponible.'
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function savePosition(lat, lng) {
    setError('');
    setSuccess('');
    setUpdatingPosition(true);
    try {
      const { data } = await api.patch('/techniciens/me/position', {
        localisation: {
          type: 'Point',
          coordinates: [lng, lat],
        },
      });
      setUser(data);
      setSuccess('Position mise à jour avec succès.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingPosition(false);
    }
  }

  function handleGeolocation() {
    setError('');
    setSuccess('');
    if (!navigator.geolocation) {
      setError(
        'La géolocalisation navigateur est indisponible. Cliquez sur la carte pour choisir votre position.'
      );
      return;
    }

    setUpdatingPosition(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        savePosition(position.coords.latitude, position.coords.longitude);
      },
      () => {
        setUpdatingPosition(false);
        setError(
          'Autorisation de géolocalisation refusée. Cliquez directement sur la carte pour enregistrer votre position manuellement.'
        );
      }
    );
  }

  async function handleSearch(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const numericRayon = Number(rayon);
    if (Number.isNaN(numericRayon) || numericRayon < 0.1 || numericRayon > 50) {
      setError('Le rayon doit être compris entre 0,1 et 50 km.');
      return;
    }

    setLoadingSearch(true);
    try {
      const { data } = await api.get('/interventions/proches', {
        params: { rayon: numericRayon },
      });
      setResults(data);
      setHasSearched(true);
    } catch (err) {
      setResults([]);
      setHasSearched(false);
      setError(getErrorMessage(err));
    } finally {
      setLoadingSearch(false);
    }
  }

  async function handleClaim(interventionId) {
    setError('');
    setSuccess('');
    setClaimingId(interventionId);
    try {
      const { data } = await api.patch(`/interventions/${interventionId}/prise-en-charge`, {
        rayon: Number(rayon),
      });
      navigate(`/interventions/${data._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setClaimingId(null);
    }
  }

  const parsedRayon = Number(rayon);
  const validRayon = !Number.isNaN(parsedRayon) && parsedRayon >= 0.1 && parsedRayon <= 50;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Recherche d&apos;interventions proches</h1>
        <p className="text-sm text-slate-500 mt-1">
          Déclarez votre disponibilité, enregistrez votre position et recherchez les demandes ouvertes.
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-700">Disponibilité</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Statut actuel :{' '}
              <span
                className={
                  user?.disponibilite
                    ? 'font-semibold text-emerald-700'
                    : 'font-semibold text-slate-600'
                }
              >
                {user?.disponibilite ? 'Disponible' : 'Indisponible'}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleDisponibilite}
            disabled={updatingStatus}
            className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer disabled:opacity-50 ${
              user?.disponibilite
                ? 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            {user?.disponibilite ? 'Passer indisponible' : 'Passer disponible'}
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-700">Dernière position</p>
            {techPosition ? (
              <>
                <p className="text-xs text-slate-600 font-mono mt-0.5">
                  {techPosition.lat.toFixed(5)}, {techPosition.lng.toFixed(5)}
                </p>
                {user?.dateMiseAJourPosition && (
                  <p className="text-xs text-slate-400 mt-0.5">
                    Mise à jour : {new Date(user.dateMiseAJourPosition).toLocaleString('fr-FR')}
                  </p>
                )}
              </>
            ) : (
              <p className="text-xs text-slate-500 mt-0.5">Aucune position enregistrée.</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleGeolocation}
            disabled={updatingPosition}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer shrink-0"
          >
            {updatingPosition ? 'Localisation...' : 'Ma position GPS'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
          <form onSubmit={handleSearch} className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-40">
              <label htmlFor="rayon" className="block text-sm font-medium text-slate-700 mb-1">
                Rayon de recherche (0,1 à 50 km)
              </label>
              <input
                id="rayon"
                type="number"
                step="0.1"
                min="0.1"
                max="50"
                value={rayon}
                onChange={(e) => setRayon(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={loadingSearch}
              className="px-5 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
            >
              {loadingSearch ? 'Recherche...' : 'Rechercher'}
            </button>
          </form>

          {hasSearched && results.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              Aucune intervention ouverte trouvée dans ce rayon.
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {results.map((item) => (
                <div
                  key={item._id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <h3 className="font-medium text-slate-900">{item.titre}</h3>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Site : <span className="font-medium">{item.site?.nom}</span> ·{' '}
                      {item.secteur?.libelle}
                    </p>
                    <p className="text-xs font-medium text-indigo-700 mt-1">
                      Distance : {item.distanceKm.toFixed(2)} km
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleClaim(item._id)}
                    disabled={claimingId === item._id}
                    className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer self-start sm:self-center"
                  >
                    {claimingId === item._id ? 'Prise en charge...' : 'Prendre en charge'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-2">Carte de proximité</h2>
          <p className="text-xs text-slate-500 mb-3">
            Cliquez sur la carte pour enregistrer manuellement votre position.
          </p>

          <div className="h-96 w-full rounded-lg overflow-hidden border border-slate-200">
            <MapContainer center={mapCenter} zoom={12} scrollWheelZoom>
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <RecenterMap center={mapCenter} />
              <PositionClickHandler onPick={savePosition} />

              {techPosition && (
                <>
                  <Marker position={[techPosition.lat, techPosition.lng]}>
                    <Popup>Ma position actuelle</Popup>
                  </Marker>
                  {validRayon && (
                    <Circle
                      center={[techPosition.lat, techPosition.lng]}
                      radius={parsedRayon * 1000}
                      pathOptions={{ color: '#0f172a', fillOpacity: 0.08 }}
                    />
                  )}
                </>
              )}

              {results.map((item) => (
                <Marker
                  key={item._id}
                  position={[item.localisation.coordinates[1], item.localisation.coordinates[0]]}
                >
                  <Popup>
                    <p className="font-semibold">{item.titre}</p>
                    <p className="text-xs text-slate-600">
                      {item.site?.nom} · {item.secteur?.libelle}
                    </p>
                    <p className="text-xs font-medium text-indigo-700 mt-1">
                      {item.distanceKm.toFixed(2)} km
                    </p>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProximitePage;
