// Match a supplier's intent next to a specific service. A word boundary
// and the explicit negation check protect phrases such as "не могу помочь".
const START = '(?<![\\p{L}\\p{N}])(?<!(?:^|[^\\p{L}\\p{N}])не )';
const END = '(?![\\p{L}\\p{N}])';
const RECIPIENT = '(?:(?:вам|для вас) )?';
const YOUR = '(?:ваш(?:а|е|и|у|его|ему|ей|им|ими|их)? )?';
const EXPLICIT_OFFER = [
  'предлага(?:ю|ем)', '(?:хочу|хотим|хотел(?:а|и)?(?: бы)?) предложить',
  '(?:могу|можем|смогу|сможем) предложить', 'занима(?:юсь|емся)',
].join('|');
const CAPABILITY = '(?:могу|можем|смогу|сможем|готов(?:а|ы)?)';
const INTEREST = [
  'вам (?:сейчас |еще )?(?:(?:может|могут) быть )?(?:интересн[а-я]+|нуж(?:ен|на|но|ны))',
  'вас (?:сейчас )?интересу(?:ет|ют)',
  '(?:интересн[а-я]+|нуж(?:ен|на|но|ны)) ли вам',
  'ищете (?:ли )?вы',
].join('|');
const SERVICE_INTRO = '(?:услуг(?:у|и) (?:по )?)?';
const SUPPLIER_INTRO = '(?:' + EXPLICIT_OFFER + '|' + CAPABILITY + '|помог(?:у|ем)) ' +
  RECIPIENT + '(?:(?:помочь|взять на себя) )?(?:с )?' + SERVICE_INTRO;
const INTEREST_INTRO = '(?:' + INTEREST + ') ' + SERVICE_INTRO;
// Before a service noun, distinguish an offer from statements such as "готов аудит".
const NOUN_OFFER_INTRO = '(?:(?:' + EXPLICIT_OFFER + ') ' + RECIPIENT +
  '|помог(?:у|ем) ' + RECIPIENT + 'с |' + CAPABILITY + ' ' + RECIPIENT + '(?:помочь (?:вам )?с |взять на себя ))' + SERVICE_INTRO;

const CHANNEL = '(?:telegram|телеграмм?|тг|tg|max|макс|whatsapp|ватсап|vk|вк)';
const BOT = '(?:(?:чат|' + CHANNEL + ')[\\s\\p{Pd}]*бот[а-я]*|бот[а-я]* (?:для|в) ' + CHANNEL + ')';
const BOT_WORK = '(?:соз[дн]ан|созда|настро|настра|провер|разработ|доработ|внедр|подключ|запуск|запуст|обслуж)[а-я]*';
const BOT_ACTIONS = '(?:' + BOT_WORK + '(?:,| и) )?' + BOT_WORK + ' ';
const DIRECT_BOT_ACTION = [
  'созда(?:ю|ем|дим)', 'разрабатыва(?:ю|ем)', '(?:сдела|дела)(?:ю|ем)', 'настраива(?:ю|ем)', 'настро(?:ю|им)',
  'провер(?:ю|им)', 'подключ(?:у|им)', 'внедр(?:ю|им)', 'доработа(?:ю|ем)', 'запущу|запустим',
].join('|');

const SITE_STEM = '(?:(?:веб|web)[\\s\\p{Pd}]*)?сайт';
const SITE = SITE_STEM + '[а-я]*';
// Require the instrumental case to preserve requests such as "с сайта скачать план".
const SITE_HELP = '(?:' + CAPABILITY + ' помочь|помогу|поможем) (?:вам )?с (?:вашими? )?' + SITE_STEM + '(?:ом|ами)';
const SITE_WORK = '(?:созда|разработ|доработ|обнов|поддерж|продвиж|продвин|продвига|оптимиз|обслуж|веден|вести|занима|работ[аеы]|поработа)[а-я]*';
const SITE_ROLE = '(?:сотрудник[а-я]*|специалист[а-я]*|контент[ -]*менеджер[а-я]*)';
const SITE_ROLE_WORK = '(?: для |(?:,? котор[а-я]+ [^.!?]{0,40}| (?:(?:по|для) )?)' + SITE_WORK + ' (?:бы )?(?:с )?)';
const SEO = '(?:seo|сео)[\\s\\p{Pd}]*(?:аудит|оптимизаци|продвижени)[а-я]*';
const ACCOUNTING = [
  'бухгалтерск[а-я]* (?:сопровожден|услуг|учет)[а-я]*',
  'веден[а-я]* (?:вашей |вашего )?(?:бухгалтер[а-я]*|(?:налогов|кадров)[а-я]* учет[а-я]*)',
  'бухгалтера|бухгалтеров|бухгалтерию на аутсорсе',
].join('|');
const MARKETING = [
  '(?:контекстн|таргетированн|онлайн)[а-я]* реклам[а-я]*', 'лидогенераци[а-я]*', 'маркетолог[а-я]*',
  'яндекс[. ]+директ[а-я]*', 'google ads',
].join('|');
const MARKETING_WORK = '(?:настро|настра|запуст|запуск|веден|вести|размещен|размест)[а-я]* (?:реклам[а-я]* в )?';
const NOUN_SERVICES = '(?:' + SEO + '|' + ACCOUNTING + '|(?:' + MARKETING_WORK + ')?(?:' + MARKETING + '))';
const WORK_SERVICES = '(?:(?:вести|наладить) ' + YOUR + '(?:бухгалтери[а-я]|' + ACCOUNTING + ')|' + MARKETING_WORK + '(?:' + MARKETING + '))';

