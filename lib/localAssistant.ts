// Локальный помощник: без нейросети и без ключей. Ищет по базе знаний сайта
// (FAQ + правила + новости + товары) и отвечает найденными фрагментами.
export type Entry = { id: string; title: string; text: string; tab?: string; tabLabel?: string; kw?: string; src: 'faq' | 'rules' | 'shop' | 'news' };
export type Answer = { text: string; actions: { label: string; tab: string }[]; chips: { label: string; id: string }[] };

const STOP = new Set(('и в во не что он на я с со как а то все она так его но да ты к у же вы за бы по только ее мне было вот от меня еще нет о из ему теперь когда даже ну ли если уже или ни быть был до вас нибудь опять уж вам ведь там потом себя ничего ей может они тут где есть надо ней для мы тебя их чем была сам чтоб без будто чего раз тоже себе под будет ж тогда кто этот того потому этого какой совсем ним здесь этом один почти мой тем чтобы нее сейчас были куда зачем всех при наконец два об другой хоть после над больше тот через эти нас про всего них какая много разве три эту моя свою этой перед чуть том такой им более всегда конечно всю между это сайт сайте hypego хайпиго подскажи скажи расскажи пожалуйста хочу нужно можно ли почему чем кто которые какие какой какая какое какого').split(' '));
const ENDINGS = ['ировать', 'ироваться', 'или', 'ила', 'ило', 'ают', 'ование', 'ования', 'ением', 'ениях', 'ость', 'ости', 'ыми', 'ими', 'ами', 'ями', 'ать', 'ять', 'ить', 'еть', 'уть', 'ует', 'уют', 'ает', 'ают', 'яют', 'ешь', 'ишь', 'ого', 'его', 'ому', 'ему', 'ах', 'ях', 'ов', 'ев', 'ей', 'ой', 'ий', 'ый', 'ая', 'яя', 'ое', 'ее', 'ие', 'ые', 'ом', 'ем', 'ам', 'ям', 'ою', 'ею', 'ую', 'юю', 'ет', 'ут', 'ют', 'ит', 'ат', 'ят', 'ла', 'ли', 'ло', 'л', 'у', 'ю', 'а', 'я', 'о', 'е', 'ы', 'и', 'ь', 'й'].sort((a, b) => b.length - a.length);

function stem(w: string): string {
  if (w.length <= 3 || /^[a-z0-9]+$/.test(w)) return w;
  for (const e of ENDINGS) if (w.length - e.length >= 3 && w.endsWith(e)) return w.slice(0, -e.length);
  return w;
}
function tokens(s: string): string[] {
  return (s.toLowerCase().replace(/ё/g, 'е').match(/[a-zа-я0-9]+/g) || []).filter(t => !STOP.has(t) && (t.length > 1 || /\d/.test(t))).map(stem);
}
// запрос → дополнительные слова (синонимы, жаргон). Ключи — уже «обрезанные» основы.
const SYN_RAW: Record<string, string[]> = {
  донат: ['магазин', 'привилег', 'купит'], куп: ['магазин', 'привилег'], цен: ['магазин', 'стоим', 'руб'], стоимост: ['магазин', 'цен'],
  ip: ['адрес', 'сервер', 'установк'], айпи: ['ip', 'адрес', 'сервер'], зайт: ['вход', 'установк', 'подключ', 'сервер'], войт: ['вход', 'аккаунт'], игра: ['установк', 'сервер'],
  скач: ['установк'], лаунчер: ['установк'], версия: ['установк', 'minecraft'], bedrock: ['установк', 'сервер'], бедрок: ['bedrock', 'установк'],
  бан: ['наказан', 'правил', 'запрещ'], забан: ['наказан', 'правил', 'запрещ', 'разбан'], мут: ['наказан', 'правил', 'запрещ'], разбан: ['поддержк', 'тикет', 'наказан'],
  сколько: ['цен', 'стоимост', 'магазин'], стоит: ['цен', 'стоимост', 'магазин'], стоят: ['цен', 'магазин'], вип: ['vip', 'привилег', 'магазин'], vip: ['привилег', 'магазин'], кейсы: ['магазин', 'кейс'],
  материт: ['мат', 'правил', 'оскорбл', 'чат'], ругат: ['мат', 'правил', 'оскорбл', 'чат'], флуд: ['правил', 'чат', 'мут'], реклам: ['правил', 'запрещ', 'мут'],
  чит: ['правил', 'запрещ', 'наказан'], мат: ['правил', 'чат'], оскорбл: ['правил', 'чат', 'наказан'], грифер: ['правил', 'запрещ'],
  модер: ['стажировк', 'персонал'], админ: ['стажировк', 'персонал', 'поддержк'], работ: ['стажировк'],
  пароль: ['парол', 'сброс'], почт: ['email', 'подтвержден', 'регистрац'], email: ['почт', 'подтвержден'],
  чат: ['сообщен', 'общий'], личк: ['сообщен', 'друз'], гиф: ['gif', 'стикер'], gif: ['гиф', 'стикер'], стикер: ['gif', 'гиф'],
  ник: ['профил', 'игров'], аватар: ['профил', 'рамк'], тем: ['профил', 'светл', 'темн'], музык: ['профил'],
  жалоб: ['поддержк', 'тикет'], проблем: ['поддержк', 'тикет'], помощ: ['поддержк'], связ: ['поддержк', 'тикет'],
};

