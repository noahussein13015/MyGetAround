import { ApiStatus } from '@/features/health/ApiStatus';

export function HomePage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold sm:text-3xl">Louez une voiture en quelques clics</h1>
      <p className="text-slate-600">
        Choisissez votre véhicule, vos dates et votre rendez-vous, puis payez en ligne.
      </p>
      <ApiStatus />
    </section>
  );
}
