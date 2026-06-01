const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Real Estate Listing API',
      version: '1.0.0',
      description: 'API documentation for the real estate listing platform',
    },
    servers: [{ url: process.env.API_PUBLIC_URL || 'http://localhost:5000' }],
    tags: [
      { name: 'Auth', description: 'Registration, login, refresh-token, and logout APIs' },
      { name: 'Properties', description: 'Listing CRUD, search, filtering, sorting, and recommendations' },
      { name: 'Inquiries', description: 'Lead capture and inquiry management APIs' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      parameters: {
        PropertyId: {
          in: 'path',
          name: 'id',
          required: true,
          schema: { type: 'integer', minimum: 1 },
          description: 'Property ID',
        },
      },
      responses: {
        ValidationError: {
          description: 'Request validation failed',
        },
        Unauthorized: {
          description: 'Authentication token missing, invalid, or expired',
        },
        Forbidden: {
          description: 'Authenticated user does not own this resource',
        },
        NotFound: {
          description: 'Requested resource was not found',
        },
      },
      schemas: {
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', example: 'Asha Mehta' },
            email: { type: 'string', format: 'email', example: 'asha@example.com' },
            password: { type: 'string', minLength: 6, example: 'secret123' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'asha@example.com' },
            password: { type: 'string', example: 'secret123' },
          },
        },
        RefreshTokenRequest: {
          type: 'object',
          required: ['refreshToken'],
          properties: {
            refreshToken: { type: 'string' },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/User' },
            accessToken: { type: 'string' },
            refreshToken: { type: 'string' },
          },
        },
        Property: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            user_id: { type: 'integer' },
            title: { type: 'string' },
            description: { type: 'string' },
            city: { type: 'string' },
            price: { type: 'number' },
            type: { type: 'string', example: 'Apartment' },
            bedrooms: { type: 'integer' },
            images: {
              type: 'array',
              items: { type: 'string', format: 'uri' },
            },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        PropertyCreateRequest: {
          type: 'object',
          required: ['title', 'description', 'city', 'price', 'type', 'bedrooms'],
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            city: { type: 'string' },
            price: { type: 'number', minimum: 0 },
            type: { type: 'string' },
            bedrooms: { type: 'integer', minimum: 0 },
            images: {
              type: 'array',
              items: { type: 'string', format: 'binary' },
              maxItems: 6,
            },
          },
        },
        PropertyUpdateRequest: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            description: { type: 'string' },
            city: { type: 'string' },
            price: { type: 'number', minimum: 0 },
            type: { type: 'string' },
            bedrooms: { type: 'integer', minimum: 0 },
            images: {
              type: 'array',
              items: { type: 'string', format: 'binary' },
              maxItems: 6,
            },
          },
        },
        PropertyListResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { $ref: '#/components/schemas/Property' },
            },
            meta: {
              type: 'object',
              properties: {
                pagination: { type: 'string', enum: ['cursor', 'offset'] },
                limit: { type: 'integer' },
                sort: { type: 'string' },
                nextCursor: { type: 'string', nullable: true },
                hasMore: { type: 'boolean' },
              },
            },
          },
        },
        InquiryCreateRequest: {
          type: 'object',
          required: ['propertyId', 'message'],
          properties: {
            propertyId: { type: 'integer' },
            message: { type: 'string', minLength: 10, maxLength: 1000 },
          },
        },
        Inquiry: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            property_id: { type: 'integer' },
            user_id: { type: 'integer' },
            message: { type: 'string' },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        ReceivedInquiry: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            property_id: { type: 'integer' },
            title: { type: 'string' },
            city: { type: 'string' },
            price: { type: 'number' },
            type: { type: 'string' },
            sender_id: { type: 'integer' },
            sender_name: { type: 'string' },
            sender_email: { type: 'string', format: 'email' },
            message: { type: 'string' },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJSDoc(options);