const SYN = new Map<string, string[]>();
for (const k of Object.keys(SYN_RAW)) { SYN.set(stem(k), SYN_RAW[k]); SYN.set(k, SYN_RAW[k]); }

type Doc = { e: Entry; tf: Map<string, number>; len: number };
let DOCS: Doc[] = [];
let IDF = new Map<string, number>();
let AVG = 1;
let BY_ID = new Map<string, Entry>();

export function buildIndex(entries: Entry[]) {
  BY_ID = new Map(entries.map(e => [e.id, e]));
  DOCS = entries.map(e => {
    const tf = new Map<string, number>();
    const add = (s: string, w: number) => tokens(s).forEach(t => tf.set(t, (tf.get(t) || 0) + w));
    add(e.title, 3); add(e.kw || '', 2.5); add(e.text, 1);
    let len = 0; tf.forEach(v => (len += v));
    return { e, tf, len };
  });
  const df = new Map<string, number>();
  DOCS.forEach(d => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
  const N = DOCS.length || 1;
  IDF = new Map(); df.forEach((n, t) => IDF.set(t, Math.log(1 + (N - n + 0.5) / (n + 0.5))));
  AVG = DOCS.reduce((s, d) => s + d.len, 0) / N || 1;
}
export const entryById = (id: string) => BY_ID.get(id);

function lev1(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, miss = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++miss > 1) return false;
    if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; }
  }
  return miss + (a.length - i) + (b.length - j) <= 1;
}
// насколько слово запроса совпало со словом документа: 1 — точно, <1 — по началу слова/с опечаткой
function match(q: string, d: string): number {
  if (q === d) return 1;
  const m = Math.min(q.length, d.length);
  if (m >= 4 && (d.startsWith(q) || q.startsWith(d))) return 0.7;
  if (m === 3 && Math.abs(q.length - d.length) <= 3 && (d.startsWith(q) || q.startsWith(d))) return 0.5;
  if (q.length >= 5 && d.length >= 5 && lev1(q, d)) return 0.55;
  return 0;
}

