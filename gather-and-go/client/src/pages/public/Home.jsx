import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../../api';
import Card, { TripCard } from '../../components/cards/Card.jsx';
import ScrollReveal from '../../components/animations/ScrollReveal.jsx';

const HillJourney = lazy(() => import('../../components/animations/HillJourney.jsx'));

const why = [
  ['Curated experiences', 'Trips planned around the hills, not a checklist.'],
  ['Meaningful connections', 'Travel with a group and come back with friends.'],
  ['Local discoveries', 'See more than the usual tourist spots.'],
  ['Hassle-free travel', 'We organise it, you enjoy it.'],
];

const steps = ['Pick a place or trip', 'Send us an enquiry', 'We confirm the details with you'];

const Heading = ({ children, to }) => (
  <div className="mt-16 mb-6 flex items-end justify-between gap-4">
    <h2 className="text-3xl font-bold">{children}</h2>
    {to && <Link to={to} className="font-medium text-leaf hover:underline">See all →</Link>}
  </div>
);

const Skeleton = () => [1, 2, 3].map((n) => <div key={n} className="h-72 animate-pulse rounded-3xl bg-stone-200" />);

export default function Home() {
  const places = useFetch('/destinations');
  const trips = useFetch('/trips');

  return (
    <>
      <h1 className="sr-only">Gather&amp;Go group trips in Kerala</h1>
      <div className="-mt-8">
        <Suspense fallback={<div className="h-screen" />}>
        <HillJourney />
        </Suspense>
      </div>

      <Heading to="/destinations">Where will you go?</Heading>
      <div className="grid-cards">
        {places.loading && <Skeleton />}
        {places.data?.map((p) => (
          <ScrollReveal key={p._id}><Card to={`/destinations/${p.slug}`} image={p.coverImage} title={p.name} text={p.summary} /></ScrollReveal>
        ))}
      </div>
      {places.error && <p role="alert">{places.error}</p>}

      {trips.data?.length > 0 && (
        <>
          <Heading>Upcoming trips</Heading>
          <div className="grid-cards">
            {trips.data.map((t) => <ScrollReveal key={t._id}><TripCard trip={t} /></ScrollReveal>)}
          </div>
        </>
      )}

      <Heading>How it works</Heading>
      <ol className="grid gap-4 sm:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step} className="rounded-3xl bg-white p-6">
            <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-sun font-bold text-white">{i + 1}</span>
            <p className="font-medium">{step}</p>
          </li>
        ))}
      </ol>

      <Heading>Why Gather&amp;Go</Heading>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {why.map(([title, text]) => (
          <li key={title} className="rounded-3xl border border-leaf/20 p-6">
            <h3 className="font-semibold text-leaf">{title}</h3>
            <p className="mt-2 text-stone-600">{text}</p>
          </li>
        ))}
      </ul>

      <section className="mt-16 rounded-3xl bg-leaf p-10 text-center text-white">
        <h2 className="text-3xl font-bold">Ready for the hills?</h2>
        <p className="my-3">Tell us when you want to go and who is coming.</p>
        <Link to="/contact" className="btn bg-sun">Plan my trip</Link>
      </section>
    </>
  );
}
