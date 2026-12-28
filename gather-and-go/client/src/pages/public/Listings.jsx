import { useFetch } from '../../api';
import Card from '../../components/cards/Card.jsx';
import Status from '../../components/Status.jsx';
import { getTripSchedule, tripScheduleClasses } from '../../tripSchedule.js';

function Listing({ title, url, toCard }) {
  const { data, loading, error } = useFetch(url);
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">{title}</h1>
      {!data ? <Status loading={loading} error={error} /> : (
        <div className="grid-cards">{data.map((d) => <Card key={d._id} {...toCard(d)} />)}</div>
      )}
      {data?.length === 0 && <p>Coming soon.</p>}
    </>
  );
}

export const Experiences = () => <Listing key="e" title="Experiences" url="/experiences"
  toCard={(e) => ({ image: e.coverImage, title: e.title, text: e.summary })} />;

export const Destinations = () => <Listing key="d" title="Destinations" url="/destinations"
  toCard={(d) => ({ to: `/destinations/${d.slug}`, image: d.coverImage, title: d.name, text: d.summary })} />;

export const Trips = () => <Listing key="t" title="Trips" url="/trips"
  toCard={(t) => ({
    to: `/trips/${t.slug}`,
    image: t.coverImage,
    title: t.title,
    text: t.summary,
    dateLabel: getTripSchedule(t).label,
    dateTone: tripScheduleClasses[getTripSchedule(t).kind],
    tag: t.price != null ? `₹${t.price.toLocaleString('en-IN')}` : 'Price on request',
  })} />;

export const Stays = () => <Listing key="s" title="Stays" url="/stays"
  toCard={(s) => ({ to: `/stays/${s.slug}`, image: s.coverImage, title: s.name, text: s.summary,
    tag: [s.kind, s.destination?.name].filter(Boolean).join(' · ') })} />;
