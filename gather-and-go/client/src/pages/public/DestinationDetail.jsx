import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useFetch } from '../../api';
import Status from '../../components/Status.jsx';
import { TripCard } from '../../components/cards/Card.jsx';
import Gallery from './Gallery.jsx';

function Trips({ id }) {
  const { data } = useFetch(`/trips?destination=${id}`);
  return <div className="grid-cards">{data?.map((t) => <TripCard key={t._id} trip={t} />)}</div>;
}

export default function DestinationDetail() {
  const { slug } = useParams();
  const { data, loading, error } = useFetch(`/destinations/${encodeURIComponent(slug)}`);

  useEffect(() => {
    if (data) document.title = `${data.name} | Gather&Go`;
  }, [data]);

  if (!data) return <Status loading={loading} error={error} />;
  return (
    <>
      <h1 className="text-3xl font-bold">{data.name}</h1>
      <p className="my-4 whitespace-pre-line">{data.description || data.summary}</p>
      <Gallery items={data.gallery} />
      <Trips id={data._id} />
    </>
  );
}