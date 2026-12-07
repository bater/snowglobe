import { ref } from 'vue'

export type Lang = 'en' | 'zh-TW' | 'ja'

const en = {
  tagline: 'Make a little Christmas world for someone you love.',
  globe: 'Globe', size: 'Size', small: 'Small', medium: 'Medium', large: 'Large',
  capHint: 'This globe holds up to {n} pieces. Pick a bigger globe to add more.', sizeFull: 'Too many pieces for this size',
  base: 'Base', wood: 'Wood', red: 'Red lacquer', gold: 'Gold', engraving: 'Engraving',
  lighting: 'Lighting', day: 'Daylight', night: 'Christmas Eve',
  scene: 'Scene', tree: 'Christmas tree', classic: 'Classic', snowy: 'Snowy', pine: 'Pine',
  train: 'Toy train', trainSpeed: 'Speed', santa: 'Santa', reindeer: 'Reindeer', gifts: 'Presents', snowman: 'Snowman', carousel: 'Carousel', sleigh: 'Santa’s sleigh', cottage: 'Cottage', shootingStar: 'Shooting star', elves: 'Elves', penguin: 'Penguin',
  snow: 'Snowfall', snow_soft: 'Soft', snow_crystal: 'Crystal', snow_glitter: 'Glitter', music: 'Music box', volume: 'Volume', play: 'Play', pause: 'Pause',
  greeting: 'Your card', to: 'To', from: 'From', message: 'Message',
  share: 'Create gift link', sharing: 'Wrapping…', preview: 'Preview as friend', shake: 'Shake',
  reshuffle: 'Reshuffle', copyJson: 'Copy JSON', copied: 'Copied!', linkReady: 'Gift link copied — send it to someone you love.',
  quality: 'Quality', high: 'High', performance: 'Battery saver',
  giftFor: 'Someone made a Christmas gift for you.', giftForName: 'A Christmas gift for {name}',
  openGift: 'Open your gift', tapHint: 'Turn on your sound',
  fromLabel: '— {name}', remix: 'Remix this globe', keep: 'Keep', kept: 'Saved to this device',
  makeOwn: 'Make your own', backToEditor: 'Back to editor', loadFail: 'This gift could not be opened. Make a new one?',
  copyManually: 'Copy the link below to share it.', shareFailed: 'Could not create the link. Please try again.', noWebgl: 'Your browser can’t show 3D. Try Chrome or Safari.',
  received: 'Received gifts', open: 'Open', remove: 'Remove', close: 'Close', card: 'Card',
  quickStart: 'Who is it for?', tpl_love: 'My love', tpl_family: 'Family', tpl_friend: 'Best friend', tpl_team: 'My team', tpl_far: 'Far away',
  msg_love: 'Every Christmas is brighter with you. I made this little world just for you.',
  msg_family: 'Home is wherever we are together. Merry Christmas, with all my love.',
  msg_friend: 'To the friend who makes every winter warmer — Merry Christmas!',
  msg_team: 'Thank you for a wonderful year together. Rest well and Merry Christmas!',
  msg_far: 'Miles apart, but close at heart. Sending you a little snow and a lot of love.',
  openOn: 'Can be opened', openAny: 'Any time', openEve: 'Christmas Eve', openDay: 'Christmas Day',
  lockedEve: 'Opens on Christmas Eve', lockedDay: 'Opens on Christmas Day', countdown: '{d}d {h}h {m}m',
  lockHint: 'Come back then — it’ll be waiting for you.', peek: 'Peek (only you can)',
  sendBack: 'Make one back for {name}', sendBackAnon: 'Make one back',
  lockDate: '{date}, your local time', msg_reply: 'Thank you for my snow globe! Here is a little world back for you.',
  eng_love: 'With love', eng_family: 'Home for Christmas', eng_friend: 'Best friends', eng_team: 'Great year, team!', eng_far: 'Miles apart',
  fromNudge: 'Add your name in “From” so they know who it’s from 💌', sendAnyway: 'Send anyway', tplApplied: 'New globe ready — tweak anything you like.', undo: 'Undo',
}
type Dict = typeof en

