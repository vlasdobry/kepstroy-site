const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const fetchPath = require.resolve('node-fetch');
require(fetchPath);
let transport;
require.cache[fetchPath].exports = (...args) => transport(...args);

async function fixture(t, statePath) {
  delete process.env.BOT_TOKEN;
  delete process.env.CHAT_ID;
  process.env.MAX_BOT_TOKEN = 'local-test-secret';
  process.env.MAX_CHAT_ID = '-123';
  if (statePath) process.env.LEAD_STATE_PATH = statePath;
  else delete process.env.LEAD_STATE_PATH;
  const calls = [];
  transport = async (url, options) => {
    calls.push({ url, options });
    return { ok: true, status: 200, text: async () => JSON.stringify({ message: { body: { mid: 'mid.test' } } }) };
  };
  delete require.cache[require.resolve('../index')];
  const { app } = require('../index');
  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const submit = (overrides = {}, ip = '203.0.113.1') => fetch(`http://127.0.0.1:${server.address().port}/submit`, {
    method: 'POST', redirect: 'manual', headers: { 'content-type': 'application/x-www-form-urlencoded', origin: 'https://kepstroy.ru', 'x-forwarded-for': ip },
    body: new URLSearchParams({ form_source: 'kepstroy', name: 'Заказчик', phone: '79781234567', service: 'septiki', message: '', ...overrides })
  });
  return { submit, calls };
}

for (const message of [
  'Я профессионально занимаюсь созданием сайтов. К Вам есть предложение — разработать сайт любой сложности для Вашей организации.',
  'Случайно посетил Ваш web сайт. Я много лет занимаюсь оптимизацией сайтов в поисковых системах. Смогу продвинуть Ваш сайт в топовые позиции.',
  'Хотели бы предложить Внесли Вашу организацию в реестр продукции в реестр Минпромторга. Доступ к тендерам и субсидиям.',
  'Я занимаюсь созда\u200bнием\u00a0сайтов. Предлагаю разработать сайт.',
  'Здравствуйте!\n\nВам может быть интересно сознание чат-бота? Или телеграм бота?',
  'Здравствуйте! Вам сейчас могут быть интересны услуги бухгалтера?',
  'Здравствуйте!\n\nУ Вас есть мобильное приложение?',
  'Здравствуйте! Вам сейчас нужен сотрудник, которые бы занимался сайтом?',
  'Здравствуйте!\n\nВам сейчас нужен сотрудник, которые бы занимался вашими сайтами?',
  'Вам нужен специалист, который занимался бы вашими сайтами?',
  'Вас интересует сотрудник, который мог бы заниматься Вашими веб-сайтами?',
  'Ищете ли вы специалиста для работы с вашими сайтами?',
  'Вам нужен сотрудник для ведения ваших сайтов?',
  'Могу работать с вашими веб-сайтами.',
  'Могу помочь с вашими сайтами.',
  'Поможем вам с веб-сайтом.',
  'Можем проверить ваш Telegram-бот и настроить его.',
  'Хотел бы предложить вам настроить Telegram-бота.',
  'Предлагаю вам услуги бухгалтера.',
  'Могу поработать с вашим сайтом.',
  'Хотим обсудить сотрудничество.',
  'Здравствуйте! Есть к вам предложение о взаимовыгодном партнёрстве. Кому можно написать?',
  'К кому можно обратиться по вопросам сотрудничества?',
  'Мы хотели бы с вами посотрудничать.',
  'Добрый день! Вы открыты к сотрудничеству?',
  'Пишем по поводу возможного сотрудничества.',
  'Можем обсудить варианты партнёрства с вашей компанией?',
  'Готовы к сотрудничеству?',
  'Хотим стать вашим партнёром.',
  'Свяжитесь со мной по вопросу сотрудничества.',
  'Предлагаем вам сотрудничество.',
  'Хочу предложить вам сотрудничество.',
  'Предлагаем сотрудничать.',
  'По сотрудничеству.',
  'Есть предложение по сотрудничеству.',
  'Могу направить вам коммерческое предложение. Спасибо!',
  'Есть ли у вашей компании мобильное приложение для смартфона?',
  'Предлагаем услуги по разработке чатботов.',
  'Настроим для вас ТГ-бота.',
  'Занимаемся внедрением ботов для Telegram.',
  'Готовы помочь с проверкой вашего телеграмм-бота.',
  'Можем проверить, настроить вашего телеграм-бота.',
  'Вас интересует доработка бота в MAX?',
  'Предлагаем бухгалтерское сопровождение.',
  'Готовы взять на себя ведение вашей бухгалтерии.',
  'Интересны ли вам услуги по ведению бухгалтерского учёта?',
  'Нужен ли вам SEO-аудит?',
  'Готова помочь с продвижением вашего веб-сайта.',
  'Ищете ли вы специалиста по ведению сайта?',
  'Вам нужен специалист для сайта?',
  'Предлагаем настроить контекстную рекламу.',
  'Помогу с лидогенерацией для строительных компаний.',
  'Могу настроить рекламу в Яндекс Директе.',
  'Предлагаю продвигать ваш сайт.',
  'Делаю ботов для Telegram.',
  'Могу вести вашу бухгалтерию.',
]) {
  test(`rejects unsolicited service offer: ${message.slice(0, 45)}`, async t => {
    const { submit, calls } = await fixture(t);
    const r = await submit({ message });
    assert.equal(r.status, 400);
    assert.equal(r.headers.get('X-Form-Error'), 'unsolicited_offer');
    assert.match(r.headers.get('Content-Type'), /^text\/html/);
    const body = await r.text();
    assert.match(body, /href="https:\/\/t\.me\/vlasdobry"/);
    assert.match(body, /отклонила заявку по ошибке/);
    assert.ok(!body.includes('79781234567'));
    assert.equal(calls.length, 0);
  });
}

