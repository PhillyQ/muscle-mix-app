// Checks moves.json with the app's own rules and puts it into index.html as the built-in copy.
//   node tools/moves.js          check moves.json and refresh the built-in copy in index.html
//   node tools/moves.js --check  check only, change nothing
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), page = path.join(root, "index.html");
const text = fs.readFileSync(path.join(root, "moves.json"), "utf8"), html = fs.readFileSync(page, "utf8");
const take = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) throw new Error("Not found in index.html: " + a); return html.slice(i, j + b.length); };
const code = take("  var MUSCLES = {", "\n  };") + take("  var SLOTS = [", "];\n") + take("  function goodList(d){", "\n  }\n");
const box = {}; vm.createContext(box); vm.runInContext(code, box);
let data; try { data = JSON.parse(text); } catch (e) { console.error("moves.json is not valid JSON: " + e.message); process.exit(1); }
box.raw = text;
if (!vm.runInContext("goodList(JSON.parse(raw))", box)) {
  console.error("moves.json does not pass the app's checks. The app would ignore it.");
  for (const id of Object.keys(data.moves || {})) { // name the moves at fault where one is
    const one = JSON.parse(text); delete one.moves[id]; one.switchMore = (one.switchMore || []).map(l => l.filter(x => x !== id));
    box.raw = JSON.stringify(one); if (vm.runInContext("goodList(JSON.parse(raw))", box)) console.error("  Problem move: " + id);
  }
  process.exit(1);
}
if (text.includes("</")) { console.error("moves.json must not contain </"); process.exit(1); }
console.log("moves.json is good: rev " + data.rev + ", " + Object.keys(data.moves).length + " moves.");
if (!process.argv.includes("--check")) {
  const open = '<script type="application/json" id="mm-moves">\n', i = html.indexOf(open) + open.length, j = html.indexOf("</script>", i);
  fs.writeFileSync(page, html.slice(0, i) + text + html.slice(j)); console.log("Built-in copy in index.html refreshed.");
}