export function search(query: string, limit = 5): { e: Entry; score: number }[] {
  const base = tokens(query);
  if (!base.length) return [];
  const qs = new Map<string, number>();
  base.forEach(t => qs.set(t, Math.max(qs.get(t) || 0, 1)));
  base.forEach(t => SYN.forEach((list, k) => {
    if (t === k || (k.length >= 4 && t.startsWith(k))) list.forEach(x => { const s = stem(x); qs.set(s, Math.max(qs.get(s) || 0, 0.45)); });
  }));
  const k1 = 1.4, b = 0.6;
  const out: { e: Entry; score: number }[] = [];
  for (const d of DOCS) {
    let score = 0;
    qs.forEach((qw, qt) => {
      let best = 0, bestTf = 0, bestIdf = 0;
      d.tf.forEach((tf, dt) => {
        const m = match(qt, dt);
        if (m > best || (m === best && m > 0 && tf > bestTf)) { best = m; bestTf = tf; bestIdf = IDF.get(dt) || 0; }
      });
      if (best > 0) score += qw * best * bestIdf * ((bestTf * (k1 + 1)) / (bestTf + k1 * (1 - b + (b * d.len) / AVG)));
    });
    if (score > 0) out.push({ e: d.e, score });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}

const HELLO = /^(привет|здравств|хай|добр|салют|hello|hi$|hi )/i;
const THANKS = /(спасиб|благодар|thx|thanks|класс|супер)/i;

export function isSmallTalk(q: string): boolean {
  const t = q.trim();
  return (HELLO.test(t) && t.length < 25) || (THANKS.test(t) && t.length < 30);
}
// Достаточно ли релевантна найденная информация, чтобы тратить лимит нейросети
export function relevant(hits: { score: number }[], query: string): boolean {
  const nq = tokens(query).length || 1;
  return !!hits[0] && hits[0].score >= 1.1 + 0.1 * nq;
}

export function greeting(): Answer {
  return {
    text: 'Привет! Я помощник Hypego. Ищу ответы по правилам, новостям, магазину и инструкциям сайта. Спросите своими словами или выберите тему.',
    actions: [],
    chips: [{ label: 'Как зайти на сервер', id: 'install' }, { label: 'Правила', id: 'rules' }, { label: 'Магазин и покупки', id: 'shop' }, { label: 'Написать в поддержку', id: 'support' }],
  };
}

export function formatEntry(e: Entry): Answer {
  const head = e.src === 'rules' ? `📜 ${e.title}\n\n` : e.src === 'news' ? `📰 ${e.title}\n\n` : e.src === 'shop' ? `🛒 ${e.title}\n\n` : '';
  return { text: head + e.text, actions: e.tab ? [{ label: e.tabLabel || 'Открыть', tab: e.tab }] : [], chips: [] };
}

export function answer(query: string): Answer {
  const q = query.trim();
  if (HELLO.test(q) && q.length < 25) return greeting();
  if (THANKS.test(q) && q.length < 30) return { text: 'Пожалуйста! Если появятся ещё вопросы, пишите. 🙂', actions: [], chips: [] };
  const hits = search(q, 5);
  const nq = tokens(q).length || 1;
  const top = hits[0];
  // порог: слишком слабое совпадение — честно говорим, что не нашли
  if (!top || top.score < 1.1 + 0.1 * nq) {
    return {
      text: 'Не нашёл точного ответа в правилах и справке. Попробуйте переформулировать вопрос или выберите тему ниже. Если не поможет — напишите в техподдержку, там ответит человек.',
      actions: [{ label: 'Техподдержка', tab: 'support' }],
      chips: [{ label: 'Как зайти на сервер', id: 'install' }, { label: 'Правила', id: 'rules' }, { label: 'Магазин', id: 'shop' }],
    };
  }
  const a = formatEntry(top.e);
  const seen = new Set([top.e.id]);
  const titles = new Set([top.e.title]);
  for (const h of hits.slice(1)) {
    if (a.chips.length >= 2) break;
    if (h.score < top.score * 0.45 || seen.has(h.e.id) || titles.has(h.e.title)) continue;
    seen.add(h.e.id); titles.add(h.e.title);
    a.chips.push({ label: h.e.title.length > 38 ? h.e.title.slice(0, 36) + '…' : h.e.title, id: h.e.id });
  }
  return a;
}

// ---------- база знаний ----------
export const FAQ: Entry[] = [
  { id: 'reg', src: 'faq', title: 'Регистрация и подтверждение почты', tab: 'auth', tabLabel: 'Войти / Регистрация', kw: 'регистрация создать аккаунт зарегистрироваться подтвердить email почта письмо не пришло спам ссылка',
    text: 'На странице входа выберите «Регистрация», введите ник, почту и пароль. На почту придёт письмо со ссылкой, откройте её, и аккаунт подтвердится (ссылка действует 60 минут). Письма нет? Проверьте папку «Спам» или запросите письмо повторно.' },
  { id: 'pass', src: 'faq', title: 'Забыл пароль', tab: 'auth', tabLabel: 'Страница входа', kw: 'пароль забыл сброс восстановить сменить новый пароль',
    text: 'Пароль сбрасывается на странице входа по ссылке «Забыл пароль?». Ссылка для создания нового пароля придёт на вашу почту и действует 30 минут.' },
  { id: 'login', src: 'faq', title: 'Не получается войти', tab: 'support', tabLabel: 'Техподдержка', kw: 'вход войти не могу зайти аккаунт новое устройство подтверждение',
    text: 'Если вы входите с нового устройства, сайт попросит подтверждение: проверьте почту или Telegram. Не получается, напишите в техподдержку (вкладка «Справка» → «Техподдержка»).' },
  { id: 'install', src: 'faq', title: 'Как зайти на сервер (IP и установка)', tab: 'install', tabLabel: 'Установка Minecraft', kw: 'ip адрес сервера порт зайти играть подключиться установить скачать версия minecraft bedrock лаунчер сетевая игра добавить сервер как начать играть',
    text: 'Адрес сервера: hypego.org:19132 (Minecraft Bedrock Edition). Установите Minecraft нужной версии (рекомендуем 1.21.x), откройте «Сетевая игра» → «Добавить сервер», вставьте адрес и заходите. Ник в игре должен совпадать с ником на сайте.' },
  { id: 'shop', src: 'faq', title: 'Магазин: как купить привилегии и кейсы', tab: 'shop', tabLabel: 'Открыть магазин', kw: 'магазин купить покупка привилегия донат кейс товар как оплатить цена vip',
    text: 'Откройте вкладку «Магазин», выберите тип и товар, укажите ник и нажмите «Купить»: цена спишется с баланса. Пополнить баланс заранее, чтобы покупка прошла сразу. Если привилегия не появилась в игре, напишите в техподдержку.' },
  { id: 'balance', src: 'faq', title: 'Баланс, пополнение и валюты', tab: 'billing', tabLabel: 'Пополнение баланса', kw: 'баланс пополнить пополнение оплата валюта рубли тенге евро hp hype points хайп поинты деньги не пришли',
    text: 'Пополнение баланса находится в меню аватарки → «Пополнение». Валюты на сайте: ₸, ₽, € и HP (Hype Points). Если деньги не пришли, напишите в техподдержку и приложите чек.' },
  { id: 'support', src: 'faq', title: 'Техподдержка и жалобы', tab: 'support', tabLabel: 'Техподдержка', kw: 'поддержка тикет жалоба проблема помощь написать связаться разбан размут обжаловать наказание ошибка',
    text: 'Техподдержка: меню «Справка» → «Техподдержка». Можно написать во ВКонтакте или создать обращение прямо на сайте: там можно прикрепить фото и видео и следить за ответом. По вопросам наказаний и разбана тоже пишите туда, а не в общий чат.' },
  { id: 'rules', src: 'faq', title: 'Правила проекта', tab: 'rules', tabLabel: 'Открыть правила', kw: 'правила проекта что нельзя запрещено разрешено читы мат оскорбления',
    text: 'Правила проекта лежат во вкладке «Справка» → «Правила». Прочитайте их полностью перед игрой: незнание правил не освобождает от ответственности. Задайте мне вопрос по конкретному правилу, и я найду нужное место.' },
  { id: 'punish', src: 'faq', title: 'Список наказаний', tab: 'groups', tabLabel: 'Наказания', kw: 'наказания бан мут список забаненных кто забанен чсп',
    text: 'Актуальные наказания игроков видны во вкладке «Сообщество» → «Наказания». Оспорить наказание можно через техподдержку.' },
  { id: 'friends', src: 'faq', title: 'Друзья и личные сообщения', tab: 'friends', tabLabel: 'Мои друзья', kw: 'друзья друг добавить в друзья заявка личные сообщения написать личка',
    text: 'Друзья находятся в меню аватарки → «Друзья»: поиск игроков, заявки и список друзей. Кнопка «Написать» рядом с другом открывает личную переписку. Общий чат расположен на главной странице.' },
  { id: 'chat', src: 'faq', title: 'Общий чат, GIF и стикеры', tab: 'home', tabLabel: 'На главную', kw: 'чат общий gif гиф стикеры эмодзи смайлики отправить картинку',
    text: 'Общий чат находится на главной странице. Под полем ввода есть кнопки «Эмодзи» и «GIF и стикеры» (поиск через GIPHY). Анимацию в превью можно включить кнопкой «▶ Анимация».' },
  { id: 'forum', src: 'faq', title: 'Форум', tab: 'forum', tabLabel: 'Открыть форум', kw: 'форум тема создать тему раздел обсуждение',
    text: 'Форум: меню «Справка» → «Форум». Выберите раздел и создайте тему. Новости публикует только персонал.' },
  { id: 'clans', src: 'faq', title: 'Кланы', tab: 'clans', tabLabel: 'Открыть кланы', kw: 'клан создать клан вступить в клан',
    text: 'Кланы: меню «Сообщество» → «Кланы». Создайте свой клан или вступите в открытый. Глава и заместители находят «⚙ Настройки клана» внутри клана: название, тег, описание, закрытие вступления, исключение участников. Один аккаунт может состоять только в одном клане.' },
  { id: 'profile', src: 'faq', title: 'Настройка профиля, ник на сервере и соцсети', tab: 'profile-settings', tabLabel: 'Настройки профиля', kw: 'профиль настройки аватар рамка баннер музыка цвет ника эффект соцсети vk telegram discord youtube twitch ник на сервере отображаемое имя о себе',
    text: 'Меню аватарки → «Настройки профиля»: отображаемое имя, «О себе», цвет и эффект ника, рамка аватара, ссылки VK и Telegram, а также карточка «Игровой профиль и соцсети» (ник на сервере, Discord, YouTube, Twitch). Музыка профиля настраивается там же.' },
  { id: 'players', src: 'faq', title: 'Поиск игроков и профили', tab: 'players', tabLabel: 'Список игроков', kw: 'игроки найти игрока профиль игрока стена профиля список игроков',
    text: 'Список игроков: меню «Сообщество» → «Игроки». Нажмите на игрока, чтобы открыть его профиль: там стена сообщений, должности, привилегии и ссылки.' },
  { id: 'trainee', src: 'faq', title: 'Стажировка и как попасть в команду', tab: 'trainee', tabLabel: 'Подать заявку', kw: 'стажировка стажёр модератор команда персонал заявка работа админ стать модератором',
    text: 'Заявка на стажировку подаётся в меню «Сообщество» → «Стажировка». Выберите направление (модерация или техническая поддержка), укажите ник в Minecraft, возраст, опыт, сколько времени готовы уделять и почему хотите в команду. Решение придёт в уведомления.' },
  { id: 'news', src: 'faq', title: 'Новости проекта', tab: 'news', tabLabel: 'Новости', kw: 'новости обновление анонс события что нового',
    text: 'Новости публикуются во вкладке «Справка» → «Новости». Там же будут анонсы обновлений и событий.' },
  { id: 'theme', src: 'faq', title: 'Тема сайта и тур', tab: 'home', tabLabel: 'На главную', kw: 'тема светлая тёмная переключить тур по сайту обучение кнопка вопрос',
    text: 'Кнопки «☀/☾» и «?» находятся в верхнем меню и в меню профиля: первая переключает светлую и тёмную тему, вторая запускает короткий тур по сайту.' },
  { id: 'status', src: 'faq', title: 'Статус сервера и онлайн', tab: 'home', tabLabel: 'На главную', kw: 'статус сервера онлайн сколько игроков работает сервер не работает лежит',
    text: 'Текущий онлайн и статус сервера показаны на главной странице в блоке «Статус сервера». Данные обновляются примерно раз в минуту. Если сервер недоступен, а статус «Онлайн», напишите в техподдержку.' },
];

function chunk(body: string, max = 420): string[] {
  const parts = String(body || '').split(/\n{2,}|\n(?=\s*(?:\d+[.)]|[-•—–*]))/).map(s => s.trim()).filter(Boolean);
  const out: string[] = []; let cur = '';
  for (const p of parts) {
    if ((cur + '\n' + p).length > max && cur) { out.push(cur); cur = p; } else cur = cur ? cur + '\n' + p : p;
  }
  if (cur) out.push(cur);
  return out.flatMap(c => (c.length > max * 1.6 ? c.match(new RegExp('[\\s\\S]{1,' + max + '}(?:\\s|$)', 'g')) || [c] : [c])).map(s => s.trim());
}
const money = (k: number) => (k / 100).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₽';