for (const message of [
  'На вашем сайте нашёл предложение по монтажу септика. Хочу узнать стоимость.',
  'У меня интернет-магазин, нужен септик на складе.',
  'Нужен септик, документы и выписка из реестра. Мой email: client@example.org',
  'Интересуют солнечные панели 650 ват, 52 Вольта, монокристаллические, двухсторонние.',
  'Нужен септик. Можно связаться со мной в Telegram?',
  'Я бухгалтер. Нужна канализация на участке.',
  'У вас есть мобильное приложение? Нужен септик для частного дома.',
  'Вам нужен сотрудник на объекте? Могу встретить мастера, чтобы показать колодец.',
  'Не могу работать с вашим сайтом с телефона. Нужен септик для дома.',
  'Не могу работать с вашими сайтами с телефона. Нужна смета на дренаж.',
  'Не могу помочь с вашим сайтом. Хотел узнать стоимость подключения воды.',
  'Могу помочь с сайта скачать план участка. Нужно проложить трубу.',
  'Вам нужен сотрудник, который занимался бы согласованием подключения воды на объекте?',
  'Ищем специалиста для монтажа водопровода. С вашими сайтами уже ознакомились.',
  'Интересует сотрудничество. Хотим заказать у вас монтаж септиков для посёлка.',
  'Не могу проверить ваш Telegram-бот. Нужна канализация на участке.',
  'Ищем подрядчика для подключения воды и хотим обсудить сотрудничество.',
  'Добрый день! Хотим обсудить сотрудничество. Для посёлка нужно водоснабжение.',
  'Интересует партнёрство. На первом этапе нужно подключить два дома к канализации.',
  'Нужен септик для базы отдыха. Просим направить коммерческое предложение.',
  'Могу написать менеджеру в ваш ТГ-бот? Нужна смета на дренаж.',
  'У нас бухгалтерское сопровождение входит в договор, а вам хотим поручить земляные работы.',
  'Не могу настроить ТГ-бота у себя. Свяжитесь по звонку, интересует монтаж септика.',
  'По поводу сотрудничества. Ищем партнёра на строительство забора под ключ.',
  'Предлагаю бухгалтерские реквизиты для договора на септик.',
  'Готов бухгалтер предоставить данные участка. Нужен дренаж.',
  'Могу бухгалтеру передать ваши контакты, чтобы оплатить монтаж септика?',
  'Предлагаю бухгалтеру связаться с вами, чтобы принять счёт за дренаж.',
  'Готов бухгалтерский учёт для ТСН. Просим смету на подключение воды.',
  'Готов SEO-аудит нашего сайта. Теперь нужен подрядчик на монтаж канализации.',
]) {
  test(`accepts ordinary customer text: ${message.slice(0, 45)}`, async t => {
    const { submit, calls } = await fixture(t);
    assert.equal((await submit({ message })).status, 302);
    assert.equal(calls.length, 1);
  });
}

