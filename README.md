# Bonus Eligibility Microservice

A prototype microservice for evaluating player bonus eligibility in an iGaming platform. The service evaluates whether a player qualifies for a welcome bonus and tracks cumulative wagers to unlock bonus payouts.

## Requirements

- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)

## Getting Started

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
**Note**: These commands work in any terminal (PowerShell, Command Prompt, Git Bash, or Linux/Mac terminal)

3. (Optional) Configure environment variables:
   - Copy `.env.example` to `.env` if you want to customize the port
   - Default port is `3000` if `PORT` environment variable is not set

### Running the Application

Start the server:
```bash
npm start
```

The server will start on `http://localhost:3000` by default (or the port specified in the `PORT` environment variable).

### Development Mode

Run the server in watch mode (auto-restarts on file changes):
```bash
npm run dev
```

### Running Tests

Run all tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

## API Documentation

Once the server is running, you can access the Swagger API documentation at:
- **Swagger UI**: `http://localhost:3000/api-docs`

## Seeder

The application includes a data seeder that automatically populates the in-memory storage with initial data when the server starts. The seeder creates:

- **Two Brands** (`brand1` and `brand2`) with distinct bonus rules:
  - **Brand 1**: 100% match, max bonus 200, 30x wagering, eligible for VIP and regular segments
  - **Brand 2**: 150% match, max bonus 150, 35x wagering, eligible only for VIP segment

- **Five Players** with various scenarios:
  - Players without bonuses (can receive)
  - Players with active bonuses (cannot receive new)
  - Players with completed bonuses (cannot receive new)
  - Players with different segments (VIP, regular)

The seeder runs automatically on server startup and logs all seeded players with their current bonus status to the console.

## API Endpoints

### 1. Evaluate Bonus Eligibility
- **POST** `/api/v1/bonuses/evaluate`
- Evaluates whether a player qualifies for a welcome bonus

### 2. Track Wager
- **POST** `/api/v1/bonuses/:playerId/wager`
- Tracks cumulative wagers for a player's active bonus

### 3. Get Bonus Summary (Admin)
- **GET** `/api/v1/admin/bonuses/summary?brand=...`
- Returns the count of players in each status: `not_started`, `active`, `completed`

## Architecture: Domain Driven Design (DDD)

This project follows **Domain Driven Design (DDD)** principles. Here's why DDD was chosen and how it's structured:

### Why Domain Driven Design?

1. **Clear Domain Modeling**: DDD emphasizes understanding the business domain deeply. In iGaming, bonus eligibility rules are complex business logic that benefit from being modeled explicitly in the domain layer.

2. **Separation of Concerns**: DDD's layered architecture (Domain, Application, Infrastructure, Interface) ensures that business logic is isolated from technical concerns, making the codebase more maintainable and testable.

3. **Business Logic Protection**: The domain layer protects critical business rules (like bonus calculations, eligibility checks) from being scattered across the application, reducing the risk of inconsistencies.

4. **Testability**: By separating domain logic from infrastructure, we can easily unit test business rules without database connections or HTTP requests.

5. **Scalability**: As the application grows, DDD's bounded contexts and clear boundaries make it easier to add new features without affecting existing code.

6. **Team Collaboration**: DDD's ubiquitous language helps developers and domain experts communicate more effectively about business requirements.

### Project Structure

```
app/
├── domain/              # Core business logic
│   ├── entities/        # Domain entities (Player, Brand)
│   ├── value-objects/   # Immutable value objects (WelcomeDepositMatchRule, BonusEligibilityResult)
│   ├── services/        # Domain services (BonusEligibilityService)
│   └── repositories/    # Repository interfaces (abstractions)
│
├── application/         # Application layer (use cases)
│   ├── use-cases/       # Application use cases
│   └── dto/             # Data Transfer Objects
│
├── infrastructure/      # Technical implementations
│   ├── repositories/    # Repository implementations (InMemory)
│   ├── seed/            # Data seeding
│   ├── config/          # Configuration (Swagger)
│   └── logger/          # Logging infrastructure
│
└── interface/           # External interfaces
    └── routes/          # Express routes (REST API)
```

### Key DDD Concepts Used

- **Entities**: `Player`, `Brand` - objects with identity and lifecycle
- **Value Objects**: `WelcomeDepositMatchRule`, `BonusEligibilityResult` - immutable objects defined by their attributes
- **Domain Services**: `BonusEligibilityService` - operations that don't naturally belong to a single entity
- **Repositories**: Interfaces for data access, implemented in the infrastructure layer
- **Use Cases**: Application-specific operations that orchestrate domain objects

