import AboutPage from '../models/AboutPage.js';
import { deleteFiles } from '../utils/r2Files.js';

export const getAboutPage = async (req, res) => {
  const page = await AboutPage.findById('about').lean();
  res.json({ image: page?.image || '' });
};

export const updateAboutPage = async (req, res) => {
  const { image } = req.body ?? {};
  if (typeof image !== 'string')
    return res.status(400).json({ message: 'Photo must be a string' });

  const previous = await AboutPage.findById('about');
  const page = await AboutPage.findByIdAndUpdate(
    'about',
    { image },
    { new: true, upsert: true, runValidators: true },
  );

  const managedUpload = `${process.env.R2_PUBLIC_URL}/uploads/`;
  if (previous?.image && previous.image !== image && previous.image.startsWith(managedUpload))
    await deleteFiles([previous.image]);

  res.json({ image: page.image });
};
