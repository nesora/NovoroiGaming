import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';

// Base OpenAPI definition
const baseDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'iGaming API',
    version: '1.0.0',
    description: 'Microservice for evaluating player bonus eligibility in iGaming platform',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
  ],
  paths: {},
};

// Load YAML files from swagger directory (at project root)
// Wrapped in try-catch to prevent process exit on errors
try {
  const swaggerDir = path.join(process.cwd(), 'swagger');
  
  if (fs.existsSync(swaggerDir)) {
    try {
      const swaggerFiles = fs.readdirSync(swaggerDir).filter((file) => 
        file.endsWith('.yaml') || file.endsWith('.yml')
      );

      swaggerFiles.forEach((file) => {
        try {
          const filePath = path.join(swaggerDir, file);
          const fileContent = fs.readFileSync(filePath, 'utf8');
          const yamlContent = yaml.load(fileContent) as any;
          
          if (yamlContent && yamlContent.paths) {
            Object.assign(baseDefinition.paths, yamlContent.paths);
          }
        } catch (fileError) {
          console.warn(`Error loading Swagger file ${file}:`, fileError);
        }
      });
    } catch (readError) {
      console.warn('Error reading Swagger directory:', readError);
    }
  } else {
    console.warn('Swagger directory not found, skipping Swagger documentation');
  }
} catch (error) {
  console.warn('Error loading Swagger documentation:', error);
  // Don't throw - just use empty paths
}

export const swaggerSpec = baseDefinition;

