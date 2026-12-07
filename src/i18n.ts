import { ref } from 'vue'

export type Lang = 'en' | 'zh-TW' | 'ja'

const en = {
  tagline: 'Build a little world. Send a little magic.',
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
}
type Dict = typeof en

const zh: Dict = {
  tagline: '打造一個小小世界，寄出一點點魔法。',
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
}

const ja: Dict = {
  tagline: '小さな世界をつくって、小さな魔法を届けよう。',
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
export function t(key: keyof Dict, vars: Record<string, string> = {}): string {
  return dicts[lang.value][key].replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '')
}
