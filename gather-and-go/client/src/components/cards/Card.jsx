import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getTripSchedule, tripScheduleClasses } from '../../tripSchedule.js';

export default function Card({ to, image, title, text, tag, dateLabel, dateTone }) {
  const [failedImage, setFailedImage] = useState('');
  const showImage = image && image !== failedImage;
  const body = (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-white/70 bg-white/90 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] transition motion-safe:hover:-translate-y-1">
      <div className="aspect-4/3 overflow-hidden bg-linear-to-br from-leaf/30 to-sun/20">
        {showImage ? (
          <img src={image} alt={title} loading="lazy" onError={() => setFailedImage(image)}
            className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-leaf/70" aria-label="Photo coming soon">
            <span className="font-display text-xl font-semibold">Gather&amp;Go</span>
            <span className="text-sm">Photo coming soon</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {tag && <p className="mb-1 text-sm font-medium text-sun">{tag}</p>}
        <h3 className="text-lg font-semibold">{title}</h3>
        {text && <p className="mt-1 line-clamp-3 text-muted">{text}</p>}
        {dateLabel && <p className="mt-3"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${dateTone}`}>{dateLabel}</span></p>}
        {to && <p className="mt-auto pt-4 font-medium text-leaf">View details →</p>}
      </div>
    </article>
  );
  return to ? <Link to={to} className="block h-full">{body}</Link> : body;
}

export const TripCard = ({ trip }) => (
  <Card to={`/trips/${trip.slug}`} image={trip.coverImage} title={trip.title} text={trip.summary}
    dateLabel={getTripSchedule(trip).label} dateTone={tripScheduleClasses[getTripSchedule(trip).kind]}
    tag={trip.price != null ? `₹${trip.price.toLocaleString('en-IN')}` : 'Price on request'} />
);
