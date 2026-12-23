// `pnpm voice:collect` — every line of data/voice-manifest.json as a TTS job:
// its text (normalised for speech), who says it with that voice's card, the
// stage direction and tone from its emotion, the situation, the longest it
// should run, the text's hash, and the file the game will read.
//
//   pnpm voice:collect              every line in the manifest
//   pnpm voice:collect --samples    a handful of lines, for comparing engines
//   --lang en                       one language only (default: every language in lib.mjs)
//
// Writes vo-src/jobs/<live|samples>.json (what `voice:gen` reads) and a
// readable .md beside it. Run `pnpm voice:manifest` first when lines changed.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { CARDS, LANGS, ROOT, SAMPLE_KEYS, VOICE_LINES, VO_SRC, VOICE_OUT, args, fileName, hashFor, isGirlTake, maxFor, textOf } from './lib.mjs'
import { isVoicedIn } from './core.mjs'
import { normalize } from './normalize.mjs'

/**
 * Respellings for a word the model keeps getting wrong in one line (by job
 * id, `en/<id>`): the model reads `say`, QA still checks the take against the
 * real text. Add from real failures only.
 *
 * AN OVERRIDE DOES NOT FOLLOW ITS LINE. When a line's text changes, its override here still says the old words, and QA lets a
 * short line pass with one word wrong (2026-12-14: "Fight me, Chimera!" was voiced "Nightmare" in French and shipped). So the
 * collector lists, as its last output, every line that is to be voiced from an override: read the list after a text change.
 */
