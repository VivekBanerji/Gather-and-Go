import ResourceManager from './ResourceManager.jsx';

const f = (name, label, type, extra) => ({ name, label, type, ...extra });
const name = f('name', 'Name', 'text', { required: true });
const title = f('title', 'Title', 'text', { required: true });
const summary = f('summary', 'Short summary', 'textarea');
const cover = f('coverImage', 'Cover image', 'media', { imagesOnly: true });
const gallery = f('gallery', 'Photos and videos', 'gallery');
const published = f('isPublished', 'Show on website', 'checkbox');
const destination = f('destination', 'Place', 'destination');
const slideSubtitle = f('subtitle', 'Slide details', 'textarea', { required: true });
const slideImage = f('coverImage', 'Background image', 'media', { imagesOnly: true, required: true });

export const ManagePlaces = () => <ResourceManager key="p" title="Places" url="/destinations" nameKey="name"
  fields={[name, summary, f('description', 'Description', 'textarea'), cover, gallery, published]} />;

export const ManageExperiences = () => <ResourceManager key="e" title="Experiences" url="/experiences" nameKey="title"
  fields={[title, summary, cover, published]} />;

export const ManageTrips = () => <ResourceManager key="t" title="Trips" url="/trips" nameKey="title"
  initialValues={{ dateStatus: 'coming_soon' }}
  fields={[title, destination, summary,
    f('dateStatus', 'Schedule status', 'select', { defaultValue: 'coming_soon', options: [
      ['coming_soon', 'Coming soon'], ['expected', 'Expected date'], ['fixed', 'Fixed dates'],
    ] }),
    f('startDate', 'Start date', 'date', { required: true, showWhen: { field: 'dateStatus', value: 'fixed' } }),
    f('endDate', 'End date', 'date', { required: true, showWhen: { field: 'dateStatus', value: 'fixed' } }),
    f('expectedDateLabel', 'Expected date label', 'text', { placeholder: 'Mid January 2027', showWhen: { field: 'dateStatus', value: 'expected' } }),
    f('price', 'Price in ₹ (empty = on request)', 'number'), cover, gallery,
    f('itinerary', 'Itinerary', 'list', { fields: [f('day', 'Day', 'number'), f('title', 'Title'), f('details', 'Details', 'textarea')] }),
    f('journey', 'Journey stops (in order)', 'list', { fields: [f('name', 'Stop name', 'text', { required: true }), f('note', 'Note'), f('media', 'Photo or video', 'media')] }),
    published]} />;

export const ManageStays = () => <ResourceManager key="s" title="Stays" url="/stays" nameKey="name"
  fields={[name, f('kind', 'Type', 'select', { options: ['Resort', 'Cottage', 'Homestay', 'Retreat'] }), destination, summary,
    f('description', 'Details', 'textarea'), f('price', 'Price per guest in ₹', 'number'), cover, published]} />;

export const ManageHomeSlides = () => <ResourceManager key="h" title="Homepage slides" url="/admin/slides" nameKey="title"
  fields={[f('source', 'Listing', 'slideSource'), title, slideSubtitle, f('ctaText', 'Button text', 'text', { required: true }),
    f('ctaLink', 'Button link (site path)', 'text', { required: true }), slideImage,
    f('order', 'Display order', 'number'), published]} />;
