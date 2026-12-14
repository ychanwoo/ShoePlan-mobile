// Compare checked-out, trusted source files in both repositories, without network access.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
function loader(root) {
  const cache = new Map();
  function load(name) {
    if (name === "@/lib/surveyStorage") return { getSurveyData: () => null };
    if (cache.has(name)) return cache.get(name);
    const filename = path.join(root, "src", name.replace(/^@\//, "") + ".ts");
    const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText;
    const exports = {};
    new Function("exports", "require", code)(exports, load);
    cache.set(name, exports);
    return exports;
  }
  return load;
}
const app = loader(path.join(__dirname, ".."));
const web = loader(path.resolve(process.argv[2] || "../ShoePlan/shoe-plan"));
const { MODELS } = app("constants/options");
assert.deepEqual(MODELS, web("constants/selectModalOptions").MODELS);
const a = app("utils/mileage"),
  b = web("utils/calculateShoeLife");
let count = 0;
for (const shoeModel of Object.values(MODELS).flat())
  for (const weight of [55, 65, 75, 85])
    for (const runningMix of [
      { easy: 100 },
      { lsd: 100 },
      { interval: 100 },
      { tempo: 100 },
      { tempo: 80, interval: 20 },
      { easy: 25, lsd: 25, tempo: 25, interval: 25 },
    ])
      for (const runningDistance of [...Object.keys(a.distanceMap), "직접입력"])
        for (const isRunning of [true, false]) {
          const data = {
            shoeModel,
            weight,
            runningMix,
            runningDistance,
            runningDistanceCustom: 99,
            shoeAge: "1개월",
            isRunning,
            updatedAt: "2025-01-01T00:00:00Z",
          };
          const now = Date.UTC(2025, 0, 14, 12);
          assert.deepEqual(
            a.calculateShoeLife({ ...data, updatedAt: null }),
            b.calculateShoeLife({ ...data, updatedAt: null }),
          );
          assert.equal(
            a.accumulatedShoeDistance(data, now),
            b.accumulatedShoeDistance(data, now),
          );
          count++;
        }
console.log(
  Object.values(MODELS).flat().length +
    " models, " +
    count +
    " mileage cases matched",
);
let recommendations = 0;
const PLACES = ["Road (아스팔트)", "Track (트랙)", "Mixed (혼합)"];
const CONS = [
  "쿠션이 부족했다",
  "쿠션이 너무 말랑했다",
  "발볼이 좁았다",
  "발볼이 넓었다",
  "발목 안정감이 부족했다",
  "무게가 무거웠다",
  "반발력이 아쉬웠다",
  "착·탈이 불편했다",
];
const PROS = [
  "쿠션감이 좋았다",
  "안정감이 있었다",
  "가볍게 느껴졌다",
  "반발력이 좋았다",
  "착용감이 편했다",
  "장거리 러닝에 편했다",
  "인터벌 러닝에 편했다",
  "통기성이 좋았다",
];

const combinations = (items) => [[], ...items.map((item) => [item]), items];
for (const runningPlace of PLACES)
  for (const shoeCons of combinations(CONS))
    for (const shoePros of combinations(PROS)) {
      assert.deepEqual(
        app("utils/recommendShoes").getRecommendations({
          runningPlace,
          shoeCons,
          shoePros,
        }),
        web("utils/recommendAlgorithm").getRecommendations({
          running_place: runningPlace,
          shoe_cons: shoeCons,
          shoe_pros: shoePros,
        }),
      );
      recommendations++;
    }
console.log(recommendations + " recommendation cases matched");