const zh: Dict = {
  tagline: '今年聖誕節，送一個親手打造的小世界。',
  globe: '水晶球', size: '大小', small: '小', medium: '中', large: '大',
  capHint: '這個水晶球最多放 {n} 件，換大一點的水晶球就能放更多。', sizeFull: '物件太多，這個尺寸放不下',
  base: '底座', wood: '原木', red: '紅漆', gold: '金色', engraving: '刻字',
  lighting: '光線', day: '白天', night: '聖誕夜',
  scene: '場景', tree: '聖誕樹', classic: '經典', snowy: '覆雪', pine: '松樹',
  train: '環繞火車', trainSpeed: '速度', santa: '聖誕老人', reindeer: '馴鹿', gifts: '禮物', snowman: '雪人', carousel: '旋轉木馬', sleigh: '馴鹿雪橇', cottage: '聖誕小屋', shootingStar: '流星', elves: '小精靈', penguin: '小企鵝',
  snow: '飄雪', snow_soft: '柔雪', snow_crystal: '雪花結晶', snow_glitter: '閃光', music: '音樂盒', volume: '音量', play: '播放', pause: '暫停',
  greeting: '你的卡片', to: '收件人', from: '寄件人', message: '祝福',
  share: '產生禮物連結', sharing: '包裝中…', preview: '以朋友視角預覽', shake: '搖一搖',
  reshuffle: '重新排列', copyJson: '複製 JSON', copied: '已複製！', linkReady: '禮物連結已複製，傳給你在乎的人吧。',
  quality: '畫質', high: '高', performance: '省電',
  giftFor: '有人為你準備了一份聖誕禮物。', giftForName: '給 {name} 的聖誕禮物',
  openGift: '打開禮物', tapHint: '請開啟聲音',
  fromLabel: '— {name}', remix: '以此為基礎製作我的版本', keep: '收藏', kept: '已收藏在此裝置',
  makeOwn: '製作我的音樂盒', backToEditor: '回到編輯器', loadFail: '這份禮物無法開啟，要製作一個新的嗎？',
  copyManually: '請複製下方連結分享。', shareFailed: '無法產生連結，請再試一次。', noWebgl: '你的瀏覽器無法顯示 3D，請改用 Chrome 或 Safari。',
  received: '收到的禮物', open: '開啟', remove: '移除', close: '關閉', card: '卡片',
  quickStart: '要送給誰？', tpl_love: '另一半', tpl_family: '家人', tpl_friend: '好朋友', tpl_team: '團隊', tpl_far: '遠方的人',
  msg_love: '有你在，每個聖誕節都更閃亮。這個小小世界，是我為你做的。',
  msg_family: '有家人在的地方就是家。聖誕快樂，滿滿的愛給你們。',
  msg_friend: '謝謝你讓每個冬天都變得溫暖，聖誕快樂！',
  msg_team: '謝謝大家這一年的努力，好好休息，聖誕快樂！',
  msg_far: '雖然相隔很遠，心卻很近。寄給你一點雪，和很多很多的想念。',
  openOn: '開啟時間', openAny: '隨時', openEve: '平安夜', openDay: '聖誕節當天',
  lockedEve: '平安夜才能打開', lockedDay: '聖誕節當天才能打開', countdown: '{d} 天 {h} 小時 {m} 分',
  lockHint: '到時候再回來，禮物會在這裡等你。', peek: '偷看一下（只有你看得到）',
  sendBack: '也做一個送給 {name}', sendBackAnon: '回送一份禮物',
  lockDate: '{date}（依你所在地的時間）', msg_reply: '謝謝你的水晶球！這是我回送給你的小小世界。',
  eng_love: '滿滿的愛給你', eng_family: '回家過聖誕', eng_friend: '永遠的好朋友', eng_team: '這一年辛苦了！', eng_far: '相隔千里 心在一起',
  fromNudge: '在「寄件人」填上你的名字，對方才知道是誰送的 💌', sendAnyway: '直接送出', tplApplied: '新的水晶球準備好了，可以再隨意調整。', undo: '復原',
}

