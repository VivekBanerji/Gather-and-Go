const roundMoney = (amount) => Math.round((amount + Number.EPSILON) * 100) / 100;

export const calculateBookingAmounts = ({ totalAmount, paidAmount = 0, bookingType }) => {
  const total = roundMoney(totalAmount);
  const paid = roundMoney(paidAmount);
  const depositAmount = bookingType === 'reservation_1_3' ? roundMoney(total / 3) : total;

  return {
    depositAmount,
    balanceAmount: roundMoney(Math.max(0, total - paid)),
    paymentStatus: paid >= total ? 'paid' : paid > 0 ? 'partial' : 'pending',
  };
};
