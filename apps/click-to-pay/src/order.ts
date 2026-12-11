// The one item this sample sells. The server charges this price, and the page
// shows it, so both read it from here.
export const ORDER = {
  item: 'Sample item',
  amount: 1299, // In the smallest currency unit: 1299 is $12.99.
  currency: 'USD',
}

export const formatPrice = ({ amount, currency }: typeof ORDER) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(
    amount / 100
  )
