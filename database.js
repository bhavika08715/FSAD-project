const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'meal_planner.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    email TEXT UNIQUE
  )`);

  // Recipes table
  db.run(`CREATE TABLE IF NOT EXISTS recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    calories INTEGER,
    protein INTEGER,
    carbs INTEGER,
    fats INTEGER,
    ingredients TEXT -- JSON string of ingredients
  )`);

  // Weekly Plans table
  db.run(`CREATE TABLE IF NOT EXISTS weekly_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    recipeId INTEGER,
    dayOfWeek TEXT,
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(recipeId) REFERENCES recipes(id)
  )`);

  // Seed some recipes if the table is empty
  db.get("SELECT COUNT(*) as count FROM recipes", (err, row) => {
    if (row && row.count === 0) {
      const recipes = [
        {
          title: "Grilled Chicken Salad",
          description: "Fresh greens with grilled chicken breast and balsamic vinaigrette.",
          calories: 350,
          protein: 30,
          carbs: 10,
          fats: 20,
          ingredients: JSON.stringify(["Chicken breast", "Mixed greens", "Cherry tomatoes", "Balsamic vinaigrette"])
        },
        {
          title: "Vegetarian Stir-Fry",
          description: "Crispy vegetables sautéed in a savory soy-ginger sauce over brown rice.",
          calories: 450,
          protein: 15,
          carbs: 65,
          fats: 12,
          ingredients: JSON.stringify(["Tofu", "Broccoli", "Carrots", "Bell peppers", "Soy sauce", "Brown rice"])
        },
        {
          title: "Quinoa Bowl with Roasted Veggies",
          description: "Nutritious quinoa topped with oven-roasted sweet potatoes and kale.",
          calories: 400,
          protein: 12,
          carbs: 60,
          fats: 15,
          ingredients: JSON.stringify(["Quinoa", "Sweet potatoes", "Kale", "Olive oil", "Tahini dressing"])
        }
      ];

      const stmt = db.prepare("INSERT INTO recipes (title, description, calories, protein, carbs, fats, ingredients) VALUES (?, ?, ?, ?, ?, ?, ?)");
      recipes.forEach(r => {
        stmt.run(r.title, r.description, r.calories, r.protein, r.carbs, r.fats, r.ingredients);
      });
      stmt.finalize();
    }
  });
});

module.exports = db;
