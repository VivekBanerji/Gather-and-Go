import { Link } from 'react-router-dom';
import EnquiryForm from '../../components/forms/EnquiryForm.jsx';
import { useFetch } from '../../api';
import munnarImage from '../../images/contact-munnar.jpg';

const values = [
  ['01', 'People make the place', 'Meet local guides and communities, and experience the stories and traditions that make each destination unique.'],
  ['02', 'More than a checklist', 'We shape trips around the feeling of a place, leaving room for the moments you will remember.'],
  ['03', 'Better together', 'Travel with good people, find new connections and share the journey along the way.'],
];

export const About = () => {
  const { data } = useFetch('/content/about');

  return (
    <article className="space-y-20 py-4 md:space-y-28 md:py-10">
      <section className="grid items-center gap-10 md:grid-cols-[1.05fr_.95fr] md:gap-14">
        <div>
          <p className="text-sm font-semibold tracking-[0.2em] text-sun uppercase">People. Places. Possibilities.</p>
          <h1 className="mt-5 max-w-2xl text-5xl leading-[1.08] font-semibold text-leaf md:text-6xl">
            Bringing people, places and experiences together.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-600">
            Gather&amp;Go is a Kerala-based travel and experience company built on a simple belief:
            travel is not just where you go, but who you meet and how it makes you feel.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/experiences" className="btn">Find your experience</Link>
            <Link to="/contact" className="rounded-full border border-leaf/30 px-6 py-3 font-medium text-leaf transition hover:bg-leaf/5">
              Say hello
            </Link>
          </div>
        </div>

        <figure className="relative min-h-[26rem] overflow-hidden rounded-[2rem] bg-linear-to-br from-leaf via-emerald-800 to-amber-900 shadow-xl md:min-h-[34rem]">
          {data?.image ? (
            <img src={data.image} alt="A moment from a Gather&Go journey in Kerala" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex flex-col justify-between p-8 text-white md:p-10">
              <span className="text-sm font-medium tracking-[0.2em] text-amber-200 uppercase">Rooted in Kerala</span>
              <div>
                <p className="font-display max-w-sm text-4xl leading-tight md:text-5xl">The best journeys bring us closer.</p>
                <p className="mt-4 text-white/75">People, places and stories worth sharing.</p>
              </div>
            </div>
          )}
          <figcaption className="absolute right-4 bottom-4 rounded-full bg-black/45 px-4 py-2 text-sm text-white backdrop-blur-sm">
            Kerala, our home
          </figcaption>
        </figure>
      </section>

      <section className="rounded-[2rem] bg-white px-6 py-10 shadow-sm md:px-12 md:py-14">
        <div className="grid gap-8 md:grid-cols-[.8fr_1.2fr] md:gap-14">
          <div>
            <p className="text-sm font-semibold tracking-[0.2em] text-sun uppercase">Our story</p>
            <h2 className="mt-3 text-4xl font-semibold text-leaf md:text-5xl">Travel is a feeling.</h2>
          </div>
          <div className="space-y-4 text-lg leading-relaxed text-stone-600">
            <p>
              We are a team of travel enthusiasts who believe the best way to experience a place
              is through its people. The conversations, local flavours and unexpected turns are
              what make a trip stay with you.
            </p>
            <p>
              We work with local guides and communities to create experiences that help travelers
              connect with the culture, history and traditions of the places they visit.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold tracking-[0.2em] text-sun uppercase">What matters to us</p>
          <h2 className="mt-3 text-4xl font-semibold text-leaf md:text-5xl">A little more human.</h2>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {values.map(([number, title, description]) => (
            <li key={number} className="rounded-3xl border border-leaf/10 bg-white p-7 shadow-sm">
              <p className="font-display text-4xl text-sun/80">{number}</p>
              <h3 className="mt-6 text-xl font-semibold text-leaf">{title}</h3>
              <p className="mt-3 leading-relaxed text-stone-600">{description}</p>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
};

export const Contact = () => (
  <article className="py-2 md:py-8">
    <section className="grid overflow-hidden rounded-[2rem] bg-white shadow-xl lg:grid-cols-[1.05fr_.95fr]">
      <div className="relative flex min-h-[34rem] flex-col justify-between overflow-hidden bg-leaf p-7 text-white md:min-h-[42rem] md:p-12">
        <img src={munnarImage} alt="Golden-hour view of a winding road through Munnar's tea hills"
          className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-leaf/95 via-leaf/45 to-black/10" />
        <p className="relative w-fit rounded-full border border-white/40 bg-black/15 px-4 py-2 text-sm font-medium tracking-widest uppercase backdrop-blur-sm">
          Your next story starts here
        </p>
        <div className="relative">
          <h1 className="max-w-xl text-5xl leading-[1.08] font-semibold md:text-6xl">
            Let’s plan a journey that feels like you.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/85">
            Tell us what you’re dreaming about: a quiet escape, a trail to explore, or a few days
            somewhere new. We’ll help you shape the details.
          </p>
          <Link to="/experiences" className="mt-6 inline-flex rounded-full border border-white/60 px-5 py-3 font-medium text-white transition hover:bg-white/15">
            Get inspired by experiences <span aria-hidden="true" className="ml-2">→</span>
          </Link>
          <ol className="mt-10 grid grid-cols-3 gap-3 border-t border-white/35 pt-6">
            <li><span className="block text-sm text-amber-200">01</span><span className="mt-1 block text-sm font-medium">Share your idea</span></li>
            <li><span className="block text-sm text-amber-200">02</span><span className="mt-1 block text-sm font-medium">Shape the plan</span></li>
            <li><span className="block text-sm text-amber-200">03</span><span className="mt-1 block text-sm font-medium">Go make memories</span></li>
          </ol>
        </div>
      </div>

      <div className="p-7 md:p-12">
        <p className="text-sm font-semibold tracking-[0.2em] text-sun uppercase">Let’s talk travel</p>
        <h2 className="mt-3 text-4xl font-semibold text-leaf">What are you imagining?</h2>
        <p className="mb-7 mt-3 leading-relaxed text-stone-600">
          Leave us a few details and we’ll get the conversation started. It’s okay if you’re still figuring it out.
        </p>
        <EnquiryForm />
      </div>
    </section>
  </article>
);

export const NotFound = () => <p>Page not found. <Link to="/" className="underline">Go home</Link></p>;