export function liveEntries(d: { rules?: any[]; news?: any[]; products?: any[] }): Entry[] {
  const out: Entry[] = [];
  (d.rules || []).forEach((r: any, i: number) => {
    const title = String(r.title || 'Правило ' + (i + 1));
    chunk(r.body).forEach((c, j) => out.push({ id: `rule-${r.id ?? i}-${j}`, src: 'rules', title, text: c, tab: 'rules', tabLabel: 'Открыть правила', kw: 'правила' }));
  });
  (d.news || []).slice(0, 40).forEach((n: any) => {
    const t = String(n.body || '').replace(/\s+/g, ' ').trim();
    out.push({ id: 'news-' + n.id, src: 'news', title: String(n.title || 'Новость'), text: t.length > 420 ? t.slice(0, 417) + '…' : t, tab: 'news', tabLabel: 'Читать новости', kw: 'новость' });
  });
  (d.products || []).forEach((p: any) => {
    const disc = Number(p.discount_percent || 0);
    const rub = Number(p.price_rub_kopecks || 0), hp = Number(p.price_hp || 0);
    const price = rub ? (disc ? `${money(Math.round(rub * (100 - disc) / 100))} (скидка ${disc}%)` : money(rub)) : hp ? `${hp.toLocaleString('ru-RU')} HP` : 'цена в магазине';
    out.push({ id: 'shop-' + (p.id || p.slug), src: 'shop', title: String(p.name), text: `${p.description ? String(p.description).slice(0, 300) + '\n' : ''}Цена: ${price}.`, tab: 'shop', tabLabel: 'Открыть магазин', kw: `${p.category || ''} магазин купить цена стоимость` });
  });
  return out;
}
