export default function Gallery({ items = [] }) {
  return (
    <div className="grid-cards my-8">
      {items.map((m) => m.type === 'video'
        ? <video key={m.url} src={m.url} controls preload="metadata" className="w-full rounded-xl" />
        : <img key={m.url} src={m.url} alt="" loading="lazy" className="w-full rounded-xl object-cover" />)}
    </div>
  );
}
