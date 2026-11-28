// The plans shown to visitors and the number that receives their payments.
// Payments are checked by hand: the super admin compares the transaction ID
// before approving a mess.

export const PAYMENT_NUMBER = '01728360834'

export const PLANS = [
  { name: 'Free trial', price: 0, limit: '2 days', text: 'Try MessTract before you pay.' },
  { name: '5 members', price: 10, limit: 'Up to 5 members', text: 'For a small mess.' },
  { name: '20 members', price: 20, limit: 'Up to 20 members', text: 'For a bigger mess.' },
]