const ja: Dict = {
  tagline: '大切な人へ、世界にひとつだけのクリスマスを。',
  globe: 'スノードーム', size: 'サイズ', small: '小', medium: '中', large: '大',
  capHint: 'このサイズは{n}個まで。もっと置くなら大きいサイズにしてね。', sizeFull: '置物が多すぎてこのサイズには入りません',
  base: '台座', wood: 'ウッド', red: '赤漆', gold: 'ゴールド', engraving: '刻印',
  lighting: 'ライト', day: '昼', night: 'クリスマスイブ',
  scene: 'シーン', tree: 'ツリー', classic: 'クラシック', snowy: '雪化粧', pine: 'パイン',
  train: '汽車', trainSpeed: 'スピード', santa: 'サンタ', reindeer: 'トナカイ', gifts: 'プレゼント', snowman: '雪だるま', carousel: 'メリーゴーランド', sleigh: 'トナカイのソリ', cottage: 'コテージ', shootingStar: '流れ星', elves: 'エルフ', penguin: 'ペンギン',
  snow: '雪', snow_soft: 'ふんわり', snow_crystal: '結晶', snow_glitter: 'きらきら', music: 'オルゴール', volume: '音量', play: '再生', pause: '一時停止',
  greeting: 'カード', to: 'To', from: 'From', message: 'メッセージ',
  share: 'ギフトリンクを作成', sharing: 'ラッピング中…', preview: '受け取り画面を見る', shake: 'ふる',
  reshuffle: '配置を変える', copyJson: 'JSON をコピー', copied: 'コピーしました', linkReady: 'リンクをコピーしました。大切な人に送りましょう。',
  quality: '画質', high: '高', performance: '省電力',
  giftFor: 'あなたにクリスマスギフトが届きました。', giftForName: '{name} さんへのクリスマスギフト',
  openGift: 'ギフトを開ける', tapHint: 'サウンドをオンにしてください',
  fromLabel: '— {name}', remix: 'これをもとに自分版をつくる', keep: '保存', kept: 'この端末に保存しました',
  makeOwn: '自分でつくる', backToEditor: 'エディタに戻る', loadFail: 'このギフトを開けませんでした。新しく作りますか？',
  copyManually: '下のリンクをコピーして共有してください。', shareFailed: 'リンクを作成できませんでした。もう一度お試しください。', noWebgl: 'このブラウザでは 3D を表示できません。Chrome か Safari をお試しください。',
  received: '受け取ったギフト', open: '開く', remove: '削除', close: '閉じる', card: 'カード',
  quickStart: '誰に贈る？', tpl_love: '恋人', tpl_family: '家族', tpl_friend: '親友', tpl_team: 'チーム', tpl_far: '遠くの人',
  msg_love: 'あなたがいるだけで、クリスマスはもっと輝く。この小さな世界をあなたに。',
  msg_family: 'みんなでいる場所が、いちばんのおうち。メリークリスマス。',
  msg_friend: '冬をあたたかくしてくれる親友へ。メリークリスマス！',
  msg_team: '今年も一年ありがとう。ゆっくり休んで、メリークリスマス！',
  msg_far: '遠く離れていても、心はそばに。小さな雪とたくさんの想いを届けます。',
  openOn: '開けられる日', openAny: 'いつでも', openEve: 'イブ', openDay: 'クリスマス当日',
  lockedEve: 'クリスマスイブに開けられます', lockedDay: 'クリスマス当日に開けられます', countdown: 'あと {d}日 {h}時間 {m}分',
  lockHint: 'その日にまた来てね。ギフトはここで待っています。', peek: 'のぞいてみる（あなただけ）',
  sendBack: '{name} さんにも贈る', sendBackAnon: 'お返しをつくる',
  lockDate: '{date}（現地時間）', msg_reply: 'スノードームをありがとう！お返しに小さな世界を贈ります。',
  eng_love: '愛をこめて', eng_family: 'おうちでクリスマス', eng_friend: 'ずっと親友', eng_team: '一年間ありがとう！', eng_far: '離れていても',
  fromNudge: '「From」に名前を入れると、誰からか伝わります 💌', sendAnyway: 'このまま送る', tplApplied: '新しいスノードームができました。自由にアレンジしてね。', undo: '元に戻す',
}

const dicts: Record<Lang, Dict> = { en, 'zh-TW': zh, ja }

function detect(): Lang {
  const saved = localStorage.getItem('snowglobe:lang') as Lang | null
  if (saved && saved in dicts) return saved
  const nav = navigator.language.toLowerCase()
  if (nav.startsWith('zh')) return 'zh-TW'
  if (nav.startsWith('ja')) return 'ja'
  return 'en'
}

export const lang = ref<Lang>(detect())
export function setLang(l: Lang) {
  lang.value = l
  localStorage.setItem('snowglobe:lang', l)
  document.documentElement.lang = l
}
/** A string in every language (e.g. to recognise a template's starter message whatever the UI language). */
export function allLangs(key: keyof Dict): string[] {
  return Object.values(dicts).map((d) => d[key])
}
export function t(key: keyof Dict, vars: Record<string, string> = {}): string {
  return dicts[lang.value][key].replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '')
}
