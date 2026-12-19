import type { Inherit } from "./lexicon";

export function music(inherit: Inherit) {
  inherit(
    "block",
    "bell|handbell|hand bell|cowbell|cow bell|school bell|dinner bell|doorbell|door bell|bicycle bell|bike bell|shop bell|service bell|ringing bell|jingle bell|sleigh bell|chime|wind chime|wind chimes|triangle|tuning fork",
    {
      instrument: "bell",
      noise: 175,
      metal: true,
      w: 45,
      h: 48,
      color: "#ffca42",
    },
  );
  inherit(
    "bell",
    "church bell|tower bell|alarm bell|fire bell|ship bell|temple bell|liberty bell|carillon|tubular bells",
    { noise: 325, heavy: true, w: 87, h: 92 },
  );
  inherit(
    "bell",
    "gong|tam tam|cymbal|cymbals|crash cymbal|ride cymbal|hi hat|finger cymbals|crash|clang",
    { instrument: "gong", noise: 260, w: 80, h: 80, color: "#ed9c37" },
  );
  inherit(
    "box",
    "drum|snare|snare drum|drum kit|drum set|drums|side drum|tom tom|tomtom|floor tom|timbale|marching drum|percussion|percussion instrument|djembe|tabla|cajon|conga|conga drum",
    {
      instrument: "drum",
      noise: 215,
      w: 86,
      h: 57,
      color: "#f45443",
    },
  );
  inherit("drum", "bass drum|kettle drum|timpani|taiko|big drum|war drum|steel drum", {
    noise: 285,
    w: 115,
    h: 93,
    bouncy: true,
    color: "#397fcd",
  });
  inherit(
    "drum",
    "bongo|bongos|bongo drum|tambourine|rattle|shaker|maraca|maracas|castanets|clapper|wood block|woodblock|claves|rain stick",
    { noise: 121, w: 52, h: 44, color: "#75bd62" },
  );
  inherit(
    "piano",
    "grand piano|upright piano|baby grand|baby grand piano|player piano|pianoforte|harpsichord|organ|pipe organ|church organ|pump organ|concert piano",
    { w: 148, h: 88, heavy: true, noise: 268 },
  );
  inherit(
    "piano",
    "keyboard|piano keyboard|electronic keyboard|electric piano|synth|synthesizer|synthesiser|keytar|accordion|concertina|melodica|harmonium|music box|instrument|musical instrument",
    { w: 96, h: 42, noise: 158 },
  );
  inherit(
    "keyboard",
    "xylophone|marimba|glockenspiel|vibraphone|metallophone|kalimba|thumb piano|celesta|chimes",
    { pattern: "rainbow", bouncy: true },
  );
  inherit(
    "box",
    "guitar|acoustic guitar|classical guitar|electric guitar|bass guitar|electric bass|banjo|mandolin|ukulele|lute|sitar|harp|lyre|zither|dulcimer|balalaika|bouzouki|string instrument|fiddle|violin|viola|cello|double bass|upright bass",
    {
      instrument: "strings",
      noise: 178,
      w: 110,
      h: 46,
      color: "#e8a542",
    },
  );
  inherit(
    "block",
    "trumpet|horn|bugle|french horn|trombone|tuba|sousaphone|cornet|flugelhorn|euphonium|brass instrument|sax|saxophone|tenor sax|alto saxophone|baritone horn|vuvuzela|car horn|air horn|foghorn|train horn|party horn|megaphone|bullhorn",
    {
      instrument: "horn",
      noise: 279,
      w: 92,
      h: 45,
      metal: true,
      color: "#ffbf3e",
    },
  );
  inherit(
    "horn",
    "flute|piccolo|whistle|penny whistle|tin whistle|slide whistle|dog whistle|train whistle|referee whistle|kazoo|ocarina|recorder|clarinet|oboe|bassoon|harmonica|mouth organ|pan flute|panpipes|bagpipes|wind instrument|woodwind|reed instrument|didgeridoo",
    { instrument: "flute", noise: 155, w: 88, h: 26, color: "#92cbc7" },
  );
  inherit(
    "block",
    "speaker|loudspeaker|sound system|radio|transistor radio|stereo|boombox|boom box|jukebox|record player|turntable|gramophone|phonograph|cassette player|tape recorder|cd player|music player|amplifier|amp|microphone|mic|subwoofer|soundbar|karaoke machine|walkie talkie|intercom|telephone|phone|cell phone|mobile phone|smartphone|television|tv|music|sound|noise",
    {
      instrument: "speaker",
      noise: 202,
      w: 85,
      h: 65,
      metal: true,
      color: "#495675",
    },
  );
  inherit(
    "bell",
    "desk bell|counter bell|shopkeeper bell|reception bell|hotel bell|front desk bell|call bell|table bell|brass bell|silver bell|golden bell|cat bell|wedding bell|bells|jingle bells|sleigh bells|bell tower|schoolhouse bell|temple chime|windchime|windchimes|ding dong|dingdong|boxing bell|ship's bell|ships bell",
  );
  inherit(
    "gong",
    "tamtam|hi-hat|hihat|hi hat cymbal|splash cymbal|china cymbal|finger cymbal|orchestral gong|hand gong|singing bowl|tibetan singing bowl",
  );
  inherit(
    "drum",
    "drumkit|drumset|bass drums|tom drum|tom-tom|kick drum|snare drums|steel pan|steelpan|hand drum|frame drum|talking drum|bongo drums|tabla drums|bodhran|cajón|tenor drum|drum machine|electronic drums|electronic drum kit|wooden drum|tabor|rototom",
  );
  inherit(
    "guitar",
    "electric bass guitar|acoustic bass|acoustic bass guitar|twelve string guitar|steel guitar|lap steel guitar|slide guitar|rhythm guitar|lead guitar|electric violin|bass fiddle|contrabass|string bass|stringed instrument|concert harp|jaw harp|autoharp|hurdy gurdy|santoor|shamisen|koto|erhu|oud|mandola|electric ukulele",
  );
  inherit(
    "horn",
    "brass horn|brass trumpet|hunting horn|shofar|sousaphone horn|tenor saxophone|baritone saxophone|soprano saxophone|flugel horn|bass trombone|slide trombone|bicycle horn|bike horn|fog horn|truck horn|taxi horn|honk|party blower",
  );
  inherit(
    "flute",
    "concert flute|bamboo flute|panflute|pan pipe|pan pipes|bass clarinet|fife|pied piper flute|police whistle|sports whistle|bird whistle|reed pipe|woodwind instrument|bagpipe|irish whistle|ocarina flute",
  );
  inherit(
    "speaker",
    "portable speaker|bluetooth speaker|wireless speaker|smart speaker|music box speaker|pa system|public address system|loud speaker|speaker box|stereo system|car stereo|car radio|portable radio|clock radio|radio receiver|transceiver|tape deck|cassette deck|cassette recorder|mp3 player|recording device|karaoke mic|wireless microphone|phonograph player|music system|record deck|hi fi|hifi",
  );
  inherit(
    "speaker",
    "alarm|alarm clock|clock|timer|buzzer|siren|fire alarm|smoke alarm|smoke detector|air raid siren|warning siren|police siren|security alarm|car alarm|emergency siren|warning bell|klaxon|school alarm|wake up call|alarmclock|kitchen timer|egg timer|countdown timer|digital alarm clock|clockwork alarm|wind up alarm clock|wake up alarm|warning alarm|intruder alarm|burglar alarm|alarm system|siren horn|emergency alarm|tornado siren|ambulance siren|fire engine siren|police car siren|door buzzer|game show buzzer",
    { instrument: "alarm", noise: 307, w: 60, h: 58, color: "#ed4933" },
  );
}
