// Точка подключения платёжного провайдера.
// Пока провайдер не подключён, createPayment возвращает null, и сайт честно сообщает, что оплата недоступна.
// Когда подключите провайдера (ЮKassa, Platega, FreeKassa и т.п.): создайте платёж через его API,
// сохраните его id в БД (таблица платежей со статусом pending), верните ссылку на оплату в поле url,
// а баланс начисляйте ТОЛЬКО в проверенном webhook провайдера (проверка подписи), а не по запросу с сайта.
export type CreatePaymentInput = { userId: string; amount: number; currency: string; method: string };
export async function createPayment(_input: CreatePaymentInput): Promise<{ url: string } | null> {
  return null;
}
