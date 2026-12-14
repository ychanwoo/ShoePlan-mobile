const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
// Load pure TS modules without a simulator, Expo runtime or live credentials.
function moduleFor(name, mocks = {}) {
  if (Object.hasOwn(mocks, name)) return mocks[name];
  const file = path.join(__dirname, "../src", name.replace(/^@\//, "") + ".ts");
  const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const exports = {};
  new Function("exports", "require", "fetch", outputText)(
    exports,
    (key) => moduleFor(key, mocks),
    mocks.fetch,
  );
  return exports;
}
const mileage = moduleFor("utils/mileage");
const { allocate } = moduleFor("lib/allocate");
const { runningTypes, parseRunningMix, isCatalogShoe } = moduleFor(
  "lib/shoeRegistration",
);
const { getRecommendations } = moduleFor("utils/recommendShoes");
const shoe = {
  shoeModel: "Novablast",
  weight: 65,
  runningDistance: "100~200km",
  runningMix: { easy: 100 },
  accumulatedDistance: 246,
};
test("All training subsets and primary choices sum to 100", () => {
  for (let mask = 1; mask < 16; mask++) {
    const ids = runningTypes.filter((_, i) => mask & (1 << i)).map((t) => t.id);
    for (const primary of [undefined, ...ids]) {
      const mix = allocate(ids, primary);
      assert.deepEqual(parseRunningMix(mix), mix);
      if (primary) assert.equal(mix[primary], ids.length === 1 ? 100 : 80);
    }
  }
});
test("Invalid mixes and wrong brands rejected", () => {
  for (const mix of [
    { easy: 70 },
    { easy: 101, lsd: -1 },
    { fake: 100 },
    { easy: 99.5, lsd: 0.5 },
    null,
  ])
    assert.equal(parseRunningMix(mix), null);
  assert.ok(isCatalogShoe("Nike", "Zoom Fly"));
  assert.ok(!isCatalogShoe("Asics", "Zoom Fly"));
});
test("Home and tempo shoe use independent weighted estimates", () => {
  assert.deepEqual(mileage.calculateShoeLife(shoe), {
    recommendedLife: 700,
    usagePercent: 65,
    remainingMonths: 4,
    usedDistance: 246,
  });
  assert.equal(
    mileage.calculateShoeLife({
      ...shoe,
      shoeModel: "Zoom Fly",
      runningMix: { interval: 20, tempo: 80 },
    }).recommendedLife,
    564,
  );
  assert.equal(mileage.calculateShoeLife(shoe).usedDistance, 246);
});
test("Daily accrual survives edits and stops at rest", () => {
  const start = Date.UTC(2026, 1, 1),
    day = 86400000;
  const data = { ...shoe, updatedAt: new Date(start).toISOString() };
  const saved = mileage.updateShoeMileage(data, data, start + day / 2);
  assert.equal(
    mileage.accumulatedShoeDistance(
      { ...data, mileageCheckpoint: saved.mileage_checkpoint },
      start + day,
    ),
    251,
  );
  const paused = mileage.updateShoeMileage(
    data,
    { ...data, isRunning: false },
    start + 2 * day,
  );
  assert.equal(
    mileage.accumulatedShoeDistance(
      {
        ...data,
        mileageCheckpoint: paused.mileage_checkpoint,
        isRunning: false,
      },
      start + 50 * day,
    ),
    256,
  );
});
test("Recommendations return three different shoes without changing scores on repeat", () => {
  const profile = {
    runningPlace: "Road (아스팔트)",
    shoeCons: ["쿠션이 부족했다"],
    shoePros: [],
  };
  const result = getRecommendations(profile);
  assert.deepEqual(result, getRecommendations(profile));
  assert.equal(
    new Set([result.bestMatch, ...result.alternatives].map((x) => x.id)).size,
    3,
  );
});
function api(fetch) {
  return moduleFor("services/mobileApi", {
    "@/lib/env": { env: { webBaseUrl: "https://test.invalid" } },
    fetch,
  });
}
test("Private multipart upload preserves a right-only retake and leaves boundary to native fetch", async () => {
  const client = api(async (url, init) => {
    assert.equal(init.headers.get("Authorization"), "Bearer test");
    assert.equal(init.credentials, "omit");
    assert.equal(init.headers.has("Content-Type"), false);
    return Response.json({ retakeSides: ["right"] }, { status: 422 });
  });
  await assert.rejects(
    client.mobileFetch("/api/outsole/analyze", "test", {
      method: "POST",
      body: new FormData(),
    }),
    (e) => e.status === 422 && e.retakeSides.join() === "right",
  );
});
test("Session start does not attach a token and expired credentials are rejected", async () => {
  const client = api(async (url, init) => {
    assert.ok(!init.headers.has("Authorization"));
    assert.equal(init.headers.get("Content-Type"), "application/json");
    return Response.json({}, { status: 401 });
  });
  await assert.rejects(
    client.post("/api/mobile/session", null, { action: "start" }),
    (e) => e.status === 401,
  );
});
test("No false success on HTML or offline responses", async () => {
  for (const fetch of [
    async () => new Response("<html>"),
    async () => {
      throw Error("offline");
    },
  ])
    await assert.rejects(api(fetch).mobileFetch("/api/me", "t"));
});

test("Undeployed mobile login route gives an actionable error instead of an HTML parsing error", async () => {
  const client = api(
    async () => new Response("<html>Not Found</html>", { status: 404 }),
  );
  await assert.rejects(
    client.post("/api/mobile/session", null, {
      action: "start",
      provider: "google",
    }),
    (error) => error.status === 404 && error.message.includes("배포"),
  );
});
test("Local login distinguishes a stopped API from an OAuth error", async () => {
  const client = moduleFor("services/mobileApi", {
    "@/lib/env": { env: { webBaseUrl: "http://localhost:3000" } },
    fetch: async () => {
      throw Error("offline");
    },
  });
  await assert.rejects(
    client.post("/api/mobile/session", null, { action: "start" }),
    (e) => e.status === 0 && e.message.includes("로컬 웹 서버"),
  );
});
