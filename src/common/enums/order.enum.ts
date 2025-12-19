export enum orderStatusEnum {
  pending = 'pending',
  placed = 'placed',
  onWay = 'onWay',
  delivered = 'delivered',
  canceled = 'canceled',
}

export enum orderStatusRankEnum {
  pending = 0,
  placed = 1,
  onWay = 2,
  delivered = 3,
  canceled = 4,
}

export enum paymentMethodEnum {
  card = 'card',
  cash = 'cash',
}
