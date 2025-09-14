# Docker Setup

## Quick Start

```bash
# Start MongoDB + Mongo Express
docker-compose up -d

# Setup environment
cp env.development .env

# Start application
npm run start:dev
```

## Services

### MongoDB
- **Port**: 27017
- **Database**: roadtrip_manager
- **Connection**: `mongodb://admin:password123@localhost:27017/roadtrip_manager`

### Mongo Express (Web UI)
- **URL**: http://localhost:8081
- **Username**: admin
- **Password**: admin123

## Commands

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

## Database Operations

```bash
# Connect to MongoDB
docker exec -it road-trip-mongodb mongosh -u admin -p password123

# Backup database
docker exec road-trip-mongodb mongodump \
  --username admin --password password123 \
  --authenticationDatabase admin \
  --db roadtrip_manager \
  --out /backup

# Restore database
docker exec road-trip-mongodb mongorestore \
  --username admin --password password123 \
  --authenticationDatabase admin \
  --db roadtrip_manager \
  /backup/roadtrip_manager
```

## Development Workflow

1. **Start MongoDB**: `docker-compose up -d`
2. **Start Application**: `npm run start:dev`
3. **Access API**: http://localhost:3000
4. **Access Swagger**: http://localhost:3000/api/docs
5. **Access Mongo Express**: http://localhost:8081

## Troubleshooting

### Connection Issues
```bash
# Check container status
docker-compose ps

# Check MongoDB logs
docker-compose logs mongodb

# Verify connection string in .env file
```

### Port Conflicts
If ports 27017 or 8081 are in use:
1. Stop conflicting services
2. Or modify ports in `docker-compose.yml`

### Reset Database
```bash
# Remove volumes and restart
docker-compose down -v
docker-compose up -d
```

## Production Considerations

- Change default passwords
- Use environment variables for sensitive data
- Configure proper authentication
- Set up SSL/TLS
- Configure backup strategies
- Use proper resource limits

## Security Notes

- Default credentials are for development only
- Change all passwords in production
- Use strong, unique passwords
- Consider using Docker secrets for sensitive data
- Enable MongoDB authentication in production