const SAY = {
  // #286: the voice read 檻 as "らん", 成立 as "なりた", 運び去り as "うんびさり", and お前の名 as "いのち"; kana.
  // #286: the heroine's voice swallowed the first sound ("Юди") in every take; a lead-in pause.
  'ru/dlg.quest.banditChief.deal.1__f': '… Люди главаря увозят клетку, и золото Синдиката переходит из рук в руки.',
  'ja/dlg.quest.banditChief.ask.1': 'まて！その、おりは、まだ、あけるな。とりひき、しようじゃないか。',
  'ja/dlg.quest.banditChief.deal.say': 'とりひき、せいりつだ。つれていけ。',
  'ja/dlg.quest.banditChief.deal.say__f': 'とりひき、せいりつだ。つれていけ。',
  'ja/dlg.quest.banditChief.deal.1': 'かしらの、てしたたちが、おりをはこびさり、シンジケートのかねが、てから、てへと、わたる。',
  'ja/dlg.quest.banditChief.deal.1__f': 'かしらの、手下たちが、おりをはこびさり、シンジケートのかねが、てから、てへと、わたる。',
  'ja/dlg.quest.banditChief.deal.2': 'まいどあり。シンジケートは、おまえのなまえを、おぼえておくだろう。',
  // #281: the voice read 任務 as "ひとむ", 凍った野原 as "こごったの腹", 空から as "あから" (both takes, both voices); kana.
  'ja/dlg.bark.hero.introPrelude.1': 'まだ、かけだしの新兵だった。はじめての、にんむで、こおった、のはらを、ひとりで、わたっていた…そのとき、そらから、なにか、きょだいなものが、おそいかかってきた。',
  'ja/dlg.bark.hero.introPrelude.1__f': 'まだ、かけだしの新兵だった。はじめての、にんむで、こおった、のはらを、ひとりで、わたっていた…そのとき、そらから、なにか、きょだいなものが、おそいかかってきた。',
  // The dying caravan guard (#255): Eleven v3's breath tags (not spoken; QA checks the take against the line's own text).
  'en/dlg.bark.caravanGuard.raiders.1': '[gasping, weak] Raiders… [coughs] [whispers] north…',
  'de/dlg.bark.caravanGuard.raiders.1': '[gasping, weak] Räuber… [coughs] [whispers] Norden…',
  'fr/dlg.bark.caravanGuard.raiders.1': '[gasping, weak] Des pillards… [coughs] [whispers] au nord…',
  'es/dlg.bark.caravanGuard.raiders.1': '[gasping, weak] Saqueadores… [coughs] [whispers] al norte…',
  'ru/dlg.bark.caravanGuard.raiders.1': '[gasping, weak] Налётчики… [coughs] [whispers] на север…',
  'ja/dlg.bark.caravanGuard.raiders.1': '[gasping, weak] とうぞくが… [coughs] [whispers] きたへ…',
  'pt/dlg.bark.caravanGuard.raiders.1': '[gasping, weak] Saqueadores… [coughs] [whispers] ao norte…',
  'zh/dlg.bark.caravanGuard.raiders.1': '[gasping, weak] 强盗…… [whispers] 往北……',
  // The Sovereign said "C'est toi. C'est toi…" in every take; the miner's gruff voice garbled "Du minerai" in every take until "Ah," warmed it up (2026-12-05).
  'fr/dlg.exiledSovereign.hello.1': 'Toi… … C\'est toi qui as ouvert ma porte.',
  'fr/dlg.plainsMiner.ore.1': 'Ah, du minerai ? Montrez. Je paie un prix honnête, à la pépite.',
  // Weapony Landfill (#256): the voice read 四割引き as "watashi…", 盾 as 花, 値切り as 朝霧; kana where it stumbled.
  'ja/dlg.weaponyLandfill.hello.2': 'あつかうのは、まほうの武器だけ。戦いかたごとにひとつずつ、それと、たてがひとつ。ぜんぶ、よんわりびきだ！',
  'ja/dlg.weaponyLandfill.again.1': 'また来たのか？まだ、よんわりびき。まだ、ぜんぶ魔法の品だ。',
  'ja/dlg.weaponyLandfill.trade.1': '好きなのを選びな。よんわりびき、ねぎりはなしだ。',
  'ja/dlg.weaponyLandfill.shopBack.1': 'いい選択だ！さあ装備しな。ふくろに入れたままじゃ役に立たないぞ。',
  'ja/dlg.weaponyLandfill.bye.1': 'ゴブリンに気をつけな。ここの品はほとんど、もとはやつらのものだ。',
  'zh/dlg.weaponyLandfill.hello.2': '只卖魔法武器，每种打法一件，再加一面盾牌。全部打六折！',
  'zh/dlg.weaponyLandfill.again.1': '又来啦？还是打六折，全都是魔法货！',
  // Afterplay fort/siege lines: kana for misread kanji, pauses before the noun, the Russian town name spelled to say.
  'ru/dlg.fortMara.command.1': 'Капитан Хейл пал вместе с Оукхэйвеном. Теперь крепость слушает старую старейшину.',
  'ja/dlg.fortMara.rumor.centaurs.1': '郊外に、きばの群れ。毎晩、雷のような、ひづめの音よ。',
  'zh/dlg.fortMara.rumor.centaurs.1': '郊外，有骑手。每晚……蹄声如雷。',
  'zh/dlg.fortMara.siegeBack.1': '歇一会儿吧，孩子。钟声……还会再响的。',
  'ja/dlg.story.wren.found.1': 'いた！ わたしはレン。せっこうよ。ずっと探してたの。',
  'ja/dlg.bark.siegeHale.ram.1': 'はじょうついだ！ 門に着く前に、しとめろ！',
  'zh/dlg.bark.siegeHale.ram.1': '攻城槌！在它到城门前，干掉它！',
  'zh/dlg.bark.siegeMara.ram.1': '攻城槌！在它撞破城门前，拦住它！',
  'fr/dlg.bark.siegeMara.won.1': 'Ils... fuient ! Le fort tient toujours !',
  // The model said "Lately, mostly swords" twice; short phrases keep it to one.
  'en/dlg.sunfordSmith.who.2': 'Horseshoes. Ploughs. The odd sword. Lately... mostly swords.',
  // The model dropped the last sentence; a pause before it keeps it in.
  'en/dlg.goblinTrader.town.1': 'People still stare. But the baker gives me pie... I like the pie.',
  // French: the model slid into English around the names and the short words; pauses and
  // French spellings of the names keep it French.
  'fr/dlg.quest.dragon.ask.1': 'Assez... Tu as des dents... petite créature.',
  'fr/dlg.quest.throne.circle.say': 'Que le Cercle de l’Éther... l’aie.',
  'fr/dlg.quest.throne.circle.say__f': 'Que le Cercle de l’Éther... l’aie.',
  'fr/dlg.bark.goblinKing.charge.1': 'Écrase-les... Tusker !',
  'fr/dlg.elderMara.quest.say__f': 'Qu’est-ce qui inquiète... Seunforde ?',
  'fr/dlg.quest.goblinKing.slay.say__f': 'Pas de marché... Tes raids s’arrêtent ici.',
  'fr/dlg.quest.goblinKing.slay.2__f': 'Seunforde dort plus tranquille... et l’Ordre de Fer... entend ton nom.',
  'fr/dlg.quest.goblinKing.pact.say__f': 'Arrête les raids... et commerce plutôt avec Seunforde. Jure-le.',
  'fr/dlg.quest.throne.claim.2__f': 'Trois factions... découvrent qu’elles ont... un ennemi commun.',
  // Russian: the names were mangled ("Естрел", "Баукхевен"); stress-friendly spellings and pauses.
  'ru/dlg.elderMara.quest.4': 'Норы сразу за равни́нами. Пожалуйста, будь осторо́жен.',
  'ru/dlg.bark.freedFarmers.freed.1': 'Спасены! Мы То́ллеры. Ищи нас в Оукхэ́йвене. До́ма беда́.',
  'ru/dlg.bark.windDisciple.freed.1': 'Наконец-то свободен! Кестрел Вэйн, с пути Ветробега. Найди меня в Оукхэйвене, и я тебя научу.',
  // Chinese: 教教 came out 叫叫, and the faction names ran into the verb; a particle and a pause.
  'zh/dlg.hero.train': '教教我吧。',
  'zh/dlg.quest.throne.order.say': '铁之骑士团，来守着它。',
  'zh/dlg.quest.throne.order.say__f': '铁之骑士团，来守着它。',
  'zh/dlg.quest.throne.syndicate.say': '灰烬商会，应得此位。',
  'zh/dlg.quest.throne.syndicate.say__f': '灰烬商会，应得此位。',
  // Japanese: 竜 was read リュート and 研究と呼ぶ ran together; the reading in kana and pauses.
  'ja/dlg.mayorBrenna.hello.2': '町長の、ブレナ・クイルよ。なくした物、壊れた物、遅れた物は、ぜんぶ、私の机に来るの。',
  'ja/dlg.quest.dragon.slay.say': 'りゅうとは、取引しない。',
  'ja/dlg.quest.dragon.slay.say__f': 'りゅうとは、取引しない。',
  'ja/dlg.quest.throne.circle.2': '彼らは、研究と、呼ぶ。ほかの者は、息をひそめる。',
  'ja/dlg.quest.throne.circle.2__f': '彼らは、研究と、呼ぶ。ほかの者は、息をひそめる。',
  // 炎 and 鋼 in kana, so the model reads them right (#130).
  'ja/dlg.intro.fire.1': 'ほのおは、呼び声に応え、はがねは、新たな名を知った。',
  // Ser Aldric's ElevenLabs voice (#257): 山賊, 焚き火, 我ら皆, 真上 and 英雄 came out as other words in every take; in kana.
  'ja/dlg.bark.trainerAegis.freed.1': 'さんぞくから、救ってくれて感謝する！ たきびへ、こい。われら、みなで教えよう。最初の教えは、無償だ。',
  'ja/dlg.bark.trainerAegis.won.1': 'サンフォードは、すぐ、まうえだ。やったな、えいゆう！',
  // …and his line by the scratched-out chalk (#254): 引っかいて消され and 奴ら came out as other words; in kana, with breaths.
  'ja/dlg.bark.trainerAegis.fear.1': 'これは、ひっかいて、けされている。なんであれ、やつらは、それを、おそれている。',
  // The hunter's shout on the plains (#210): with a plain comma the model ran "Fight me" into the name (0.00–0.09 s of
  // silence); a dash gives it the short beat that makes the beast's name land (`pause` in LINE_DELIVERY, measured).
  // "Chimera" since 2026-12-14 (it was "Nightmare", his own name for the beast).
  'en/dlg.bark.sbMasterAether.fight.1': 'Fight me — Chimera!',
  // German: "mich" ends on the sound "Chimäre" begins with, and the two ran into one with a dash and with "!" alike (0.00 s in
  // twelve takes). ElevenLabs' own break tag puts the silence in (German is voiced by ElevenLabs only; no other engine knows it).
  'de/dlg.bark.sbMasterAether.fight.1': 'Kämpf gegen mich! <break time="0.15s" /> Chimäre!',
  'fr/dlg.bark.sbMasterAether.fight.1': 'Affronte-moi ! Chimère !',
  'ru/dlg.bark.sbMasterAether.fight.1': 'Сразись со мной — Химера!',
  // With its comma the Chinese line left 0.06–0.08 s before the name in every take; a full stop of its own gives the beat.
  'zh/dlg.bark.sbMasterAether.fight.1': '来战吧！奇美拉！'
}

