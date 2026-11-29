// Teste le Worker en local contre un faux serveur d'API Anthropic (aucune clé, aucun coût).
import http from "node:http";
import assert from "node:assert/strict";
import worker from "../src/index.js";

let nextReply = null;      // ce que le faux serveur renverra
let lastRequest = null;    // ce que le Worker lui a envoyé

const server = http.createServer((req, res) => {
  let body = "";
  req.on("data", c => (body += c));
  req.on("end", () => {
    lastRequest = { url: req.url, headers: req.headers, body: JSON.parse(body || "{}") };
    const { status, json } = nextReply;
    res.writeHead(status, { "content-type": "application/json", "request-id": "req_test" });
    res.end(JSON.stringify(json));
  });
});
await new Promise(r => server.listen(0, r));
const env = {
  ANTHROPIC_API_KEY: "sk-test", ACCESS_CODE: "maths2026", ALLOWED_ORIGINS: "*",
  ANTHROPIC_BASE_URL: `http://127.0.0.1:${server.address().port}`,
};

const message = (text, stop_reason = "end_turn") => ({
  id: "msg_test", type: "message", role: "assistant", model: "claude-opus-5-5", stop_reason, stop_sequence: null,
  content: text == null ? [] : [{ type: "text", text }], usage: { input_tokens: 9000, output_tokens: 1500 },
});
const payload = {
  titre: "Étude complète d'un trinôme",
  enonce: "On considère f(x) = 2x² − 5x − 3.",
  questions: [
    { num: "1", points: 2, enonce: "Calcule f(0).", corrige: "f(0) = −3" },
    { num: "2a", points: 3, enonce: "Calcule Δ.", corrige: "Δ = 49" },
    { num: "2b", points: 2, enonce: "Forme factorisée.", corrige: "(x − 3)(2x + 1)" },
  ],
  images: [{ media_type: "image/jpeg", data: "QUJDRA==" }],
};
const call = (body, headers = {}, method = "POST", path = "/corriger") =>
  worker.fetch(new Request(`https://correcteur.test${path}`, {
    method, headers: { "Content-Type": "application/json", "X-Code-Acces": "maths2026", Origin: "null", ...headers },
    body: method === "POST" ? JSON.stringify(body) : undefined,
  }), env);

let passed = 0;
async function t(name, fn) { await fn(); passed++; console.log("  ✓", name); }

await t("GET / répond", async () => {
  const r = await call(null, {}, "GET", "/"); assert.equal(r.status, 200);
});
await t("pré-requête CORS", async () => {
  const r = await call(null, {}, "OPTIONS"); assert.equal(r.status, 204);
  assert.equal(r.headers.get("Access-Control-Allow-Origin"), "*");
});
await t("code d'accès manquant → 401", async () => {
  const r = await call(payload, { "X-Code-Acces": "" }); assert.equal(r.status, 401);
});
await t("mauvais code → 401", async () => {
  const r = await call(payload, { "X-Code-Acces": "maths2025" }); assert.equal(r.status, 401);
});
await t("sans photo → 400", async () => {
  const r = await call({ ...payload, images: [] }); assert.equal(r.status, 400);
});
await t("mauvais type d'image → 400", async () => {
  const r = await call({ ...payload, images: [{ media_type: "text/html", data: "QUJD" }] }); assert.equal(r.status, 400);
});
await t("origine refusée si liste restreinte", async () => {
  const r = await worker.fetch(new Request("https://c.test/corriger", { method: "POST", headers: { Origin: "https://pirate.example", "X-Code-Acces": "maths2026" }, body: "{}" }),
    { ...env, ALLOWED_ORIGINS: "https://monsite.pages.dev" });
  assert.equal(r.status, 403);
});

await t("correction normale : requête envoyée et réponse nettoyée", async () => {
  nextReply = { status: 200, json: message(JSON.stringify({
    lisible: true, probleme_photo: "", bilan: "Bon début, attention aux signes.",
    questions: [
      { num: "1", verdict: "juste", points: 1.5, erreur: "", conseil: "" },          // juste → barème complet
      { num: "2a", verdict: "partiel", points: 7, erreur: "Tu as écrit Δ = 1.", conseil: "Le produit −4ac est positif." }, // borné à 3
      // 2b absente de la réponse → "absent", 0 point
    ],
  })) };
  const r = await call(payload); const j = await r.json();
  assert.equal(r.status, 200, JSON.stringify(j));
  // ce que le Worker a envoyé à l'API
  const b = lastRequest.body;
  assert.match(lastRequest.url, /^\/v1\/messages/);
  assert.ok(lastRequest.headers["x-api-key"] === "sk-test" || lastRequest.headers.authorization === "Bearer sk-test", "la clé doit partir côté serveur");
  assert.match(lastRequest.headers["anthropic-beta"], /server-side-fallback-2026-07-01/);
  assert.equal(b.model, "claude-opus-5-5");
  assert.equal(b.fallbacks, "default");
  assert.equal(b.output_config.format.type, "json_schema");
  assert.equal(b.output_config.effort, "high");
  assert.equal(b.messages[0].content[0].type, "image");
  assert.match(b.messages[0].content.at(-1).text, /Question 2a \(3 pts\)/);
  assert.equal(b.betas, undefined, "betas ne doit pas partir dans le corps");
  // ce que le site reçoit
  assert.deepEqual(j.result.questions.map(q => [q.num, q.verdict, q.points]), [["1", "juste", 2], ["2a", "partiel", 3], ["2b", "absent", 0]]);
  assert.equal(j.usage.input_tokens, 9000);
});
await t("refus du modèle → 422 lisible", async () => {
  nextReply = { status: 200, json: message(null, "refusal") };
  const r = await call(payload); assert.equal(r.status, 422);
});
await t("réponse coupée → 502", async () => {
  nextReply = { status: 200, json: message('{"lisible": tr', "max_tokens") };
  const r = await call(payload); assert.equal(r.status, 502);
});
await t("clé API refusée → 500 explicite", async () => {
  nextReply = { status: 401, json: { type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } } };
  const r = await call(payload); const j = await r.json();
  assert.equal(r.status, 500); assert.match(j.error, /ANTHROPIC_API_KEY/);
});

server.close();
console.log(`\n${passed} tests réussis`);
