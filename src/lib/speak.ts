// UK: the browser's en-GB voice. US: tiny-voca (voice M2) loaded on first use from /tiny-voca/,
// falling back to the browser's en-US voice when the model cannot load.

type Voca = {
  config: { max_tokens: number; sample_rate: number };
  synthesize(ids: number[], stress: number[], o: { voice: string; speed: number; seed: number }): { audio: Float32Array };
};
type Engine = {
  voca: Voca;
  phonemizer: unknown;
  utterancesOf(text: string, p: unknown, limit: number): { ids: number[]; stress: number[] }[];
  limited(a: Float32Array): Float32Array;
};

let engine: Promise<Engine> | null = null;
let audio: AudioContext | null = null;

const load = (path: string) => import(/* webpackIgnore: true */ /* turbopackIgnore: true */ `/tiny-voca/${path}`);

function loadEngine(): Promise<Engine> {
  engine ??= (async () => {
    const [tv, dz, tx, bytes] = await Promise.all([
      load("tiny-voca.js"), load("dizione/engine.js"), load("text.js"),
      fetch("/tiny-voca/tiny-voca-js.gguf").then((r) => {
        if (!r.ok) throw new Error(`model: ${r.status}`);
        return r.arrayBuffer();
      }),
    ]);
    const file = tv.readGGUF(bytes);
    return { voca: new tv.TinyVoca(file), phonemizer: await dz.fromGGUF(file), utterancesOf: tx.utterancesOf, limited: tx.limited };
  })();
  engine.catch(() => { engine = null; });
  return engine;
}

function browserVoice(text: string, lang: "en-GB" | "en-US", rate: number): Promise<void> {
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = rate;
    const voice = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-") === lang);
    if (voice) u.voice = voice;
    u.onend = u.onerror = () => resolve();
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  });
}

export async function speak(text: string, accent: "us" | "uk", rate = 1): Promise<void> {
  if (accent === "uk") return browserVoice(text, "en-GB", rate);
  let e: Engine;
  try {
    e = await loadEngine();
  } catch {
    return browserVoice(text, "en-US", rate);
  }
  audio ??= new AudioContext();
  // ponytail: synthesis runs on the main thread; fine for a word or sentence, move to a worker for long texts.
  const chunks = e.utterancesOf(text, e.phonemizer, e.voca.config.max_tokens - 12)
    .map(({ ids, stress }, seed) => e.voca.synthesize(ids, stress, { voice: "M2", speed: rate, seed }).audio);
  const whole = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
  chunks.reduce((at, c) => (whole.set(c, at), at + c.length), 0);
  if (!whole.length) return;
  const buf = audio.createBuffer(1, whole.length, e.voca.config.sample_rate);
  buf.copyToChannel(e.limited(whole) as Float32Array<ArrayBuffer>, 0);
  const src = audio.createBufferSource();
  src.buffer = buf;
  src.connect(audio.destination);
  await new Promise<void>((resolve) => { src.onended = () => resolve(); src.start(); });
}