/** Lines that are a sound more than words (a gasp, a laugh): QA only fails added speech. */
// The intro's fire line in Japanese (#130): Whisper writes 炎 and 鋼 back in kana
// (ほのお, はがね), so a correct take scored 83 % off; the other languages are shipped.
// Weapony's discount in Chinese (#256): Whisper writes 打六折 (dǎ liù zhé) back as its homophones 大流者 / 大溜哲, so every correct
// take scored 40-60 % off. A `lang/key` entry loosens that language only.
const LOOSE = new Set(['dlg.intro.fire.1', 'zh/dlg.weaponyLandfill.hello.2', 'zh/dlg.weaponyLandfill.again.1'])

const a = args()
const mode = a.samples ? 'samples' : 'live'
const langs = a.lang ? [a.lang] : LANGS
if (langs.some(l => !LANGS.includes(l))) throw new Error(`--lang must be one of ${LANGS.join(', ')}`)

const pick = mode === 'samples'
  ? SAMPLE_KEYS.map(k => VOICE_LINES.find(l => l.key === k) ?? (() => { throw new Error(`sample ${k} is not in data/voice-manifest.json`) })())
  : VOICE_LINES.filter(l => !isGirlTake(l.key))

const missingCards = [...new Set(pick.map(l => l.speaker))].filter(s => !CARDS[s])
if (missingCards.length) throw new Error(`no voice card for ${missingCards.join(', ')}: add one to src/game/audio/voiceCards.ts`)