test('ordinary content rejections keep their reason and do not show the Telegram action', async t => {
  const { submit, calls } = await fixture(t);
  const response = await submit({ message: 'Подробности: https://example.org/' });
  assert.equal(response.status, 400);
  assert.equal(response.headers.get('X-Form-Error'), 'rejected_content');
  assert.doesNotMatch(await response.text(), /t\.me\/vlasdobry/);
  assert.equal(calls.length, 0);
});

function clock(t) {
  const real = Date.now;
  let now = real();
  Date.now = () => now;
  t.after(() => { Date.now = real; });
  return ms => { now += ms; };
}

test('same lead with new IP, Client ID and tracking is a duplicate after phone cooldown', async t => {
  const advance = clock(t);
  const { submit, calls } = await fixture(t);
  assert.equal((await submit({ client_id: 'first-browser' })).status, 302);
  advance(31 * 60 * 1000);
  const r = await submit({ name: 'Другой вариант имени', phone: '8 (978) 123-45-67', client_id: 'new-browser', utm_source: 'other', page: 'https://kepstroy.ru/other/' }, '203.0.113.2');
  assert.equal(r.status, 409);
  assert.equal(r.headers.get('X-Form-Error'), 'duplicate_submission');
  assert.equal(calls.length, 1);
});

test('immediate confirmed duplicate gets the explanatory response rather than generic throttling', async t => {
  const { submit, calls } = await fixture(t);
  assert.equal((await submit()).status, 302);
  const r = await submit();
  assert.equal(r.status, 409);
  assert.equal(r.headers.get('X-Form-Error'), 'duplicate_submission');
  assert.equal(calls.length, 1);
});

test('duplicate protection persists across application recreation without storing personal data', async t => {
  const advance = clock(t);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kepstroy-dedupe-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const statePath = path.join(dir, 'state.json');
  const first = await fixture(t, statePath);
  assert.equal((await first.submit()).status, 302);
  advance(66 * 60 * 60 * 1000);
  const second = await fixture(t, statePath);
  assert.equal((await second.submit({}, '203.0.113.9')).status, 409);
  assert.equal(second.calls.length, 0);
  const state = fs.readFileSync(statePath, 'utf8');
  assert.ok(!state.includes('79781234567'));
  assert.ok(!state.includes('Заказчик'));
});

test('new information remains deliverable after normal phone cooldown; exact repeat expires at 72 hours', async t => {
  const advance = clock(t);
  const { submit, calls } = await fixture(t);
  assert.equal((await submit()).status, 302);
  advance(31 * 60 * 1000);
  assert.equal((await submit({ message: 'Уточнение: участок в Ялте' })).status, 302);
  advance(72 * 60 * 60 * 1000);
  assert.equal((await submit()).status, 302);
  assert.equal(calls.length, 3);
});

test('failed delivery does not consume duplicate protection', async t => {
  const { submit, calls } = await fixture(t);
  transport = async () => { throw new Error('local failure'); };
  assert.equal((await submit()).status, 500);
  transport = async () => {
    calls.push('delivered');
    return { ok: true, status: 200, text: async () => JSON.stringify({ message: { body: { mid: 'mid.test' } } }) };
  };
  assert.equal((await submit()).status, 302);
  assert.equal(calls.length, 1);
});
