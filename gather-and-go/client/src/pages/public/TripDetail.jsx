import { useParams } from 'react-router-dom';
import { useFetch } from '../../api';
import Status from '../../components/Status.jsx';
import TripJourney from '../../components/animations/TripJourney.jsx';
import EnquiryForm from '../../components/forms/EnquiryForm.jsx';
import Gallery from './Gallery.jsx';
import { useEffect } from 'react';

export default function TripDetail() {
  const { slug } = useParams();
  const { data: trip, loading, error } = useFetch(`/trips/${encodeURIComponent(slug)}`);
  useEffect(() => { if (trip) document.title = `${trip.title} | Gather&Go`; }, [trip]);
  if (!trip) return <Status loading={loading} error={error} />;
  return (
    <>
      {trip.coverImage && <img src={trip.coverImage} alt="" className="mb-6 max-h-96 w-full rounded-3xl object-cover" />}
      <h1 className="text-3xl font-bold">{trip.title}</h1>
      <p className="text-sun">{trip.price != null ? `₹${trip.price.toLocaleString('en-IN')}` : 'Price on request'}</p>
      <p className="my-4 whitespace-pre-line">{trip.summary}</p>

      {trip.journey.length > 0 && <><h2 className="text-2xl font-bold">The journey</h2><TripJourney stops={trip.journey} /></>}

      {trip.itinerary.map((d) => (
        <div key={d._id} className="mb-3 rounded-xl bg-white p-4">
          <h3 className="font-semibold">Day {d.day}: {d.title}</h3>
          <p className="whitespace-pre-line">{d.details}</p>
        </div>
      ))}
      <Gallery items={trip.gallery} />
      <h2 className="mb-3 text-2xl font-bold">Enquire about this trip</h2>
      <EnquiryForm trip={trip._id} />
    </>
  );
}
