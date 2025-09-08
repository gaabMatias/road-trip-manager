// Initialize the road trip manager database
db = db.getSiblingDB('roadtrip_manager');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'password', 'firstName', 'lastName'],
      properties: {
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$',
          description: 'Email must be a valid email address'
        },
        password: {
          bsonType: 'string',
          minLength: 8,
          description: 'Password must be at least 8 characters long'
        },
        firstName: {
          bsonType: 'string',
          minLength: 2,
          maxLength: 50,
          description: 'First name must be between 2 and 50 characters'
        },
        lastName: {
          bsonType: 'string',
          minLength: 2,
          maxLength: 50,
          description: 'Last name must be between 2 and 50 characters'
        },
        role: {
          bsonType: 'string',
          enum: ['admin', 'user', 'moderator'],
          description: 'Role must be one of: admin, user, moderator'
        },
        isActive: {
          bsonType: 'bool',
          description: 'isActive must be a boolean'
        },
        isEmailVerified: {
          bsonType: 'bool',
          description: 'isEmailVerified must be a boolean'
        }
      }
    }
  }
});

db.createCollection('trips', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['title', 'startDate', 'endDate', 'userId'],
      properties: {
        title: {
          bsonType: 'string',
          minLength: 1,
          maxLength: 200,
          description: 'Title must be between 1 and 200 characters'
        },
        startDate: {
          bsonType: 'date',
          description: 'Start date must be a valid date'
        },
        endDate: {
          bsonType: 'date',
          description: 'End date must be a valid date'
        },
        status: {
          bsonType: 'string',
          enum: ['draft', 'planned', 'active', 'completed', 'cancelled'],
          description: 'Status must be one of: draft, planned, active, completed, cancelled'
        },
        userId: {
          bsonType: 'objectId',
          description: 'userId must be a valid ObjectId'
        },
        totalBudget: {
          bsonType: 'number',
          minimum: 0,
          description: 'Total budget must be a positive number'
        },
        spentAmount: {
          bsonType: 'number',
          minimum: 0,
          description: 'Spent amount must be a positive number'
        }
      }
    }
  }
});

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ isActive: 1 });
db.users.createIndex({ created_at: -1 });

db.trips.createIndex({ userId: 1 });
db.trips.createIndex({ status: 1 });
db.trips.createIndex({ startDate: 1 });
db.trips.createIndex({ endDate: 1 });
db.trips.createIndex({ created_at: -1 });

// Create a compound index for user trips
db.trips.createIndex({ userId: 1, status: 1 });

print('Database initialization completed successfully!');
print('Collections created: users, trips');
print('Indexes created for optimal performance');
