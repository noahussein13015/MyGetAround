import { useQuery } from '@tanstack/react-query';
import { getHealth } from '../services/api';

/** Petit indicateur qui vérifie que le front communique bien avec l'API (utile en développement). */
export default function ApiStatus() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => getHealth(signal),
  });

  if (isPending) return <p className="text-sm text-slate-500">Connexion au serveur…</p>;

  const isUp = !isError && data.status === 'ok';
  return (
    <p className={`text-sm ${isUp ? 'text-green-700' : 'text-red-700'}`}>
      {isUp ? 'Serveur connecté' : 'Serveur indisponible'}
    </p>
  );
}
