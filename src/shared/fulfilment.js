// Shared by the server and the admin panel: order statuses, allowed moves, couriers.

export const STATUSES = ['pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded', 'returned'];

export const STATUS_LABEL = {
  pending: 'Awaiting payment',
  paid: 'Paid · to pack',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
  returned: 'Returned',
};

// Which status an order may move to next. Refunds go through the refund action.
export const NEXT_STATUS = {
  pending: ['paid', 'cancelled'],
  paid: ['packed', 'shipped', 'cancelled'],
  packed: ['shipped', 'paid', 'cancelled'],
  shipped: ['delivered', 'returned'],
  delivered: ['returned'],
  returned: [],
  cancelled: [],
  refunded: [],
};

export const canMove = (from, to) => (NEXT_STATUS[from] || []).includes(to);

// Tracking page templates. {n} is replaced with the tracking number.
export const COURIERS = {
  Delhivery: 'https://www.delhivery.com/track-v2/package/{n}',
  'Blue Dart': 'https://www.bluedart.com/web/guest/trackdartresultthirdparty?trackFor=0&trackNo={n}',
  DTDC: 'https://www.dtdc.in/trace.asp?strCnno={n}',
  'India Post': 'https://www.indiapost.gov.in/_layouts/15/dop.portal.tracking/trackconsignment.aspx?consignment={n}',
  Xpressbees: 'https://www.xpressbees.com/shipment/tracking?awbNo={n}',
  Ekart: 'https://ekartlogistics.com/shipmenttrack/{n}',
  Shiprocket: 'https://shiprocket.co/tracking/{n}',
  'Hand delivered': '',
  Other: '',
};

export function trackingUrl(courier, number) {
  const t = COURIERS[courier];
  return t && number ? t.replace('{n}', encodeURIComponent(number)) : '';
}
