const { app, connectDB } = require("./app");
const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀 API escuchando en http://localhost:${PORT}`);
    });
  } catch (e) {
    console.error("❌ Error al iniciar:", e.message);
    process.exit(1);
  }
})();
