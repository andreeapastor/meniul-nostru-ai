const express = require("express");
const app = express();
app.use(express.json());
app.use(express.static("public")); // dacă HTML-ul tău e în folderul public
app.use(express.static(__dirname)); // dacă HTML-ul tău e lângă server

app.post("/api/meniu", async (req, res) => {
  const ingrediente = String(req.body.ingrediente || "").slice(0, 500);
  const zile = Math.min(Number(req.body.zile) || 3, 7);
  if (!ingrediente) return res.status(400).json({ eroare: "Scrie ingredientele." });

  const prompt = `Ești un bucătar. Am acasă: ${ingrediente}.
Creează un meniu pe ${zile} zile (mic dejun, prânz, cină) folosind în principal aceste ingrediente.
Poți presupune doar sare, piper și ulei. Pentru fiecare masă dă numele rețetei și pașii pe scurt.
La final adaugă „De cumpărat" cu ce lipsește. Răspunde în română.`;

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    );
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ eroare: data.error?.message || "Eroare API" });
    res.json({ meniu: data.candidates?.[0]?.content?.parts?.[0]?.text || "" });
  } catch {
    res.status(500).json({ eroare: "Nu s-a putut genera meniul." });
  }
});

app.listen(process.env.PORT || 3000);
