// import { Sequelize } from "sequelize";
// import fs from "fs";
// import path from "path";
// import { fileURLToPath } from "url";

// // Database connection configuration
// // const sequelize = new Sequelize("your_database", "your_user", "your_password", {
// //   host: "localhost",
// //   dialect: "postgres", // or 'mysql', 'sqlite', etc.
// //   logging: false,
// // });
// const sequelize = new Sequelize("ayushcms", "ayushcms", "Tathastu@2020", {
//   host: "103.133.214.127",
//   dialect: "postgres",
//   port: 5432,
//   logging: false,
// });
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const db = {};
// console.log("--- DEBUGGING PATHS ---");
// console.log("Current file URL (import.meta.url):", import.meta.url);
// console.log("Current file path (__filename):", __filename);
// console.log("Current directory path (__dirname):", __dirname);
// console.log("-----------------------");
// // Read all files from the current directory, filter out non-JS files and this index file
// fs.readdirSync(__dirname)
//   .filter((file) => {
//     return (
//       file.indexOf(".") !== 0 &&
//       file !== path.basename(__filename) &&
//       file.slice(-3) === ".js"
//     );
//   })
//   .forEach(async (file) => {
//     // For each model file, import it and initialize it
//     const modelModule = await import(path.join(__dirname, file));
//     const model = modelModule.default(sequelize, Sequelize.DataTypes);
//     db[model.name] = model;
//   });

// // After all models are loaded, set up associations
// Object.keys(db).forEach((modelName) => {
//   if (db[modelName].associate) {
//     db[modelName].associate(db);
//   }
// });

// // Export the sequelize instance and all models
// db.sequelize = sequelize;
// db.Sequelize = Sequelize;

// export default db;
import { Sequelize } from "sequelize";
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

// 1. CONFIGURE YOUR DATABASE CONNECTION HERE
const sequelize = new Sequelize("ayushcms", "ayushcms", "Tathastu@2020", {
  host: "103.133.214.127",
  dialect: "postgres",
  port: 5432,
  logging: false,
});

// These lines get the current directory path correctly in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = {};

// 2. READ ALL MODEL FILES IN THE CURRENT DIRECTORY
const modelFiles = fs.readdirSync(__dirname).filter((file) => {
  // Filter conditions: not a hidden file, not this index.js file, must be a .js file
  return (
    file.indexOf(".") !== 0 &&
    file !== path.basename(__filename) &&
    file.slice(-3) === ".js"
  );
});

// 3. IMPORT AND INITIALIZE EACH MODEL
// We use a for...of loop because it works correctly with async/await.
// A .forEach loop does NOT wait for async operations.
for (const file of modelFiles) {
  const filePath = path.join(__dirname, file);

  // THIS IS THE CRITICAL FIX FOR WINDOWS:
  // Convert the file path to a URL before importing.
  const modelURL = pathToFileURL(filePath);

  // Dynamically import the model file
  const modelModule = await import(modelURL);

  // Initialize the model by calling the exported function
  const model = modelModule.default(sequelize, Sequelize.DataTypes);

  // Add the initialized model to our db object
  db[model.name] = model;
}

// 4. SET UP ASSOCIATIONS (RELATIONSHIPS)
// This runs after ALL models have been loaded.
Object.keys(db).forEach((modelName) => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

// 5. EXPORT THE DATABASE OBJECT
db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
