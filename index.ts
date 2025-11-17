import express from 'express';
import { InMemoryBrandRepository } from './app/infrastructure/repositories/in-memory-brand.repository';
import { InMemoryPlayerRepository } from './app/infrastructure/repositories/in-memory-player.repository';
import { seedData } from './app/infrastructure/seed/seed-data';

const app = express();
app.use(express.json());

// Create repository instances
const brandRepository = new InMemoryBrandRepository();
const playerRepository = new InMemoryPlayerRepository();

// Seed data
async function initialize() {
  try {
    await seedData(brandRepository, playerRepository);
    console.log('Seed data loaded successfully');
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

// Initialize and start server
initialize().then(() => {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log("***********************************************");
    console.log(`Server running on http://localhost:${PORT}`);
  });
});

export { app, brandRepository, playerRepository };