const SERVICE_OFFERS = [
  new RegExp(START + SUPPLIER_INTRO + BOT_ACTIONS + YOUR + BOT + END, 'u'),
  new RegExp(START + INTEREST_INTRO + '(?:' + BOT_ACTIONS + ')?' + YOUR + BOT + END, 'u'),
  new RegExp(START + '(?:' + DIRECT_BOT_ACTION + ') ' + RECIPIENT + YOUR + BOT + END, 'u'),
  new RegExp(START + '(?:' + SUPPLIER_INTRO + '|(?:хочу|хотим) )' + SITE_WORK + ' (?:с )?' + YOUR + SITE + END, 'u'),
  new RegExp(START + INTEREST_INTRO + SITE_ROLE + SITE_ROLE_WORK + YOUR + SITE + END, 'u'),
  new RegExp(START + SITE_HELP + END, 'u'),
  new RegExp(START + INTEREST_INTRO + 'веб[\\s\\p{Pd}]*мастер[а-я]*' + END, 'u'),
  new RegExp(START + '(?:' + NOUN_OFFER_INTRO + '|' + INTEREST_INTRO + ')' + NOUN_SERVICES + END, 'u'),
  new RegExp(START + SUPPLIER_INTRO + WORK_SERVICES + END, 'u'),
];

const GREETING = '(?:(?:здравствуйте|добрый день|доброе утро|добрый вечер|привет(?:ствую)?)(?:, [а-я]{2,20}(?=[.!]))?[,.!?:\\p{Pd}]* )?';
const SIGN_OFF = '[.!?]*(?: (?:спасибо|заранее спасибо|буду рад[а]? ответу|будем рады ответу|кому (?:можно )?написать)[.!?]*)?';
const RELATION = '(?:(?:возможн|взаимовыгодн)[а-я]* )?(?:сотрудничеств|партнерств)[а-я]+';
const ABOUT = '(?:по(?: (?:поводу|вопрос[а-я]*|тем[ае]))?|о|насчет|за)';
const WANT = '(?:хочу|хотим|хотел(?:а|и)?(?: бы)?|могу|можем|готов(?:а|ы)?)';
const DISCUSS = '(?:обсудить|предложить|рассмотреть) (?:(?:с вами|вам) )?(?:вариант[а-я]* |возможност[а-я]* )?' + RELATION;
const PARTNER = 'стать (?:вашим(?:и)? )?партнер(?:ом|ами)';
const COOPERATE = '(?:по)?сотрудничать(?: с вами)?';
const SHORT_MESSAGES = [
  '(?:есть|имеется) (?:к вам )?предложени[ея] ' + ABOUT + ' ' + RELATION,
  '(?:предложени[ея] ' + ABOUT + '|(?:пишу|пишем|обращаюсь|обращаемся) (?:к вам )?(?:с предложением о|' + ABOUT + ')|' + ABOUT + ') ' + RELATION,
  '(?:(?:мы|я) )?(?:' + WANT + ' (?:с вами )?(?:' + DISCUSS + '|' + COOPERATE + '|' + PARTNER + ')|предлага(?:ю|ем) ' + RECIPIENT + '(?:' + RELATION + '|' + COOPERATE + '|' + PARTNER + '))',
  '(?:(?:к кому|с кем|кому) (?:можно )?(?:связаться|обратиться|написать|обсудить)|кто у вас отвечает) (?:' + ABOUT + ' )?' + RELATION,
  '(?:(?:вы )?открыты к|открыты ли вы к|готов(?:а|ы)? к|(?:вы )?рассматриваете|рассматриваете ли вы|интересует(?: ли вас)?|(?:' + INTEREST + ')) ' + RELATION,
  '(?:свяжитесь со мной|свяжитесь с нами) ' + ABOUT + ' ' + RELATION,
  WANT + ' (?:направить|отправить|прислать) ' + RECIPIENT + 'коммерческое предложение',
  'у вас есть мобильное приложение|есть ли у (?:вас|вашей компании) (?:мобильное )?приложение(?: для смартфона)?',
  RELATION,
].map(pattern => new RegExp('^' + GREETING + '(?:' + pattern + ')(?: с (?:вами|вашей компанией))?' + SIGN_OFF + '$', 'u'));

function isUnsolicitedOffer(text, message) {
  const serviceText = text.replaceAll('ё', 'е');
  // Generic greetings must occupy the whole message so they do not hide a job request.
  return SERVICE_OFFERS.some(pattern => pattern.test(serviceText)) ||
    SHORT_MESSAGES.some(pattern => pattern.test(message.replaceAll('ё', 'е')));
}

module.exports = { isUnsolicitedOffer };
