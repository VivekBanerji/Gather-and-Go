export default function Status({ loading, error }) {
  return <p className="py-10 text-center" role="status">{error || (loading ? 'Loading…' : '')}</p>;
}
