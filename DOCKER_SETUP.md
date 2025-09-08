# Docker Setup for Road Trip Manager

This guide explains how to set up and run the MongoDB database using Docker Compose for the Road Trip Manager application.

## Prerequisites

- Docker
- Docker Compose
- Node.js (for running the application)

## Quick Start

### 1. Start MongoDB with Docker Compose

```bash
# Start MongoDB and Mongo Express
docker-compose up -d

# Check if services are running
docker-compose ps
```

### 2. Set up Environment Variables

Copy the development environment file:

```bash
cp env.development .env
```

### 3. Start the Application

```bash
# Install dependencies
npm install

# Start the development server
npm run start:dev
```

## Services

### MongoDB
- **Port**: 27017
- **Database**: roadtrip_manager
- **Username**: admin
- **Password**: password123
- **Connection String**: `mongodb://admin:password123@localhost:27017/roadtrip_manager`

### Mongo Express (Web UI)
- **URL**: http://localhost:8081
- **Username**: admin
- **Password**: admin123

## Database Initialization

The database is automatically initialized with:
- User collection with validation rules
- Trip collection with validation rules
- Proper indexes for performance
- Sample data structure

## Useful Commands

### Docker Compose Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Restart services
docker-compose restart

# Remove everything (including volumes)
docker-compose down -v
```

### Database Commands

```bash
# Connect to MongoDB directly
docker exec -it road-trip-mongodb mongosh -u admin -p password123

# Backup database
docker exec road-trip-mongodb mongodump --username admin --password password123 --authenticationDatabase admin --db roadtrip_manager --out /backup

# Restore database
docker exec road-trip-mongodb mongorestore --username admin --password password123 --authenticationDatabase admin --db roadtrip_manager /backup/roadtrip_manager
```

## Development Workflow

1. **Start MongoDB**: `docker-compose up -d`
2. **Start Application**: `npm run start:dev`
3. **Access API**: http://localhost:3000
4. **Access Swagger**: http://localhost:3000/api/docs
5. **Access Mongo Express**: http://localhost:8081

## Troubleshooting

### MongoDB Connection Issues

If you're having trouble connecting to MongoDB:

1. Check if the container is running:
   ```bash
   docker-compose ps
   ```

2. Check MongoDB logs:
   ```bash
   docker-compose logs mongodb
   ```

3. Verify the connection string in your `.env` file

### Port Conflicts

If ports 27017 or 8081 are already in use:

1. Stop the conflicting services
2. Or modify the ports in `docker-compose.yml`

### Data Persistence

Data is persisted in a Docker volume named `mongodb_data`. To reset the database:

```bash
docker-compose down -v
docker-compose up -d
```

## Production Considerations

For production deployment:

1. Change default passwords
2. Use environment variables for sensitive data
3. Configure proper authentication
4. Set up SSL/TLS
5. Configure backup strategies
6. Use proper resource limits

## Security Notes

- Default credentials are for development only
- Change all passwords in production
- Use strong, unique passwords
- Consider using Docker secrets for sensitive data
- Enable MongoDB authentication in production
