import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/error';

function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  if (user) {
    const home = user.role === 'client' ? '/client/sites' : '/technicien/proximite';
    return <Navigate to={home} replace />;
  }

  async function onSubmit(data) {
    setApiError('');
    try {
      const loggedUser = await login(data.email.trim(), data.motDePasse);
      const home = loggedUser.role === 'client' ? '/client/sites' : '/technicien/proximite';
      navigate(home, { replace: true });
    } catch (err) {
      setApiError(getErrorMessage(err));
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-slate-900">GeoAssist</h1>
        <p className="text-sm text-slate-500 mt-1">
          Connectez-vous à votre espace Client ou Technicien
        </p>

        {apiError && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
              Adresse e-mail
            </label>
            <input
              id="email"
              type="email"
              placeholder="client1@geoassist.ma"
              {...register('email', {
                required: 'Veuillez saisir votre e-mail.',
              })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="motDePasse" className="block text-sm font-medium text-slate-700 mb-1">
              Mot de passe
            </label>
            <input
              id="motDePasse"
              type="password"
              placeholder="••••••••"
              {...register('motDePasse', {
                required: 'Veuillez saisir votre mot de passe.',
              })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            {errors.motDePasse && (
              <p className="mt-1 text-xs text-red-600">{errors.motDePasse.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