const jobs = []
for (const line of pick) {
  for (const lang of langs) {
    // English and the full languages voice every line; the others just the core (data/voice-core.json).
    if (!isVoicedIn(lang, fileName(line.key))) continue
    const shown = textOf(line, lang)
    if (!shown) continue
    const { text, emphasis } = normalize(shown, lang)
    const file = fileName(line.key)
    jobs.push({
      id: `${lang}/${file}`,
      key: line.key,
      file,
      lang,
      speaker: line.speaker,
      role: line.role,
      who: line.who,
      scene: line.scene,
      status: line.status,
      tone: line.tone,
      max: maxFor(line, lang, shown),
      hash: hashFor(line, lang, shown),
      shown,
      text,
      ...(SAY[`${lang}/${file}`] ? { say: SAY[`${lang}/${file}`] } : {}),
      ...(LOOSE.has(line.key) || LOOSE.has(`${lang}/${line.key}`) ? { loose: true } : {}),
      emphasis,
      ...(line.pause ? { pause: line.pause } : {}),
      direction: line.direction[LANGS.indexOf(lang)] ?? line.direction[0],
      directionEn: line.direction[0],
      situation: line.when[LANGS.indexOf(lang)] ?? line.when[0],
      out: relative(ROOT, join(VOICE_OUT, lang, `${file}.ogg`)).replaceAll('\\', '/')
    })
  }
}

const speakers = [...new Set(jobs.map(j => j.speaker))]
const doc = {
  mode,
  langs,
  cards: Object.fromEntries(speakers.map(s => [s, CARDS[s]])),
  jobs
}
const dir = join(VO_SRC, 'jobs')
mkdirSync(dir, { recursive: true })
writeFileSync(join(dir, `${mode}.json`), `${JSON.stringify(doc, null, 2)}\n`)

const cell = (s) => String(s).replaceAll('|', '\\|')
const md = [`# Voice jobs: ${mode}`, '', `Generated by \`pnpm voice:collect${mode === 'live' ? '' : ` --${mode}`}\`. ${jobs.length} jobs.`, '',
  '| Id | Voice | Tone | Max s | Text for the model | Direction | Situation |', '| --- | --- | --- | --- | --- | --- | --- |',
  ...jobs.map(j => `| ${j.id} | ${j.speaker} | ${j.tone} | ${j.max} | ${cell(j.text)} | ${cell(j.direction)} | ${cell(j.situation)} |`)]
writeFileSync(join(dir, `${mode}.md`), `${md.join('\n')}\n`)

const per = langs.map(l => `${l} ${jobs.filter(j => j.lang === l).length}`).join(', ')
console.log(`vo-src/jobs/${mode}.json: ${jobs.length} jobs (${per}), ${speakers.length} voices`)

// Lines about to be voiced (new, or their text changed) that the model reads from an override: the override may be the old text's.
if (mode === 'live') {
  const bookFile = join(VO_SRC, 'shipped.json')
  const book = existsSync(bookFile) ? JSON.parse(readFileSync(bookFile, 'utf8')) : {}
  const check = jobs.filter(j => j.say && book[j.id]?.hash !== j.hash)
  if (check.length) {
    console.log(`\nCHECK ${check.length} SPOKEN OVERRIDE(S) (SAY in tools/voice/collect.mjs): these lines are to be voiced from an override, not from their text.`)
    for (const j of check) console.log(`  ${j.id}\n    text: ${j.shown}\n    says: ${j.say}`)
  }
}
