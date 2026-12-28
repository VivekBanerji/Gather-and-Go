import PaymentSettings from '../models/PaymentSettings.js';
import { deleteFiles } from '../utils/r2Files.js';

export const getPaymentSettings = async (req, res) => {
  const settings = await PaymentSettings.findById('payment').lean();
  res.json({
    qrImage: settings?.qrImage || '',
    paymentPhone: settings?.paymentPhone || '',
  });
};

export const updatePaymentSettings = async (req, res) => {
  const { qrImage, paymentPhone } = req.body ?? {};
  if (typeof qrImage !== 'string' || typeof paymentPhone !== 'string')
    return res.status(400).json({ message: 'Enter valid payment details' });
  if (qrImage.length > 2048 || paymentPhone.trim().length > 40 ||
      !/^[+\d\s().-]*$/.test(paymentPhone.trim()))
    return res.status(400).json({ message: 'Enter a valid payment QR and phone number' });

  const previous = await PaymentSettings.findById('payment');
  const settings = await PaymentSettings.findByIdAndUpdate(
    'payment',
    { qrImage: qrImage.trim(), paymentPhone: paymentPhone.trim() },
    { new: true, upsert: true, runValidators: true },
  );

  const managedUpload = `${process.env.R2_PUBLIC_URL}/uploads/`;
  if (previous?.qrImage && previous.qrImage !== settings.qrImage &&
      previous.qrImage.startsWith(managedUpload))
    await deleteFiles([previous.qrImage]);

  res.json({ qrImage: settings.qrImage, paymentPhone: settings.paymentPhone });
};
