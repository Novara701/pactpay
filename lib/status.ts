export type OrderStatus =
  | 'CREATED'
  | 'FUNDS_LOCKED'
  | 'SHIPPED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CONFIRMED'
  | 'DISPUTED'
  | 'RESOLVED_RELEASE'
  | 'RESOLVED_REFUND';

export const TIMELINE_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'FUNDS_LOCKED', label: 'Funds Secured' },
  { status: 'SHIPPED', label: 'Shipped' },
  { status: 'IN_TRANSIT', label: 'In Transit' },
  { status: 'DELIVERED', label: 'Delivered' },
];

const ORDER: OrderStatus[] = [
  'CREATED',
  'FUNDS_LOCKED',
  'SHIPPED',
  'IN_TRANSIT',
  'DELIVERED',
  'CONFIRMED',
];

export function stepIndex(status: OrderStatus): number {
  return ORDER.indexOf(status);
}

export function statusLabel(status: OrderStatus): string {
  switch (status) {
    case 'CREATED':
      return 'Awaiting payment';
    case 'FUNDS_LOCKED':
      return 'Funds secured';
    case 'SHIPPED':
      return 'Shipped';
    case 'IN_TRANSIT':
      return 'In transit';
    case 'DELIVERED':
      return 'Delivered';
    case 'CONFIRMED':
      return 'Confirmed — funds released';
    case 'DISPUTED':
      return 'Disputed — under review';
    case 'RESOLVED_RELEASE':
      return 'Resolved — funds released to seller';
    case 'RESOLVED_REFUND':
      return 'Resolved — buyer refunded';
  }
}

export function canOpenDispute(status: OrderStatus): boolean {
  return ['FUNDS_LOCKED', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED'].includes(status);
}

export function canConfirmDelivery(status: OrderStatus): boolean {
  return ['SHIPPED', 'IN_TRANSIT', 'DELIVERED'].includes(status);
}
