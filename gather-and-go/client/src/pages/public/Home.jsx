import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../../api';
import { TripCard } from '../../components/cards/Card.jsx';
import ScrollReveal from '../../components/animations/ScrollReveal.jsx';

const HillJourney = lazy(() => import('../../components/animations/HillJourney.jsx'));

const why = [
  ['Curated experiences', 'Trips planned around the hills, not a checklist.'],
  ['Meaningful connections', 'Travel as a group and share the journey.'],
  ['Local discoveries', 'See more than the usual tourist spots.'],
  ['Hassle-free travel', 'We organise it, you enjoy it.'],
];

const Heading = ({ kicker, children, to }) => (
  <ScrollReveal className="mt-24 mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <p className="text-sm font-medium tracking-widest text-sun uppercase">{kicker}</p>
      <h2 className="mt-2 text-4xl font-semibold text-leaf md:text-5xl">{children}</h2>
    </div>
    {to && <Link to={to} className="font-medium text-leaf hover:underline">See all →</Link>}
  </ScrollReveal>
);

const Tile = ({ to, image, title, text }) => {
  const [failedImage, setFailedImage] = useState('');
  const showImage = image && image !== failedImage;
  return (
    <Link to={to} className="group relative block aspect-3/4 overflow-hidden rounded-3xl bg-linear-to-br from-leaf to-emerald-700 text-white shadow-lg">
      {showImage && <img src={image} alt="" loading="lazy" onError={() => setFailedImage(image)}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-110" />}
      <div className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6">
        <h3 className="font-display text-3xl font-semibold">{title}</h3>
        {text && <p className="mt-2 line-clamp-2">{text}</p>}
        <p className="mt-4 font-medium text-amber-200">Discover →</p>
      </div>
    </Link>
  );
};

export default function Home() {
  const places = useFetch('/destinations');
  const experiences = useFetch('/experiences');
  const trips = useFetch('/trips');

  return (
    <>
      <h1 className="sr-only">Gather&amp;Go group trips in Kerala</h1>
      <div className="-mt-8">
        <Suspense fallback={<div className="h-screen" />}>
          <HillJourney />
        </Suspense>
      </div>

      <ScrollReveal className="mx-auto mt-24 max-w-3xl text-center">
        <p className="font-display text-3xl leading-snug text-leaf md:text-5xl">
          Gather good people. Go to the hills. Come home with stories worth living.
        </p>
      </ScrollReveal>

      <Heading kicker="Destinations" to="/destinations">Where will you go?</Heading>
      {places.error && <p role="alert">{places.error}</p>}
      <div className="grid-cards">
        {places.loading && [1, 2, 3].map((n) => <div key={n} className="aspect-3/4 animate-pulse rounded-3xl bg-stone-200" />)}
        {places.data?.map((p) => (
          <ScrollReveal key={p._id}><Tile to={`/destinations/${p.slug}`} image={p.coverImage} title={p.name} text={p.summary} /></ScrollReveal>
        ))}
      </div>

      {experiences.data?.length > 0 && (
        <>
          <Heading kicker="Experiences" to="/experiences">Pick your kind of trip</Heading>
          <ol className="divide-y divide-leaf/20 border-y border-leaf/20">
            {experiences.data.map((e, i) => (
              <li key={e._id}>
                <ScrollReveal>
                  <Link to="/experiences" className="group flex items-center gap-6 py-6">
                    <span className="font-display text-2xl text-sun">0{i + 1}</span>
                    <span className="font-display flex-1 text-2xl md:text-3xl">{e.title}</span>
                    <span className="text-2xl transition-transform motion-safe:group-hover:translate-x-2">→</span>
                  </Link>
                </ScrollReveal>
              </li>
            ))}
          </ol>
        </>
      )}

      {trips.data?.length > 0 && (
        <>
          <Heading kicker="Join a group" to="/trips">Upcoming trips</Heading>
          <div className="grid-cards">
            {trips.data.map((t) => <ScrollReveal key={t._id}><TripCard trip={t} /></ScrollReveal>)}
          </div>
        </>
      )}

      <Heading kicker="Why us">Why Gather&amp;Go</Heading>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {why.map(([title, text], i) => (
          <li key={title}>
            <ScrollReveal className="h-full rounded-3xl bg-white p-6 shadow-sm">
              <p className="font-display mb-6 text-4xl text-sun/70">0{i + 1}</p>
              <h3 className="font-semibold text-leaf">{title}</h3>
              <p className="mt-2 text-stone-600">{text}</p>
            </ScrollReveal>
          </li>
        ))}
      </ul>

      <ScrollReveal className="mt-24 rounded-[2.5rem] bg-linear-to-br from-leaf to-emerald-900 px-6 py-16 text-center text-white">
        <h2 className="text-4xl font-semibold md:text-5xl">Ready for the hills?</h2>
        <p className="my-4 text-lg">Tell us when you want to go and who is coming.</p>
        <Link to="/contact" className="btn bg-sun">Plan my trip</Link>
      </ScrollReveal>
    </>
  );
}
