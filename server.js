import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    const err = new Error("Cheia API lipsește. Adaugă OPENAI_API_KEY în fișierul .env și repornește aplicația.");
    err.status = 503;
    throw err;
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

async function askAI(instructions, payload) {
  const client = getClient();
  const response = await client.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-5.5",
    instructions,
    input: JSON.stringify(payload),
  });
  const raw = response.output_text?.trim();
  if (!raw) throw new Error("AI nu a returnat un răspuns. Încearcă din nou.");
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try { return JSON.parse(cleaned); }
  catch { throw new Error("Răspunsul AI nu a putut fi interpretat. Încearcă din nou."); }
}

const commonRules = `Răspunde exclusiv în limba română. Ești un bucătar și planificator alimentar atent.
Planifică întotdeauna pentru EXACT 2 persoane. Folosește unități metrice și cantități realiste.
Nu inventa că un ingredient este disponibil dacă nu apare în lista primită.
Respectă alergiile, excluderile și preferințele. Menționează clar ingredientele lipsă.
Nu prezenta sfaturi medicale și nu promite beneficii medicale. Include temperaturi și timpi de gătire clari.
Returnează numai JSON valid, fără markdown.`;

app.post("/api/recipes", async (req, res) => {
  try {
    const { ingredients = [], missingPolicy = "allow", preferences = {}, count = 4 } = req.body || {};
    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: "Adaugă cel puțin un ingredient pe care îl ai acasă." });
    }
    const result = await askAI(
      commonRules + ` Generează ${Math.min(Math.max(Number(count) || 4, 1), 8)} rețete diferite, practice și gustoase.
${missingPolicy === "strict" ? "Folosește EXCLUSIV ingredientele disponibile (plus apă, sare și piper). Nu cere alte ingrediente." : "Prioritizează ingredientele disponibile, dar poți adăuga cel mult 3 ingrediente lipsă pentru fiecare rețetă."}
Schema JSON: {"recipes":[{"name":"...","description":"...","category":"Mic dejun/Prânz/Cină/Gustare","minutes":25,"difficulty":"Ușor","servings":2,"availableIngredients":[{"name":"...","amount":"..."}],"missingIngredients":[{"name":"...","amount":"..."}],"steps":["..."],"tips":"..."}]}. Ingredientele trebuie să aibă cantități pentru 2 porții.`,
      { ingredients, preferences }
    );
    if (!Array.isArray(result.recipes)) throw new Error("AI nu a returnat lista de rețete.");
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(e.status || 500).json({ error: e.message || "A apărut o eroare la generarea rețetelor." });
  }
});

app.post("/api/weekly-plan", async (req, res) => {
  try {
    const { ingredients = [], preferences = {}, days = 7 } = req.body || {};
    const result = await askAI(
      commonRules + ` Creează un meniu practic pentru ${Math.min(Math.max(Number(days) || 7, 1), 7)} zile.
Include mic dejun, prânz și cină zilnic. Evită repetarea excesivă și folosește inteligent ingredientele disponibile.
Calculează cantitățile pentru 2 persoane. Schema JSON:
{"days":[{"day":"Luni","meals":[{"type":"Mic dejun","name":"...","minutes":15,"ingredients":[{"name":"...","amount":"..."}],"steps":["..."]},{"type":"Prânz","name":"...","minutes":30,"ingredients":[{"name":"...","amount":"..."}],"steps":["..."]},{"type":"Cină","name":"...","minutes":25,"ingredients":[{"name":"...","amount":"..."}],"steps":["..."]}]}],"shoppingList":[{"name":"...","amount":"...","reason":"..."}]}. Lista de cumpărături trebuie să conțină ingredientele necesare care nu sunt în inventar, însumate rezonabil.`,
      { ingredients, preferences, days }
    );
    if (!Array.isArray(result.days) || !Array.isArray(result.shoppingList)) throw new Error("Planul săptămânal nu are formatul așteptat.");
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(e.status || 500).json({ error: e.message || "Nu am putut crea meniul săptămânal." });
  }
});

app.get("/api/status", (_req, res) => res.json({ configured: Boolean(process.env.OPENAI_API_KEY) }));
app.listen(port, () => console.log(`Meniul Nostru AI rulează la http://localhost:${port}`));
