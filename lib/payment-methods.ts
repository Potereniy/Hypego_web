// Способы оплаты. Список общий для сайта и сервера: сервер проверяет, что выбран один из этих id.
export type PayMethod = { id: string; title: string; subtitle: string; badge?: string; currencies: string[] };
export const PAY_METHODS: PayMethod[] = [
  { id: 'sbp', title: 'СБП', subtitle: 'Оплата по СБП', currencies: ['RUB'] },
  { id: 'sbp2', title: 'СБП #2', subtitle: 'Рекомендуемый', badge: 'recommended', currencies: ['RUB'] },
  { id: 'tpay', title: 'T-PAY', subtitle: 'Оплата картой', currencies: ['RUB'] },
  { id: 'sberpay', title: 'SberPay', subtitle: 'Оплата через Сбер', currencies: ['RUB'] },
  { id: 'card_intl', title: 'Зарубежная карта', subtitle: 'Оплата картой', currencies: ['RUB', 'KZT', 'EUR'] },
];
export const PAY_METHOD_IDS = PAY_METHODS.map(m => m.id);
export const CURRENCIES: Record<string, { symbol: string; quick: number[] }> = {
  RUB: { symbol: '₽', quick: [100, 250, 500, 1000] },
  KZT: { symbol: '₸', quick: [500, 1000, 2500, 5000] },
  EUR: { symbol: '€', quick: [1, 5, 10, 20] },
};
export const MIN_AMOUNT = 1;
export const MAX_AMOUNT = 1_000_000;
// Текст условий оплаты. Отредактируйте под свои реальные правила.
export const PAYMENT_TERMS = [
  'Пополнение зачисляется на баланс аккаунта после подтверждения платежа платёжной системой. Обычно это занимает до нескольких минут.',
  'Платёжные данные (номер карты, CVV) сайт не принимает и не хранит: оплата проходит на стороне платёжного провайдера.',
  'Если деньги списались, но баланс не пополнился, напишите в техподдержку и приложите чек или скриншот платежа.',
  'Условия возврата средств определяются правилами проекта. Уточняйте их в разделе «Правила» или в техподдержке.',
];
