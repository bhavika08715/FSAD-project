const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./database');
const { authenticateToken, register, login } = require('./auth');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// Auth Routes
app.post('/api/register', register);
app.post('/api/login', login);

// Recipes Routes
app.get('/api/recipes', (req, res) => {
  db.all("SELECT * FROM recipes", [], (err, rows) => {
    if (err) return res.status(500).send(err);
    res.json(rows);
  });
});

app.get('/api/recipes/:id', (req, res) => {
  db.get("SELECT * FROM recipes WHERE id = ?", [req.params.id], (err, row) => {
    if (err) return res.status(500).send(err);
    if (!row) return res.status(404).send("Recipe not found");
    res.json(row);
  });
});

// Weekly Plan Routes
app.get('/api/weekly-plan', authenticateToken, (req, res) => {
  db.all("SELECT wp.id, wp.dayOfWeek, r.title, r.calories, r.protein, r.carbs, r.fats, r.ingredients, r.id as recipeId FROM weekly_plans wp JOIN recipes r ON wp.recipeId = r.id WHERE wp.userId = ?", [req.user.id], (err, rows) => {
    if (err) return res.status(500).send(err);
    res.json(rows);
  });
});

app.post('/api/weekly-plan', authenticateToken, (req, res) => {
  const { recipeId, dayOfWeek } = req.body;
  db.run("INSERT INTO weekly_plans (userId, recipeId, dayOfWeek) VALUES (?, ?, ?)", [req.user.id, recipeId, dayOfWeek], function(err) {
    if (err) return res.status(500).send(err);
    res.status(201).send({ id: this.lastID });
  });
});

app.delete('/api/weekly-plan/:id', authenticateToken, (req, res) => {
  db.run("DELETE FROM weekly_plans WHERE id = ? AND userId = ?", [req.params.id, req.user.id], function(err) {
    if (err) return res.status(500).send(err);
    res.sendStatus(204);
  });
});

// Grocery List Route (Aggregation)
app.get('/api/grocery-list', authenticateToken, (req, res) => {
  db.all("SELECT r.ingredients FROM weekly_plans wp JOIN recipes r ON wp.recipeId = r.id WHERE wp.userId = ?", [req.user.id], (err, rows) => {
    if (err) return res.status(500).send(err);
    
    const consolidated = {};
    rows.forEach(row => {
      const ingredients = JSON.parse(row.ingredients);
      ingredients.forEach(item => {
        if (consolidated[item]) {
          consolidated[item] += 1;
        } else {
          consolidated[item] = 1;
        }
      });
    });

    const list = Object.keys(consolidated).map(name => ({ name, count: consolidated[name] }));
    res.json(list);
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
