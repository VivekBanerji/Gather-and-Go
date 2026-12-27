import { Link } from 'react-router-dom';
import EnquiryForm from '../../components/forms/EnquiryForm.jsx';

export const About = () => (
  <>
    <h1 className="mb-4 text-3xl font-bold">About us</h1>
    <p>Add the owner's brand story here.</p>
  </>
);

export const Contact = () => (
  <>
    <h1 className="mb-4 text-3xl font-bold">Contact</h1>
    <EnquiryForm />
  </>
);

export const NotFound = () => <p>Page not found. <Link to="/" className="underline">Go home</Link></p>;
